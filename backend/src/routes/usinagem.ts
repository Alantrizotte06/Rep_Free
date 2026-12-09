import { Router } from "express";
import { todos, transacao } from "../db.ts";
import type { AnexoResumo, SolicitacaoUsinagem } from "../types/models.ts";
import { arquivosDe, descartarArquivos, salvarAnexos, upload } from "../upload.ts";
import { exigir, lerPayload, publica, rota, somenteAdmin, txt, validarEmail } from "../util.ts";

const router = Router();

// Formulário "Especificações da Vedação" da página Usinagem sob Medida
router.post(
  "/",
  publica,
  upload.array("arquivos"),
  rota(async (req, res) => {
    const files = arquivosDe(req);
    try {
      const b = lerPayload(req);
      exigir(b, ["nome", "email"]);
      validarEmail(txt(b.email));
      const id = await transacao(async (client) => {
        const r = await client.query<{ id: number }>(
          `INSERT INTO solicitacoes_usinagem
             (nome, empresa, email, telefone, diametro_interno, diametro_externo, altura, perfil, material, urgente)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
          [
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
          ],
        );
        const id = r.rows[0]!.id;
        await salvarAnexos(client, "usinagem", id, files);
        return id;
      });
      res.status(201).json({ id });
    } catch (err) {
      descartarArquivos(files);
      throw err;
    }
  }),
);

router.get(
  "/",
  somenteAdmin,
  rota(async (_req, res) => {
    const lista = await todos<SolicitacaoUsinagem>("SELECT * FROM solicitacoes_usinagem ORDER BY id DESC");
    const anexos = await todos<AnexoResumo & { referencia_id: number }>(
      "SELECT id, referencia_id, nome_original, tamanho FROM anexos WHERE origem = 'usinagem' AND referencia_id = ANY($1) ORDER BY id",
      [lista.map((s) => s.id)],
    );
    res.json(
      lista.map((s) => ({
        ...s,
        anexos: anexos.filter((a) => a.referencia_id === s.id).map(({ referencia_id: _, ...a }) => a),
      })),
    );
  }),
);

export default router;
