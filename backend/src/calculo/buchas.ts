// Estoque de buchas (tubos de matéria-prima) e compatibilidade com as medidas das peças orçadas.
//
// Uma bucha atende uma peça quando, descontado o sobremetal de usinagem configurado em "tubo":
//   • Ø interno da bucha ≤ Ø interno da peça − 2 × sobremetal radial (mínimo 0: barra maciça)
//   • Ø externo da bucha ≥ Ø externo da peça + 2 × sobremetal radial
//   • comprimento da bucha ≥ altura da peça + 2 × sobremetal axial + largura de corte (rende ≥ 1 peça)
//   • material igual ao do item (se o item não tem material cadastrado, todas as buchas são avaliadas)
import { pool, todos, um, type Executor } from "../db.ts";
import { HttpError, obj, txt } from "../util.ts";
import type { ParametrosCalculo } from "./parametros.ts";

export interface Bucha {
  id: number;
  material: string;
  dInternoMm: number;
  dExternoMm: number;
  comprimentoMm: number;
  quantidade: number;
  observacao: string | null;
  atualizadoEm: string;
  /** Pedidos (cotações concluídas, não estornadas) produzidos com esta bucha. Só vem na listagem. */
  pedidos?: number;
}

interface LinhaBucha {
  id: number;
  material: string;
  d_interno_mm: number;
  d_externo_mm: number;
  comprimento_mm: number;
  quantidade: number;
  observacao: string | null;
  atualizado_em: string;
  pedidos?: number;
}

const deLinha = (l: LinhaBucha): Bucha => ({
  id: l.id,
  material: l.material,
  dInternoMm: l.d_interno_mm,
  dExternoMm: l.d_externo_mm,
  comprimentoMm: l.comprimento_mm,
  quantidade: l.quantidade,
  observacao: l.observacao,
  atualizadoEm: l.atualizado_em,
  ...(l.pedidos !== undefined && { pedidos: Number(l.pedidos) }),
});

const MM_POR_POL = 25.4;
const r2 = (v: number) => Math.round(v * 100) / 100;
const areaAnel = (de: number, di: number) => (Math.PI / 4) * (de * de - di * di);
const normalizar = (s: unknown) => txt(s).toLowerCase().replace(/\s+/g, " ");

function numero(v: unknown): number {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
}

// ---------------------------------------------------------------------------------------------
// Cadastro
// ---------------------------------------------------------------------------------------------

function validar(entrada: unknown) {
  const b = obj(entrada);
  const material = txt(b.material, 200);
  if (!material) throw new HttpError(400, "Informe o material da bucha.");
  const di = numero(b.dInternoMm);
  const de = numero(b.dExternoMm);
  const comp = numero(b.comprimentoMm);
  const qtd = b.quantidade === undefined || b.quantidade === "" ? 1 : numero(b.quantidade);
  if (!(di >= 0 && di < 5000)) throw new HttpError(400, "Ø interno da bucha inválido (mm).");
  if (!(de > 0 && de <= 5000)) throw new HttpError(400, "Ø externo da bucha inválido (mm).");
  if (de <= di) throw new HttpError(400, "O Ø externo da bucha deve ser maior que o Ø interno.");
  if (!(comp > 0 && comp <= 100000)) throw new HttpError(400, "Comprimento da bucha inválido (mm).");
  if (!(Number.isInteger(qtd) && qtd >= 0 && qtd <= 1_000_000)) throw new HttpError(400, "Quantidade em estoque inválida.");
  return { material, di, de, comp, qtd, observacao: txt(b.observacao, 500) || null };
}

const COLUNAS = "id, material, d_interno_mm, d_externo_mm, comprimento_mm, quantidade, observacao, atualizado_em";

