import { useCallback, useEffect, useSyncExternalStore } from "react";

// Tema claro/escuro: classe "dark" no <html>. A escolha fica em localStorage ("tema");
// sem escolha salva, segue o tema do sistema. O index.html aplica o tema antes do primeiro render.
const CHAVE = "tema";
const raiz = () => document.documentElement;

const ouvintes = new Set();
function aplicar(escuro) {
  raiz().classList.toggle("dark", escuro);
  ouvintes.forEach((fn) => fn());
}
function assinar(fn) {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}
function escolhaSalva() {
  try {
    return localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
}

export default function useTema() {
  const escuro = useSyncExternalStore(assinar, () => raiz().classList.contains("dark"));

  // Acompanha o tema do sistema enquanto o usuário não escolheu um.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e) => {
      if (!escolhaSalva()) aplicar(e.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const alternar = useCallback(() => {
    const novo = !raiz().classList.contains("dark");
    try {
      localStorage.setItem(CHAVE, novo ? "escuro" : "claro");
    } catch {
      /* navegação privada: vale só nesta aba */
    }
    aplicar(novo);
  }, []);

  return { escuro, alternar };
}
