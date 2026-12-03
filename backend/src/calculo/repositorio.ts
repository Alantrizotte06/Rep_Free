// Leitura/gravação dos parâmetros de cálculo no banco (uma linha JSON na tabela config_calculo).
import { db } from "../db.ts";
import { PARAMETROS_PADRAO, validarParametros, type ParametrosCalculo } from "./parametros.ts";

const selecionar = db.prepare("SELECT dados, atualizado_em FROM config_calculo WHERE id = 1");
const gravar = db.prepare(`
  INSERT INTO config_calculo (id, dados, atualizado_em) VALUES (1, ?, datetime('now', 'localtime'))
  ON CONFLICT(id) DO UPDATE SET dados = excluded.dados, atualizado_em = excluded.atualizado_em
`);

export function carregarParametros(): { parametros: ParametrosCalculo; atualizadoEm: string | null; padrao: boolean } {
  const linha = selecionar.get() as { dados: string; atualizado_em: string } | undefined;
  if (linha) {
    try {
      return { parametros: validarParametros(JSON.parse(linha.dados)), atualizadoEm: linha.atualizado_em, padrao: false };
    } catch (err) {
      console.error("Parâmetros de cálculo inválidos no banco; usando os valores padrão.", err);
    }
  }
  return { parametros: structuredClone(PARAMETROS_PADRAO), atualizadoEm: null, padrao: true };
}

export function salvarParametros(entrada: unknown): ParametrosCalculo {
  const parametros = validarParametros(entrada);
  gravar.run(JSON.stringify(parametros));
  return parametros;
}

export function restaurarPadrao(): ParametrosCalculo {
  db.prepare("DELETE FROM config_calculo WHERE id = 1").run();
  return structuredClone(PARAMETROS_PADRAO);
}
