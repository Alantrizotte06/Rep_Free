// Copia os dados do antigo banco SQLite (data/app.db) para o PostgreSQL/Supabase de DATABASE_URL.
// Uso: npm run migrar:sqlite            (lê backend/data/app.db)
//      npm run migrar:sqlite -- caminho/para/outro.db
// Mantém os IDs e protocolos. Recusa rodar se o PostgreSQL já tiver dados (para não duplicar).
// Os anexos continuam como arquivos em data/uploads; só os registros vão para o banco.
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { APP_TZ, DATA_DIR } from "./config.ts";
import { inicializarBanco, pool, TABELAS, transacao } from "./db.ts";

const origem = path.resolve(process.argv[2] || process.env.DB_PATH || path.join(DATA_DIR, "app.db"));
if (!fs.existsSync(origem)) {
  console.error(`Banco SQLite não encontrado: ${origem}`);
  process.exit(1);
}

// Colunas de cada tabela no PostgreSQL. As datas do SQLite estão no horário local (APP_TZ);
// o JSON estava como texto.
const COLUNAS: Record<(typeof TABELAS)[number], string[]> = {
  contatos: ["id", "nome", "empresa", "email", "telefone", "assunto", "mensagem", "criado_em"],
  solicitacoes_usinagem: [
    "id", "nome", "empresa", "email", "telefone", "diametro_interno", "diametro_externo", "altura", "perfil", "material",
    "urgente", "criado_em",
  ],
  cotacoes: [
    "id", "protocolo", "canal", "empresa", "nome", "email", "telefone", "pressao", "temperatura", "fluido", "urgencia",
    "autoriza_proforma", "status", "valor_estimado", "custo_estimado", "criado_em",
  ],
  cotacao_itens: [
    "id", "cotacao_id", "ordem", "perfil", "descricao", "badge", "d_interno", "d_externo", "altura", "unidade", "material",
    "quantidade", "status_calculo", "custo_material", "custo_operacao", "custo_total", "preco_unitario", "preco_total",
    "calculo_json",
  ],
  anexos: ["id", "origem", "referencia_id", "nome_original", "arquivo", "mime", "tamanho", "criado_em"],
  config_calculo: ["id", "dados", "atualizado_em"],
};
const DATAS = new Set(["criado_em", "atualizado_em"]);
const JSONS = new Set(["calculo_json", "dados"]);

const sqlite = new DatabaseSync(origem, { readOnly: true });
const existe = (t: string) =>
  sqlite.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(t) !== undefined;

await inicializarBanco();

const ocupadas: string[] = [];
for (const t of TABELAS) {
  const { rows } = await pool.query<{ n: number }>(`SELECT count(*) AS n FROM ${t}`);
  if (rows[0]!.n > 0) ocupadas.push(`${t} (${rows[0]!.n})`);
}
if (ocupadas.length) {
  console.error(`O PostgreSQL já tem dados em: ${ocupadas.join(", ")}. Nada foi copiado (evita duplicar registros).`);
  await pool.end();
  process.exit(1);
}

const resumo = await transacao(async (client) => {
  const copiados: Record<string, number> = {};
  for (const t of TABELAS) {
    if (!existe(t)) {
      copiados[t] = 0;
      continue;
    }
    // Bancos antigos podem não ter as colunas acrescentadas depois (valor_estimado etc.): ficam NULL.
    const presentes = new Set((sqlite.prepare(`PRAGMA table_info(${t})`).all() as { name: string }[]).map((c) => c.name));
    const cols = COLUNAS[t].filter((c) => presentes.has(c));
    const valores = cols.map((c, i) =>
      DATAS.has(c) ? `($${i + 1}::timestamp AT TIME ZONE '${APP_TZ}')` : JSONS.has(c) ? `$${i + 1}::jsonb` : `$${i + 1}`,
    );
    const insert = `INSERT INTO ${t} (${cols.join(", ")}) VALUES (${valores.join(", ")})`;
    const linhas = sqlite.prepare(`SELECT ${cols.join(", ")} FROM ${t} ORDER BY id`).all() as Record<string, unknown>[];
    for (const linha of linhas) await client.query(insert, cols.map((c) => linha[c] ?? null));
    copiados[t] = linhas.length;

    // Ajusta a sequência do id para continuar depois do maior id importado.
    if (t !== "config_calculo") {
      await client.query(
        `SELECT setval(pg_get_serial_sequence('${t}', 'id'), COALESCE((SELECT MAX(id) FROM ${t}), 1), (SELECT MAX(id) FROM ${t}) IS NOT NULL)`,
      );
    }
  }
  return copiados;
});

sqlite.close();
await pool.end();
console.log(`Dados copiados de ${origem}:`);
for (const [t, n] of Object.entries(resumo)) console.log(`  ${t.padEnd(22)} ${n}`);
