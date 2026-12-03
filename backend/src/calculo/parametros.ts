// Parâmetros do cálculo de custo/preço de vedações usinadas na CNC (linha SKF SEAL JET).
// ATENÇÃO: os valores padrão abaixo são EXEMPLOS de mercado para a operação começar a funcionar.
// Ajuste-os com os números reais da empresa no painel /admin/calculo (gravados no banco).

export interface MaterialCalculo {
  /** Texto exato da opção de material na página de Orçamento. */
  nome: string;
  /** Densidade do composto (g/cm³). */
  densidade: number;
  /** Preço do tubo/bucha de matéria-prima (R$/kg). */
  precoKg: number;
  /** Taxa de remoção de material na usinagem (cm³/min). */
  taxaRemocao: number;
  /** Perda de material: ponta de tubo, refugo, peças de ajuste (%). */
  perdaPct: number;
}

export interface PerfilCalculo {
  /** Nome do perfil como aparece na página de Orçamento. */
  nome: string;
  /** Fração da seção retangular (d×D×L) ocupada pelo perfil acabado (0–1). */
  fatorSecao: number;
  /** Multiplicador do tempo de usinagem pela complexidade do perfil. */
  fatorComplexidade: number;
  /** Tempo adicional por peça (min): ex. montagem de mola, anel anti-extrusão. */
  tempoExtraMin: number;
}

export interface MaquinaCalculo {
  modelo: string;
  /** Faixa de usinagem da máquina (mm). Fora dela o item vai para análise técnica. */
  diametroMinMm: number;
  diametroMaxMm: number;
  alturaMaxMm: number;
  /** Composição do custo da hora-máquina (R$/h). */
  depreciacaoHora: number;
  operadorHora: number;
  manutencaoHora: number;
  ferramentasHora: number;
  potenciaKw: number;
  precoKwh: number;
  /** Eficiência real da máquina: paradas, troca de tubo, medição (%). */
  eficienciaPct: number;
  /** Setup por item/lote: programação no software, fixação do tubo, 1ª peça (min). */
  setupMin: number;
  /** Carga/descarga e conferência por peça (min). */
  manuseioMinPorPeca: number;
  /** Largura da ferramenta de corte/sangria (mm). */
  larguraCorteMm: number;
}

export interface TuboCalculo {
  /** Sobremetal por lado no diâmetro (mm). */
  sobremetalRadialMm: number;
  /** Sobremetal por face na altura (mm). */
  sobremetalAxialMm: number;
  /** Os tubos em estoque variam de tanto em tanto mm no diâmetro. */
  passoDiametroMm: number;
}

export interface ComercialCalculo {
  /** Custos indiretos (administração, aluguel, frete interno) sobre o custo direto (%). */
  custosIndiretosPct: number;
  margemPct: number;
  /** Impostos sobre o preço de venda (%). */
  impostosPct: number;
  /** Valor mínimo cobrado por item/linha da cotação (R$). */
  valorMinimoItem: number;
  /** Multiplicador do preço por regime de urgência (chave = texto da opção). */
  urgencia: Record<string, number>;
  /** Material usado para estimar quando o cliente não sabe o material. */
  materialReferencia: string;
}

export interface ParametrosCalculo {
  maquina: MaquinaCalculo;
  tubo: TuboCalculo;
  comercial: ComercialCalculo;
  materiais: MaterialCalculo[];
  perfis: PerfilCalculo[];
  /** Perfil usado quando o nome recebido não está cadastrado. */
  perfilPadrao: PerfilCalculo;
}

