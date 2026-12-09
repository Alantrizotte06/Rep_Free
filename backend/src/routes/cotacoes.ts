import { Router } from "express";
import { calcularCotacao } from "../calculo/motor.ts";
import { baixarEstoque, buchasCompativeis, estornarEstoque, faltaDeMaterial, listarBuchas, type BaixaItem } from "../calculo/buchas.ts";
import { carregarParametros } from "../calculo/repositorio.ts";
import { pool, todos, transacao, um, type Executor } from "../db.ts";
import type { AnexoResumo, Canal, Cotacao, OrigemCotacao, CotacaoBaixa, CotacaoHistorico, CotacaoItem, StatusCotacao, Unidade } from "../types/models.ts";
import { arquivosDe, descartarArquivos, salvarAnexos, upload } from "../upload.ts";
import { exigir, HttpError, lerPayload, obj, publica, rota, somenteAdmin, txt, validarEmail, type Payload } from "../util.ts";

const router = Router();

/** Protocolo sequencial por ano: CQ-2026-00001, CQ-2026-00002, ... */
async function proximoProtocolo(ex: Executor = pool): Promise<string> {
  const prefixo = `CQ-${new Date().getFullYear()}-`;
  const r = await um<{ ultimo: number | null }>(
    "SELECT MAX(CAST(substr(protocolo, 9) AS integer)) AS ultimo FROM cotacoes WHERE protocolo LIKE $1",
    [`${prefixo}%`],
    ex,
  );
  return `${prefixo}${String((r?.ultimo || 0) + 1).padStart(5, "0")}`;
}

const UNIDADES = new Set<unknown>(["mm", "pol"] satisfies Unidade[]);
const STATUS = new Set<unknown>(["recebida", "aceita", "aguardando_material", "recusada", "concluida"] satisfies StatusCotacao[]);
/** Mudanças de status permitidas (de → para). "aguardando_material" é um orçamento aceito parado por falta de bucha. */
const TRANSICOES: Record<StatusCotacao, StatusCotacao[]> = {
  recebida: ["aceita", "recusada"],
  aceita: ["recebida", "aguardando_material", "concluida"],
  aguardando_material: ["aceita", "recebida", "concluida"],
  concluida: ["aceita", "recebida"],
  recusada: ["recebida"],
};

router.get(
  "/proximo-protocolo",
  publica,
  rota(async (_req, res) => {
    res.json({ protocolo: await proximoProtocolo() });
  }),
);

/** Canais de contato. O site só envia "email" ou "whatsapp"; no painel também há telefone e presencial. */
const CANAIS_SITE = new Set<unknown>(["email", "whatsapp"] satisfies Canal[]);
const CANAIS_ADMIN = new Set<unknown>(["email", "whatsapp", "telefone", "presencial"] satisfies Canal[]);

/**
 * Valida, calcula e grava uma cotação (itens + anexos) com o próximo protocolo da sequência.
 * Usada pela página de Orçamento e pelo painel admin: a numeração CQ-AAAA-NNNNN é uma só.
 */