export async function listarBuchas(): Promise<Bucha[]> {
  const linhas = await todos<LinhaBucha>(
    `SELECT ${COLUNAS},
            (SELECT count(DISTINCT cb.cotacao_id)::int FROM cotacao_baixas cb
              WHERE cb.bucha_id = buchas.id AND cb.estornado_em IS NULL) AS pedidos
       FROM buchas ORDER BY material, d_interno_mm, d_externo_mm, comprimento_mm, id`,
  );
  return linhas.map(deLinha);
}

/** Pedido que usou uma bucha: cada baixa de estoque (não estornada) feita ao concluir uma cotação. */
export interface PedidoDaBucha {
  baixaId: number;
  cotacaoId: number;
  protocolo: string;
  empresa: string;
  status: string;
  concluidoEm: string | null;
  baixadoEm: string;
  buchasCortadas: number;
  item: {
    ordem: number;
    perfil: string;
    dInterno: string;
    dExterno: string;
    altura: string;
    unidade: string;
    quantidade: number;
  } | null;
}

export async function pedidosDaBucha(id: number): Promise<PedidoDaBucha[]> {
  const existe = await um<{ id: number }>("SELECT id FROM buchas WHERE id = $1", [id]);
  if (!existe) throw new HttpError(404, "Bucha não encontrada.");
  const linhas = await todos<{
    baixa_id: number;
    cotacao_id: number;
    protocolo: string;
    empresa: string;
    status: string;
    concluido_em: string | null;
    criado_em: string;
    quantidade: number;
    ordem: number | null;
    perfil: string | null;
    d_interno: string | null;
    d_externo: string | null;
    altura: string | null;
    unidade: string | null;
    item_quantidade: number | null;
  }>(
    `SELECT cb.id AS baixa_id, c.id AS cotacao_id, c.protocolo, c.empresa, c.status, c.concluido_em,
            cb.criado_em, cb.quantidade,
            i.ordem, i.perfil, i.d_interno, i.d_externo, i.altura, i.unidade, i.quantidade AS item_quantidade
       FROM cotacao_baixas cb
       JOIN cotacoes c ON c.id = cb.cotacao_id
       LEFT JOIN cotacao_itens i ON i.id = cb.item_id
      WHERE cb.bucha_id = $1 AND cb.estornado_em IS NULL
      ORDER BY cb.criado_em DESC, cb.id DESC`,
    [id],
  );
  return linhas.map((l) => ({
    baixaId: l.baixa_id,
    cotacaoId: l.cotacao_id,
    protocolo: l.protocolo,
    empresa: l.empresa,
    status: l.status,
    concluidoEm: l.concluido_em,
    baixadoEm: l.criado_em,
    buchasCortadas: l.quantidade,
    item:
      l.ordem == null
        ? null
        : {
            ordem: l.ordem,
            perfil: l.perfil ?? "",
            dInterno: l.d_interno ?? "",
            dExterno: l.d_externo ?? "",
            altura: l.altura ?? "",
            unidade: l.unidade ?? "mm",
            quantidade: l.item_quantidade ?? 0,
          },
  }));
}

export async function criarBucha(entrada: unknown): Promise<Bucha> {
  const v = validar(entrada);
  const l = await um<LinhaBucha>(
    `INSERT INTO buchas (material, d_interno_mm, d_externo_mm, comprimento_mm, quantidade, observacao)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUNAS}`,
    [v.material, v.di, v.de, v.comp, v.qtd, v.observacao],
  );
  return deLinha(l!);
}

export async function atualizarBucha(id: number, entrada: unknown): Promise<Bucha> {
  const v = validar(entrada);
  const l = await um<LinhaBucha>(
    `UPDATE buchas
        SET material = $2, d_interno_mm = $3, d_externo_mm = $4, comprimento_mm = $5, quantidade = $6,
            observacao = $7, atualizado_em = now()
      WHERE id = $1 RETURNING ${COLUNAS}`,
    [id, v.material, v.di, v.de, v.comp, v.qtd, v.observacao],
  );
  if (!l) throw new HttpError(404, "Bucha não encontrada.");
  return deLinha(l);
}

