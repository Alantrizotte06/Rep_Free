// Estoque de buchas (tubos de matéria-prima) e compatibilidade com as medidas das peças orçadas.
//
// Uma bucha atende uma peça quando, descontado o sobremetal de usinagem configurado em "tubo":
//   • Ø interno da bucha ≤ Ø interno da peça − 2 × sobremetal radial (mínimo 0: barra maciça)
//   • Ø externo da bucha ≥ Ø externo da peça + 2 × sobremetal radial
//   • comprimento da bucha ≥ altura da peça + 2 × sobremetal axial + largura de corte (rende ≥ 1 peça)
//   • material igual ao do item (se o item não tem material cadastrado, todas as buchas são avaliadas)
import { pool, todos, um } from "../db.ts";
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
    `SELECT ${COLUNAS} FROM buchas ORDER BY material, d_interno_mm, d_externo_mm, comprimento_mm, id`,
  );
  return linhas.map(deLinha);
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
        buchasNecessarias: Math.ceil(quantidade / pecasPorBucha),
        atendeLote: pecasEmEstoque >= quantidade,
        aproveitamentoPct: r2((areaPeca / areaAnel(b.dExternoMm, b.dInternoMm)) * 100),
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
