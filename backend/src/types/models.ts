// Tipos das linhas das tabelas do PostgreSQL (ver db.ts). Datas chegam como "AAAA-MM-DD HH:MM:SS".

export interface Contato {
  id: number;
  nome: string;
  empresa: string | null;
  email: string;
  telefone: string | null;
  assunto: string | null;
  mensagem: string | null;
  criado_em: string;
}

export interface SolicitacaoUsinagem {
  id: number;
  nome: string;
  empresa: string | null;
  email: string;
  telefone: string | null;
  diametro_interno: string | null;
  diametro_externo: string | null;
  altura: string | null;
  perfil: string | null;
  material: string | null;
  urgente: 0 | 1;
  criado_em: string;
}

export type Canal = "email" | "whatsapp" | "telefone" | "presencial";
/** Onde a cotação foi aberta: pela página de Orçamento (cliente) ou pelo painel admin (equipe). */
export type OrigemCotacao = "site" | "admin";
export type Unidade = "mm" | "pol";
export type OrigemAnexo = "cotacao" | "usinagem";
/**
 * Situação do orçamento no painel admin: recebida (pendente), aceita, aguardando_material (aceita, mas
 * sem bucha em estoque: esperando reposição), recusada ou concluida.
 * Só a conclusão baixa o estoque de buchas; sair de "concluida" estorna a baixa.
 */
export type StatusCotacao = "recebida" | "aceita" | "aguardando_material" | "recusada" | "concluida";

export interface Cotacao {
  id: number;
  protocolo: string;
  canal: Canal;
  empresa: string;
  nome: string;
  email: string;
  telefone: string;
  pressao: string | null;
  temperatura: string | null;
  fluido: string | null;
  urgencia: string;
  autoriza_proforma: 0 | 1;
  status: StatusCotacao;
  valor_estimado: number | null;
  custo_estimado: number | null;
  criado_em: string;
  /** Quando foi aceita/recusada (null enquanto pendente). */
  decidido_em: string | null;
  motivo_decisao: string | null;
  /** Quando foi concluída (estoque baixado); null fora do status "concluida". */
  concluido_em: string | null;
  origem: OrigemCotacao;
}

export interface CotacaoBaixa {
  id: number;
  cotacao_id: number;
  item_id: number | null;
  bucha_id: number | null;
  bucha_descricao: string;
  /** Buchas cortadas (saíram do estoque). */
  quantidade: number;
  /** Sobras devolvidas ao estoque como retalho. */
  retalhos: { buchaId: number; comprimentoMm: number; quantidade: number }[];
  criado_em: string;
  estornado_em: string | null;
}

export interface CotacaoHistorico {
  id: number;
  cotacao_id: number;
  status_anterior: StatusCotacao | null;
  status_novo: StatusCotacao;
  motivo: string | null;
  criado_em: string;
}

export interface CotacaoItem {
  id: number;
  cotacao_id: number;
  ordem: number;
  perfil: string;
  descricao: string | null;
  badge: string | null;
  d_interno: string | null;
  d_externo: string | null;
  altura: string | null;
  unidade: Unidade;
  material: string | null;
  quantidade: number;
  status_calculo: "calculado" | "sob_analise" | null;
  custo_material: number | null;
  custo_operacao: number | null;
  custo_total: number | null;
  preco_unitario: number | null;
  preco_total: number | null;
  /** Detalhamento do cálculo (coluna jsonb: já chega como objeto). */
  calculo_json: unknown;
}

export interface Anexo {
  id: number;
  origem: OrigemAnexo;
  referencia_id: number;
  nome_original: string;
  arquivo: string;
  mime: string | null;
  tamanho: number | null;
  criado_em: string;
}

export type AnexoResumo = Pick<Anexo, "id" | "nome_original" | "tamanho">;