export async function excluirBucha(id: number): Promise<void> {
  const r = await pool.query("DELETE FROM buchas WHERE id = $1", [id]);
  if (!r.rowCount) throw new HttpError(404, "Bucha não encontrada.");
}

// ---------------------------------------------------------------------------------------------
// Compatibilidade
// ---------------------------------------------------------------------------------------------

export interface PecaBucha {
  din?: unknown;
  dout?: unknown;
  h?: unknown;
  unit?: unknown;
  material?: unknown;
  quantity?: unknown;
}

export interface OpcaoBucha {
  id: number;
  material: string;
  dInternoMm: number;
  dExternoMm: number;
  comprimentoMm: number;
  estoque: number;
  observacao: string | null;
  /** Material sobrando por lado, além da peça (mm). */
  sobraInternaMm: number;
  sobraExternaMm: number;
  /** Quantas peças saem de uma bucha (pelo comprimento). */
  pecasPorBucha: number;
  /** Peças possíveis com todo o estoque desta medida. */
  pecasEmEstoque: number;
  /** Buchas necessárias para o lote inteiro. */
  buchasNecessarias: number;
  atendeLote: boolean;
  /** Área da seção da peça / área da seção da bucha (%). */
  aproveitamentoPct: number;
  /** Sobras que voltam ao estoque como retalho se o lote for feito nesta bucha (ver planoDeCorte). */
  retalhos: { comprimentoMm: number; quantidade: number }[];
}

export interface CompatibilidadeBuchas {
  status: "ok" | "sem_medidas";
  motivo?: string;
  quantidade: number;
  /** Material usado no filtro (null = item sem material cadastrado: todas as buchas avaliadas). */
  material: string | null;
  necessario?: { dInternoMaxMm: number; dExternoMinMm: number; comprimentoPorPecaMm: number };
  opcoes: OpcaoBucha[];
  /** Buchas que serviriam pela medida, mas de outro material (só quando o item tem material definido). */
  outrosMateriais: number;
}

export function buchasCompativeis(peca: PecaBucha, buchas: Bucha[], p: ParametrosCalculo): CompatibilidadeBuchas {
  const quantidade = Math.max(1, Math.floor(numero(peca.quantity)) || 1);
  const fator = peca.unit === "pol" ? MM_POR_POL : 1;
  const din = numero(peca.din) * fator;
  const dout = numero(peca.dout) * fator;
  const h = numero(peca.h) * fator;
  const materialItem = normalizar(peca.material);
  const cadastrado = p.materiais.find((m) => normalizar(m.nome) === materialItem);
  const base = { quantidade, material: cadastrado?.nome ?? null, opcoes: [], outrosMateriais: 0 };

  if (![din, dout, h].every((v) => v > 0) || dout <= din) {
    return { ...base, status: "sem_medidas", motivo: "Medidas da peça incompletas ou inválidas." };
  }

  const t = p.tubo;
  const diMax = Math.max(0, din - 2 * t.sobremetalRadialMm);
  const deMin = dout + 2 * t.sobremetalRadialMm;
  const compPeca = h + 2 * t.sobremetalAxialMm + p.maquina.larguraCorteMm;
  const areaPeca = areaAnel(dout, din);

  const servem = buchas.filter((b) => b.dInternoMm <= diMax + 1e-9 && b.dExternoMm >= deMin - 1e-9 && b.comprimentoMm >= compPeca - 1e-9);
  const doMaterial = cadastrado ? servem.filter((b) => normalizar(b.material) === materialItem) : servem;

  const opcoes = doMaterial
    .map((b): OpcaoBucha => {
      const pecasPorBucha = Math.floor((b.comprimentoMm + 1e-9) / compPeca);
      const plano = planoDeCorte(b.comprimentoMm, compPeca, quantidade, retalhoMinimoMm(p));
      const pecasEmEstoque = pecasPorBucha * b.quantidade;
      return {
        id: b.id,
        material: b.material,
        dInternoMm: b.dInternoMm,
        dExternoMm: b.dExternoMm,
        comprimentoMm: b.comprimentoMm,
        estoque: b.quantidade,
        observacao: b.observacao,
        sobraInternaMm: r2((din - b.dInternoMm) / 2),
        sobraExternaMm: r2((b.dExternoMm - dout) / 2),
        pecasPorBucha,
        pecasEmEstoque,
        buchasNecessarias: plano.buchasCortadas,
        atendeLote: pecasEmEstoque >= quantidade,
        aproveitamentoPct: r2((areaPeca / areaAnel(b.dExternoMm, b.dInternoMm)) * 100),
        retalhos: plano.retalhos,
      };
    })
    // Primeiro as que têm estoque, depois a de menor desperdício de material.
    .sort((a, b) => Number(b.estoque > 0) - Number(a.estoque > 0) || b.aproveitamentoPct - a.aproveitamentoPct);

  return {
    ...base,
    status: "ok",
    necessario: { dInternoMaxMm: r2(diMax), dExternoMinMm: r2(deMin), comprimentoPorPecaMm: r2(compPeca) },
    opcoes,
    outrosMateriais: servem.length - doMaterial.length,
  };
}

