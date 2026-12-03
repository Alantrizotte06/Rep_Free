import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

const LINKS = [
  ["/", "inicio", "Início"],
  ["/sobre", "sobre-a-empresa", "Sobre a Empresa"],
  ["/produtos", "produtos", "Produtos"],
  ["/usinagem", "usinagem-sob-medida", "Usinagem sob Medida"],
  ["/orcamento", "solicitar-orcamento", "Solicitar Orçamento"],
  ["/contato", "contato", "Contato"],
];

export default function Header() {
  const { pathname } = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);

  // Fecha o menu mobile ao trocar de página e com a tecla Esc.
  useEffect(() => setMenuAberto(false), [pathname]);
  useEffect(() => {
    if (!menuAberto) return;
    const onKey = (e) => e.key === "Escape" && setMenuAberto(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuAberto]);

  return (
    // #site-header: escopo das classes do cabeçalho na página de Orçamento (ver tailwind.header.config.js).
    // "contents" não gera caixa, então o sticky do <header> continua funcionando.
    <div id="site-header" style={{ display: "contents" }}>
    <header
      className="sticky top-0 w-full z-50 bg-surface-card/95 backdrop-blur-md shadow-[0_1px_8px_rgba(0,0,0,0.06)] border-b border-border-subtle"
    >
      <div
        className="h-20 max-w-7xl mx-auto px-margin flex items-center justify-between gap-space-md"
      >
        <div className="flex items-center gap-space-md">
          <Link
            className="flex items-center gap-space-sm focus:outline-none"
            data-path="inicio"
            to="/"
          >
            <img
              alt="RepSeal Vedações Industriais"
              className="h-12 w-auto object-contain rounded-md"
              src="/img/logo_horizontal.png"
             />
          </Link>
        </div>
        <nav
          className="hidden xl:flex items-center gap-space-xs"
          data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg"
        >
          {LINKS.map(([to, path, rotulo]) => (
            <Link
              key={to}
              className="px-space-sm py-space-xs font-headline-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors rounded-lg"
              data-path={path}
              to={to}
            >
              {rotulo}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-space-sm">
          <Link
            className="hidden sm:inline-flex items-center justify-center px-space-md py-space-xs rounded-lg bg-secondary text-on-secondary font-headline-sm text-body-sm hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed transition-colors shadow-sm gap-space-xs"
            data-path="solicitar-orcamento"
            id="color-font"
            to="/orcamento"
          >
            <span className="material-symbols-outlined text-[18px]">
              request_quote
            </span>
            Cotar Agora
          </Link>
          <a
            className="inline-flex items-center justify-center px-space-sm py-space-xs rounded-lg bg-surface-container text-primary font-headline-sm text-body-sm hover:bg-surface-container-high transition-colors gap-space-xs"
            href="https://wa.me/5541996141352"
            rel="noopener noreferrer"
            target="_blank"
          >
            <span
              className="material-symbols-outlined text-secondary text-[18px]"
            >
              chat
            </span>
            <span className="hidden md:inline font-label-code text-body-sm">
              WhatsApp
            </span>
          </a>
          {/* No celular o botão de tema fica dentro do menu (falta espaço na barra). */}
          <ThemeToggle className="hidden sm:inline-flex" />
          <button
            type="button"
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-primary hover:bg-surface-container transition-colors"
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            aria-controls="menu-mobile"
            onClick={() => setMenuAberto((v) => !v)}
          >
            <span className="material-symbols-outlined text-[26px]">{menuAberto ? "close" : "menu"}</span>
          </button>
        </div>
      </div>
      {menuAberto && (
        <nav
          id="menu-mobile"
          className="xl:hidden absolute left-0 right-0 top-full bg-surface-card border-b border-border-subtle shadow-lg max-h-[80vh] overflow-y-auto"
        >
          <ul className="max-w-7xl mx-auto px-margin py-space-sm flex flex-col gap-1">
            {LINKS.map(([to, path, rotulo]) => {
              const ativo = to === "/" ? pathname === "/" : pathname.startsWith(to);
              return (
                <li key={to}>
                  <Link
                    className={`block px-space-sm py-3 rounded-lg font-headline-sm text-body-md transition-colors ${
                      ativo
                        ? "bg-primary-container text-on-primary-container font-semibold"
                        : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                    }`}
                    data-path={path}
                    to={to}
                    onClick={() => setMenuAberto(false)}
                    aria-current={ativo ? "page" : undefined}
                  >
                    {rotulo}
                  </Link>
                </li>
              );
            })}
            <li className="sm:hidden border-t border-border-subtle pt-space-xs mt-space-xs">
              <ThemeToggle comRotulo />
            </li>
            <li className="sm:hidden pt-space-xs">
              <Link
                className="flex items-center justify-center gap-space-xs px-space-md py-3 rounded-lg bg-secondary text-on-secondary font-headline-sm text-body-md shadow-sm"
                data-path="solicitar-orcamento"
                to="/orcamento"
                onClick={() => setMenuAberto(false)}
              >
                <span className="material-symbols-outlined text-[18px]">request_quote</span>
                Cotar Agora
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
    </div>
  );
}
