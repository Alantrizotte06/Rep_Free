import { Router } from "express";
import { db, transaction } from "../db.js";
import { descartarArquivos, salvarAnexos, upload } from "../upload.js";
import { exigir, HttpError, lerPayload, somenteAdmin, txt, validarEmail } from "../util.js";

const router = Router();

/** Protocolo sequencial por ano: CQ-2026-00001, CQ-2026-00002, ... */
function proximoProtocolo() {
  const ano = new Date().getFullYear();
  const prefixo = `CQ-${ano}-`;
  const { ultimo } = db
    .prepare("SELECT MAX(CAST(substr(protocolo, 9) AS INTEGER)) AS ultimo FROM cotacoes WHERE protocolo LIKE ?")
    .get(`${prefixo}%`);
  return `${prefixo}${String((ultimo || 0) + 1).padStart(5, "0")}`;
}

const insertCotacao = db.prepare(`
  INSERT INTO cotacoes
    (protocolo, canal, empresa, nome, email, telefone, pressao, temperatura, fluido, urgencia, autoriza_proforma)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const insertItem = db.prepare(`
  INSERT INTO cotacao_itens
    (cotacao_id, ordem, perfil, descricao, badge, d_interno, d_externo, altura, unidade, material, quantidade)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const CANAIS = new Set(["email", "whatsapp"]);
const UNIDADES = new Set(["mm", "pol"]);

router.get("/proximo-protocolo", (_req, res) => {
  res.json({ protocolo: proximoProtocolo() });
});

// Portal de Cotação Multi-Itens (página Orçamento)
router.post("/", upload.array("arquivos"), (req, res) => {
  try {
    const b = lerPayload(req);
    const cliente = b.cliente || {};
    const condicoes = b.condicoes || {};
    const itens = Array.isArray(b.itens) ? b.itens : [];

    exigir(cliente, ["empresa", "nome", "email", "telefone"]);
    validarEmail(txt(cliente.email));
    if (itens.length === 0) throw new HttpError(400, "Adicione pelo menos um item à cotação.");
    if (itens.length > 200) throw new HttpError(400, "Quantidade de itens excede o limite.");
    const canal = CANAIS.has(b.canal) ? b.canal : "email";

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
        txt(b.urgencia, 50) || "Padrão",
        b.autorizaProforma === false ? 0 : 1,
      );
      const id = Number(r.lastInsertRowid);
      itens.forEach((it, i) => {
        insertItem.run(
          id,
          i + 1,
          txt(it.profile, 100) || "Não informado",
          txt(it.description, 200),
          txt(it.badge, 50),
          txt(it.din, 50),
          txt(it.dout, 50),
          txt(it.h, 50),
          UNIDADES.has(it.unit) ? it.unit : "mm",
          txt(it.material, 200),
          Math.max(1, parseInt(it.quantity, 10) || 1),
        );
      });
      salvarAnexos("cotacao", id, req.files);
      return { id, protocolo };
    });
    res.status(201).json(resultado);
  } catch (err) {
    descartarArquivos(req.files);
    throw err;
  }
});

function carregarCotacao(c) {
  return {
    ...c,
    itens: db.prepare("SELECT * FROM cotacao_itens WHERE cotacao_id = ? ORDER BY ordem").all(c.id),
    anexos: db
      .prepare("SELECT id, nome_original, tamanho FROM anexos WHERE origem = 'cotacao' AND referencia_id = ?")
      .all(c.id),
  };
}

router.get("/", somenteAdmin, (_req, res) => {
  res.json(db.prepare("SELECT * FROM cotacoes ORDER BY id DESC").all().map(carregarCotacao));
});

router.get("/:protocolo", somenteAdmin, (req, res) => {
  const c = db.prepare("SELECT * FROM cotacoes WHERE protocolo = ?").get(req.params.protocolo);
  if (!c) throw new HttpError(404, "Cotação não encontrada.");
  res.json(carregarCotacao(c));
});

export default router;
