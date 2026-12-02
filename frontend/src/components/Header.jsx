import { Link } from "react-router-dom";

export default function Header() {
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
          <Link
            className="px-space-sm py-space-xs font-headline-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors rounded-lg"
            data-path="inicio"
            to="/"
          >
            Início
          </Link>
          <Link
            className="px-space-sm py-space-xs font-headline-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors rounded-lg"
            data-path="sobre-a-empresa"
            to="/sobre"
          >
            Sobre a Empresa
          </Link>
          <Link
            className="px-space-sm py-space-xs font-headline-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors rounded-lg"
            data-path="produtos"
            to="/produtos"
          >
            Produtos
          </Link>
          <Link
            className="px-space-sm py-space-xs font-headline-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors rounded-lg"
            data-path="usinagem-sob-medida"
            to="/usinagem"
          >
            Usinagem sob Medida
          </Link>
          <Link
            className="px-space-sm py-space-xs font-headline-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors rounded-lg"
            data-path="solicitar-orcamento"
            to="/orcamento"
          >
            Solicitar Orçamento
          </Link>
          <Link
            className="px-space-sm py-space-xs font-headline-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors rounded-lg"
            data-path="contato"
            to="/contato"
          >
            Contato
          </Link>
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
        </div>
      </div>
    </header>
    </div>
  );
}
