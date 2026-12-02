import { Router } from "express";
import { db } from "../db.js";
import { exigir, somenteAdmin, txt, validarEmail } from "../util.js";

const router = Router();

const insert = db.prepare(
  `INSERT INTO contatos (nome, empresa, email, telefone, assunto, mensagem) VALUES (?, ?, ?, ?, ?, ?)`,
);

// Formulário da página Contato
router.post("/", (req, res) => {
  const b = req.body || {};
  exigir(b, ["nome", "email"]);
  validarEmail(txt(b.email));
  const r = insert.run(txt(b.nome), txt(b.empresa), txt(b.email), txt(b.telefone, 50), txt(b.assunto, 100), txt(b.mensagem, 5000));
  res.status(201).json({ id: Number(r.lastInsertRowid) });
});

router.get("/", somenteAdmin, (_req, res) => {
  res.json(db.prepare("SELECT * FROM contatos ORDER BY id DESC").all());
});

export default router;