/** Item que não tem bucha suficiente no estoque para o lote inteiro. */
export interface FaltaMaterial {
  ordem: number;
  descricao: string;
}

/**
 * Itens de um orçamento que o estoque ATUAL não atende. Os itens disputam o mesmo estoque: cada um
 * reserva (na simulação) as buchas da melhor opção que ainda cobre o lote, e o seguinte vê o que sobrou.
 * Itens sem medidas válidas (análise técnica) não entram: não dá para saber de qual bucha precisam.
 */
export function faltaDeMaterial(itens: { ordem: number; peca: PecaBucha }[], buchas: Bucha[], p: ParametrosCalculo): FaltaMaterial[] {
  const restante = new Map(buchas.map((b) => [b.id, b.quantidade]));
  const faltas: FaltaMaterial[] = [];
  for (const { ordem, peca } of itens) {
    const compat = buchasCompativeis(peca, buchas, p);
    if (compat.status !== "ok") continue;
    const escolhida = compat.opcoes.find((o) => (restante.get(o.id) ?? 0) * o.pecasPorBucha >= compat.quantidade);
    if (escolhida) {
      restante.set(escolhida.id, (restante.get(escolhida.id) ?? 0) - escolhida.buchasNecessarias);
      continue;
    }
    const n = compat.necessario!;
    faltas.push({
      ordem,
      descricao:
        `${compat.material ?? "material a definir"} com Ø int. ≤ ${n.dInternoMaxMm} mm, Ø ext. ≥ ${n.dExternoMinMm} mm ` +
        `para ${compat.quantidade} pç(s)`,
    });
  }
  return faltas;
}

// ---------------------------------------------------------------------------------------------
// Movimentação de estoque (conclusão do orçamento)
// ---------------------------------------------------------------------------------------------
//
// Uma peça consome só o comprimento dela (altura + 2 × sobremetal axial + largura de corte), não a
// bucha inteira. Cada bucha cortada sai do estoque e o que sobra volta como RETALHO: uma bucha do mesmo
// material e diâmetros, com o comprimento restante (somado a uma linha de mesma medida, se existir).
// O estorno desfaz as duas coisas: tira os retalhos gerados e devolve as buchas originais.

/** Item da cotação a baixar, com a bucha escolhida (null = não baixar estoque para este item). */
export interface BaixaItem {
  itemId: number;
  ordem: number;
  peca: PecaBucha;
  buchaId: number | null;
}

/** Retalho gerado por uma baixa: linha de `buchas` que recebeu `quantidade` unidades. */
export interface RetalhoGerado {
  buchaId: number;
  comprimentoMm: number;
  quantidade: number;
}

const descricaoBucha = (b: Pick<Bucha, "material" | "dInternoMm" | "dExternoMm" | "comprimentoMm">) =>
  `${b.material} Ø${b.dInternoMm} × Ø${b.dExternoMm} × ${b.comprimentoMm} mm`;

