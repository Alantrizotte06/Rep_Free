import { Router } from "express";
import path from "node:path";
import { UPLOAD_DIR } from "../config.js";
import { db } from "../db.js";
import { HttpError, somenteAdmin } from "../util.js";

const router = Router();

// Download de um anexo (desenhos técnicos são confidenciais: somente administrador)
router.get("/:id", somenteAdmin, (req, res) => {
  const a = db.prepare("SELECT * FROM anexos WHERE id = ?").get(Number(req.params.id));
  if (!a) throw new HttpError(404, "Anexo não encontrado.");
  res.download(path.join(UPLOAD_DIR, path.basename(a.arquivo)), a.nome_original);
});

export default router;
