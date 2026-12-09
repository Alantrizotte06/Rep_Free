import { Router } from "express";
import { todos, um } from "../db.ts";
import type { Contato } from "../types/models.ts";
import { exigir, obj, publica, rota, somenteAdmin, txt, validarEmail } from "../util.ts";

const router = Router();

// Formulário da página Contato
router.post(
  "/",
  publica,
  rota(async (req, res) => {
    const b = obj(req.body);
    exigir(b, ["nome", "email"]);
    validarEmail(txt(b.email));
    const r = await um<{ id: number }>(
      `INSERT INTO contatos (nome, empresa, email, telefone, assunto, mensagem) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [txt(b.nome), txt(b.empresa), txt(b.email), txt(b.telefone, 50), txt(b.assunto, 100), txt(b.mensagem, 5000)],
    );
    res.status(201).json({ id: r!.id });
  }),
);

router.get(
  "/",
  somenteAdmin,
  rota(async (_req, res) => {
    res.json(await todos<Contato>("SELECT * FROM contatos ORDER BY id DESC"));
  }),
);

export default router;
