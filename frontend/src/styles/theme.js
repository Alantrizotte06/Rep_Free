// Tema claro/escuro: as cores neutras (fundos, textos, bordas) e as cores de TEXTO da marca
// viram variáveis CSS. Os fundos da marca (bg-primary, bg-secondary...) continuam fixos, porque
// já funcionam bem nos dois temas. Usado pelas configs do Tailwind e pelo CSS das páginas.

// Cores neutras: mudam em bg-, text- e border-.
// Claro: neutros suaves e levemente quentes (sem o tom azulado de antes).
const NEUTRAS = {
  //                          claro       escuro
  surface: ["#fafaf8", "#0f1512"],
  background: ["#fafaf8", "#0f1512"],
  "surface-bright": ["#fafaf8", "#1a211d"],
  "surface-dim": ["#d9dcd6", "#0b100d"],
  "surface-slate": ["#f5f6f3", "#121915"],
  "surface-card": ["#ffffff", "#161e1a"],
  "surface-container-lowest": ["#ffffff", "#0b100d"],
  "surface-container-low": ["#f3f4f1", "#18201c"],
  "surface-container": ["#eceeea", "#1d2621"],
  "surface-container-high": ["#e5e8e3", "#243029"],
  "surface-container-highest": ["#dfe2dc", "#2b3831"],
  "surface-variant": ["#dfe2dc", "#2b3831"],
  "on-surface": ["#17201b", "#e2e8e4"],
  "on-background": ["#17201b", "#e2e8e4"],
  "on-surface-variant": ["#4d5751", "#b4c0b8"],
  "border-subtle": ["#e7e9e4", "#26312b"],
  "border-precision": ["#d5d9d2", "#36443c"],
  outline: ["#7a837d", "#8a948d"],
  "outline-variant": ["#c6ccc6", "#404943"],
  "error-container": ["#ffdad6", "#4a1512"],
  "on-error-container": ["#93000a", "#ffdad6"],
};

// Neutros claros antigos (azulados), mantidos só no painel /admin, que não entrou na repaginação.
const NEUTRAS_CLARO_ADMIN = {
  "surface": "#f9f9ff",
  "background": "#f9f9ff",
  "surface-bright": "#f9f9ff",
  "surface-dim": "#cfdaf2",
  "surface-slate": "#f8fafc",
  "surface-card": "#ffffff",
  "surface-container-lowest": "#ffffff",
  "surface-container-low": "#f0f3ff",
  "surface-container": "#e7eeff",
  "surface-container-high": "#dee8ff",
  "surface-container-highest": "#d8e3fb",
  "surface-variant": "#d8e3fb",
  "on-surface": "#111c2d",
  "on-background": "#111c2d",
  "on-surface-variant": "#414943",
  "border-subtle": "#e2e8f0",
  "border-precision": "#cbd5e1",
  "outline": "#717972",
  "outline-variant": "#c0c9c1",
};

// Cores da marca usadas como texto/borda: clareiam no escuro para manter o contraste.
const MARCA_TEXTO = {
  primary: ["#00321e", "#9dd2b2"],
  "primary-container": ["#154a32", "#84b99a"],
  secondary: ["#006e2d", "#62df7d"],
  tertiary: ["#00322e", "#80d5cb"],
};

const canais = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};
const ref = (nome) => `rgb(var(--${nome}) / <alpha-value>)`;

/** Troca, num mapa de cores da config, as cores neutras pelas variáveis do tema. */
export function comTema(cores) {
  return Object.fromEntries(Object.entries(cores).map(([n, v]) => [n, n in NEUTRAS ? ref(`c-${n}`) : v]));
}

/** Cores da marca para `theme.extend.textColor` / `borderColor`. */
export const coresTextoMarca = Object.fromEntries(Object.keys(MARCA_TEXTO).map((n) => [n, ref(`t-${n}`)]));

const declaracoes = (i, claroAdmin = false) =>
  [
    ...Object.entries(NEUTRAS).map(([n, v]) => `--c-${n}: ${canais(i === 0 && claroAdmin && NEUTRAS_CLARO_ADMIN[n] ? NEUTRAS_CLARO_ADMIN[n] : v[i])};`),
    ...Object.entries(MARCA_TEXTO).map(([n, v]) => `--t-${n}: ${canais(v[i])};`),
  ].join(" ");

/**
 * Variáveis dos dois temas. `.theme-light` força o tema claro num trecho (folha da proforma,
 * que imita papel); a impressão também sai sempre clara.
 */
const montarTemaCss = (admin) => `
  :root, .theme-light { ${declaracoes(0, admin)} color-scheme: light; }
  :root.dark { ${declaracoes(1)} color-scheme: dark; }
  :root.dark .theme-light { ${declaracoes(0, admin)} color-scheme: light; }
  @media print { :root.dark { ${declaracoes(0, admin)} color-scheme: light; } }
  /* campos sem cor de fundo própria (o plugin forms do Tailwind os deixa brancos) */
  :root.dark :where(input, select, textarea):not([class*="bg-"]):not([type="checkbox"]):not([type="radio"]) {
    background-color: rgb(var(--c-surface-card));
    color: rgb(var(--c-on-surface));
  }
  :root.dark .profile-card.active-profile {
    background-color: rgb(var(--c-surface-container)) !important;
    border-color: #84b99a !important;
    box-shadow: 0 0 0 2px #84b99a !important;
  }
`;

export const temaCss = montarTemaCss(false);
/** Mesmo tema, com os neutros claros antigos: usado só no painel /admin. */
export const temaCssAdmin = montarTemaCss(true);