/** Menor retalho que vale guardar: ainda rende uma peça de 1 mm de altura. Abaixo disso é cavaco. */
export const retalhoMinimoMm = (p: ParametrosCalculo) => r2(2 * p.tubo.sobremetalAxialMm + p.maquina.larguraCorteMm + 1);

/**
 * Plano de corte de um lote numa medida de bucha: quantas buchas são cortadas e os retalhos
 * (comprimento → quantidade) que voltam ao estoque. Buchas cheias rendem `pecasPorBucha` peças;
 * a última, se o lote não fechar, rende só o resto.
 */
export function planoDeCorte(comprimentoBuchaMm: number, comprimentoPorPecaMm: number, quantidade: number, minimoMm: number) {
  const porBucha = Math.floor((comprimentoBuchaMm + 1e-9) / comprimentoPorPecaMm);
  const cheias = Math.floor(quantidade / porBucha);
  const resto = quantidade % porBucha;
  const retalhos = new Map<number, number>();
  const somar = (comp: number, n: number) => {
    const c = r2(comp);
    if (n > 0 && c >= minimoMm) retalhos.set(c, (retalhos.get(c) ?? 0) + n);
  };
  somar(comprimentoBuchaMm - porBucha * comprimentoPorPecaMm, cheias);
  if (resto) somar(comprimentoBuchaMm - resto * comprimentoPorPecaMm, 1);
  return { buchasCortadas: cheias + (resto ? 1 : 0), retalhos: [...retalhos].map(([comprimentoMm, quantidade]) => ({ comprimentoMm, quantidade })) };
}

/**
 * Baixa do estoque as buchas cortadas de cada item, devolve os retalhos e registra a movimentação
 * em cotacao_baixas. Roda dentro da transação da conclusão: qualquer erro (bucha incompatível ou
 * sem estoque) desfaz tudo.
 */
