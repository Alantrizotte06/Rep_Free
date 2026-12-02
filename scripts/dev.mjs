// Sobe API (backend) e site (Vite) juntos, sem depender de binários em node_modules/.bin
// (que não funcionam quando as dependências são instaladas pelo npm do Windows dentro do WSL).
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const procs = [
  { name: "api", color: 32, cwd: "backend", args: ["--disable-warning=ExperimentalWarning", "--watch", "src/server.js"] },
  { name: "web", color: 36, cwd: "frontend", args: ["node_modules/vite/bin/vite.js"] },
];

const children = procs.map(({ name, color, cwd, args }) => {
  const child = spawn(process.execPath, args, { cwd: path.join(root, cwd), env: { ...process.env, FORCE_COLOR: "1" } });
  const prefix = `\x1b[${color}m[${name}]\x1b[0m `;
  const pipe = (stream, out) => {
    let buf = "";
    stream.on("data", (d) => {
      buf += d;
      const lines = buf.split("\n");
      buf = lines.pop();
      for (const l of lines) out.write(prefix + l + "\n");
    });
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  child.on("exit", (code) => {
    console.log(`${prefix}encerrado (código ${code})`);
    shutdown(code ?? 0);
  });
  return child;
});

let closing = false;
function shutdown(code) {
  if (closing) return;
  closing = true;
  for (const c of children) if (c.exitCode === null) c.kill("SIGTERM");
  setTimeout(() => process.exit(code), 300);
}
process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
