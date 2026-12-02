import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyPageStyles } from "../styles/pageStyles";

/** Troca o CSS da página e reproduz a navegação entre páginas (topo ou âncora). */
export default function RouteEffects() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    applyPageStyles(pathname);
    document.body.style.overflow = "";
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}
