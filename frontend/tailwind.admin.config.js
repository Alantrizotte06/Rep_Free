// Config Tailwind do painel /admin: mesma identidade visual das páginas públicas (cores, fontes,
// cantos e sombras da config principal), mais os plugins de formulário e container queries do painel.
import main from "./tailwind.main.config.js";
import forms from "@tailwindcss/forms";
import containerQueries from "@tailwindcss/container-queries";

/** @type {import("tailwindcss").Config} */
export default {
  ...main,
  content: ["./src/pages/admin/**/*.jsx", "./src/components/ThemeToggle.jsx"],
  plugins: [forms, containerQueries],
};
