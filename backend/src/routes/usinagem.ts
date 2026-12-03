import { Router } from "express";
import { db, transaction } from "../db.ts";
import type { AnexoResumo, SolicitacaoUsinagem } from "../types/models.ts";
import { arquivosDe, descartarArquivos, salvarAnexos, upload } from "../upload.ts";
import { exigir, lerPayload, somenteAdmin, txt, validarEmail } from "../util.ts";

const router = Router();

const insert = db.prepare(`
  INSERT INTO solicitacoes_usinagem
    (nome, empresa, email, telefone, diametro_interno, diametro_externo, altura, perfil, material, urgente)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

// Formulário "Especificações da Vedação" da página Usinagem sob Medida
router.post("/", upload.array("arquivos"), (req, res) => {
  const files = arquivosDe(req);
  try {
    const b = lerPayload(req);
    exigir(b, ["nome", "email"]);
    validarEmail(txt(b.email));
    const id = transaction(() => {
      const r = insert.run(
        txt(b.nome),
        txt(b.empresa),
        txt(b.email),
        txt(b.telefone, 50),
        txt(b.diametroInterno, 50),
        txt(b.diametroExterno, 50),
        txt(b.altura, 50),
        txt(b.perfil, 200),
        txt(b.material, 100),
        b.urgente ? 1 : 0,
      );
      const id = Number(r.lastInsertRowid);
      salvarAnexos("usinagem", id, files);
      return id;
    });
    res.status(201).json({ id });
  } catch (err) {
    descartarArquivos(files);
    throw err;
  }
});

router.get("/", somenteAdmin, (_req, res) => {
  const lista = db.prepare("SELECT * FROM solicitacoes_usinagem ORDER BY id DESC").all() as unknown as SolicitacaoUsinagem[];
  const anexos = db.prepare("SELECT id, nome_original, tamanho FROM anexos WHERE origem = 'usinagem' AND referencia_id = ?");
  res.json(lista.map((s) => ({ ...s, anexos: anexos.all(s.id) as unknown as AnexoResumo[] })));
});

export default router;
