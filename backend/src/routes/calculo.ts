import { Router } from "express";
import { calcularCotacao, custoHoraMaquina, paraCliente, type ItemEntrada } from "../calculo/motor.ts";
import { ParametrosInvalidos } from "../calculo/parametros.ts";
import { atualizarBucha, buchasCompativeis, criarBucha, excluirBucha, listarBuchas, pedidosDaBucha } from "../calculo/buchas.ts";
import { carregarParametros, restaurarPadrao, salvarParametros } from "../calculo/repositorio.ts";
import { HttpError, obj, publica, rota, somenteAdmin, txt } from "../util.ts";

const router = Router();

function lerItens(body: unknown): { itens: ItemEntrada[]; urgencia: string } {
  const b = obj(body);
  const itens = Array.isArray(b.itens) ? b.itens.map(obj) : [];
  if (itens.length > 200) throw new HttpError(400, "Quantidade de itens excede o limite.");
  return { itens, urgencia: txt(b.urgencia, 50) || "Padrão" };
}

// Público: estimativa de preço para a página de Orçamento (sem expor custos internos)
router.post(
  "/estimativa",
  publica,
  rota(async (req, res) => {
    const { itens, urgencia } = lerItens(req.body);
    const r = calcularCotacao(itens, (await carregarParametros()).parametros, urgencia);
    res.json({
      itens: r.itens.map(paraCliente),
      total: r.total,
      itensSobAnalise: r.itensSobAnalise,
      aviso: "Valores estimados, sujeitos à análise técnica e confirmação na proposta comercial.",
    });
  }),
);

// Administração: detalhamento completo (material, tempos, custos, margem)
router.post(
  "/simular",
  somenteAdmin,
  rota(async (req, res) => {
    const { itens, urgencia } = lerItens(req.body);
    const [{ parametros }, buchas] = await Promise.all([carregarParametros(), listarBuchas()]);
    res.json({
      ...calcularCotacao(itens, parametros, urgencia),
      buchas: itens.map((it) => buchasCompativeis(it, buchas, parametros)),
    });
  }),
);

router.get(
  "/parametros",
  somenteAdmin,
  rota(async (_req, res) => {
    const atual = await carregarParametros();
    res.json({ ...atual, custoHoraMaquina: custoHoraMaquina(atual.parametros) });
  }),
);

router.put(
  "/parametros",
  somenteAdmin,
  rota(async (req, res) => {
    try {
      const parametros = await salvarParametros(req.body);
      res.json({ parametros, custoHoraMaquina: custoHoraMaquina(parametros) });
    } catch (err) {
      if (err instanceof ParametrosInvalidos) throw new HttpError(400, err.message);
      throw err;
    }
  }),
);

router.delete(
  "/parametros",
  somenteAdmin,
  rota(async (_req, res) => {
    const parametros = await restaurarPadrao();
    res.json({ parametros, custoHoraMaquina: custoHoraMaquina(parametros), padrao: true });
  }),
);

// ---------------------------------------------------------------------------------------------
// Estoque de buchas (tubos de matéria-prima)
// ---------------------------------------------------------------------------------------------

function idDe(v: unknown): number {
  const id = Number(v);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, "Bucha inválida.");
  return id;
}

router.get(
  "/buchas",
  somenteAdmin,
  rota(async (_req, res) => {
    res.json(await listarBuchas());
  }),
);

router.get(
  "/buchas/:id/pedidos",
  somenteAdmin,
  rota(async (req, res) => {
    res.json(await pedidosDaBucha(idDe(req.params.id)));
  }),
);

router.post(
  "/buchas",
  somenteAdmin,
  rota(async (req, res) => {
    res.status(201).json(await criarBucha(req.body));
  }),
);

router.put(
  "/buchas/:id",
  somenteAdmin,
  rota(async (req, res) => {
    res.json(await atualizarBucha(idDe(req.params.id), req.body));
  }),
);

router.delete(
  "/buchas/:id",
  somenteAdmin,
  rota(async (req, res) => {
    await excluirBucha(idDe(req.params.id));
    res.status(204).end();
  }),
);

export default router;
