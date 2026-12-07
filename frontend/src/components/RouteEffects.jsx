import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { applyPageStyles } from "../styles/pageStyles";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const semMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const temViewTransition = () => typeof document.startViewTransition === "function";

/** Entrada da página nova: conteúdo sobe levemente, ganhando nitidez e opacidade. */
function animarEntrada() {
  if (!Element.prototype.animate || semMovimento()) return;
  const main = document.querySelector("#root main");
  if (main) {
    main.animate(
      [
        { opacity: 0, transform: "translateY(18px) scale(0.995)", filter: "blur(6px)" },
        { opacity: 1, transform: "none", filter: "blur(0)" },
      ],
      { duration: 600, easing: EASE },
    );
    // Primeiras seções da página entram em cascata (os blocos de baixo são revelados ao rolar).
    [...main.querySelectorAll("section")]
      .slice(0, 3)
      .forEach((el, i) =>
        el.animate(
          [
            { opacity: 0, transform: "translateY(24px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 700, delay: 80 + i * 90, easing: EASE, fill: "backwards" },
        ),
      );
  }
  document.querySelectorAll("#root footer").forEach((el) =>
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 200, easing: "ease-out", fill: "backwards" }),
  );
}

// Blocos que aparecem sozinhos ao rolar (estilo Apple): títulos, textos, imagens, cartões, botões...
const BLOCO = [
  "h1", "h2", "h3", "h4", "p", "img", "table", "iframe", "form", "details", "ul", "ol", "blockquote",
  ".grid > *", ".rounded-lg", ".rounded-xl", ".rounded-2xl", ".rounded-3xl",
  "a.inline-flex", "button", "div.inline-flex",
].join(", ");

/**
 * Escolhe os blocos da página: o mais externo que casa com BLOCO vira uma unidade (um cartão
 * anima inteiro, com o que tem dentro). Blocos mais altos que a tela (ex.: o formulário do
 * Orçamento) são divididos nos blocos de dentro, para cada parte aparecer na sua vez.
 */
function coletarBlocos(raiz, alturaMax) {
  const blocos = [];
  const visitar = (no) => {
    for (const el of no.children) {
      if (el.namespaceURI !== "http://www.w3.org/1999/xhtml" || el.matches("script, style, template")) continue;
      const estilo = getComputedStyle(el);
      // Camadas decorativas e flutuantes ficam como estão.
      if (estilo.position === "absolute" || estilo.position === "fixed" || estilo.display === "none") continue;
      if (!el.matches(BLOCO)) {
        visitar(el);
        continue;
      }
      if (estilo.animationName !== "none") continue; // já tem animação própria (ex.: animate-pulse)
      if (el.getBoundingClientRect().height > alturaMax && el.querySelector(BLOCO)) {
        visitar(el);
        continue;
      }
      blocos.push(el);
    }
  };
  visitar(raiz);
  return blocos;
}

/**
 * Revela ao rolar: os blocos abaixo da dobra ficam ocultos (atributo data-rh-revelar) e aparecem
 * ao entrar na tela; os que entram juntos vêm em leve sequência. Só o JS marca os blocos:
 * sem JS/IntersectionObserver, tudo fica visível. Usa atributo (e não classe) para o React não
 * apagar a marca ao renderizar de novo.
 */
function prepararRevelacao() {
  if (typeof IntersectionObserver === "undefined" || semMovimento()) return () => {};
  const main = document.querySelector("#root main");
  if (!main) return () => {};

  const dobra = window.innerHeight * 0.9;
  const alvos = coletarBlocos(main, window.innerHeight * 0.85).filter(
    (el) => el.getBoundingClientRect().top > dobra,
  );

  const limpar = (el) => {
    el.removeAttribute("data-rh-revelar");
    el.style.removeProperty("--rh-atraso");
  };

  const io = new IntersectionObserver(
    (entradas) => {
      entradas
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach((e, i) => {
          const el = e.target;
          io.unobserve(el);
          el.style.setProperty("--rh-atraso", `${Math.min(i, 5) * 70}ms`);
          el.setAttribute("data-rh-revelar", "visivel");
          // Terminada a revelação, devolve o elemento às próprias transições (hover dos cartões etc.).
          const fim = (ev) => {
            if (ev.target !== el || ev.propertyName !== "translate") return;
            el.removeEventListener("transitionend", fim);
            limpar(el);
          };
          el.addEventListener("transitionend", fim);
        });
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
  );
  alvos.forEach((el) => {
    el.setAttribute("data-rh-revelar", "");
    io.observe(el);
  });

  // Zoom suave das imagens ligado à rolagem (onde o navegador suporta scroll-driven animations).
  const zoom = CSS.supports?.("animation-timeline: view()")
    ? [...main.querySelectorAll("img")].filter(
        (img) => img.getBoundingClientRect().top > dobra && getComputedStyle(img.parentElement).overflow === "hidden",
      )
    : [];
  zoom.forEach((img) => img.setAttribute("data-rh-zoom", ""));

  return () => {
    io.disconnect();
    alvos.forEach(limpar);
    zoom.forEach((img) => img.removeAttribute("data-rh-zoom"));
  };
}

/** Link interno que leva a outra página e que o navegador abriria na mesma aba. */
function linkDeNavegacao(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = e.target.closest?.("a[href]");
  if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self")) return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname === location.pathname) return null;
  // Arquivos e rotas do servidor (API, anexos, imagens) não são páginas do React.
  if (/^\/(api|uploads)\//.test(url.pathname) || /\.(?!html$)\w+$/.test(url.pathname)) return null;
  return url;
}

/** Troca o CSS da página, reproduz a navegação (topo ou âncora) e anima a troca de página. */
export default function RouteEffects() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const anterior = useRef(pathname);
  const [navegacoes, setNavegacoes] = useState(0);

  // Transição de saída: com a View Transitions API, a página atual "sai" (fade + desfoque)
  // enquanto a nova entra. Intercepta os cliques antes do <Link> (fase de captura).
  useEffect(() => {
    if (!temViewTransition()) return;
    const onClick = (e) => {
      if (semMovimento()) return;
      const url = linkDeNavegacao(e);
      if (!url) return;
      e.preventDefault(); // o <Link> vê defaultPrevented e não navega de novo
      const destino = url.pathname + url.search + url.hash;
      document.startViewTransition(() => flushSync(() => navigate(destino)));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate]);

  useLayoutEffect(() => {
    applyPageStyles(pathname);
    document.body.style.overflow = "";
    const trocouPagina = anterior.current !== pathname;
    anterior.current = pathname;
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) el.scrollIntoView();
      else window.scrollTo(0, 0);
    } else {
      window.scrollTo(0, 0);
    }
    const desfazer = prepararRevelacao();
    if (trocouPagina) {
      animarEntrada();
      setNavegacoes((n) => n + 1);
    }
    return desfazer;
  }, [pathname, hash]);

  // Barra de carregamento no topo: remontada (key) a cada troca de página para reiniciar a animação.
  return navegacoes > 0 ? <div key={navegacoes} className="rh-carga" aria-hidden="true" /> : null;
}
