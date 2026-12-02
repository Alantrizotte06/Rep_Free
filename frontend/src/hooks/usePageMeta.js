import { useEffect } from "react";

/** Define o <title> e as classes do <body> de cada página, como nos HTML originais. */
export default function usePageMeta(title, bodyClass) {
  useEffect(() => {
    document.title = title;
    document.body.className = bodyClass;
  }, [title, bodyClass]);
}
