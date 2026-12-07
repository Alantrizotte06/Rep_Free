// Cada página HTML original carregava o próprio Tailwind (via CDN) com uma config específica.
// Para preservar o layout pixel a pixel, mantemos um CSS compilado por tema (main, orcamento
// + header, admin) e aplicamos apenas o da rota ativa: o Orçamento e o /admin usam configs próprias.
import mainTailwind from "./main.css?inline";
import orcamentoTailwind from "./orcamento.css?inline";
import headerTailwind from "./header.css?inline";
import adminTailwind from "./admin.css?inline";
import { adminExtraCss, mainExtraCss, orcamentoExtraCss } from "./extras";

const THEMES = {
  main: { tailwind: mainTailwind, extra: mainExtraCss },
  // O cabeçalho usa as mesmas classes da config principal também no Orçamento.
  orcamento: { tailwind: orcamentoTailwind + "\n" + headerTailwind, extra: orcamentoExtraCss },
  // Painel /admin: config e paleta próprias, congeladas (ficou fora da repaginação do site).
  admin: { tailwind: adminTailwind, extra: adminExtraCss },
};

export function themeForPath(pathname) {
  if (pathname.startsWith("/admin")) return "admin";
  return pathname.startsWith("/orcamento") ? "orcamento" : "main";
}

let current = null;

export function applyPageStyles(pathname) {
  const theme = themeForPath(pathname);
  if (theme === current) return;
  current = theme;
  document.getElementById("page-extra-css").textContent = THEMES[theme].extra;
  document.getElementById("page-tailwind-css").textContent = THEMES[theme].tailwind;
}
