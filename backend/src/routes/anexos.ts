import { Router } from "express";
import path from "node:path";
import { UPLOAD_DIR } from "../config.ts";
import { db } from "../db.ts";
import type { Anexo } from "../types/models.ts";
import { HttpError, somenteAdmin } from "../util.ts";

const router = Router();

// Download de um anexo (desenhos técnicos são confidenciais: somente administrador)
router.get("/:id", somenteAdmin, (req, res) => {
  const a = db.prepare("SELECT * FROM anexos WHERE id = ?").get(Number(req.params.id)) as Anexo | undefined;
  if (!a) throw new HttpError(404, "Anexo não encontrado.");
  res.download(path.join(UPLOAD_DIR, path.basename(a.arquivo)), a.nome_original);
});

export default router;
