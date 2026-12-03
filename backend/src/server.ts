import express, { type NextFunction, type Request, type Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { FRONTEND_DIST, PORT } from "./config.ts";
import "./db.ts";
import anexos from "./routes/anexos.ts";
import calculo from "./routes/calculo.ts";
import contatos from "./routes/contatos.ts";
import cotacoes from "./routes/cotacoes.ts";
import usinagem from "./routes/usinagem.ts";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/contatos", contatos);
app.use("/api/usinagem", usinagem);
app.use("/api/cotacoes", cotacoes);
app.use("/api/anexos", anexos);
app.use("/api/calculo", calculo);
app.use("/api", (_req, res) => res.status(404).json({ error: "Rota não encontrada." }));

// Em produção, serve o build do React (SPA)
if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));
  app.get("*", (_req, res) => res.sendFile(path.join(FRONTEND_DIST, "index.html")));
}

// Erros (Express 4 não captura promessas, mas todas as rotas aqui são síncronas)
type ErroHttp = Error & { status?: number; code?: string };

app.use((err: ErroHttp, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status || (err.code === "LIMIT_FILE_SIZE" ? 413 : err.name === "MulterError" ? 400 : 500);
  const message =
    err.code === "LIMIT_FILE_SIZE" ? "Arquivo maior que o limite de 25MB." : status < 500 ? err.message : "Erro interno do servidor.";
  if (status >= 500) console.error(err);
  res.status(status).json({ error: message });
});

app.listen(PORT, () => console.log(`API rodando em http://localhost:${PORT}`));
