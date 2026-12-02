import multer from "multer";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { UPLOAD_DIR } from "./config.js";
import { db } from "./db.js";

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
    cb(Object.assign(new Error(`Formato de arquivo não suportado: ${file.originalname}`), { status: 400 }));
  },
});

// O multer entrega o nome do arquivo decodificado como latin1; converte para UTF-8 quando aplicável.
function nomeOriginal(f) {
  const utf8 = Buffer.from(f.originalname, "latin1").toString("utf8");
  return utf8.includes("\uFFFD") ? f.originalname : utf8;
}

const insertAnexo = db.prepare(
  `INSERT INTO anexos (origem, referencia_id, nome_original, arquivo, mime, tamanho) VALUES (?, ?, ?, ?, ?, ?)`,
);

export function salvarAnexos(origem, referenciaId, files = []) {
  for (const f of files) insertAnexo.run(origem, referenciaId, nomeOriginal(f), f.filename, f.mimetype, f.size);
}

/** Remove do disco arquivos de uma requisição que falhou. */
export function descartarArquivos(files = []) {
  for (const f of files) fs.rm(f.path, { force: true }, () => {});
}
