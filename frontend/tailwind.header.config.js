// Config Tailwind do cabeçalho na página de Orçamento.
// O Orçamento carrega uma config própria (tailwind.orcamento.config.js), sem os tokens de
// fonte, espaçamento e cor usados pelo cabeçalho. Aqui as classes do Header são geradas com a
// config principal e restritas a #site-header, para o cabeçalho ficar idêntico em todas as páginas.
import main from "./tailwind.main.config.js";

/** @type {import("tailwindcss").Config} */
export default {
  ...main,
  content: ["./src/components/Header.jsx", "./src/components/ThemeToggle.jsx"],
  important: "#site-header",
  corePlugins: { preflight: false },
};
