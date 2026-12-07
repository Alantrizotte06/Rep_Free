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
    // Primeiros blocos visíveis da página entram em cascata (os de baixo são revelados ao rolar).
    [...main.querySelectorAll("section")]
      .filter((el) => !el.classList.contains("rh-revelar"))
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

/**
 * Revela ao rolar: seções e cartões que começam abaixo da dobra ficam ocultos (classe rh-revelar)
 * e aparecem ao entrar na tela. Só o JS adiciona a classe: sem JS/observer, tudo fica visível.
 */
function prepararRevelacao() {
  if (typeof IntersectionObserver === "undefined" || semMovimento()) return () => {};
  const main = document.querySelector("#root main");
  if (!main) return () => {};

  const dobra = window.innerHeight * 0.92;
  const abaixoDaDobra = (el) => el.getBoundingClientRect().top > dobra;
  const alvos = new Set();

  // Seções de primeiro nível (uma seção dentro de outra acompanha a de fora).
  main.querySelectorAll("section").forEach((sec) => {
    if (!sec.parentElement.closest("main section") && abaixoDaDobra(sec)) alvos.add(sec);
  });
  // Cartões em grade (fora de formulários) entram em cascata dentro da seção.
  main.querySelectorAll(".grid").forEach((grade) => {
    if (grade.closest("form")) return;
    const itens = [...grade.children].filter((el) => !el.matches("script, style, template"));
    if (itens.length < 2) return;
    itens.forEach((el, i) => {
      if (!abaixoDaDobra(el)) return;
      el.style.setProperty("--rh-i", String(i % 6));
      alvos.add(el);
    });
  });

  const io = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add("rh-visivel");
        io.unobserve(el);
        // Terminada a revelação, devolve o elemento às próprias transições (hover dos cartões etc.).
        const limpar = (ev) => {
          if (ev && (ev.target !== el || ev.propertyName !== "translate")) return;
          el.removeEventListener("transitionend", limpar);
          el.classList.remove("rh-revelar", "rh-visivel");
          el.style.removeProperty("--rh-i");
        };
        el.addEventListener("transitionend", limpar);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  alvos.forEach((el) => {
    el.classList.add("rh-revelar");
    io.observe(el);
  });

  return () => {
    io.disconnect();
    alvos.forEach((el) => {
      el.classList.remove("rh-revelar", "rh-visivel");
      el.style.removeProperty("--rh-i");
    });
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
