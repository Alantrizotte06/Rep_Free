// Máscara de telefone brasileiro: (00) 0000-0000 (fixo) ou (00) 00000-0000 (celular).

/** Formata progressivamente os dígitos digitados (aceita colar "+55 11 9..." ou só números). */
export function formatarTelefone(valor) {
  let d = String(valor || "").replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  const ddd = d.slice(0, 2);
  const resto = d.slice(2);
  if (resto.length <= 4) return `(${ddd}) ${resto}`;
  const corte = d.length === 11 ? 5 : 4;
  return `(${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
}

/**
 * Aplica a máscara direto no <input> (onInput/onChange), mantendo o cursor depois do mesmo
 * dígito em que estava: editar no meio do número não joga o cursor para o fim.
 */
export function mascararTelefone(e) {
  const el = e.target;
  const antes = el.value;
  const cursor = el.selectionStart ?? antes.length;
  const digitosAntes = antes.slice(0, cursor).replace(/\D/g, "").length;
  const novo = formatarTelefone(antes);
  if (novo === antes) return;
  el.value = novo;
  if (document.activeElement !== el) return;
  let pos = 0;
  for (let vistos = 0; pos < novo.length && vistos < digitosAntes; pos++) if (/\d/.test(novo[pos])) vistos++;
  el.setSelectionRange(pos, pos);
}

/** Props comuns dos campos de telefone (sem maxLength: cortaria um "+55 ..." colado antes da máscara). */
export const propsTelefone = { inputMode: "tel", autoComplete: "tel", placeholder: "(00) 00000-0000" };
