import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

// Funciona tanto rodando de src/ (dev) quanto de dist/ (build): ambos ficam em backend/
export const ROOT_DIR = path.resolve(here, "..");
export const DATA_DIR = process.env.DATA_DIR || path.join(ROOT_DIR, "data");
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(DATA_DIR, "uploads");
export const FRONTEND_DIST = path.resolve(ROOT_DIR, "../frontend/dist");
export const PORT = Number(process.env.PORT) || 3001;
// Token exigido para consultar os registros (rotas GET administrativas).
export const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
