// Config Tailwind da página de Orçamento (idêntica à original, com plugins forms e container-queries).
import { comTema, coresTextoMarca } from "./src/styles/theme.js";
import forms from "@tailwindcss/forms";
import containerQueries from "@tailwindcss/container-queries";

/** @type {import("tailwindcss").Config} */
export default {
  content: [
    "./src/pages/Orcamento.jsx",
    "./src/components/FooterOrcamento.jsx",
    "./src/pages/admin/**/*.jsx",
    "./src/components/ThemeToggle.jsx",
  ],
  plugins: [forms, containerQueries],
  darkMode: "class",
  theme: {
    extend: {
      colors: comTema({
        primary: "#00321e",
        "primary-container": "#154a32",
        "on-primary-container": "#84b99a",
        "primary-fixed": "#b8efcd",
        "primary-fixed-dim": "#9dd2b2",
        secondary: "#006e2d",
        "secondary-container": "#7cf994",
        "secondary-fixed-dim": "#62df7d",
        "emerald-glow": "#10b981",
        "industrial-dark": "#0a1c14",
        surface: "#f9f9ff",
        "surface-slate": "#f8fafc",
        "surface-card": "#ffffff",
        "surface-container": "#e7eeff",
        "surface-container-low": "#f0f3ff",
        "surface-container-high": "#dee8ff",
        "on-surface": "#111c2d",
        "on-surface-variant": "#414943",
        "border-subtle": "#e2e8f0",
        "border-precision": "#cbd5e1",
        "urgent-red": "#dc2626",
        "error-container": "#ffdad6",
        "on-error-container": "#93000a",
      }),
      textColor: coresTextoMarca,
      borderColor: coresTextoMarca,
      fontFamily: {
        "headline-lg": ["Space Grotesk", "sans-serif"],
        "headline-sm": ["Space Grotesk", "sans-serif"],
        "headline-md": ["Space Grotesk", "sans-serif"],
        "headline-xl": ["Space Grotesk", "sans-serif"],
        "label-caps": ["Space Grotesk", "sans-serif"],
        "label-code": ["Space Grotesk", "monospace"],
        "body-lg": ["Inter", "sans-serif"],
        "body-md": ["Inter", "sans-serif"],
        "body-sm": ["Inter", "sans-serif"],
      },
      spacing: {
        "space-xs": "0.25rem",
        "space-sm": "0.5rem",
        "space-md": "1rem",
        "space-lg": "1.5rem",
        "space-xl": "2.5rem",
        "space-2xl": "4rem",
        margin: "2rem",
      },
    },
  },
};
