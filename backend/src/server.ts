import express, { type NextFunction, type Request, type Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { FRONTEND_DIST, PORT, SOMENTE_ADMIN } from "./config.ts";
import { inicializarBanco, pool } from "./db.ts";
import anexos from "./routes/anexos.ts";
import calculo from "./routes/calculo.ts";
import contatos from "./routes/contatos.ts";
import cotacoes from "./routes/cotacoes.ts";
import usinagem from "./routes/usinagem.ts";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));
// Configuração pública do front: no modo somente admin o site redireciona para o painel.
app.get("/api/config", (_req, res) => res.json({ somenteAdmin: SOMENTE_ADMIN }));
app.use("/api/contatos", contatos);
app.use("/api/usinagem", usinagem);
app.use("/api/cotacoes", cotacoes);
app.use("/api/anexos", anexos);
app.use("/api/calculo", calculo);
app.use("/api", (_req, res) => res.status(404).json({ error: "Rota não encontrada." }));

// Em produção, serve o build do React (SPA)
if (fs.existsSync(FRONTEND_DIST)) {
  // Modo somente admin: qualquer página do site (/, /orcamento, /contato.html...) vai para o painel.
  // Arquivos estáticos (JS, CSS, imagens) continuam servidos: o painel usa os mesmos.
  if (SOMENTE_ADMIN) {
    app.get(/^(?!\/admin(\/|$))(?!.*\.(?!html$)\w+$)/, (_req, res) => res.redirect(302, "/admin/calculo"));
  }
  app.use(express.static(FRONTEND_DIST));
  app.get("*", (_req, res) => res.sendFile(path.join(FRONTEND_DIST, "index.html")));
}

// Erros (as rotas assíncronas repassam as promessas rejeitadas via `rota`, em util.ts)
type ErroHttp = Error & { status?: number; code?: string };

app.use((err: ErroHttp, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status || (err.code === "LIMIT_FILE_SIZE" ? 413 : err.name === "MulterError" ? 400 : 500);
  const message =
    err.code === "LIMIT_FILE_SIZE" ? "Arquivo maior que o limite de 25MB." : status < 500 ? err.message : "Erro interno do servidor.";
  if (status >= 500) console.error(err);
  res.status(status).json({ error: message });
});

// Cria as tabelas (se ainda não existirem) antes de aceitar requisições.
try {
  await inicializarBanco();
} catch (err) {
  console.error("Não foi possível conectar/preparar o PostgreSQL. Confira DATABASE_URL em backend/.env.");
  console.error(err);
  process.exit(1);
}

const server = app.listen(PORT, () => console.log(`API rodando em http://localhost:${PORT}`));

// Encerramento limpo: fecha as conexões do pool (importante no Supabase, que limita conexões).
for (const sinal of ["SIGINT", "SIGTERM"] as const) {
  process.on(sinal, () => {
    server.close();
    pool.end().finally(() => process.exit(0));
  });
}