async function registrarCotacao(b: Payload, files: Express.Multer.File[], origem: OrigemCotacao) {
  const cliente = obj(b.cliente);
  const condicoes = obj(b.condicoes);
  const itens = Array.isArray(b.itens) ? b.itens.map(obj) : [];

  if (origem === "site") {
    exigir(cliente, ["empresa", "nome", "email", "telefone"]);
    validarEmail(txt(cliente.email));
  } else {
    // Cotação aberta pela equipe (telefone, balcão...): basta um meio de contato.
    exigir(cliente, ["empresa", "nome"]);
    if (!txt(cliente.email) && !txt(cliente.telefone)) throw new HttpError(400, "Informe o e-mail ou o telefone do cliente.");
    if (txt(cliente.email)) validarEmail(txt(cliente.email));
  }
  if (itens.length === 0) throw new HttpError(400, "Adicione pelo menos um item à cotação.");
  if (itens.length > 200) throw new HttpError(400, "Quantidade de itens excede o limite.");
  for (const [i, it] of itens.entries()) {
    const d = parseFloat(String(it.din ?? "").replace(",", "."));
    const D = parseFloat(String(it.dout ?? "").replace(",", "."));
    if (Number.isFinite(d) && Number.isFinite(D) && d >= D) {
      throw new HttpError(400, `Item ${i + 1}: o Ø interno deve ser menor que o Ø externo. Corrija as medidas e envie novamente.`);
    }
  }
  const canais = origem === "site" ? CANAIS_SITE : CANAIS_ADMIN;
  const canal = canais.has(b.canal) ? (b.canal as Canal) : "email";
  const urgencia = txt(b.urgencia, 50) || "Padrão";

  // Custo e preço calculados no servidor (nunca confiamos em valores enviados pelo navegador)
  const calculo = calcularCotacao(itens, (await carregarParametros()).parametros, urgencia);

  return transacao(async (client) => {
    // Serializa a numeração: duas cotações simultâneas (site ou painel) não recebem o mesmo protocolo.
    await client.query("SELECT pg_advisory_xact_lock(hashtext('cotacoes_protocolo'))");
    const protocolo = await proximoProtocolo(client);
    const r = await client.query<{ id: number }>(
      `INSERT INTO cotacoes
         (protocolo, canal, empresa, nome, email, telefone, pressao, temperatura, fluido, urgencia, autoriza_proforma,
          valor_estimado, custo_estimado, origem)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING id`,
      [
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
        origem,
      ],
    );
    const id = r.rows[0]!.id;
    for (const [i, it] of itens.entries()) {
      const d = calculo.itens[i]!;
      await client.query(
        `INSERT INTO cotacao_itens
           (cotacao_id, ordem, perfil, descricao, badge, d_interno, d_externo, altura, unidade, material, quantidade,
            status_calculo, custo_material, custo_operacao, custo_total, preco_unitario, preco_total, calculo_json)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
        [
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
        ],
      );
    }
    await salvarAnexos(client, "cotacao", id, files);
    return { id, protocolo };
  });
}

// Portal de Cotação Multi-Itens (página Orçamento)
router.post(
  "/",
  publica,
  upload.array("arquivos"),
  rota(async (req, res) => {
    const files = arquivosDe(req);
    try {
      res.status(201).json(await registrarCotacao(lerPayload(req), files, "site"));
    } catch (err) {
      descartarArquivos(files);
      throw err;
    }
  }),
);

// Cotação aberta pela equipe no painel admin: mesma sequência de protocolo da página de Orçamento.
router.post(
  "/admin",
  somenteAdmin,
  upload.array("arquivos"),
  rota(async (req, res) => {
    const files = arquivosDe(req);
    let id: number;
    try {
      ({ id } = await registrarCotacao(lerPayload(req), files, "admin"));
    } catch (err) {
      descartarArquivos(files);
      throw err;
    }
    const c = await um<Cotacao>("SELECT * FROM cotacoes WHERE id = $1", [id]);
    res.status(201).json((await comDetalhes([c!]))[0]);
  }),
);

const pecaDoItem = (it: Omit<CotacaoItem, "calculo_json">) => ({
  din: it.d_interno,
  dout: it.d_externo,
  h: it.altura,
  unit: it.unidade,
  material: it.material,
  quantity: it.quantidade,
});

/**
 * Junta itens (com o cálculo já como objeto), anexos, histórico e baixas de estoque a cada cotação.
 * Cada item recebe também as buchas do estoque ATUAL compatíveis com as suas medidas.
 */
async function comDetalhes(cotacoes: Cotacao[]) {
  const ids = cotacoes.map((c) => c.id);
  const itens = await todos<CotacaoItem>("SELECT * FROM cotacao_itens WHERE cotacao_id = ANY($1) ORDER BY cotacao_id, ordem", [ids]);
  const anexos = await todos<AnexoResumo & { referencia_id: number }>(
    "SELECT id, referencia_id, nome_original, tamanho FROM anexos WHERE origem = 'cotacao' AND referencia_id = ANY($1) ORDER BY id",
    [ids],
  );
  const historico = await todos<CotacaoHistorico>(
    "SELECT * FROM cotacao_historico WHERE cotacao_id = ANY($1) ORDER BY cotacao_id, id DESC",
    [ids],
  );
  const baixas = await todos<CotacaoBaixa>("SELECT * FROM cotacao_baixas WHERE cotacao_id = ANY($1) ORDER BY cotacao_id, id DESC", [ids]);
  const [{ parametros }, buchas] = await Promise.all([carregarParametros(), listarBuchas()]);
  return cotacoes.map((c) => ({
    ...c,
    itens: itens
      .filter((it) => it.cotacao_id === c.id)
      .map(({ calculo_json, ...it }) => ({
        ...it,
        calculo: calculo_json ?? null,
        buchas: buchasCompativeis(pecaDoItem(it), buchas, parametros),
      })),
    anexos: anexos.filter((a) => a.referencia_id === c.id).map(({ referencia_id: _, ...a }) => a),
    historico: historico.filter((h) => h.cotacao_id === c.id),
    baixas: baixas.filter((b) => b.cotacao_id === c.id),
  }));
}

router.get(
  "/",
  somenteAdmin,
  rota(async (_req, res) => {
    res.json(await comDetalhes(await todos<Cotacao>("SELECT * FROM cotacoes ORDER BY id DESC")));
  }),
);

router.get(
  "/:protocolo",
  somenteAdmin,
  rota(async (req, res) => {
    const c = await um<Cotacao>("SELECT * FROM cotacoes WHERE protocolo = $1", [String(req.params.protocolo)]);
    if (!c) throw new HttpError(404, "Cotação não encontrada.");
    res.json((await comDetalhes([c]))[0]);
  }),
);

/** Lê de `body.buchas` ([{ itemId, buchaId | null }]) a bucha escolhida para cada item da cotação. */
function escolhasDeBuchas(entrada: unknown, itens: CotacaoItem[]): BaixaItem[] {
  if (!Array.isArray(entrada)) throw new HttpError(400, "Informe a bucha de cada item para concluir (ou null para não baixar).");
  const porItem = new Map<number, number | null>();
  for (const e of entrada.map(obj)) {
    const itemId = Number(e.itemId);
    const buchaId = e.buchaId == null || e.buchaId === "" ? null : Number(e.buchaId);
    if (!itens.some((it) => it.id === itemId)) throw new HttpError(400, "Item inválido na escolha de buchas.");
    if (buchaId !== null && !(Number.isInteger(buchaId) && buchaId > 0)) throw new HttpError(400, "Bucha inválida.");
    porItem.set(itemId, buchaId);
  }
  return itens.map((it) => {
    if (!porItem.has(it.id)) throw new HttpError(400, `Item ${it.ordem}: escolha a bucha (ou "não baixar").`);
    return { itemId: it.id, ordem: it.ordem, peca: pecaDoItem(it), buchaId: porItem.get(it.id)! };
  });
}

/**
 * Grava uma mudança de status e registra no histórico. Concluir, aguardar material ou voltar deles não
 * altera a data e a observação da decisão (aceite): a observação dessas etapas fica só no histórico.
 */
async function gravarStatus(client: Executor, id: number, de: StatusCotacao, para: StatusCotacao, motivo: string | null) {
  await client.query(
    `UPDATE cotacoes
        SET status = $2::text,
            decidido_em = CASE WHEN $2::text = 'recebida' THEN NULL
                               WHEN $2::text IN ('concluida', 'aguardando_material')
                                 OR $4::text IN ('concluida', 'aguardando_material') THEN decidido_em
                               ELSE now() END,
            motivo_decisao = CASE WHEN $2::text = 'recebida' THEN NULL
                                  WHEN $2::text IN ('concluida', 'aguardando_material')
                                    OR $4::text IN ('concluida', 'aguardando_material') THEN motivo_decisao
                                  ELSE $3::text END,
            concluido_em = CASE WHEN $2::text = 'concluida' THEN now() ELSE NULL END
      WHERE id = $1`,
    [id, para, motivo, de],
  );
  await client.query("INSERT INTO cotacao_historico (cotacao_id, status_anterior, status_novo, motivo) VALUES ($1, $2, $3, $4)", [
    id,
    de,
    para,
    motivo,
  ]);
}

/**
 * Aceitar / recusar / concluir / reabrir um orçamento. Grava o status e registra no histórico.
 * Estoque de buchas: só "concluida" baixa (a partir de "aceita" ou "aguardando_material"); sair de "concluida" estorna.
 * Aceitar um orçamento pendente confere o estoque: se algum item não tem bucha suficiente, ele é aceito e
 * vai direto para "aguardando_material" (as duas etapas ficam no histórico).
 */
router.patch(
  "/:id/status",
  somenteAdmin,
  rota(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, "Cotação inválida.");
    const b = obj(req.body);
    if (!STATUS.has(b.status)) throw new HttpError(400, "Status inválido: use 'aceita', 'aguardando_material', 'recusada', 'concluida' ou 'recebida'.");
    const status = b.status as StatusCotacao;
    const motivo = txt(b.motivo, 1000) || null;

    await transacao(async (client) => {
      // FOR UPDATE: duas decisões simultâneas na mesma cotação ficam em fila.
      const atual = await um<Pick<Cotacao, "status" | "protocolo">>("SELECT status, protocolo FROM cotacoes WHERE id = $1 FOR UPDATE", [id], client);
      if (!atual) throw new HttpError(404, "Cotação não encontrada.");
      if (atual.status === status) throw new HttpError(409, "A cotação já está com esse status.");
      if (status === "concluida" && !TRANSICOES[atual.status]?.includes(status))
        throw new HttpError(409, "Só é possível concluir um orçamento aceito ou aguardando material.");
      if (!TRANSICOES[atual.status]?.includes(status)) throw new HttpError(409, "Mudança de status não permitida.");

      if (atual.status === "concluida") await estornarEstoque(client, id);
      if (status === "concluida") {
        const itens = await todos<CotacaoItem>("SELECT * FROM cotacao_itens WHERE cotacao_id = $1 ORDER BY ordem", [id], client);
        const { parametros } = await carregarParametros();
        await baixarEstoque(client, { id, protocolo: atual.protocolo }, escolhasDeBuchas(b.buchas, itens), parametros);
      }

      await gravarStatus(client, id, atual.status, status, motivo);

      // Aceite de um orçamento pendente: sem bucha suficiente para algum item → aguardando material.
      if (status === "aceita" && atual.status === "recebida") {
        const itens = await todos<CotacaoItem>("SELECT * FROM cotacao_itens WHERE cotacao_id = $1 ORDER BY ordem", [id], client);
        const [{ parametros }, buchas] = await Promise.all([carregarParametros(), listarBuchas()]);
        const faltas = faltaDeMaterial(
          itens.map((it) => ({ ordem: it.ordem, peca: pecaDoItem(it) })),
          buchas,
          parametros,
        );
        if (faltas.length) {
          const texto = `Automático: sem bucha em estoque — ${faltas.map((f) => `item ${f.ordem}: ${f.descricao}`).join("; ")}.`;
          await gravarStatus(client, id, "aceita", "aguardando_material", txt(texto, 1000));
        }
      }
    });
    const c = await um<Cotacao>("SELECT * FROM cotacoes WHERE id = $1", [id]);
    res.json((await comDetalhes([c!]))[0]);
  }),
);

export default router;
