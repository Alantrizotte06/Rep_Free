// Banco de dados SQLite (módulo nativo node:sqlite — sem dependências nativas para compilar).
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR } from "./config.ts";

fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, "app.db");

export const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

db.exec(`
  CREATE TABLE IF NOT EXISTS contatos (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    nome        TEXT NOT NULL,
    empresa     TEXT,
    email       TEXT NOT NULL,
    telefone    TEXT,
    assunto     TEXT,
    mensagem    TEXT,
    criado_em   TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS solicitacoes_usinagem (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    nome              TEXT NOT NULL,
    empresa           TEXT,
    email             TEXT NOT NULL,
    telefone          TEXT,
    diametro_interno  TEXT,
    diametro_externo  TEXT,
    altura            TEXT,
    perfil            TEXT,
    material          TEXT,
    urgente           INTEGER NOT NULL DEFAULT 0,
    criado_em         TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS cotacoes (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    protocolo          TEXT NOT NULL UNIQUE,
    canal              TEXT NOT NULL,              -- 'email' | 'whatsapp'
    empresa            TEXT NOT NULL,
    nome               TEXT NOT NULL,
    email              TEXT NOT NULL,
    telefone           TEXT NOT NULL,
    pressao            TEXT,
    temperatura        TEXT,
    fluido             TEXT,
    urgencia           TEXT NOT NULL DEFAULT 'Padrão',
    autoriza_proforma  INTEGER NOT NULL DEFAULT 1,
    status             TEXT NOT NULL DEFAULT 'recebida',
    criado_em          TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS cotacao_itens (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    cotacao_id   INTEGER NOT NULL REFERENCES cotacoes(id) ON DELETE CASCADE,
    ordem        INTEGER NOT NULL,
    perfil       TEXT NOT NULL,
    descricao    TEXT,
    badge        TEXT,
    d_interno    TEXT,
    d_externo    TEXT,
    altura       TEXT,
    unidade      TEXT NOT NULL DEFAULT 'mm',
    material     TEXT,
    quantidade   INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS anexos (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    origem         TEXT NOT NULL,                  -- 'cotacao' | 'usinagem'
    referencia_id  INTEGER NOT NULL,
    nome_original  TEXT NOT NULL,
    arquivo        TEXT NOT NULL,                  -- nome do arquivo salvo em uploads/
    mime           TEXT,
    tamanho        INTEGER,
    criado_em      TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );

  -- Parâmetros do cálculo de custo/preço (JSON único, editado no painel /admin/calculo)
  CREATE TABLE IF NOT EXISTS config_calculo (
    id             INTEGER PRIMARY KEY CHECK (id = 1),
    dados          TEXT NOT NULL,
    atualizado_em  TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_itens_cotacao ON cotacao_itens(cotacao_id);
  CREATE INDEX IF NOT EXISTS idx_anexos_ref ON anexos(origem, referencia_id);
`);

/** Adiciona colunas que não existiam em bancos criados por versões anteriores. */
function adicionarColunas(tabela: string, colunas: Record<string, string>): void {
  const existentes = new Set(
    (db.prepare(`PRAGMA table_info(${tabela})`).all() as { name: string }[]).map((c) => c.name),
  );
  for (const [nome, tipo] of Object.entries(colunas)) {
    if (!existentes.has(nome)) db.exec(`ALTER TABLE ${tabela} ADD COLUMN ${nome} ${tipo}`);
  }
}

// Resultado do cálculo gravado junto da cotação (valores em R$; NULL = item sob análise técnica)
adicionarColunas("cotacoes", {
  valor_estimado: "REAL",
  custo_estimado: "REAL",
});
adicionarColunas("cotacao_itens", {
  status_calculo: "TEXT",
  custo_material: "REAL",
  custo_operacao: "REAL",
  custo_total: "REAL",
  preco_unitario: "REAL",
  preco_total: "REAL",
  calculo_json: "TEXT",
});

/** Executa `fn` dentro de uma transação. */
export function transaction<T>(fn: () => T): T {
  db.exec("BEGIN");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
