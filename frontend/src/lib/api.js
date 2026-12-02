// Cliente simples da API do backend (Express + SQLite).
async function request(path, options) {
  const res = await fetch(`/api${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Erro ${res.status} ao comunicar com o servidor.`);
  return data;
}

/** Envia JSON + arquivos opcionais como multipart/form-data. */
function multipart(path, payload, files = []) {
  const fd = new FormData();
  fd.append("data", JSON.stringify(payload));
  for (const f of files) fd.append("arquivos", f);
  return request(path, { method: "POST", body: fd });
}

export const api = {
  enviarContato: (payload) =>
    request("/contatos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  enviarUsinagem: (payload, files) => multipart("/usinagem", payload, files),
  proximoProtocolo: () => request("/cotacoes/proximo-protocolo"),
  enviarCotacao: (payload, files) => multipart("/cotacoes", payload, files),
};