export async function baixarEstoque(
  ex: Executor,
  cotacao: { id: number; protocolo: string },
  itens: BaixaItem[],
  p: ParametrosCalculo,
): Promise<void> {
  for (const it of itens) {
    if (it.buchaId == null) continue;
    // FOR UPDATE: outra conclusão simultânea usando a mesma bucha espera esta terminar.
    const l = await um<LinhaBucha>(`SELECT ${COLUNAS} FROM buchas WHERE id = $1 FOR UPDATE`, [it.buchaId], ex);
    if (!l) throw new HttpError(404, `Item ${it.ordem}: bucha não encontrada no estoque.`);
    const bucha = deLinha(l);
    const opcao = buchasCompativeis(it.peca, [bucha], p).opcoes[0];
    if (!opcao) throw new HttpError(400, `Item ${it.ordem}: a bucha ${descricaoBucha(bucha)} não atende as medidas/material da peça.`);
    const plano = { buchasCortadas: opcao.buchasNecessarias, retalhos: opcao.retalhos };
    if (bucha.quantidade < plano.buchasCortadas) {
      throw new HttpError(
        409,
        `Item ${it.ordem}: estoque insuficiente da bucha ${descricaoBucha(bucha)} (precisa ${plano.buchasCortadas}, há ${bucha.quantidade}).`,
      );
    }
    await ex.query("UPDATE buchas SET quantidade = quantidade - $2, atualizado_em = now() WHERE id = $1", [bucha.id, plano.buchasCortadas]);

    const gerados: RetalhoGerado[] = [];
    for (const r of plano.retalhos) {
      // Junta com uma linha de mesma medida, se houver; senão cadastra o retalho.
      const mesma = await um<{ id: number }>(
        `SELECT id FROM buchas
          WHERE material = $1 AND abs(d_interno_mm - $2) < 0.005 AND abs(d_externo_mm - $3) < 0.005 AND abs(comprimento_mm - $4) < 0.005
          ORDER BY id LIMIT 1 FOR UPDATE`,
        [bucha.material, bucha.dInternoMm, bucha.dExternoMm, r.comprimentoMm],
        ex,
      );
      let id: number;
      if (mesma) {
        await ex.query("UPDATE buchas SET quantidade = quantidade + $2, atualizado_em = now() WHERE id = $1", [mesma.id, r.quantidade]);
        id = mesma.id;
      } else {
        const nova = await um<{ id: number }>(
          `INSERT INTO buchas (material, d_interno_mm, d_externo_mm, comprimento_mm, quantidade, observacao)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
          [bucha.material, bucha.dInternoMm, bucha.dExternoMm, r.comprimentoMm, r.quantidade, `Retalho de ${cotacao.protocolo}`],
          ex,
        );
        id = nova!.id;
      }
      gerados.push({ buchaId: id, comprimentoMm: r.comprimentoMm, quantidade: r.quantidade });
    }

    await ex.query(
      `INSERT INTO cotacao_baixas (cotacao_id, item_id, bucha_id, bucha_descricao, quantidade, retalhos)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [cotacao.id, it.itemId, bucha.id, descricaoBucha(bucha), plano.buchasCortadas, JSON.stringify(gerados)],
    );
  }
}

/**
 * Desfaz as baixas ainda ativas da cotação: tira do estoque os retalhos gerados e devolve as
 * buchas cortadas. Se um retalho já foi consumido por outra cotação, recusa (nada é alterado).
 */
export async function estornarEstoque(ex: Executor, cotacaoId: number): Promise<void> {
  const baixas = await todos<{ id: number; bucha_id: number | null; quantidade: number; retalhos: RetalhoGerado[] }>(
    "SELECT id, bucha_id, quantidade, retalhos FROM cotacao_baixas WHERE cotacao_id = $1 AND estornado_em IS NULL ORDER BY id FOR UPDATE",
    [cotacaoId],
    ex,
  );
  for (const b of baixas) {
    for (const r of b.retalhos ?? []) {
      const linha = await um<{ quantidade: number; material: string; d_interno_mm: number; d_externo_mm: number; comprimento_mm: number }>(
        "SELECT quantidade, material, d_interno_mm, d_externo_mm, comprimento_mm FROM buchas WHERE id = $1 FOR UPDATE",
        [r.buchaId],
        ex,
      );
      if (!linha) continue; // retalho excluído do cadastro: não há o que tirar.
      if (linha.quantidade < r.quantidade) {
        const desc = descricaoBucha({
          material: linha.material,
          dInternoMm: linha.d_interno_mm,
          dExternoMm: linha.d_externo_mm,
          comprimentoMm: linha.comprimento_mm,
        });
        throw new HttpError(
          409,
          `Não dá para estornar: o retalho ${desc} gerado por esta cotação já foi usado (há ${linha.quantidade}, precisa ${r.quantidade}). Ajuste o estoque manualmente.`,
        );
      }
      await ex.query("UPDATE buchas SET quantidade = quantidade - $2, atualizado_em = now() WHERE id = $1", [r.buchaId, r.quantidade]);
      // Retalho zerado que nenhuma baixa ativa usa: sai do cadastro em vez de ficar como linha vazia.
      await ex.query(
        `DELETE FROM buchas b
          WHERE b.id = $1 AND b.quantidade = 0 AND b.observacao LIKE 'Retalho de %'
            AND NOT EXISTS (SELECT 1 FROM cotacao_baixas x WHERE x.bucha_id = b.id AND x.estornado_em IS NULL)`,
        [r.buchaId],
      );
    }
    // Bucha excluída do cadastro depois da baixa (bucha_id NULL): não há onde devolver; só marca o estorno.
    if (b.bucha_id != null) {
      await ex.query("UPDATE buchas SET quantidade = quantidade + $2, atualizado_em = now() WHERE id = $1", [b.bucha_id, b.quantidade]);
    }
    await ex.query("UPDATE cotacao_baixas SET estornado_em = now() WHERE id = $1", [b.id]);
  }
}
