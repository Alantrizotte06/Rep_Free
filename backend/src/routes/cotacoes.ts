import { Router } from "express";
import { calcularCotacao } from "../calculo/motor.ts";
import { carregarParametros } from "../calculo/repositorio.ts";
import { db, transaction } from "../db.ts";
import type { AnexoResumo, Canal, Cotacao, CotacaoItem, Unidade } from "../types/models.ts";
import { arquivosDe, descartarArquivos, salvarAnexos, upload } from "../upload.ts";
import { exigir, HttpError, lerPayload, obj, somenteAdmin, txt, validarEmail } from "../util.ts";

const router = Router();

/** Protocolo sequencial por ano: CQ-2026-00001, CQ-2026-00002, ... */
function proximoProtocolo(): string {
  const ano = new Date().getFullYear();
  const prefixo = `CQ-${ano}-`;
  const { ultimo } = db
    .prepare("SELECT MAX(CAST(substr(protocolo, 9) AS INTEGER)) AS ultimo FROM cotacoes WHERE protocolo LIKE ?")
    .get(`${prefixo}%`) as { ultimo: number | null };
  return `${prefixo}${String((ultimo || 0) + 1).padStart(5, "0")}`;
}

const insertCotacao = db.prepare(`
  INSERT INTO cotacoes
    (protocolo, canal, empresa, nome, email, telefone, pressao, temperatura, fluido, urgencia, autoriza_proforma,
     valor_estimado, custo_estimado)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const insertItem = db.prepare(`
  INSERT INTO cotacao_itens
    (cotacao_id, ordem, perfil, descricao, badge, d_interno, d_externo, altura, unidade, material, quantidade,
     status_calculo, custo_material, custo_operacao, custo_total, preco_unitario, preco_total, calculo_json)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const CANAIS = new Set<unknown>(["email", "whatsapp"] satisfies Canal[]);
const UNIDADES = new Set<unknown>(["mm", "pol"] satisfies Unidade[]);

router.get("/proximo-protocolo", (_req, res) => {
  res.json({ protocolo: proximoProtocolo() });
});

// Portal de Cotação Multi-Itens (página Orçamento)
router.post("/", upload.array("arquivos"), (req, res) => {
  const files = arquivosDe(req);
  try {
    const b = lerPayload(req);
    const cliente = obj(b.cliente);
    const condicoes = obj(b.condicoes);
    const itens = Array.isArray(b.itens) ? b.itens.map(obj) : [];

    exigir(cliente, ["empresa", "nome", "email", "telefone"]);
    validarEmail(txt(cliente.email));
    if (itens.length === 0) throw new HttpError(400, "Adicione pelo menos um item à cotação.");
    if (itens.length > 200) throw new HttpError(400, "Quantidade de itens excede o limite.");
    const canal = CANAIS.has(b.canal) ? (b.canal as Canal) : "email";
    const urgencia = txt(b.urgencia, 50) || "Padrão";

    // Custo e preço calculados no servidor (nunca confiamos em valores enviados pelo navegador)
    const calculo = calcularCotacao(itens, carregarParametros().parametros, urgencia);

    const resultado = transaction(() => {
      const protocolo = proximoProtocolo();
      const r = insertCotacao.run(
        protocolo,
        canal,
        txt(cliente.empresa, 200),
        txt(cliente.nome, 200),
        txt(cliente.email, 200),
        txt(cliente.telefone, 50),
        txt(condicoes.pressao, 100),
        txt(condicoes.temperatura, 100),
        txt(condicoes.fluido, 200),
        urgencia,
        b.autorizaProforma === false ? 0 : 1,
        calculo.total,
        calculo.custoTotal,
      );
      const id = Number(r.lastInsertRowid);
      itens.forEach((it, i) => {
        const d = calculo.itens[i]!;
        insertItem.run(
          id,
          i + 1,
          txt(it.profile, 100) || "Não informado",
          txt(it.description, 200),
          txt(it.badge, 50),
          txt(it.din, 50),
          txt(it.dout, 50),
          txt(it.h, 50),
          UNIDADES.has(it.unit) ? (it.unit as Unidade) : "mm",
          txt(it.material, 200),
          d.quantidade,
          d.status,
          d.lote?.custoMaterial ?? null,
          d.lote?.custoOperacao ?? null,
          d.lote?.custoTotal ?? null,
          d.porPeca?.precoUnitario ?? null,
          d.lote?.precoTotal ?? null,
          JSON.stringify(d),
        );
      });
      salvarAnexos("cotacao", id, files);
      return { id, protocolo };
    });
    res.status(201).json(resultado);
  } catch (err) {
    descartarArquivos(files);
    throw err;
  }
});

function carregarCotacao(c: Cotacao) {
  const itens = db.prepare("SELECT * FROM cotacao_itens WHERE cotacao_id = ? ORDER BY ordem").all(c.id) as unknown as CotacaoItem[];
  return {
    ...c,
    itens: itens.map(({ calculo_json, ...it }) => ({ ...it, calculo: calculo_json ? JSON.parse(calculo_json) : null })),
    anexos: db
      .prepare("SELECT id, nome_original, tamanho FROM anexos WHERE origem = 'cotacao' AND referencia_id = ?")
      .all(c.id) as unknown as AnexoResumo[],
  };
}

router.get("/", somenteAdmin, (_req, res) => {
  const lista = db.prepare("SELECT * FROM cotacoes ORDER BY id DESC").all() as unknown as Cotacao[];
  res.json(lista.map(carregarCotacao));
});

router.get("/:protocolo", somenteAdmin, (req, res) => {
  const c = db.prepare("SELECT * FROM cotacoes WHERE protocolo = ?").get(String(req.params.protocolo)) as Cotacao | undefined;
  if (!c) throw new HttpError(404, "Cotação não encontrada.");
  res.json(carregarCotacao(c));
});

export default router;
