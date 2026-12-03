// Motor de cálculo: custo de material + custo de operação da CNC → preço de venda.
import type { MaterialCalculo, ParametrosCalculo, PerfilCalculo } from "./parametros.ts";

export interface ItemEntrada {
  profile?: unknown;
  material?: unknown;
  din?: unknown;
  dout?: unknown;
  h?: unknown;
  unit?: unknown;
  quantity?: unknown;
}

export type StatusCalculo = "calculado" | "sob_analise";

/** Detalhamento completo (somente equipe interna). */
export interface DetalheCalculo {
  status: StatusCalculo;
  motivo?: string;
  observacoes: string[];
  quantidade: number;
  dimensoesMm?: { dInterno: number; dExterno: number; altura: number };
  material?: string;
  perfil?: string;
  tubo?: {
    diametroInternoMm: number;
    diametroExternoMm: number;
    comprimentoPorPecaMm: number;
    comprimentoTotalMm: number;
    massaPorPecaKg: number;
  };
  volumes?: { blankCm3: number; pecaCm3: number; removidoCm3: number };
  tempos?: {
    usinagemMinPorPeca: number;
    efetivoMinPorPeca: number;
    setupMinLote: number;
    totalLoteMin: number;
  };
  custoHoraMaquina?: number;
  porPeca?: {
    material: number;
    operacao: number;
    setup: number;
    custoDireto: number;
    custosIndiretos: number;
    custoTotal: number;
    margem: number;
    impostos: number;
    urgencia: number;
    precoUnitario: number;
  };
  lote?: {
    custoMaterial: number;
    custoOperacao: number;
    custoTotal: number;
    precoTotal: number;
    minimoAplicado: boolean;
  };
}

/** O que o cliente vê. */
export interface EstimativaCliente {
  status: StatusCalculo;
  precoUnitario: number | null;
  precoTotal: number | null;
  observacao?: string;
}

const MM_POR_POL = 25.4;
const r2 = (v: number) => Math.round(v * 100) / 100;
const r4 = (v: number) => Math.round(v * 10000) / 10000;
const areaAnel = (de: number, di: number) => (Math.PI / 4) * (de * de - di * di);

function numero(v: unknown): number {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
}

export function custoHoraMaquina(p: ParametrosCalculo): number {
  const m = p.maquina;
  return m.depreciacaoHora + m.operadorHora + m.manutencaoHora + m.ferramentasHora + m.potenciaKw * m.precoKwh;
}

function sobAnalise(quantidade: number, motivo: string, observacoes: string[] = []): DetalheCalculo {
  return { status: "sob_analise", motivo, observacoes, quantidade };
}

