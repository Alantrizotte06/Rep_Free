// Cliente simples da API do backend (Express + PostgreSQL/Supabase).
async function request(path, options) {
  const res = await fetch(`/api${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Erro ${res.status} ao comunicar com o servidor.`);
  return data;
}

/** Envia JSON + arquivos opcionais como multipart/form-data. */
function multipart(path, payload, files = [], token) {
  const fd = new FormData();
  fd.append("data", JSON.stringify(payload));
  for (const f of files) fd.append("arquivos", f);
  return request(path, { method: "POST", body: fd, ...(token ? auth(token) : {}) });
}

const json = (method, body, token) => ({
  method,
  headers: {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});
const auth = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

export const api = {
  /** Configuração do servidor: { somenteAdmin } (modo em que só o painel /admin é usado). */
  config: () => request("/config"),
  enviarContato: (payload) =>
    request("/contatos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  enviarUsinagem: (payload, files) => multipart("/usinagem", payload, files),
  proximoProtocolo: () => request("/cotacoes/proximo-protocolo"),
  enviarCotacao: (payload, files) => multipart("/cotacoes", payload, files),
  /** Preço estimado por item (cálculo de material + operação da CNC feito no servidor). */
  estimarCotacao: (payload) => request("/calculo/estimativa", json("POST", payload)),
};

/** Rotas administrativas (exigem o ADMIN_TOKEN do servidor). */
export const adminApi = {
  parametros: (token) => request("/calculo/parametros", auth(token)),
  salvarParametros: (token, parametros) => request("/calculo/parametros", json("PUT", parametros, token)),
  restaurarParametros: (token) => request("/calculo/parametros", json("DELETE", undefined, token)),
  simular: (token, payload) => request("/calculo/simular", json("POST", payload, token)),
  /** Estoque de buchas (tubos de matéria-prima) por material. */
  buchas: (token) => request("/calculo/buchas", auth(token)),
  /** Pedidos (cotações concluídas) que foram produzidos com a bucha. */
  pedidosDaBucha: (token, id) => request(`/calculo/buchas/${id}/pedidos`, auth(token)),
  criarBucha: (token, bucha) => request("/calculo/buchas", json("POST", bucha, token)),
  atualizarBucha: (token, id, bucha) => request(`/calculo/buchas/${id}`, json("PUT", bucha, token)),
  excluirBucha: (token, id) => request(`/calculo/buchas/${id}`, json("DELETE", undefined, token)),
  cotacoes: (token) => request("/cotacoes", auth(token)),
  /** Próximo protocolo da sequência (a mesma usada pela página de Orçamento). */
  proximoProtocolo: (token) => request("/cotacoes/proximo-protocolo", auth(token)),
  /** Abre uma cotação pelo painel (cliente, itens e anexos); devolve a cotação completa, já com o protocolo. */
  criarCotacao: (token, payload, files) => multipart("/cotacoes/admin", payload, files, token),
  /**
   * Aceita, recusa, conclui ou reabre (status "recebida") um orçamento; devolve a cotação atualizada.
   * Para "concluida", `buchas` = [{ itemId, buchaId | null }]: a conclusão baixa essas buchas do estoque.
   */
  decidirCotacao: (token, id, status, motivo, buchas) => request(`/cotacoes/${id}/status`, json("PATCH", { status, motivo, buchas }, token)),
  /** Baixa um anexo (rota protegida: precisa do token no cabeçalho, então não serve um <a href>). */
  baixarAnexo: async (token, id) => {
    const res = await fetch(`/api/anexos/${id}`, auth(token));
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `Erro ${res.status} ao baixar o anexo.`);
    }
    return res.blob();
  },
};
