// Painel interno: parâmetros do cálculo de custo/preço (CNC SKF SEAL JET), simulador e cotações recebidas.
// Protegido pelo ADMIN_TOKEN do servidor (o token fica só nesta aba do navegador).
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import usePageMeta from "../../hooks/usePageMeta";
import { adminApi } from "../../lib/api";
import ThemeToggle from "../../components/ThemeToggle";

const CHAVE_TOKEN = "admin-token";
const brl = (v) => (v == null ? "—" : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));
const fmt = (v, casas = 2) => (v == null ? "—" : Number(v).toLocaleString("pt-BR", { maximumFractionDigits: casas }));
const pct = (v) => (v == null || !Number.isFinite(v) ? "—" : `${fmt(v * 100, 1)}%`);
const n = (v) => Number(String(v).replace(",", ".")) || 0;
/** "AAAA-MM-DD HH:MM:SS" (formato do servidor) → "DD/MM/AAAA HH:MM". */
const dataBr = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(s || "");
  return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}` : s || "—";
};
const iniciais = (s) =>
  (s || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
const tamanhoArquivo = (b) => (b == null ? "" : b < 1024 * 1024 ? `${fmt(b / 1024, 0)} KB` : `${fmt(b / 1024 / 1024, 1)} MB`);

const CAMPOS_MAQUINA = [
  ["depreciacaoHora", "Depreciação da máquina", "R$/h"],
  ["operadorHora", "Operador (salário + encargos)", "R$/h"],
  ["manutencaoHora", "Manutenção", "R$/h"],
  ["ferramentasHora", "Ferramentas / insertos", "R$/h"],
  ["potenciaKw", "Potência consumida", "kW"],
  ["precoKwh", "Preço da energia", "R$/kWh"],
  ["eficienciaPct", "Eficiência real (OEE)", "%"],
  ["setupMin", "Setup por item (programa + fixação)", "min"],
  ["manuseioMinPorPeca", "Manuseio por peça", "min"],
  ["larguraCorteMm", "Largura de corte (sangria)", "mm"],
  ["diametroMinMm", "Diâmetro interno mínimo", "mm"],
  ["diametroMaxMm", "Diâmetro externo máximo", "mm"],
  ["alturaMaxMm", "Altura máxima", "mm"],
];
const CAMPOS_TUBO = [
  ["sobremetalRadialMm", "Sobremetal por lado (diâmetro)", "mm"],
  ["sobremetalAxialMm", "Sobremetal por face (altura)", "mm"],
  ["passoDiametroMm", "Passo dos tubos em estoque", "mm"],
];
const CAMPOS_COMERCIAL = [
  ["custosIndiretosPct", "Custos indiretos", "%"],
  ["margemPct", "Margem de lucro", "%"],
  ["impostosPct", "Impostos sobre a venda", "%"],
  ["valorMinimoItem", "Valor mínimo por item", "R$"],
];
const CAMPOS_MATERIAL = [
  ["nome", "Material (igual ao texto da página)", "text"],
  ["densidade", "Densidade g/cm³"],
  ["precoKg", "Preço R$/kg"],
  ["taxaRemocao", "Remoção cm³/min"],
  ["perdaPct", "Perda %"],
];
const CAMPOS_PERFIL = [
  ["nome", "Perfil (igual ao texto da página)", "text"],
  ["fatorSecao", "Fator de seção (0–1)"],
  ["fatorComplexidade", "Complexidade ×"],
  ["tempoExtraMin", "Tempo extra min"],
];

// ---------------------------------------------------------------------------------------------
// Peças visuais
// ---------------------------------------------------------------------------------------------

const input =
  "w-full h-10 rounded-lg border border-border-precision bg-surface-card px-3 text-base sm:text-sm text-on-surface shadow-sm transition " +
  "placeholder:text-on-surface-variant/60 hover:border-on-surface-variant/40 focus:border-secondary focus:ring-4 focus:ring-secondary/15";
const botao =
  "inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg text-sm font-semibold transition-all disabled:opacity-50 disabled:pointer-events-none";
const botaoPrimario = `${botao} bg-primary text-white shadow-sm shadow-primary/20 hover:bg-primary-container hover:shadow-md active:scale-[0.98]`;
const botaoSecundario = `${botao} border border-border-precision bg-surface-card text-on-surface hover:bg-surface-container-low hover:border-on-surface-variant/40`;
const rotuloCampo = "text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant";

function Icone({ nome, className = "" }) {
  return (
    <span aria-hidden="true" className={`material-symbols-outlined leading-none ${className}`}>
      {nome}
    </span>
  );
}

function Card({ titulo, descricao, icone, children, extra, className = "" }) {
  return (
    <section
      className={`bg-surface-card rounded-2xl border border-border-subtle shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,50,30,0.12)] ${className}`}
    >
      {titulo && (
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 pt-5">
          <div className="flex items-center gap-3 min-w-0">
            {icone && (
              <span className="grid place-items-center w-10 h-10 shrink-0 rounded-xl bg-secondary/10 text-secondary ring-1 ring-secondary/15">
                <Icone nome={icone} className="text-[20px]" />
              </span>
            )}
            <div className="min-w-0">
              <h2 className="font-headline-sm text-base font-bold text-on-surface break-words">{titulo}</h2>
              {descricao && <p className="text-xs text-on-surface-variant">{descricao}</p>}
            </div>
          </div>
          {extra}
        </header>
      )}
      <div className="p-5 sm:p-6 space-y-4">{children}</div>
    </section>
  );
}

function CampoNumero({ rotulo, unidade, value, onChange }) {
  return (
    <label className="flex flex-col justify-between gap-1.5">
      <span className="text-xs font-medium text-on-surface-variant">{rotulo}</span>
      <span className="relative">
        <input
          className={`${input} pr-16 font-label-code tabular-nums`}
          inputMode="decimal"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
        {unidade && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[11px] font-semibold text-on-surface-variant/80">
            {unidade}
          </span>
        )}
      </span>
    </label>
  );
}

function Selo({ children, tom = "neutro", icone }) {
  const tons = {
    neutro: "bg-surface-container-low text-on-surface-variant ring-border-precision/60",
    verde: "bg-secondary/10 text-secondary ring-secondary/20",
    ambar: "bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-300",
    vermelho: "bg-urgent-red/10 text-urgent-red ring-urgent-red/25 dark:text-red-300",
  };
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${tons[tom]}`}>
      {icone && <Icone nome={icone} className="text-[14px]" />}
      {children}
    </span>
  );
}

function tomUrgencia(u) {
  const s = (u || "").toLowerCase();
  if (/emerg|crít|crit|imediat/.test(s)) return "vermelho";
  if (/urg|prior|expres|rápid|rapid/.test(s)) return "ambar";
  return "neutro";
}

function Kpi({ rotulo, valor, detalhe, icone, destaque }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 ${
        destaque
          ? "border-transparent bg-gradient-to-br from-primary to-primary-container text-white shadow-lg shadow-primary/25"
          : "border-border-subtle bg-surface-card shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className={`text-[11px] font-semibold uppercase tracking-wider ${destaque ? "text-white/70" : "text-on-surface-variant"}`}>
          {rotulo}
        </span>
        <Icone nome={icone} className={`text-[20px] ${destaque ? "text-secondary-container" : "text-secondary"}`} />
      </div>
      <p className="mt-2 font-headline-sm text-xl sm:text-2xl font-bold tabular-nums tracking-tight break-words">{valor}</p>
      {detalhe && <p className={`mt-0.5 text-xs ${destaque ? "text-white/70" : "text-on-surface-variant"}`}>{detalhe}</p>}
      {destaque && <div className="pointer-events-none absolute -right-10 -bottom-12 h-36 w-36 rounded-full bg-secondary-container/20 blur-2xl" />}
    </div>
  );
}

function Vazio({ icone, titulo, texto }) {
  return (
    <div className="rounded-2xl border border-dashed border-border-precision bg-surface-card/60 px-6 py-14 text-center">
      <span className="mx-auto grid place-items-center w-14 h-14 rounded-2xl bg-surface-container-low text-on-surface-variant">
        <Icone nome={icone} className="text-[28px]" />
      </span>
      <p className="mt-4 font-headline-sm font-bold text-on-surface">{titulo}</p>
      {texto && <p className="mt-1 text-sm text-on-surface-variant">{texto}</p>}
    </div>
  );
}