export const PARAMETROS_PADRAO: ParametrosCalculo = {
  maquina: {
    modelo: "SKF SEAL JET (valores de exemplo)",
    diametroMinMm: 5,
    diametroMaxMm: 500,
    alturaMaxMm: 100,
    depreciacaoHora: 45,
    operadorHora: 40,
    manutencaoHora: 10,
    ferramentasHora: 8,
    potenciaKw: 5,
    precoKwh: 0.9,
    eficienciaPct: 85,
    setupMin: 15,
    manuseioMinPorPeca: 0.75,
    larguraCorteMm: 2,
  },
  tubo: {
    sobremetalRadialMm: 1,
    sobremetalAxialMm: 0.5,
    passoDiametroMm: 5,
  },
  comercial: {
    custosIndiretosPct: 20,
    margemPct: 35,
    impostosPct: 15,
    valorMinimoItem: 80,
    urgencia: { "Padrão": 1, "Projeto": 1, "Linha Parada (Urgente)": 1.4 },
    materialReferencia: "PU H-ECOPUR (Verde Hidráulico)",
  },
  materiais: [
    { nome: "PU H-ECOPUR (Verde Hidráulico)", densidade: 1.2, precoKg: 180, taxaRemocao: 8, perdaPct: 10 },
    { nome: "NBR Nitrílica 70/90 Shore A", densidade: 1.3, precoKg: 120, taxaRemocao: 6, perdaPct: 12 },
    { nome: "FKM Viton® Alta Temperatura", densidade: 1.9, precoKg: 600, taxaRemocao: 5, perdaPct: 12 },
    { nome: "PTFE + 15% Bronze / Carbono", densidade: 2.3, precoKg: 250, taxaRemocao: 10, perdaPct: 8 },
    { nome: "Silicone VMQ Grau Farmacêutico", densidade: 1.15, precoKg: 220, taxaRemocao: 5, perdaPct: 15 },
  ],
  perfis: [
    { nome: "Perfil S01-R", fatorSecao: 0.7, fatorComplexidade: 1.2, tempoExtraMin: 0 },
    { nome: "Perfil K01-P", fatorSecao: 0.75, fatorComplexidade: 1.2, tempoExtraMin: 0 },
    { nome: "Perfil A01-A", fatorSecao: 0.6, fatorComplexidade: 1.1, tempoExtraMin: 0 },
    { nome: "Perfil R01-R", fatorSecao: 0.55, fatorComplexidade: 1.4, tempoExtraMin: 0.5 },
    { nome: "O-Ring + Back-up", fatorSecao: 0.8, fatorComplexidade: 1.0, tempoExtraMin: 0.3 },
    { nome: "Perfil F01-G", fatorSecao: 0.95, fatorComplexidade: 0.8, tempoExtraMin: 0 },
  ],
  perfilPadrao: { nome: "Perfil não cadastrado", fatorSecao: 0.7, fatorComplexidade: 1.2, tempoExtraMin: 0 },
};

// ---------------------------------------------------------------------------
// Validação dos parâmetros enviados pelo painel administrativo
// ---------------------------------------------------------------------------

export class ParametrosInvalidos extends Error {}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

function num(o: Obj, campo: string, onde: string, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  const v = typeof o[campo] === "string" ? Number(String(o[campo]).replace(",", ".")) : o[campo];
  if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max) {
    throw new ParametrosInvalidos(`${onde}.${campo}: informe um número entre ${min} e ${max}.`);
  }
  return v;
}

function texto(o: Obj, campo: string, onde: string): string {
  const v = typeof o[campo] === "string" ? o[campo].trim() : "";
  if (!v || v.length > 200) throw new ParametrosInvalidos(`${onde}.${campo}: texto obrigatório (até 200 caracteres).`);
  return v;
}

function secao(o: Obj, campo: string): Obj {
  const v = o[campo];
  if (!isObj(v)) throw new ParametrosInvalidos(`Seção "${campo}" ausente.`);
  return v;
}

function perfil(p: unknown, onde: string): PerfilCalculo {
  if (!isObj(p)) throw new ParametrosInvalidos(`${onde}: perfil inválido.`);
  return {
    nome: texto(p, "nome", onde),
    fatorSecao: num(p, "fatorSecao", onde, 0.05, 1),
    fatorComplexidade: num(p, "fatorComplexidade", onde, 0.1, 10),
    tempoExtraMin: num(p, "tempoExtraMin", onde, 0, 120),
  };
}

