// Dev do backend: compila uma vez, depois mantém `tsc --watch` e `node --watch dist/server.js`.
// Só usa JS puro (sem tsx/esbuild), que funciona com qualquer Node/npm — inclusive o do Windows no WSL.
import { execFileSync, spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tsc = path.join(root, "node_modules/typescript/bin/tsc");
const opts = { cwd: root, stdio: "inherit" };

try {
  execFileSync(process.execPath, [tsc], opts);
} catch {
  console.error("Erros de compilação acima; o servidor sobe com o último build válido (se houver).");
}

const children = [
  spawn(process.execPath, [tsc, "--watch", "--preserveWatchOutput"], opts),
  spawn(process.execPath, ["--env-file-if-exists=.env", "--disable-warning=ExperimentalWarning", "--watch", "dist/server.js"], opts),
];

let closing = false;
function shutdown(code) {
  if (closing) return;
  closing = true;
  for (const c of children) if (c.exitCode === null) c.kill("SIGTERM");
  setTimeout(() => process.exit(code), 300);
}
for (const c of children) c.on("exit", (code) => shutdown(code ?? 0));
process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
