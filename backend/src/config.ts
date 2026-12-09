import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

// Funciona tanto rodando de src/ (dev) quanto de dist/ (build): ambos ficam em backend/
export const ROOT_DIR = path.resolve(here, "..");
// Pasta local dos anexos enviados (o banco agora é PostgreSQL; ver DATABASE_URL).
export const DATA_DIR = process.env.DATA_DIR || path.join(ROOT_DIR, "data");
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(DATA_DIR, "uploads");
export const FRONTEND_DIST = path.resolve(ROOT_DIR, "../frontend/dist");
export const PORT = Number(process.env.PORT) || 3001;
// Token exigido para consultar os registros (rotas GET administrativas).
export const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
// Modo "somente admin": o cliente usa só o painel /admin/calculo. O site público (páginas, formulários e
// estimativa de preço) fica desligado: as páginas redirecionam para o painel e as rotas públicas exigem o token.
export const SOMENTE_ADMIN = /^(1|true|sim)$/i.test((process.env.SOMENTE_ADMIN || "").trim());

// PostgreSQL / Supabase: string de conexão (Supabase > Project Settings > Database > Connection string).
export const DATABASE_URL = process.env.DATABASE_URL || "";
// SSL da conexão: "true" força, "false" desliga; vazio = ligado, exceto para localhost.
export const DATABASE_SSL = process.env.DATABASE_SSL || "";
// Fuso usado para exibir as datas gravadas (criado_em etc.).
export const APP_TZ = process.env.APP_TZ || "America/Sao_Paulo";