/** Valida e normaliza parâmetros vindos do painel. Lança `ParametrosInvalidos` com a mensagem do campo. */
export function validarParametros(entrada: unknown): ParametrosCalculo {
  if (!isObj(entrada)) throw new ParametrosInvalidos("Parâmetros inválidos.");
  const m = secao(entrada, "maquina");
  const t = secao(entrada, "tubo");
  const c = secao(entrada, "comercial");

  const maquina: MaquinaCalculo = {
    modelo: texto(m, "modelo", "maquina"),
    diametroMinMm: num(m, "diametroMinMm", "maquina", 0, 5000),
    diametroMaxMm: num(m, "diametroMaxMm", "maquina", 1, 5000),
    alturaMaxMm: num(m, "alturaMaxMm", "maquina", 1, 2000),
    depreciacaoHora: num(m, "depreciacaoHora", "maquina"),
    operadorHora: num(m, "operadorHora", "maquina"),
    manutencaoHora: num(m, "manutencaoHora", "maquina"),
    ferramentasHora: num(m, "ferramentasHora", "maquina"),
    potenciaKw: num(m, "potenciaKw", "maquina", 0, 1000),
    precoKwh: num(m, "precoKwh", "maquina", 0, 100),
    eficienciaPct: num(m, "eficienciaPct", "maquina", 1, 100),
    setupMin: num(m, "setupMin", "maquina", 0, 1440),
    manuseioMinPorPeca: num(m, "manuseioMinPorPeca", "maquina", 0, 600),
    larguraCorteMm: num(m, "larguraCorteMm", "maquina", 0, 50),
  };
  if (maquina.diametroMinMm >= maquina.diametroMaxMm) {
    throw new ParametrosInvalidos("maquina: o diâmetro mínimo deve ser menor que o máximo.");
  }

  const tubo: TuboCalculo = {
    sobremetalRadialMm: num(t, "sobremetalRadialMm", "tubo", 0, 50),
    sobremetalAxialMm: num(t, "sobremetalAxialMm", "tubo", 0, 50),
    passoDiametroMm: num(t, "passoDiametroMm", "tubo", 0.1, 100),
  };

  if (!isObj(c.urgencia)) throw new ParametrosInvalidos('Seção "comercial.urgencia" ausente.');
  const urgencia: Record<string, number> = {};
  for (const chave of Object.keys(c.urgencia)) urgencia[chave] = num(c.urgencia, chave, "comercial.urgencia", 0.1, 10);

  const comercial: ComercialCalculo = {
    custosIndiretosPct: num(c, "custosIndiretosPct", "comercial", 0, 500),
    margemPct: num(c, "margemPct", "comercial", 0, 1000),
    impostosPct: num(c, "impostosPct", "comercial", 0, 90),
    valorMinimoItem: num(c, "valorMinimoItem", "comercial"),
    urgencia,
    materialReferencia: texto(c, "materialReferencia", "comercial"),
  };

  if (!Array.isArray(entrada.materiais) || entrada.materiais.length === 0) {
    throw new ParametrosInvalidos("Cadastre pelo menos um material.");
  }
  const materiais = entrada.materiais.map((mat, i): MaterialCalculo => {
    const onde = `materiais[${i + 1}]`;
    if (!isObj(mat)) throw new ParametrosInvalidos(`${onde}: material inválido.`);
    return {
      nome: texto(mat, "nome", onde),
      densidade: num(mat, "densidade", onde, 0.1, 25),
      precoKg: num(mat, "precoKg", onde),
      taxaRemocao: num(mat, "taxaRemocao", onde, 0.01, 10000),
      perdaPct: num(mat, "perdaPct", onde, 0, 500),
    };
  });
  if (!materiais.some((mat) => mat.nome === comercial.materialReferencia)) {
    throw new ParametrosInvalidos("comercial.materialReferencia: deve ser um dos materiais cadastrados.");
  }

  const perfis = Array.isArray(entrada.perfis) ? entrada.perfis.map((p, i) => perfil(p, `perfis[${i + 1}]`)) : [];

  return { maquina, tubo, comercial, materiais, perfis, perfilPadrao: perfil(entrada.perfilPadrao, "perfilPadrao") };
}
