// Leitura/gravação dos parâmetros de cálculo no banco (uma linha JSONB na tabela config_calculo).
import { pool, um } from "../db.ts";
import { PARAMETROS_PADRAO, validarParametros, type ParametrosCalculo } from "./parametros.ts";

export async function carregarParametros(): Promise<{
  parametros: ParametrosCalculo;
  atualizadoEm: string | null;
  padrao: boolean;
}> {
  const linha = await um<{ dados: unknown; atualizado_em: string }>(
    "SELECT dados, atualizado_em FROM config_calculo WHERE id = 1",
  );
  if (linha) {
    try {
      return { parametros: validarParametros(linha.dados), atualizadoEm: linha.atualizado_em, padrao: false };
    } catch (err) {
      console.error("Parâmetros de cálculo inválidos no banco; usando os valores padrão.", err);
    }
  }
  return { parametros: structuredClone(PARAMETROS_PADRAO), atualizadoEm: null, padrao: true };
}

export async function salvarParametros(entrada: unknown): Promise<ParametrosCalculo> {
  const parametros = validarParametros(entrada);
  await pool.query(
    `INSERT INTO config_calculo (id, dados, atualizado_em) VALUES (1, $1, now())
     ON CONFLICT (id) DO UPDATE SET dados = EXCLUDED.dados, atualizado_em = EXCLUDED.atualizado_em`,
    [JSON.stringify(parametros)],
  );
  return parametros;
}

export async function restaurarPadrao(): Promise<ParametrosCalculo> {
  await pool.query("DELETE FROM config_calculo WHERE id = 1");
  return structuredClone(PARAMETROS_PADRAO);
}
