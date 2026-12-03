import multer from "multer";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Request } from "express";
import { UPLOAD_DIR } from "./config.ts";
import type { Executor } from "./db.ts";
import type { OrigemAnexo } from "./types/models.ts";
import { HttpError } from "./util.ts";

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const EXTENSOES = new Set([".pdf", ".dwg", ".dxf", ".step", ".stp", ".jpg", ".jpeg", ".png"]);

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) =>
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 25 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (EXTENSOES.has(ext)) return cb(null, true);
    cb(new HttpError(400, `Formato de arquivo não suportado: ${file.originalname}`));
  },
});

/** Arquivos recebidos pelo `upload.array(...)` de uma requisição. */
export function arquivosDe(req: Request): Express.Multer.File[] {
  return Array.isArray(req.files) ? req.files : [];
}

// O multer entrega o nome do arquivo decodificado como latin1; converte para UTF-8 quando aplicável.
function nomeOriginal(f: Express.Multer.File): string {
  const utf8 = Buffer.from(f.originalname, "latin1").toString("utf8");
  return utf8.includes("�") ? f.originalname : utf8;
}

/** Registra os anexos no banco (use o cliente da transação em que o registro principal foi criado). */
export async function salvarAnexos(
  ex: Executor,
  origem: OrigemAnexo,
  referenciaId: number,
  files: Express.Multer.File[] = [],
): Promise<void> {
  for (const f of files) {
    await ex.query(
      `INSERT INTO anexos (origem, referencia_id, nome_original, arquivo, mime, tamanho) VALUES ($1, $2, $3, $4, $5, $6)`,
      [origem, referenciaId, nomeOriginal(f), f.filename, f.mimetype, f.size],
    );
  }
}

/** Remove do disco arquivos de uma requisição que falhou. */
export function descartarArquivos(files: Express.Multer.File[] = []): void {
  for (const f of files) fs.rm(f.path, { force: true }, () => {});
}
