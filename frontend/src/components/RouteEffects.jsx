import { useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { applyPageStyles } from "../styles/pageStyles";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Entrada da página nova: conteúdo sobe levemente, ganhando nitidez e opacidade. */
function animarEntrada() {
  if (!Element.prototype.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const main = document.querySelector("#root main");
  if (main) {
    main.animate(
      [
        { opacity: 0, transform: "translateY(18px) scale(0.995)", filter: "blur(6px)" },
        { opacity: 1, transform: "none", filter: "blur(0)" },
      ],
      { duration: 600, easing: EASE },
    );
    // Primeiros blocos da página entram em cascata.
    [...main.querySelectorAll("section")].slice(0, 3).forEach((el, i) =>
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

/** Troca o CSS da página, reproduz a navegação (topo ou âncora) e anima a troca de página. */
export default function RouteEffects() {
  const { pathname, hash } = useLocation();
  const anterior = useRef(pathname);
  const [navegacoes, setNavegacoes] = useState(0);

  useLayoutEffect(() => {
    applyPageStyles(pathname);
    document.body.style.overflow = "";
    const trocouPagina = anterior.current !== pathname;
    anterior.current = pathname;
    if (trocouPagina) {
      animarEntrada();
      setNavegacoes((n) => n + 1);
    }
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  // Barra de carregamento no topo: remontada (key) a cada troca de página para reiniciar a animação.
  return navegacoes > 0 ? <div key={navegacoes} className="rh-carga" aria-hidden="true" /> : null;
}