function Carregando({ texto = "Carregando…" }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-on-surface-variant">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-secondary/25 border-t-secondary" />
      {texto}
    </div>
  );
}

function Alerta({ ok, children }) {
  return (
    <p
      role="status"
      className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
        ok ? "bg-secondary/10 text-secondary" : "bg-urgent-red/10 text-urgent-red dark:text-red-300"
      }`}
    >
      <Icone nome={ok ? "check_circle" : "error"} className="text-[18px] mt-px" />
      <span>{children}</span>
    </p>
  );
}

function TabelaEditavel({ linhas, campos, onChange, onRemover, onAdicionar, rotuloAdicionar }) {
  return (
    <div className="space-y-3">
      <div className="md:hidden space-y-3">
        {linhas.map((linha, i) => (
          <div key={i} className="rounded-xl border border-border-subtle bg-surface-slate p-3 grid grid-cols-2 gap-3">
            {campos.map(([k, rotulo, tipo]) => (
              <label key={k} className={`flex flex-col justify-between gap-1.5 text-xs font-medium text-on-surface-variant ${tipo === "text" ? "col-span-2" : ""}`}>
                <span>{rotulo}</span>
                <input
                  className={`${input} ${tipo === "text" ? "" : "font-label-code tabular-nums"}`}
                  inputMode={tipo === "text" ? undefined : "decimal"}
                  value={linha[k] ?? ""}
                  onChange={(e) => onChange(i, k, e.target.value)}
                />
              </label>
            ))}
            <button
              type="button"
              className="col-span-2 justify-self-end inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-urgent-red text-xs font-semibold hover:bg-urgent-red/10"
              onClick={() => onRemover(i)}
            >
              <Icone nome="delete" className="text-[16px]" /> Remover
            </button>
          </div>
        ))}
      </div>
      <div className="hidden md:block overflow-x-auto rounded-xl border border-border-subtle">
        <table className="w-full text-sm">
          <thead className="bg-surface-slate">
            <tr className="text-left">
              {campos.map(([k, rotulo]) => (
                <th key={k} className={`px-3 py-2.5 ${rotuloCampo}`}>
                  {rotulo}
                </th>
              ))}
              <th className="w-12" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {linhas.map((linha, i) => (
              <tr key={i} className="group hover:bg-surface-slate/60 transition-colors">
                {campos.map(([k, , tipo]) => (
                  <td key={k} className={`px-3 py-2 ${tipo === "text" ? "min-w-[220px]" : "min-w-[100px]"}`}>
                    <input
                      className={`${input} ${tipo === "text" ? "" : "font-label-code tabular-nums"}`}
                      inputMode={tipo === "text" ? undefined : "decimal"}
                      value={linha[k] ?? ""}
                      onChange={(e) => onChange(i, k, e.target.value)}
                    />
                  </td>
                ))}
                <td className="px-2 py-2 text-center">
                  <button
                    type="button"
                    aria-label="Remover linha"
                    title="Remover"
                    className="grid place-items-center w-9 h-9 rounded-lg text-on-surface-variant opacity-60 group-hover:opacity-100 hover:bg-urgent-red/10 hover:text-urgent-red transition"
                    onClick={() => onRemover(i)}
                  >
                    <Icone nome="delete" className="text-[18px]" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className={`${botaoSecundario} w-full sm:w-auto border-dashed`} onClick={onAdicionar}>
        <Icone nome="add" className="text-[18px]" /> {rotuloAdicionar}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Detalhe de um item calculado
// ---------------------------------------------------------------------------------------------

function Dado({ rotulo, children }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5 border-b border-dashed border-border-subtle last:border-0">
      <dt className="text-on-surface-variant">{rotulo}</dt>
      <dd className="text-right font-medium text-on-surface font-label-code tabular-nums">{children}</dd>
    </div>
  );
}

function Painel({ titulo, icone, children }) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface-slate/70 p-4">
      <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-on-surface">
        <Icone nome={icone} className="text-[18px] text-secondary" />
        {titulo}
      </h3>
      {children}
    </div>
  );
}

/** Detalhamento de um item calculado (material, tubo, tempos, custos, formação de preço). */
export function DetalheItem({ d }) {
  if (!d) return <p className="text-sm text-on-surface-variant">Sem cálculo registrado.</p>;
  if (d.status !== "calculado") {
    return (
      <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-800 ring-1 ring-inset ring-amber-500/25 dark:text-amber-200">
        <Icone nome="engineering" className="text-[20px]" />
        <p>
          <strong>Sob análise técnica:</strong> {d.motivo}
        </p>
      </div>
    );
  }
  const linhas = [
    ["Material (com perdas)", d.porPeca.material],
    ["Operação CNC", d.porPeca.operacao],
    ["Setup rateado", d.porPeca.setup],
    ["Custo direto", d.porPeca.custoDireto, true],
    ["Custos indiretos", d.porPeca.custosIndiretos],
    ["Custo total", d.porPeca.custoTotal, true],
    ["Margem", d.porPeca.margem],
    ["Impostos", d.porPeca.impostos],
    ["Acréscimo de urgência", d.porPeca.urgencia],
    ["Preço unitário", d.porPeca.precoUnitario, true],
  ];
  return (
    <div className="grid lg:grid-cols-3 gap-3 text-sm break-words">
      <Painel titulo="Matéria-prima" icone="inventory_2">
        <dl>
          <Dado rotulo="Material">{d.material}</Dado>
          <Dado rotulo="Peça">
            Ø{fmt(d.dimensoesMm.dInterno)} × Ø{fmt(d.dimensoesMm.dExterno)} × {fmt(d.dimensoesMm.altura)} mm
          </Dado>
          <Dado rotulo="Tubo">
            Ø{fmt(d.tubo.diametroInternoMm)} × Ø{fmt(d.tubo.diametroExternoMm)} mm
          </Dado>
          <Dado rotulo="Consumo / peça">{fmt(d.tubo.comprimentoPorPecaMm)} mm</Dado>
          <Dado rotulo="Consumo no lote">{fmt(d.tubo.comprimentoTotalMm)} mm</Dado>
          <Dado rotulo="Massa / peça">{fmt(d.tubo.massaPorPecaKg * 1000, 1)} g</Dado>
          <Dado rotulo="Volume removido">{fmt(d.volumes.removidoCm3)} cm³</Dado>
        </dl>
      </Painel>
      <Painel titulo={`Operação · ${d.perfil}`} icone="precision_manufacturing">
        <dl>
          <Dado rotulo="Usinagem">{fmt(d.tempos.usinagemMinPorPeca)} min/pç</Dado>
          <Dado rotulo="Com eficiência">{fmt(d.tempos.efetivoMinPorPeca)} min/pç</Dado>
          <Dado rotulo="Setup">{fmt(d.tempos.setupMinLote)} min</Dado>
          <Dado rotulo={`Lote (${d.quantidade} pçs)`}>{fmt(d.tempos.totalLoteMin / 60)} h</Dado>
          <Dado rotulo="Hora-máquina">{brl(d.custoHoraMaquina)}</Dado>
        </dl>
      </Painel>
      <Painel titulo="Formação do preço (por peça)" icone="receipt_long">
        <table className="w-full">
          <tbody>
            {linhas.map(([rotulo, valor, destaque]) => (
              <tr key={rotulo} className={destaque ? "font-semibold text-on-surface border-t border-border-precision" : "text-on-surface-variant"}>
                <td className="py-1">{rotulo}</td>
                <td className="py-1 text-right font-label-code tabular-nums">{brl(valor)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 flex items-center justify-between rounded-lg bg-primary px-3 py-2.5 text-white">
          <span className="text-xs font-semibold uppercase tracking-wider text-white/75">Total do lote</span>
          <span className="font-label-code text-base font-bold tabular-nums">{brl(d.lote.precoTotal)}</span>
        </div>
      </Painel>
      {d.observacoes?.length > 0 && (
        <ul className="lg:col-span-3 space-y-1 rounded-xl bg-surface-container-low/60 px-4 py-3 text-xs text-on-surface-variant">
          {d.observacoes.map((o) => (
            <li key={o} className="flex gap-2">
              <Icone nome="info" className="text-[14px] mt-px text-secondary" />
              {o}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Buchas compatíveis com um item
// ---------------------------------------------------------------------------------------------

/** Buchas do estoque que atendem as medidas de um item (calculado no servidor). */
export function BuchasCompativeis({ b }) {
  if (!b) return null;
  if (b.status !== "ok") {
    return (
      <Painel titulo="Buchas compatíveis" icone="donut_large">
        <p className="text-sm text-on-surface-variant">{b.motivo || "Sem medidas para verificar."}</p>
      </Painel>
    );
  }
  const nec = b.necessario;
  return (
    <Painel titulo={`Buchas compatíveis (${b.opcoes.length})`} icone="donut_large">
      <p className="mb-3 text-xs text-on-surface-variant">
        Precisa de bucha com Ø interno ≤ <strong className="font-label-code text-on-surface">{fmt(nec.dInternoMaxMm)}</strong> mm, Ø externo ≥{" "}
        <strong className="font-label-code text-on-surface">{fmt(nec.dExternoMinMm)}</strong> mm e{" "}
        <strong className="font-label-code text-on-surface">{fmt(nec.comprimentoPorPecaMm)}</strong> mm de comprimento por peça
        {b.material ? (
          <>
            {" "}
            · material <strong className="text-on-surface">{b.material}</strong>
          </>
        ) : (
          " · material não definido: todas as buchas avaliadas"
        )}
        .
      </p>
      {b.opcoes.length === 0 ? (
        <div className="flex items-start gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-800 ring-1 ring-inset ring-amber-500/25 dark:text-amber-200">
          <Icone nome="warning" className="text-[18px] mt-px" />
          <span>
            Nenhuma bucha em estoque atende esta peça.
            {b.outrosMateriais > 0 && ` ${b.outrosMateriais} de outro material serviria${b.outrosMateriais > 1 ? "m" : ""} pela medida.`}
          </span>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border-subtle bg-surface-card">
          <table className="w-full text-sm">
            <thead className="bg-surface-slate">
              <tr className="text-left">
                {["Bucha (Øi × Øe × C)", "Material", "Sobra int./ext.", "Aproveit.", "Pçs/bucha", "Estoque", "Lote"].map((t) => (
                  <th key={t} className={`px-3 py-2 ${rotuloCampo} whitespace-nowrap`}>
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {b.opcoes.map((o, i) => (
                <tr key={o.id} className={i === 0 && o.estoque > 0 ? "bg-secondary/5" : ""}>
                  <td className="px-3 py-2 font-label-code tabular-nums whitespace-nowrap">
                    {i === 0 && o.estoque > 0 && <Icone nome="star" className="mr-1 text-[14px] text-secondary align-[-2px]" />}
                    Ø{fmt(o.dInternoMm)} × Ø{fmt(o.dExternoMm)} × {fmt(o.comprimentoMm)}
                  </td>
                  <td className="px-3 py-2 text-on-surface-variant">{o.material}</td>
                  <td className="px-3 py-2 font-label-code tabular-nums whitespace-nowrap">
                    {fmt(o.sobraInternaMm)} / {fmt(o.sobraExternaMm)} mm
                  </td>
                  <td className="px-3 py-2 font-label-code tabular-nums">{fmt(o.aproveitamentoPct, 0)}%</td>
                  <td className="px-3 py-2 font-label-code tabular-nums">{o.pecasPorBucha}</td>
                  <td className="px-3 py-2 font-label-code tabular-nums">{o.estoque}</td>
                  <td className="px-3 py-2">
                    {o.estoque === 0 ? (
                      <Selo tom="vermelho">Sem estoque</Selo>
                    ) : o.atendeLote ? (
                      <Selo tom="verde" icone="check">
                        {o.buchasNecessarias} bucha{o.buchasNecessarias > 1 ? "s" : ""}
                      </Selo>
                    ) : (
                      <Selo tom="ambar">
                        {o.pecasEmEstoque} de {b.quantidade} pçs
                      </Selo>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Painel>
  );
}

// ---------------------------------------------------------------------------------------------
// Aba Buchas (estoque de tubos de matéria-prima)
// ---------------------------------------------------------------------------------------------

const BUCHA_VAZIA = { material: "", dInternoMm: "", dExternoMm: "", comprimentoMm: "", quantidade: "1", observacao: "" };

function AbaBuchas({ token, parametros }) {
  const [buchas, setBuchas] = useState(null);
  const [erro, setErro] = useState(null);
  const [form, setForm] = useState({ ...BUCHA_VAZIA, material: parametros.materiais[0]?.nome || "" });
  const [editando, setEditando] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const [filtro, setFiltro] = useState("todos");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const carregar = useCallback(() => {
    adminApi
      .buchas(token)
      .then((r) => {
        setBuchas(r);
        setErro(null);
      })
      .catch((err) => setErro(err.message));
  }, [token]);
  useEffect(carregar, [carregar]);

  const materiais = useMemo(
    () => [...new Set([...parametros.materiais.map((m) => m.nome), ...(buchas || []).map((b) => b.material)])],
    [parametros.materiais, buchas],
  );
  const lista = useMemo(() => (buchas || []).filter((b) => filtro === "todos" || b.material === filtro), [buchas, filtro]);
  const grupos = useMemo(() => {
    const g = new Map();
    for (const b of lista) g.set(b.material, [...(g.get(b.material) || []), b]);
    return [...g.entries()];
  }, [lista]);

  function limpar() {
    setEditando(null);
    setForm((f) => ({ ...BUCHA_VAZIA, material: f.material }));
  }

  function editar(b) {
    setEditando(b.id);
    setMensagem(null);
    setForm({
      material: b.material,
      dInternoMm: String(b.dInternoMm),
      dExternoMm: String(b.dExternoMm),
      comprimentoMm: String(b.comprimentoMm),
      quantidade: String(b.quantidade),
      observacao: b.observacao || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function salvar(e) {
    e.preventDefault();
    setSalvando(true);
    setMensagem(null);
    try {
      if (editando) await adminApi.atualizarBucha(token, editando, form);
      else await adminApi.criarBucha(token, form);
      setMensagem({ ok: true, texto: editando ? "Bucha atualizada." : "Bucha cadastrada." });
      limpar();
      carregar();
    } catch (err) {
      setMensagem({ ok: false, texto: err.message });
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(b) {
    if (!confirm(`Excluir a bucha Ø${fmt(b.dInternoMm)} × Ø${fmt(b.dExternoMm)} × ${fmt(b.comprimentoMm)} mm (${b.material})?`)) return;
    try {
      await adminApi.excluirBucha(token, b.id);
      if (editando === b.id) limpar();
      carregar();
    } catch (err) {
      setMensagem({ ok: false, texto: err.message });
    }
  }

  const totalEstoque = (buchas || []).reduce((s, b) => s + b.quantidade, 0);

  return (
    <div className="space-y-5">
      <Card
        titulo={editando ? "Editar bucha" : "Cadastrar bucha"}
        descricao="Medidas do tubo de matéria-prima em mm. A compatibilidade com as peças usa o sobremetal e a largura de corte dos Parâmetros."
        icone="donut_large"
      >
        <form className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end" onSubmit={salvar}>
          <label className="flex flex-col gap-1.5 col-span-2">
            <span className="text-xs font-medium text-on-surface-variant">Material</span>
            <input className={input} list="buchas-materiais" value={form.material} onChange={(e) => set("material", e.target.value)} required />
            <datalist id="buchas-materiais">
              {materiais.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </label>
          <CampoNumero rotulo="Ø interno" unidade="mm" value={form.dInternoMm} onChange={(v) => set("dInternoMm", v)} />
          <CampoNumero rotulo="Ø externo" unidade="mm" value={form.dExternoMm} onChange={(v) => set("dExternoMm", v)} />
          <CampoNumero rotulo="Comprimento" unidade="mm" value={form.comprimentoMm} onChange={(v) => set("comprimentoMm", v)} />
          <CampoNumero rotulo="Quantidade em estoque" unidade="un" value={form.quantidade} onChange={(v) => set("quantidade", v)} />
          <label className="flex flex-col gap-1.5 col-span-2">
            <span className="text-xs font-medium text-on-surface-variant">Observação (opcional)</span>
            <input
              className={input}
              maxLength={500}
              placeholder="Ex.: prateleira B3, lote do fornecedor…"
              value={form.observacao}
              onChange={(e) => set("observacao", e.target.value)}
            />
          </label>
          <div className="col-span-2 md:col-span-4 flex flex-wrap items-center gap-2">
            <button type="submit" className={botaoPrimario} disabled={salvando}>
              <Icone nome={salvando ? "progress_activity" : editando ? "save" : "add"} className={`text-[18px] ${salvando ? "animate-spin" : ""}`} />
              {editando ? "Salvar alterações" : "Adicionar bucha"}
            </button>
            {editando && (
              <button type="button" className={botaoSecundario} onClick={limpar}>
                Cancelar edição
              </button>
            )}
            {mensagem && (
              <div className="w-full sm:w-auto sm:ml-auto">
                <Alerta ok={mensagem.ok}>{mensagem.texto}</Alerta>
              </div>
            )}
          </div>
        </form>
      </Card>

      <Card
        titulo="Estoque de buchas"
        descricao={buchas ? `${buchas.length} medidas · ${totalEstoque} unidades` : null}
        icone="inventory"
        extra={
          <select className={`${input} sm:w-64`} value={filtro} onChange={(e) => setFiltro(e.target.value)} aria-label="Filtrar por material">
            <option value="todos">Todos os materiais</option>
            {materiais.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        }
      >
        {erro && <Alerta ok={false}>{erro}</Alerta>}
        {!buchas && !erro ? (
          <Carregando texto="Carregando buchas…" />
        ) : lista.length === 0 ? (
          <Vazio icone="donut_large" titulo="Nenhuma bucha cadastrada" texto="Cadastre as medidas dos tubos em estoque para ver a compatibilidade nos orçamentos." />
        ) : (
          grupos.map(([material, itens]) => (
            <div key={material} className="space-y-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-on-surface">
                <Icone nome="inventory_2" className="text-[18px] text-secondary" />
                {material}
                <Selo>{itens.length}</Selo>
              </h3>
              <div className="overflow-x-auto rounded-xl border border-border-subtle">
                <table className="w-full text-sm">
                  <thead className="bg-surface-slate">
                    <tr className="text-left">
                      {["Ø interno", "Ø externo", "Comprimento", "Parede", "Estoque", "Observação", ""].map((t, i) => (
                        <th key={i} className={`px-3 py-2.5 ${rotuloCampo} whitespace-nowrap`}>
                          {t}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {itens.map((b) => (
                      <tr key={b.id} className={`group transition-colors ${editando === b.id ? "bg-secondary/5" : "hover:bg-surface-slate/60"}`}>
                        <td className="px-3 py-2 font-label-code tabular-nums">{fmt(b.dInternoMm)} mm</td>
                        <td className="px-3 py-2 font-label-code tabular-nums">{fmt(b.dExternoMm)} mm</td>
                        <td className="px-3 py-2 font-label-code tabular-nums">{fmt(b.comprimentoMm)} mm</td>
                        <td className="px-3 py-2 font-label-code tabular-nums text-on-surface-variant">{fmt((b.dExternoMm - b.dInternoMm) / 2)} mm</td>
                        <td className="px-3 py-2">
                          <Selo tom={b.quantidade > 0 ? "verde" : "vermelho"}>{b.quantidade} un</Selo>
                        </td>
                        <td className="px-3 py-2 text-on-surface-variant min-w-[160px]">{b.observacao || "—"}</td>
                        <td className="px-2 py-2 whitespace-nowrap text-right">
                          <button
                            type="button"
                            title="Editar"
                            aria-label="Editar bucha"
                            className="inline-grid place-items-center w-9 h-9 rounded-lg text-on-surface-variant hover:bg-secondary/10 hover:text-secondary transition"
                            onClick={() => editar(b)}
                          >
                            <Icone nome="edit" className="text-[18px]" />
                          </button>
                          <button
                            type="button"
                            title="Excluir"
                            aria-label="Excluir bucha"
                            className="inline-grid place-items-center w-9 h-9 rounded-lg text-on-surface-variant hover:bg-urgent-red/10 hover:text-urgent-red transition"
                            onClick={() => excluir(b)}
                          >
                            <Icone nome="delete" className="text-[18px]" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Aba Parâmetros
// ---------------------------------------------------------------------------------------------

function AbaParametros({ token, parametros, setParametros, onSalvo }) {
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const p = parametros;

  const custoHora = useMemo(() => {
    const m = p.maquina;
    return n(m.depreciacaoHora) + n(m.operadorHora) + n(m.manutencaoHora) + n(m.ferramentasHora) + n(m.potenciaKw) * n(m.precoKwh);
  }, [p.maquina]);

  const setSecao = (secao, campo, valor) => setParametros({ ...p, [secao]: { ...p[secao], [campo]: valor } });
  const setLista = (lista, i, campo, valor) =>
    setParametros({ ...p, [lista]: p[lista].map((linha, j) => (j === i ? { ...linha, [campo]: valor } : linha)) });
  const removerDaLista = (lista, i) => setParametros({ ...p, [lista]: p[lista].filter((_, j) => j !== i) });
  const adicionarNaLista = (lista, nova) => setParametros({ ...p, [lista]: [...p[lista], nova] });

  async function executar(acao, sucesso) {
    setSalvando(true);
    setMensagem(null);
    try {
      const r = await acao();
      setParametros(r.parametros);
      onSalvo?.();
      setMensagem({ ok: true, texto: sucesso });
    } catch (err) {
      setMensagem({ ok: false, texto: err.message });
    } finally {
      setSalvando(false);
    }
  }

  const salvar = () => executar(() => adminApi.salvarParametros(token, p), "Parâmetros salvos. Novas cotações já usam estes valores.");
  const restaurar = () => {
    if (!confirm("Restaurar todos os parâmetros para os valores de exemplo? Os valores atuais serão perdidos.")) return;
    executar(() => adminApi.restaurarParametros(token), "Valores de exemplo restaurados.");
  };

  return (
    <div className="space-y-5">
      <Card
        titulo="Máquina"
        descricao="Custos por hora, consumo e limites de usinagem"
        icone="precision_manufacturing"
        extra={
          <div className="rounded-xl bg-primary px-4 py-2 text-right text-white shadow-sm shadow-primary/20">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/70">Custo da hora</span>
            <span className="font-label-code text-lg font-bold tabular-nums">{brl(custoHora)}</span>
          </div>
        }
      >
        <label className="flex flex-col gap-1.5 max-w-md">
          <span className="text-xs font-medium text-on-surface-variant">Modelo / identificação</span>
          <input className={input} value={p.maquina.modelo} onChange={(e) => setSecao("maquina", "modelo", e.target.value)} />
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CAMPOS_MAQUINA.map(([k, rotulo, unidade]) => (
            <CampoNumero key={k} rotulo={rotulo} unidade={unidade} value={p.maquina[k]} onChange={(v) => setSecao("maquina", k, v)} />
          ))}
        </div>
      </Card>

      <Card titulo="Tubo de matéria-prima" descricao="Sobremetal e passo dos tubos em estoque" icone="straighten">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CAMPOS_TUBO.map(([k, rotulo, unidade]) => (
            <CampoNumero key={k} rotulo={rotulo} unidade={unidade} value={p.tubo[k]} onChange={(v) => setSecao("tubo", k, v)} />
          ))}
        </div>
      </Card>

      <Card titulo="Materiais" descricao={`${p.materiais.length} cadastrados`} icone="inventory_2">
        <TabelaEditavel
          linhas={p.materiais}
          campos={CAMPOS_MATERIAL}
          onChange={(i, k, v) => setLista("materiais", i, k, v)}
          onRemover={(i) => removerDaLista("materiais", i)}
          onAdicionar={() => adicionarNaLista("materiais", { nome: "", densidade: "", precoKg: "", taxaRemocao: "", perdaPct: "10" })}
          rotuloAdicionar="Adicionar material"
        />
      </Card>

      <Card titulo="Perfis" descricao={`${p.perfis.length} cadastrados`} icone="category">
        <TabelaEditavel
          linhas={p.perfis}
          campos={CAMPOS_PERFIL}
          onChange={(i, k, v) => setLista("perfis", i, k, v)}
          onRemover={(i) => removerDaLista("perfis", i)}
          onAdicionar={() => adicionarNaLista("perfis", { nome: "", fatorSecao: "0.7", fatorComplexidade: "1", tempoExtraMin: "0" })}
          rotuloAdicionar="Adicionar perfil"
        />
        <div className="rounded-xl bg-surface-slate p-4 space-y-3">
          <p className="flex items-center gap-2 text-xs text-on-surface-variant">
            <Icone nome="info" className="text-[16px] text-secondary" />
            Perfil não cadastrado usa os fatores padrão abaixo.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-2xl">
            {CAMPOS_PERFIL.slice(1).map(([k, rotulo]) => (
              <CampoNumero key={k} rotulo={rotulo} unidade="padrão" value={p.perfilPadrao[k]} onChange={(v) => setSecao("perfilPadrao", k, v)} />
            ))}
          </div>
        </div>
      </Card>

      <Card titulo="Comercial" descricao="Formação do preço de venda e urgência" icone="payments">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CAMPOS_COMERCIAL.map(([k, rotulo, unidade]) => (
            <CampoNumero key={k} rotulo={rotulo} unidade={unidade} value={p.comercial[k]} onChange={(v) => setSecao("comercial", k, v)} />
          ))}
        </div>
        <div className="border-t border-border-subtle pt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(p.comercial.urgencia).map(([chave, valor]) => (
            <CampoNumero
              key={chave}
              rotulo={`Urgência: ${chave}`}
              unidade="× preço"
              value={valor}
              onChange={(v) => setSecao("comercial", "urgencia", { ...p.comercial.urgencia, [chave]: v })}
            />
          ))}
          <label className="col-span-2 md:col-span-1 flex flex-col justify-between gap-1.5">
            <span className="text-xs font-medium text-on-surface-variant">Material de referência (cliente “não sei”)</span>
            <select
              className={input}
              value={p.comercial.materialReferencia}
              onChange={(e) => setSecao("comercial", "materialReferencia", e.target.value)}
            >
              {p.materiais.map((m, i) => (
                <option key={i} value={m.nome}>
                  {m.nome}
                </option>
              ))}
            </select>
          </label>
        </div>
      </Card>

      <div className="sticky bottom-3 z-10 pb-[env(safe-area-inset-bottom)]">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 rounded-2xl border border-border-subtle bg-surface-card/90 p-3 shadow-xl shadow-black/10 backdrop-blur-md">
          <button type="button" className={`${botaoPrimario} flex-1 sm:flex-none`} disabled={salvando} onClick={salvar}>
            <Icone nome={salvando ? "progress_activity" : "save"} className={`text-[18px] ${salvando ? "animate-spin" : ""}`} />
            {salvando ? "Salvando…" : "Salvar parâmetros"}
          </button>
          <button type="button" className={`${botaoSecundario} flex-1 sm:flex-none`} disabled={salvando} onClick={restaurar}>
            <Icone nome="restart_alt" className="text-[18px]" />
            <span className="sm:hidden">Restaurar exemplo</span>
            <span className="hidden sm:inline">Restaurar valores de exemplo</span>
          </button>
          {mensagem && (
            <div className="w-full sm:w-auto sm:ml-auto">
              <Alerta ok={mensagem.ok}>{mensagem.texto}</Alerta>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Aba Simulador
// ---------------------------------------------------------------------------------------------

function AbaSimulador({ token, parametros }) {
  const [item, setItem] = useState({
    profile: parametros.perfis[0]?.nome || "",
    material: parametros.materiais[0]?.nome || "",
    din: "40",
    dout: "55",
    h: "10",
    unit: "mm",
    quantity: "10",
  });
  const [urgencia, setUrgencia] = useState("Padrão");
  const [resultado, setResultado] = useState(null);
  const [erro, setErro] = useState(null);
  const [calculando, setCalculando] = useState(false);
  const set = (k, v) => setItem((it) => ({ ...it, [k]: v }));

  async function simular(e) {
    e.preventDefault();
    setErro(null);
    setCalculando(true);
    try {
      setResultado(await adminApi.simular(token, { urgencia, itens: [item] }));
    } catch (err) {
      setErro(err.message);
    } finally {
      setCalculando(false);
    }
  }

  const margem = resultado && resultado.total != null && resultado.custoTotal != null ? resultado.total - resultado.custoTotal : null;

  return (
    <div className="space-y-5">
      <Card titulo="Simular um item" descricao="Usa os parâmetros salvos no servidor" icone="calculate">
        <form className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end" onSubmit={simular}>
          <label className="flex flex-col gap-1.5 col-span-2">
            <span className="text-xs font-medium text-on-surface-variant">Perfil</span>
            <select className={input} value={item.profile} onChange={(e) => set("profile", e.target.value)}>
              {parametros.perfis.map((p) => (
                <option key={p.nome}>{p.nome}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 col-span-2">
            <span className="text-xs font-medium text-on-surface-variant">Material</span>
            <select className={input} value={item.material} onChange={(e) => set("material", e.target.value)}>
              {parametros.materiais.map((m) => (
                <option key={m.nome}>{m.nome}</option>
              ))}
            </select>
          </label>
          <CampoNumero rotulo="Ø interno" unidade={item.unit} value={item.din} onChange={(v) => set("din", v)} />
          <CampoNumero rotulo="Ø externo" unidade={item.unit} value={item.dout} onChange={(v) => set("dout", v)} />
          <CampoNumero rotulo="Altura" unidade={item.unit} value={item.h} onChange={(v) => set("h", v)} />
          <CampoNumero rotulo="Quantidade" unidade="pçs" value={item.quantity} onChange={(v) => set("quantity", v)} />
          <label className="flex flex-col justify-between gap-1.5">
            <span className="text-xs font-medium text-on-surface-variant">Unidade</span>
            <select className={input} value={item.unit} onChange={(e) => set("unit", e.target.value)}>
              <option value="mm">mm</option>
              <option value="pol">pol</option>
            </select>
          </label>
          <label className="flex flex-col justify-between gap-1.5">
            <span className="text-xs font-medium text-on-surface-variant">Urgência</span>
            <select className={input} value={urgencia} onChange={(e) => setUrgencia(e.target.value)}>
              {Object.keys(parametros.comercial.urgencia).map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </label>
          <button type="submit" className={`${botaoPrimario} col-span-2`} disabled={calculando}>
            <Icone nome={calculando ? "progress_activity" : "bolt"} className={`text-[18px] ${calculando ? "animate-spin" : ""}`} />
            {calculando ? "Calculando…" : "Calcular preço"}
          </button>
        </form>
        {erro && <Alerta ok={false}>{erro}</Alerta>}
      </Card>
      {resultado && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Kpi destaque rotulo="Preço de venda" valor={brl(resultado.total)} icone="sell" detalhe={`Urgência: ${urgencia}`} />
            <Kpi rotulo="Custo total" valor={brl(resultado.custoTotal)} icone="account_balance_wallet" />
            <Kpi rotulo="Margem bruta" valor={brl(margem)} icone="trending_up" detalhe={resultado.total ? `${pct(margem / resultado.total)} do preço` : null} />
          </div>
          <Card titulo="Detalhamento" icone="query_stats">
            <DetalheItem d={resultado.itens[0]} />
            <BuchasCompativeis b={resultado.buchas?.[0]} />
          </Card>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Aba Cotações
// ---------------------------------------------------------------------------------------------

const ORDENS = [
  ["recentes", "Mais recentes"],
  ["antigas", "Mais antigas"],
  ["valor", "Maior valor"],
  ["margem", "Maior margem"],
];

const STATUS = {
  recebida: { rotulo: "Pendente", tom: "neutro", icone: "hourglass_empty" },
  aceita: { rotulo: "Aceito", tom: "verde", icone: "check_circle" },
  recusada: { rotulo: "Recusado", tom: "vermelho", icone: "cancel" },
};
const infoStatus = (s) => STATUS[s] || STATUS.recebida;

function SeloStatus({ status }) {
  const i = infoStatus(status);
  return (
    <Selo tom={i.tom} icone={i.icone}>
      {i.rotulo}
    </Selo>
  );
}

/** Aceitar / recusar o orçamento (grava no banco) e histórico das decisões. */
function DecisaoCotacao({ c, token, onAtualizada }) {
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(null);
  const [erro, setErro] = useState(null);
  const pendente = !c.status || c.status === "recebida";

  async function decidir(status) {
    if (status === "recusada" && !window.confirm(`Recusar o orçamento ${c.protocolo}?`)) return;
    if (status === "recebida" && !window.confirm(`Reabrir o orçamento ${c.protocolo} como pendente?`)) return;
    setEnviando(status);
    setErro(null);
    try {
      onAtualizada(await adminApi.decidirCotacao(token, c.id, status, motivo.trim() || undefined));
      setMotivo("");
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(null);
    }
  }

  const info = infoStatus(c.status);
  return (
    <div
      className={`rounded-xl border p-4 space-y-3 ${
        c.status === "aceita"
          ? "border-secondary/30 bg-secondary/5"
          : c.status === "recusada"
            ? "border-urgent-red/30 bg-urgent-red/5"
            : "border-border-subtle bg-surface-card"
      }`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="flex items-center gap-2 text-sm font-bold text-on-surface">
          <Icone nome="gavel" className="text-[18px] text-secondary" />
          Decisão do orçamento
        </h3>
        <SeloStatus status={c.status} />
        {!pendente && c.decidido_em && (
          <span className="text-xs text-on-surface-variant">
            {info.rotulo} em {dataBr(c.decidido_em)}
          </span>
        )}
      </div>

      {!pendente && c.motivo_decisao && (
        <p className="text-sm text-on-surface">
          <span className="font-semibold">Observação:</span> {c.motivo_decisao}
        </p>
      )}

      {pendente ? (
        <div className="space-y-3">
          <label className="block space-y-1">
            <span className={rotuloCampo}>Observação (opcional)</span>
            <textarea
              className={`${input} min-h-[64px] resize-y`}
              maxLength={1000}
              placeholder="Ex.: prazo aprovado pelo cliente / preço acima do orçamento do cliente…"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={botaoPrimario} onClick={() => decidir("aceita")} disabled={!!enviando}>
              <Icone nome={enviando === "aceita" ? "progress_activity" : "check"} className={`text-[18px] ${enviando === "aceita" ? "animate-spin" : ""}`} />
              Aceitar orçamento
            </button>
            <button
              type="button"
              className={`${botaoSecundario} !text-urgent-red hover:!border-urgent-red/40 hover:!bg-urgent-red/5`}
              onClick={() => decidir("recusada")}
              disabled={!!enviando}
            >
              <Icone nome={enviando === "recusada" ? "progress_activity" : "close"} className={`text-[18px] ${enviando === "recusada" ? "animate-spin" : ""}`} />
              Recusar orçamento
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className={botaoSecundario} onClick={() => decidir("recebida")} disabled={!!enviando}>
          <Icone nome={enviando ? "progress_activity" : "undo"} className={`text-[18px] ${enviando ? "animate-spin" : ""}`} />
          Reabrir como pendente
        </button>
      )}

      {erro && <Alerta ok={false}>{erro}</Alerta>}

      {c.historico?.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-xs font-semibold text-on-surface-variant hover:text-on-surface">
            Histórico ({c.historico.length})
          </summary>
          <ul className="mt-2 space-y-1.5">
            {c.historico.map((h) => (
              <li key={h.id} className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                <span className="font-label-code">{dataBr(h.criado_em)}</span>
                <SeloStatus status={h.status_anterior} />
                <Icone nome="arrow_forward" className="text-[14px]" />
                <SeloStatus status={h.status_novo} />
                {h.motivo && <span className="text-on-surface">— {h.motivo}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function InfoLinha({ icone, children }) {
  return (
    <p className="flex items-start gap-2 py-1 text-sm text-on-surface break-words">
      <Icone nome={icone} className="text-[17px] mt-px text-on-surface-variant" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

function DetalheCotacao({ c, token, onAtualizada }) {
  const [baixando, setBaixando] = useState(null);
  const [erroAnexo, setErroAnexo] = useState(null);
  const telefoneDigitos = (c.telefone || "").replace(/\D/g, "");

  async function baixar(a) {
    setBaixando(a.id);
    setErroAnexo(null);
    try {
      const blob = await adminApi.baixarAnexo(token, a.id);
      const url = URL.createObjectURL(blob);
      const link = Object.assign(document.createElement("a"), { href: url, download: a.nome_original });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setErroAnexo(err.message);
    } finally {
      setBaixando(null);
    }
  }

  return (
    <div className="border-t border-border-subtle bg-surface-slate/40 p-4 sm:p-6 space-y-5">
      <DecisaoCotacao c={c} token={token} onAtualizada={onAtualizada} />
      <div className="grid md:grid-cols-3 gap-3">
        <Painel titulo="Cliente" icone="person">
          <InfoLinha icone="badge">{c.nome}</InfoLinha>
          <InfoLinha icone="mail">
            <a className="text-secondary hover:underline" href={`mailto:${c.email}?subject=${encodeURIComponent(`Cotação ${c.protocolo}`)}`}>
              {c.email}
            </a>
          </InfoLinha>
          <InfoLinha icone="call">
            {c.telefone}
            {telefoneDigitos.length >= 10 && (
              <a
                className="ml-2 text-xs font-semibold text-secondary hover:underline"
                href={`https://wa.me/${telefoneDigitos.length <= 11 ? "55" : ""}${telefoneDigitos}`}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp ↗
              </a>
            )}
          </InfoLinha>
        </Painel>
        <Painel titulo="Condições de operação" icone="tune">
          <dl>
            <Dado rotulo="Pressão">{c.pressao || "—"}</Dado>
            <Dado rotulo="Temperatura">{c.temperatura || "—"}</Dado>
            <Dado rotulo="Fluido">{c.fluido || "—"}</Dado>
            <Dado rotulo="Proforma">{c.autoriza_proforma ? "Autorizada" : "Não autorizada"}</Dado>
          </dl>
        </Painel>
        <Painel titulo={`Anexos (${c.anexos?.length || 0})`} icone="attach_file">
          {c.anexos?.length ? (
            <ul className="space-y-1.5">
              {c.anexos.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => baixar(a)}
                    disabled={baixando === a.id}
                    className="group flex w-full items-center gap-2 rounded-lg border border-border-subtle bg-surface-card px-2.5 py-2 text-left text-sm hover:border-secondary/40 hover:bg-secondary/5 transition disabled:opacity-60"
                  >
                    <Icone nome="description" className="text-[18px] text-on-surface-variant" />
                    <span className="min-w-0 flex-1 truncate">{a.nome_original}</span>
                    <span className="text-[11px] text-on-surface-variant">{tamanhoArquivo(a.tamanho)}</span>
                    <Icone
                      nome={baixando === a.id ? "progress_activity" : "download"}
                      className={`text-[18px] text-secondary ${baixando === a.id ? "animate-spin" : ""}`}
                    />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-on-surface-variant">Nenhum arquivo enviado.</p>
          )}
          {erroAnexo && <p className="mt-2 text-xs font-semibold text-urgent-red">{erroAnexo}</p>}
        </Painel>
      </div>

      <div className="space-y-4">
        <h3 className={`${rotuloCampo} flex items-center gap-2`}>
          <Icone nome="list_alt" className="text-[16px]" /> Itens da cotação
        </h3>
        {c.itens.map((it) => (
          <article key={it.id} className="rounded-xl border border-border-subtle bg-surface-card p-4 space-y-3">
            <header className="flex flex-wrap items-center gap-2">
              <span className="grid place-items-center h-7 min-w-7 px-2 rounded-lg bg-primary text-white text-xs font-bold font-label-code">
                {it.ordem}
              </span>
              <h4 className="font-semibold text-on-surface break-words">{it.perfil}</h4>
              <Selo>
                {it.d_interno}×{it.d_externo}×{it.altura} {it.unidade}
              </Selo>
              {it.material && <Selo icone="inventory_2">{it.material}</Selo>}
              <Selo tom="verde">{it.quantidade} pçs</Selo>
              {it.preco_total != null && (
                <span className="ml-auto font-label-code font-bold text-on-surface tabular-nums">{brl(it.preco_total)}</span>
              )}
            </header>
            <DetalheItem d={it.calculo} />
            <BuchasCompativeis b={it.buchas} />
          </article>
        ))}
      </div>
    </div>
  );
}

