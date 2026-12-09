import type { NextFunction, Request, RequestHandler, Response } from "express";
import { ADMIN_TOKEN, SOMENTE_ADMIN } from "./config.ts";

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Corpo de requisição ainda não validado. */
export type Payload = Record<string, unknown>;

/** Texto aparado e limitado (evita gravar valores gigantes). */
export const txt = (v: unknown, max = 500): string => (v == null ? "" : String(v).trim().slice(0, max));

export function exigir(obj: Payload, campos: string[]): void {
  const faltando = campos.filter((c) => !txt(obj[c]));
  if (faltando.length) throw new HttpError(400, `Campos obrigatórios não preenchidos: ${faltando.join(", ")}`);
}

export function validarEmail(email: string): void {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "E-mail inválido.");
}

/** Converte um valor desconhecido em objeto (ou objeto vazio). */
export const obj = (v: unknown): Payload => (v && typeof v === "object" && !Array.isArray(v) ? (v as Payload) : {});

/** Lê o JSON enviado no campo "data" de um multipart (ou o corpo JSON puro). */
export function lerPayload(req: Request): Payload {
  const body = obj(req.body);
  if (typeof body.data === "string") {
    try {
      return obj(JSON.parse(body.data));
    } catch {
      throw new HttpError(400, "Dados da requisição inválidos.");
    }
  }
  return body;
}

/**
 * Envolve um handler assíncrono: o Express 4 não captura promessas rejeitadas,
 * então o erro é repassado ao tratador de erros (next) explicitamente.
 */
export const rota =
  (fn: (req: Request, res: Response) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res).catch(next);
  };

/** Protege as rotas de consulta: exige `Authorization: Bearer <ADMIN_TOKEN>`. */
export function somenteAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!ADMIN_TOKEN) return next(new HttpError(403, "Consulta desabilitada: defina ADMIN_TOKEN no servidor."));
  if (req.get("authorization") !== `Bearer ${ADMIN_TOKEN}`) return next(new HttpError(401, "Não autorizado."));
  next();
}

/** Rotas usadas pelo site público: abertas normalmente; no modo SOMENTE_ADMIN exigem o ADMIN_TOKEN. */
export function publica(req: Request, res: Response, next: NextFunction): void {
  if (!SOMENTE_ADMIN) return next();
  somenteAdmin(req, res, next);
}