export function calcularItem(item: ItemEntrada, p: ParametrosCalculo, urgencia: string): DetalheCalculo {
  const quantidade = Math.max(1, Math.floor(numero(item.quantity)) || 1);
  const observacoes: string[] = [];

  // 1) Dimensões em mm
  const fator = item.unit === "pol" ? MM_POR_POL : 1;
  const din = numero(item.din) * fator;
  const dout = numero(item.dout) * fator;
  const h = numero(item.h) * fator;
  if (![din, dout, h].every((v) => v > 0)) {
    return sobAnalise(quantidade, "Dimensões não informadas: a equipe técnica fará o cálculo.");
  }
  if (dout <= din) return sobAnalise(quantidade, "Diâmetro externo deve ser maior que o interno: será revisado.");

  const m = p.maquina;
  if (din < m.diametroMinMm || dout > m.diametroMaxMm || h > m.alturaMaxMm) {
    return sobAnalise(quantidade, "Medidas fora da faixa padrão da máquina: requer análise técnica.");
  }

  // 2) Material e perfil
  let material: MaterialCalculo | undefined = p.materiais.find((x) => x.nome === item.material);
  if (!material) {
    material = p.materiais.find((x) => x.nome === p.comercial.materialReferencia);
    if (!material) return sobAnalise(quantidade, "Material de referência não cadastrado.");
    observacoes.push(`Material a definir: estimado com ${material.nome}.`);
  }
  let perfil: PerfilCalculo | undefined = p.perfis.find((x) => x.nome === item.profile);
  if (!perfil) {
    perfil = p.perfilPadrao;
    observacoes.push("Perfil não cadastrado: usados fatores padrão.");
  }

  // 3) Tubo (blank) de matéria-prima: medidas da peça + sobremetal, arredondadas ao passo do estoque
  const t = p.tubo;
  const passo = t.passoDiametroMm;
  const tuboDi = Math.max(0, Math.floor((din - 2 * t.sobremetalRadialMm) / passo) * passo);
  const tuboDe = Math.ceil((dout + 2 * t.sobremetalRadialMm) / passo) * passo;
  if (tuboDe > m.diametroMaxMm) {
    return sobAnalise(quantidade, "Tubo necessário excede a capacidade da máquina: requer análise técnica.");
  }
  const comprimentoPeca = h + 2 * t.sobremetalAxialMm + m.larguraCorteMm;

  // 4) Volumes (mm³ → cm³) e massa
  const volBlank = (areaAnel(tuboDe, tuboDi) * comprimentoPeca) / 1000;
  const volPeca = ((areaAnel(dout, din) * h) / 1000) * perfil.fatorSecao;
  const volRemovido = Math.max(0, volBlank - volPeca);
  const massaKg = (volBlank * material.densidade) / 1000;

  // 5) Custo de material por peça (com perdas)
  const custoMaterial = massaKg * material.precoKg * (1 + material.perdaPct / 100);

  // 6) Tempo e custo de operação
  const usinagemMin =
    (volRemovido / material.taxaRemocao) * perfil.fatorComplexidade + m.manuseioMinPorPeca + perfil.tempoExtraMin;
  const efetivoMin = usinagemMin / (m.eficienciaPct / 100);
  const hora = custoHoraMaquina(p);
  const custoOperacao = (efetivoMin / 60) * hora;
  const custoSetup = (m.setupMin / 60) * hora / quantidade;

  // 7) Formação de preço
  const c = p.comercial;
  const custoDireto = custoMaterial + custoOperacao + custoSetup;
  const indiretos = custoDireto * (c.custosIndiretosPct / 100);
  const custoTotal = custoDireto + indiretos;
  const comMargem = custoTotal * (1 + c.margemPct / 100);
  const semUrgencia = comMargem / (1 - c.impostosPct / 100);
  const fatorUrgencia = c.urgencia[urgencia] ?? 1;
  let precoUnitario = semUrgencia * fatorUrgencia;

  let precoTotal = precoUnitario * quantidade;
  const minimoAplicado = precoTotal < c.valorMinimoItem;
  if (minimoAplicado) {
    precoTotal = c.valorMinimoItem;
    precoUnitario = precoTotal / quantidade;
    observacoes.push(`Valor mínimo por item aplicado (R$ ${c.valorMinimoItem.toFixed(2)}).`);
  }

  return {
    status: "calculado",
    observacoes,
    quantidade,
    dimensoesMm: { dInterno: r2(din), dExterno: r2(dout), altura: r2(h) },
    material: material.nome,
    perfil: perfil.nome,
    tubo: {
      diametroInternoMm: r2(tuboDi),
      diametroExternoMm: r2(tuboDe),
      comprimentoPorPecaMm: r2(comprimentoPeca),
      comprimentoTotalMm: r2(comprimentoPeca * quantidade),
      massaPorPecaKg: r4(massaKg),
    },
    volumes: { blankCm3: r2(volBlank), pecaCm3: r2(volPeca), removidoCm3: r2(volRemovido) },
    tempos: {
      usinagemMinPorPeca: r2(usinagemMin),
      efetivoMinPorPeca: r2(efetivoMin),
      setupMinLote: m.setupMin,
      totalLoteMin: r2(efetivoMin * quantidade + m.setupMin),
    },
    custoHoraMaquina: r2(hora),
    porPeca: {
      material: r2(custoMaterial),
      operacao: r2(custoOperacao),
      setup: r2(custoSetup),
      custoDireto: r2(custoDireto),
      custosIndiretos: r2(indiretos),
      custoTotal: r2(custoTotal),
      margem: r2(comMargem - custoTotal),
      impostos: r2(semUrgencia - comMargem),
      urgencia: r2(semUrgencia * (fatorUrgencia - 1)),
      precoUnitario: r2(precoUnitario),
    },
    lote: {
      custoMaterial: r2(custoMaterial * quantidade),
      custoOperacao: r2((custoOperacao + custoSetup) * quantidade),
      custoTotal: r2(custoTotal * quantidade),
      precoTotal: r2(precoTotal),
      minimoAplicado,
    },
  };
}

export function calcularCotacao(itens: ItemEntrada[], p: ParametrosCalculo, urgencia: string) {
  const detalhes = itens.map((it) => calcularItem(it, p, urgencia));
  const calculados = detalhes.filter((d) => d.status === "calculado");
  return {
    itens: detalhes,
    total: r2(calculados.reduce((s, d) => s + (d.lote?.precoTotal ?? 0), 0)),
    custoTotal: r2(calculados.reduce((s, d) => s + (d.lote?.custoTotal ?? 0), 0)),
    itensSobAnalise: detalhes.length - calculados.length,
  };
}

/** Reduz o detalhamento ao que pode ser mostrado ao cliente. */
export function paraCliente(d: DetalheCalculo): EstimativaCliente {
  if (d.status !== "calculado" || !d.lote || !d.porPeca) {
    return { status: "sob_analise", precoUnitario: null, precoTotal: null, observacao: d.motivo };
  }
  const material = d.observacoes.find((o) => o.startsWith("Material a definir"));
  return {
    status: "calculado",
    precoUnitario: d.porPeca.precoUnitario,
    precoTotal: d.lote.precoTotal,
    ...(material ? { observacao: material } : {}),
  };
}
