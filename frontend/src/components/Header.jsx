import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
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

const ehAtivo = (to, pathname) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

/** Posiciona um indicador (pílula) sobre um link da navegação, via variáveis CSS. */
function posicionar(indicador, link) {
  if (!indicador) return;
  if (!link) {
    indicador.style.opacity = "0";
    return;
  }
  indicador.style.setProperty("--x", `${link.offsetLeft}px`);
  indicador.style.setProperty("--w", `${link.offsetWidth}px`);
  indicador.style.opacity = "";
}

/** Esconde o cabeçalho ao rolar para baixo, mostra ao rolar para cima e mede o progresso de leitura. */
function useRolagem(headerRef, travado, pathname) {
  const [estado, setEstado] = useState({ rolado: false, oculto: false });

  useEffect(() => {
    let ultimoY = window.scrollY;
    let pendente = false;
    const atualizar = () => {
      pendente = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      headerRef.current?.style.setProperty("--rh-p", max > 0 ? Math.min(1, y / max).toFixed(4) : "0");
      const delta = y - ultimoY;
      // Ignora tremidas pequenas (ex.: inércia do touchpad) para não piscar o cabeçalho.
      const mudouDirecao = Math.abs(delta) >= 6;
      if (mudouDirecao) ultimoY = y;
      setEstado((s) => {
        const rolado = y > 8;
        let oculto = s.oculto;
        if (travado || y <= 160) oculto = false;
        else if (mudouDirecao) oculto = delta > 0;
        return s.rolado === rolado && s.oculto === oculto ? s : { rolado, oculto };
      });
    };
    const onScroll = () => {
      if (!pendente) {
        pendente = true;
        requestAnimationFrame(atualizar);
      }
    };
    atualizar();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headerRef, travado, pathname]);

  // Nova página: cabeçalho sempre visível.
  useEffect(() => setEstado((s) => (s.oculto ? { ...s, oculto: false } : s)), [pathname]);

  return estado;
}

