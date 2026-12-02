import { ADMIN_TOKEN } from "./config.js";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Texto aparado e limitado (evita gravar valores gigantes). */
export const txt = (v, max = 500) => (v == null ? "" : String(v).trim().slice(0, max));

export function exigir(obj, campos) {
  const faltando = campos.filter((c) => !txt(obj[c]));
  if (faltando.length) throw new HttpError(400, `Campos obrigatórios não preenchidos: ${faltando.join(", ")}`);
}

export function validarEmail(email) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "E-mail inválido.");
}

/** Lê o JSON enviado no campo "data" de um multipart (ou o corpo JSON puro). */
export function lerPayload(req) {
  if (typeof req.body?.data === "string") {
    try {
      return JSON.parse(req.body.data);
    } catch {
      throw new HttpError(400, "Dados da requisição inválidos.");
    }
  }
  return req.body || {};
}

/** Protege as rotas de consulta: exige `Authorization: Bearer <ADMIN_TOKEN>`. */
export function somenteAdmin(req, _res, next) {
  if (!ADMIN_TOKEN) return next(new HttpError(403, "Consulta desabilitada: defina ADMIN_TOKEN no servidor."));
  if (req.get("authorization") !== `Bearer ${ADMIN_TOKEN}`) return next(new HttpError(401, "Não autorizado."));
  next();
}
