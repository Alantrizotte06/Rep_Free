import { Router } from "express";
import path from "node:path";
import { UPLOAD_DIR } from "../config.ts";
import { um } from "../db.ts";
import type { Anexo } from "../types/models.ts";
import { HttpError, rota, somenteAdmin } from "../util.ts";

const router = Router();

// Download de um anexo (desenhos técnicos são confidenciais: somente administrador)
router.get(
  "/:id",
  somenteAdmin,
  rota(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new HttpError(404, "Anexo não encontrado.");
    const a = await um<Anexo>("SELECT * FROM anexos WHERE id = $1", [id]);
    if (!a) throw new HttpError(404, "Anexo não encontrado.");
    res.download(path.join(UPLOAD_DIR, path.basename(a.arquivo)), a.nome_original);
  }),
);

export default router;