function AbaCotacoes({ token }) {
  const [cotacoes, setCotacoes] = useState(null);
  const [erro, setErro] = useState(null);
  const [aberta, setAberta] = useState(null);
  const [busca, setBusca] = useState("");
  const [urgencia, setUrgencia] = useState("todas");
  const [canal, setCanal] = useState("todos");
  const [situacao, setSituacao] = useState("todas");
  const [ordem, setOrdem] = useState("recentes");
  const [recarregando, setRecarregando] = useState(false);

  const carregar = useCallback(() => {
    setRecarregando(true);
    adminApi
      .cotacoes(token)
      .then((r) => {
        setCotacoes(r);
        setErro(null);
      })
      .catch((err) => setErro(err.message))
      .finally(() => setRecarregando(false));
  }, [token]);
  useEffect(carregar, [carregar]);

  const atualizarCotacao = useCallback((nova) => setCotacoes((lista) => lista.map((c) => (c.id === nova.id ? nova : c))), []);

  const urgencias = useMemo(() => [...new Set((cotacoes || []).map((c) => c.urgencia))], [cotacoes]);
  const canais = useMemo(() => [...new Set((cotacoes || []).map((c) => c.canal))], [cotacoes]);

  const lista = useMemo(() => {
    if (!cotacoes) return [];
    const termo = busca.trim().toLowerCase();
    const margemDe = (c) => (c.valor_estimado != null && c.custo_estimado != null ? c.valor_estimado - c.custo_estimado : -Infinity);
    const filtradas = cotacoes.filter(
      (c) =>
        (urgencia === "todas" || c.urgencia === urgencia) &&
        (canal === "todos" || c.canal === canal) &&
        (situacao === "todas" || (c.status || "recebida") === situacao) &&
        (!termo || [c.protocolo, c.empresa, c.nome, c.email, c.telefone].some((v) => (v || "").toLowerCase().includes(termo))),
    );
    const ordenadores = {
      recentes: (a, b) => b.id - a.id,
      antigas: (a, b) => a.id - b.id,
      valor: (a, b) => (b.valor_estimado ?? -Infinity) - (a.valor_estimado ?? -Infinity),
      margem: (a, b) => margemDe(b) - margemDe(a),
    };
    return [...filtradas].sort(ordenadores[ordem]);
  }, [cotacoes, busca, urgencia, canal, situacao, ordem]);

  const resumo = useMemo(() => {
    const calculadas = lista.filter((c) => c.valor_estimado != null);
    const valor = calculadas.reduce((s, c) => s + c.valor_estimado, 0);
    const custo = calculadas.reduce((s, c) => s + (c.custo_estimado ?? 0), 0);
    return {
      total: lista.length,
      valor,
      margem: valor - custo,
      margemPct: valor ? (valor - custo) / valor : null,
      analise: lista.length - calculadas.length,
      aceitas: lista.filter((c) => c.status === "aceita").length,
      recusadas: lista.filter((c) => c.status === "recusada").length,
      ticket: calculadas.length ? valor / calculadas.length : null,
    };
  }, [lista]);

  if (erro && !cotacoes) return <Alerta ok={false}>{erro}</Alerta>;
  if (!cotacoes) return <Carregando texto="Carregando cotações…" />;
  if (cotacoes.length === 0)
    return <Vazio icone="inbox" titulo="Nenhuma cotação recebida ainda" texto="As cotações enviadas pela página de Orçamento aparecem aqui." />;

  const filtrando = busca || urgencia !== "todas" || canal !== "todos" || situacao !== "todas";

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi destaque rotulo="Valor estimado" valor={brl(resumo.valor)} icone="payments" detalhe={`Ticket médio ${brl(resumo.ticket)}`} />
        <Kpi rotulo="Margem bruta" valor={brl(resumo.margem)} icone="trending_up" detalhe={`${pct(resumo.margemPct)} sobre o valor`} />
        <Kpi rotulo="Cotações" valor={fmt(resumo.total, 0)} icone="request_quote" detalhe={`${resumo.aceitas} aceitas · ${resumo.recusadas} recusadas${filtrando ? ` · de ${cotacoes.length}` : ""}`} />
        <Kpi rotulo="Sob análise" valor={fmt(resumo.analise, 0)} icone="engineering" detalhe="sem preço automático" />
      </div>

      <div className="flex flex-col lg:flex-row gap-3 rounded-2xl border border-border-subtle bg-surface-card p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <label className="relative flex-1">
          <span className="sr-only">Buscar</span>
          <Icone nome="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant" />
          <input
            className={`${input} pl-10`}
            placeholder="Buscar por protocolo, empresa, contato, e-mail…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-[repeat(4,minmax(0,1fr))_auto] lg:flex gap-2">
          <select className={`${input} lg:w-36`} value={situacao} onChange={(e) => setSituacao(e.target.value)} aria-label="Situação">
            <option value="todas">Toda situação</option>
            {Object.entries(STATUS).map(([id, i]) => (
              <option key={id} value={id}>
                {i.rotulo}
              </option>
            ))}
          </select>
          <select className={`${input} lg:w-40`} value={urgencia} onChange={(e) => setUrgencia(e.target.value)} aria-label="Urgência">
            <option value="todas">Toda urgência</option>
            {urgencias.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
          <select className={`${input} lg:w-36`} value={canal} onChange={(e) => setCanal(e.target.value)} aria-label="Canal">
            <option value="todos">Todo canal</option>
            {canais.map((c) => (
              <option key={c} value={c}>
                {c === "whatsapp" ? "WhatsApp" : c === "email" ? "E-mail" : c}
              </option>
            ))}
          </select>
          <select className={`${input} lg:w-40`} value={ordem} onChange={(e) => setOrdem(e.target.value)} aria-label="Ordenar">
            {ORDENS.map(([id, rotulo]) => (
              <option key={id} value={id}>
                {rotulo}
              </option>
            ))}
          </select>
          <button type="button" className={`${botaoSecundario} px-3`} onClick={carregar} disabled={recarregando} title="Atualizar">
            <Icone nome="refresh" className={`text-[18px] ${recarregando ? "animate-spin" : ""}`} />
            <span className="lg:sr-only">Atualizar</span>
          </button>
        </div>
      </div>

      {erro && <Alerta ok={false}>{erro}</Alerta>}

      {lista.length === 0 ? (
        <Vazio icone="filter_alt_off" titulo="Nenhuma cotação encontrada" texto="Ajuste a busca ou os filtros." />
      ) : (
        <div className="space-y-3">
          {lista.map((c) => {
            const margem = c.valor_estimado != null && c.custo_estimado != null ? c.valor_estimado - c.custo_estimado : null;
            const estaAberta = aberta === c.id;
            return (
              <section
                key={c.id}
                className={`overflow-hidden rounded-2xl border bg-surface-card transition-all ${
                  estaAberta
                    ? "border-secondary/40 shadow-[0_12px_32px_-16px_rgba(0,50,30,0.35)] ring-1 ring-secondary/20"
                    : "border-border-subtle shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-border-precision hover:shadow-md"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={estaAberta}
                  className="w-full p-4 sm:px-5 flex flex-wrap lg:flex-nowrap items-center gap-4 text-left"
                  onClick={() => setAberta(estaAberta ? null : c.id)}
                >
                  <span className="hidden sm:grid place-items-center w-11 h-11 shrink-0 rounded-xl bg-gradient-to-br from-primary to-primary-container font-headline-sm text-sm font-bold text-white">
                    {iniciais(c.empresa)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-label-code text-xs font-bold tracking-wide text-secondary">{c.protocolo}</span>
                      <SeloStatus status={c.status} />
                      <Selo tom={tomUrgencia(c.urgencia)} icone={tomUrgencia(c.urgencia) === "neutro" ? null : "schedule"}>
                        {c.urgencia}
                      </Selo>
                      {c.valor_estimado == null && (
                        <Selo tom="ambar" icone="engineering">
                          Análise técnica
                        </Selo>
                      )}
                    </div>
                    <p className="mt-0.5 truncate font-headline-sm text-base font-bold text-on-surface">{c.empresa}</p>
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-on-surface-variant">
                      <span className="inline-flex items-center gap-1">
                        <Icone nome="calendar_today" className="text-[14px]" />
                        {dataBr(c.criado_em)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Icone nome="deployed_code" className="text-[14px]" />
                        {c.itens.length} {c.itens.length === 1 ? "item" : "itens"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Icone nome={c.canal === "whatsapp" ? "chat" : "mail"} className="text-[14px]" />
                        {c.canal === "whatsapp" ? "WhatsApp" : c.canal === "email" ? "E-mail" : c.canal}
                      </span>
                      {c.anexos?.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Icone nome="attach_file" className="text-[14px]" />
                          {c.anexos.length}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="w-full lg:w-auto grid grid-cols-3 gap-3 lg:gap-6 border-t lg:border-t-0 border-border-subtle pt-3 lg:pt-0 text-left lg:text-right">
                    <div>
                      <span className={`block ${rotuloCampo} !text-[10px]`}>Preço</span>
                      <strong className="font-label-code text-sm sm:text-base text-on-surface tabular-nums">{brl(c.valor_estimado)}</strong>
                    </div>
                    <div>
                      <span className={`block ${rotuloCampo} !text-[10px]`}>Custo</span>
                      <span className="font-label-code text-sm sm:text-base text-on-surface-variant tabular-nums">{brl(c.custo_estimado)}</span>
                    </div>
                    <div>
                      <span className={`block ${rotuloCampo} !text-[10px]`}>Margem</span>
                      <strong className="font-label-code text-sm sm:text-base text-secondary tabular-nums">{brl(margem)}</strong>
                      {margem != null && c.valor_estimado > 0 && (
                        <span className="block text-[11px] text-on-surface-variant">{pct(margem / c.valor_estimado)}</span>
                      )}
                    </div>
                  </div>
                  <Icone
                    nome="expand_more"
                    className={`hidden lg:block text-[24px] text-on-surface-variant transition-transform duration-300 ${estaAberta ? "rotate-180" : ""}`}
                  />
                </button>
                {estaAberta && <DetalheCotacao c={c} token={token} onAtualizada={atualizarCotacao} />}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Página
// ---------------------------------------------------------------------------------------------

const ABAS = [
  ["cotacoes", "Cotações", "request_quote"],
  ["parametros", "Parâmetros", "tune"],
  ["simulador", "Simulador", "calculate"],
  ["buchas", "Buchas", "donut_large"],
];

const fundoPagina =
  "min-h-screen bg-surface bg-[radial-gradient(1200px_500px_at_100%_-10%,rgba(16,185,129,0.08),transparent),radial-gradient(900px_400px_at_-10%_0%,rgba(0,50,30,0.06),transparent)]";

export default function AdminCalculo() {
  usePageMeta("Painel de Cálculo", "bg-surface font-body-md text-on-surface antialiased");
  const [token, setToken] = useState(() => sessionStorage.getItem(CHAVE_TOKEN) || "");
  const [tokenDigitado, setTokenDigitado] = useState("");
  const [parametros, setParametros] = useState(null);
  const [info, setInfo] = useState(null);
  const [erro, setErro] = useState(null);
  const [aba, setAba] = useState("cotacoes");

  const carregar = useCallback(() => {
    if (!token) return;
    adminApi
      .parametros(token)
      .then((r) => {
        setParametros(r.parametros);
        setInfo({ atualizadoEm: r.atualizadoEm, padrao: r.padrao });
        setErro(null);
      })
      .catch((err) => {
        setErro(err.message);
        setParametros(null);
      });
  }, [token]);
  useEffect(carregar, [carregar]);

  function entrar(e) {
    e.preventDefault();
    sessionStorage.setItem(CHAVE_TOKEN, tokenDigitado.trim());
    setToken(tokenDigitado.trim());
  }
  function sair() {
    sessionStorage.removeItem(CHAVE_TOKEN);
    setToken("");
    setParametros(null);
  }

  if (!token || (erro && !parametros)) {
    return (
      <main className={`${fundoPagina} flex items-center justify-center p-4`}>
        <div className="w-full max-w-sm">
          <form
            onSubmit={entrar}
            className="overflow-hidden rounded-3xl border border-border-subtle bg-surface-card shadow-[0_24px_64px_-24px_rgba(0,50,30,0.35)]"
          >
            <div className="relative bg-gradient-to-br from-industrial-dark via-primary to-primary-container px-6 pt-8 pb-7 text-white">
              <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-emerald-glow/25 blur-3xl" />
              <span className="grid place-items-center w-12 h-12 rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
                <Icone nome="admin_panel_settings" className="text-[26px] text-secondary-container" />
              </span>
              <h1 className="mt-4 font-headline-sm text-2xl font-bold tracking-tight">Painel de Cálculo</h1>
              <p className="mt-1 text-sm text-white/70">Cotações, parâmetros de custo e simulador de preço.</p>
            </div>
            <div className="p-6 space-y-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-on-surface-variant">Token administrativo</span>
                <span className="relative">
                  <Icone nome="key" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant" />
                  <input
                    type="password"
                    className={`${input} pl-10`}
                    value={tokenDigitado}
                    onChange={(e) => setTokenDigitado(e.target.value)}
                    placeholder="ADMIN_TOKEN"
                    autoFocus
                  />
                </span>
              </label>
              {erro && <Alerta ok={false}>{erro}</Alerta>}
              <button type="submit" className={`${botaoPrimario} w-full h-11`}>
                Entrar <Icone nome="arrow_forward" className="text-[18px]" />
              </button>
            </div>
          </form>
          <div className="mt-4 flex items-center justify-between px-2 text-xs text-on-surface-variant">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-on-surface">
              <Icone nome="arrow_back" className="text-[16px]" /> Voltar ao site
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </main>
    );
  }

  if (!parametros)
    return (
      <main className={fundoPagina}>
        <Carregando />
      </main>
    );

  return (
    <div className={fundoPagina}>
      <header className="relative overflow-hidden bg-gradient-to-br from-industrial-dark via-primary to-primary-container text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-glow/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] bg-[linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="hidden sm:grid place-items-center w-12 h-12 shrink-0 rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
                <Icone nome="precision_manufacturing" className="text-[26px] text-secondary-container" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary-container/90">Administração</p>
                <h1 className="font-headline-sm text-xl sm:text-2xl font-bold tracking-tight">Painel de Cálculo · Usinagem CNC</h1>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0 rounded-xl bg-white/10 p-1 ring-1 ring-white/15 backdrop-blur">
              <ThemeToggle className="!text-white/80 hover:!text-white hover:!bg-white/10" />
              <button
                type="button"
                onClick={sair}
                className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg text-sm font-semibold text-white/85 hover:bg-white/10 hover:text-white transition"
              >
                <Icone nome="logout" className="text-[18px]" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </div>
          </div>
          <p className="mt-3 max-w-3xl text-sm text-white/70">
            Custo de material + operação da <strong className="text-white">{parametros.maquina.modelo}</strong> → preço de venda.{" "}
            {info?.padrao ? (
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/30">
                <Icone nome="warning" className="text-[14px]" />
                Usando valores de EXEMPLO: ajuste com os números reais e salve.
              </span>
            ) : (
              <span className="whitespace-nowrap">Última alteração: {dataBr(info?.atualizadoEm)}</span>
            )}
          </p>
          <nav className="mt-6 flex gap-1 overflow-x-auto" role="tablist">
            {ABAS.map(([id, rotulo, icone]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={aba === id}
                onClick={() => setAba(id)}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-t-xl px-4 sm:px-5 py-3 text-sm font-semibold transition-colors ${
                  aba === id ? "bg-surface text-on-surface" : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icone nome={icone} className={`text-[18px] ${aba === id ? "text-secondary" : ""}`} />
                {rotulo}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {aba === "cotacoes" && <AbaCotacoes token={token} />}
        {aba === "parametros" && (
          <AbaParametros token={token} parametros={parametros} setParametros={setParametros} onSalvo={carregar} />
        )}
        {aba === "simulador" && <AbaSimulador token={token} parametros={parametros} />}
        {aba === "buchas" && <AbaBuchas token={token} parametros={parametros} />}
      </main>
    </div>
  );
}