export default function Header() {
  const { pathname } = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);
  const headerRef = useRef(null);
  const navRef = useRef(null);
  const pilulaRef = useRef(null);
  const hoverRef = useRef(null);
  const [navPronta, setNavPronta] = useState(false);
  const { rolado, oculto } = useRolagem(headerRef, menuAberto, pathname);

  // Fecha o menu mobile ao trocar de página e com a tecla Esc.
  useEffect(() => setMenuAberto(false), [pathname]);
  useEffect(() => {
    if (!menuAberto) return;
    const onKey = (e) => e.key === "Escape" && setMenuAberto(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuAberto]);

  // Pílula do item ativo: desliza até o link da página atual.
  const posicionarAtivo = useCallback(() => {
    const nav = navRef.current;
    if (!nav) return;
    posicionar(pilulaRef.current, nav.querySelector('a[aria-current="page"]'));
  }, []);

  useLayoutEffect(() => {
    posicionarAtivo();
  }, [pathname, posicionarAtivo]);

  useEffect(() => {
    // Só liga a transição depois da primeira medida (evita a pílula "voar" do canto ao abrir o site).
    const id = requestAnimationFrame(() => setNavPronta(true));
    document.fonts?.ready.then(posicionarAtivo);
    window.addEventListener("resize", posicionarAtivo);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", posicionarAtivo);
    };
  }, [posicionarAtivo]);

  const onHoverLink = (e) => {
    posicionar(hoverRef.current, e.currentTarget);
    navRef.current.dataset.hover = "true";
  };
  const onSairNav = () => {
    navRef.current.dataset.hover = "false";
  };

  return (
    // #site-header: escopo das classes do cabeçalho na página de Orçamento (ver tailwind.header.config.js).
    // "contents" não gera caixa, então o sticky do <header> continua funcionando.
    <div id="site-header" style={{ display: "contents" }}>
      <header
        ref={headerRef}
        data-rolado={rolado}
        data-oculto={oculto}
        className={`rh-header sticky top-0 w-full z-50 backdrop-blur-md border-b border-border-subtle ${
          rolado ? "bg-surface-card/80" : "bg-surface-card/95"
        }`}
      >
        <div className="h-20 max-w-7xl mx-auto px-margin flex items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-md">
            <Link className="rh-logo flex items-center gap-space-sm focus:outline-none" data-path="inicio" to="/">
              <img
                alt="RepSeal Vedações Industriais"
                className="h-12 w-auto object-contain rounded-md"
                src="/img/logo_horizontal.png"
              />
            </Link>
          </div>
          <nav
            ref={navRef}
            className="rh-nav hidden xl:flex items-center gap-space-xs"
            onMouseLeave={onSairNav}
          >
            <span ref={hoverRef} aria-hidden="true" className="rh-hover bg-surface-container" />
            <span
              ref={pilulaRef}
              aria-hidden="true"
              className="rh-pilula bg-primary-container shadow-sm"
              style={navPronta ? undefined : { transition: "none" }}
            />
            {LINKS.map(([to, path, rotulo]) => {
              const ativo = ehAtivo(to, pathname);
              return (
                <Link
                  key={to}
                  className={`px-space-sm py-space-xs font-headline-sm text-body-sm rounded-lg transition-colors duration-300 ${
                    ativo ? "text-on-primary-container font-semibold" : "text-on-surface-variant hover:text-on-surface"
                  }`}
                  data-path={path}
                  to={to}
                  aria-current={ativo ? "page" : undefined}
                  onMouseEnter={onHoverLink}
                  onFocus={onHoverLink}
                >
                  {rotulo}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-space-sm">
            <Link
              className="rh-brilho hidden sm:inline-flex items-center justify-center px-space-md py-space-xs rounded-lg bg-secondary text-on-secondary font-headline-sm text-body-sm hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed shadow-sm gap-space-xs"
              data-path="solicitar-orcamento"
              id="color-font"
              to="/orcamento"
            >
              <span className="material-symbols-outlined text-[18px]">request_quote</span>
              Cotar Agora
            </Link>
            <a
              className="inline-flex items-center justify-center px-space-sm py-space-xs rounded-lg bg-surface-container text-primary font-headline-sm text-body-sm hover:bg-surface-container-high transition-colors gap-space-xs"
              href="https://wa.me/5541996141352"
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="material-symbols-outlined text-secondary text-[18px]">chat</span>
              <span className="hidden md:inline font-label-code text-body-sm">WhatsApp</span>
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
              <span className="rh-burger" data-aberto={menuAberto} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
        <span className="rh-progresso" aria-hidden="true" />
        <nav
          id="menu-mobile"
          data-aberto={menuAberto}
          className="rh-menu xl:hidden absolute left-0 right-0 top-full bg-surface-card border-b border-border-subtle shadow-lg"
        >
          <div className="max-h-[80vh] overflow-y-auto">
            <ul className="max-w-7xl mx-auto px-margin py-space-sm flex flex-col gap-1">
              {LINKS.map(([to, path, rotulo], i) => {
                const ativo = ehAtivo(to, pathname);
                return (
                  <li key={to} style={{ "--i": i }}>
                    <Link
                      className={`flex items-center justify-between px-space-sm py-3 rounded-lg font-headline-sm text-body-md transition-colors ${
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
                      <span className="material-symbols-outlined text-[18px] opacity-60">chevron_right</span>
                    </Link>
                  </li>
                );
              })}
              <li className="sm:hidden border-t border-border-subtle pt-space-xs mt-space-xs" style={{ "--i": LINKS.length }}>
                <ThemeToggle comRotulo />
              </li>
              <li className="sm:hidden pt-space-xs" style={{ "--i": LINKS.length + 1 }}>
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
          </div>
        </nav>
      </header>
      {/* Fora do <header>: o transform do cabeçalho prenderia um elemento fixed dentro dele. */}
      <div className="rh-veu xl:hidden" data-aberto={menuAberto} aria-hidden="true" onClick={() => setMenuAberto(false)} />
    </div>
  );
}
