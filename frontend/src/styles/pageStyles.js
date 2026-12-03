// Cada página HTML original carregava o próprio Tailwind (via CDN) com uma config específica.
// Para preservar o layout pixel a pixel, mantemos dois CSS compilados e aplicamos
// apenas o da rota ativa: a página de Orçamento usa uma config diferente das demais.
import mainTailwind from "./main.css?inline";
import orcamentoTailwind from "./orcamento.css?inline";
import headerTailwind from "./header.css?inline";
import { mainExtraCss, orcamentoExtraCss } from "./extras";

const THEMES = {
  main: { tailwind: mainTailwind, extra: mainExtraCss },
  // O cabeçalho usa as mesmas classes da config principal também no Orçamento.
  orcamento: { tailwind: orcamentoTailwind + "\n" + headerTailwind, extra: orcamentoExtraCss },
};

export function themeForPath(pathname) {
  // O painel /admin usa a mesma paleta da página de Orçamento.
  return pathname.startsWith("/orcamento") || pathname.startsWith("/admin") ? "orcamento" : "main";
}

let current = null;

export function applyPageStyles(pathname) {
  const theme = themeForPath(pathname);
  if (theme === current) return;
  current = theme;
  document.getElementById("page-extra-css").textContent = THEMES[theme].extra;
  document.getElementById("page-tailwind-css").textContent = THEMES[theme].tailwind;
}
