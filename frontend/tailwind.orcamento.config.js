// Config Tailwind da página de Orçamento (com plugins forms e container-queries).
// Fontes, cantos e sombras iguais aos da config principal (visual repaginado).
import { comTema, coresTextoMarca } from "./src/styles/theme.js";
import forms from "@tailwindcss/forms";
import containerQueries from "@tailwindcss/container-queries";

/** @type {import("tailwindcss").Config} */
export default {
  content: [
    "./src/pages/Orcamento.jsx",
    "./src/components/FooterOrcamento.jsx",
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
        "headline-lg": ["Manrope", "Inter", "sans-serif"],
        "headline-sm": ["Manrope", "Inter", "sans-serif"],
        "headline-md": ["Manrope", "Inter", "sans-serif"],
        "headline-xl": ["Manrope", "Inter", "sans-serif"],
        "label-caps": ["Inter", "sans-serif"],
        "label-code": ["Inter", "sans-serif"],
        "body-lg": ["Inter", "sans-serif"],
        "body-md": ["Inter", "sans-serif"],
        "body-sm": ["Inter", "sans-serif"],
      },
      // Cantos mais arredondados (antes quase retos): botões e campos em lg, cartões em xl/2xl.
      borderRadius: {
        DEFAULT: "0.5rem",
        md: "0.625rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
        full: "9999px",
      },
      // Sombras suaves e difusas, com leve tom do verde-escuro da marca.
      boxShadow: {
        sm: "0 1px 2px 0 rgb(16 32 24 / 0.05)",
        DEFAULT: "0 1px 3px 0 rgb(16 32 24 / 0.06), 0 1px 2px -1px rgb(16 32 24 / 0.04)",
        md: "0 4px 14px -4px rgb(16 32 24 / 0.08)",
        lg: "0 10px 28px -8px rgb(16 32 24 / 0.10)",
        xl: "0 18px 40px -14px rgb(16 32 24 / 0.14)",
        "2xl": "0 28px 60px -20px rgb(16 32 24 / 0.18)",
        inner: "inset 0 1px 2px 0 rgb(16 32 24 / 0.05)",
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
