// Painel interno: parâmetros do cálculo de custo/preço (CNC SKF SEAL JET), simulador e cotações recebidas.
// Protegido pelo ADMIN_TOKEN do servidor (o token fica só nesta aba do navegador).
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import usePageMeta from "../../hooks/usePageMeta";
import { adminApi } from "../../lib/api";
import { mascararTelefone, propsTelefone } from "../../lib/telefone";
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

function Selo({ children, tom = "neutro", icone, className = "" }) {
  const tons = {
    neutro: "bg-surface-container-low text-on-surface-variant ring-border-precision/60",
    verde: "bg-secondary/10 text-secondary ring-secondary/20",
    ambar: "bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-300",
    vermelho: "bg-urgent-red/10 text-urgent-red ring-urgent-red/25 dark:text-red-300",
    azul: "bg-sky-500/10 text-sky-700 ring-sky-500/25 dark:text-sky-300",
  };
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${tons[tom]} ${className}`}>
      {icone && <Icone nome={icone} className="shrink-0 text-[14px]" />}
      <span className="min-w-0 truncate">{children}</span>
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

function Vazio({ icone, titulo, texto, children }) {
  return (
    <div className="rounded-2xl border border-dashed border-border-precision bg-surface-card/60 px-6 py-14 text-center">
      <span className="mx-auto grid place-items-center w-14 h-14 rounded-2xl bg-surface-container-low text-on-surface-variant">
        <Icone nome={icone} className="text-[28px]" />
      </span>
      <p className="mt-4 font-headline-sm font-bold text-on-surface">{titulo}</p>
      {texto && <p className="mt-1 text-sm text-on-surface-variant">{texto}</p>}
      {children && <div className="mt-5 flex justify-center">{children}</div>}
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

/** Enquanto um pop-up/painel está aberto: Esc fecha e a página de trás não rola. */
function useSobreposicao(onFechar) {
  useEffect(() => {
    const fechar = (e) => e.key === "Escape" && onFechar();
    window.addEventListener("keydown", fechar);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", fechar);
      document.body.style.overflow = overflow;
    };
  }, [onFechar]);
}

/** Pop-up centralizado (no celular, sobe da parte de baixo da tela). */
function Modal({ titulo, descricao, icone, onFechar, children, largo = false }) {
  useSobreposicao(onFechar);
  // Portal: ancestrais com transform (animações de entrada) prenderiam o position: fixed.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true" aria-label={titulo}>
      <button type="button" aria-label="Fechar" tabIndex={-1} className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onFechar} />
      <div className={`relative flex max-h-[92dvh] w-full ${largo ? "max-w-4xl" : "max-w-xl"} flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-border-subtle bg-surface-card shadow-2xl`}>
        <header className="flex items-start gap-3 border-b border-border-subtle px-5 py-4">
          {icone && (
            <span className="grid place-items-center w-10 h-10 shrink-0 rounded-xl bg-secondary/10 text-secondary ring-1 ring-secondary/15">
              <Icone nome={icone} className="text-[20px]" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="font-headline-sm text-base font-bold text-on-surface">{titulo}</h2>
            {descricao && <p className="text-xs text-on-surface-variant">{descricao}</p>}
          </div>
          <button type="button" className="grid place-items-center w-9 h-9 shrink-0 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface" onClick={onFechar}>
            <Icone nome="close" className="text-[20px]" />
            <span className="sr-only">Fechar</span>
          </button>
        </header>
        <div className="overflow-y-auto overscroll-contain p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>,
    document.body,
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

/** "AAAA-MM-DD HH:MM:SS" (já no fuso da empresa, vindo do servidor) → "DD/MM/AAAA HH:MM". */
const dataHora = (v) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(v || "");
  return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}` : v || "—";
};

/** Pop-up do "i" da bucha: pedidos que foram produzidos com ela (baixas de estoque não estornadas). */
function PedidosDaBucha({ token, bucha, onFechar }) {
  const [pedidos, setPedidos] = useState(null);
  const [erro, setErro] = useState(null);
  useEffect(() => {
    let ativo = true;
    adminApi
      .pedidosDaBucha(token, bucha.id)
      .then((r) => ativo && setPedidos(r))
      .catch((err) => ativo && setErro(err.message));
    return () => {
      ativo = false;
    };
  }, [token, bucha.id]);

  return (
    <Modal
      titulo={`Bucha Ø${fmt(bucha.dInternoMm)} × Ø${fmt(bucha.dExternoMm)} × ${fmt(bucha.comprimentoMm)} mm`}
      descricao={`${bucha.material} · pedidos produzidos com esta bucha`}
      icone="info"
      onFechar={onFechar}
    >
      <div className="space-y-4">
        {bucha.observacao && (
          <p className="rounded-lg bg-surface-slate px-3 py-2 text-sm text-on-surface-variant">
            <span className="font-semibold text-on-surface">Observação:</span> {bucha.observacao}
          </p>
        )}
        {erro && <Alerta ok={false}>{erro}</Alerta>}
        {!pedidos && !erro ? (
          <Carregando texto="Carregando pedidos…" />
        ) : pedidos?.length === 0 ? (
          <Vazio icone="receipt_long" titulo="Nenhum pedido ainda" texto="Esta bucha ainda não foi usada para produzir nenhum pedido concluído." />
        ) : (
          <ul className="space-y-2">
            {(pedidos || []).map((p) => (
              <li key={p.baixaId} className="rounded-xl border border-border-subtle p-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label-code text-sm font-bold text-on-surface">{p.protocolo}</span>
                  <SeloStatus status={p.status} />
                </div>
                <p className="text-sm text-on-surface">{p.empresa}</p>
                {p.item ? (
                  <p className="text-xs text-on-surface-variant">
                    Item #{String(p.item.ordem).padStart(2, "0")} · {p.item.perfil} · Ø{p.item.dInterno} × Ø{p.item.dExterno} × {p.item.altura} {p.item.unidade} ·{" "}
                    {p.item.quantidade} pç
                  </p>
                ) : (
                  <p className="text-xs text-on-surface-variant">(item removido do orçamento)</p>
                )}
                <p className="flex flex-wrap gap-x-3 text-xs text-on-surface-variant">
                  <span>
                    Cortou <strong className="text-on-surface">{p.buchasCortadas}</strong> bucha{p.buchasCortadas > 1 ? "s" : ""}
                  </span>
                  <span>Baixa em {dataHora(p.baixadoEm)}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}

const BUCHA_VAZIA = { material: "", dInternoMm: "", dExternoMm: "", comprimentoMm: "", quantidade: "1", observacao: "" };

function AbaBuchas({ token, parametros }) {
  const [buchas, setBuchas] = useState(null);
  const [erro, setErro] = useState(null);
  const [form, setForm] = useState({ ...BUCHA_VAZIA, material: parametros.materiais[0]?.nome || "" });
  /** Pop-up de cadastro/edição: null = fechado; { id: null } = nova bucha; { id } = editando. */
  const [modal, setModal] = useState(null);
  const [erroModal, setErroModal] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const [filtro, setFiltro] = useState("todos");
  /** Bucha com o pop-up de pedidos (botão "i") aberto. */
  const [info, setInfo] = useState(null);
  const fecharInfo = useCallback(() => setInfo(null), []);
  const editando = modal?.id ?? null;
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

  // Mensagem de sucesso some sozinha.
  useEffect(() => {
    if (!mensagem?.ok) return;
    const t = setTimeout(() => setMensagem(null), 4000);
    return () => clearTimeout(t);
  }, [mensagem]);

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

  function abrirNova() {
    // Mantém o último material usado (ou o do filtro), para cadastrar várias medidas em sequência.
    setForm((f) => ({ ...BUCHA_VAZIA, material: filtro !== "todos" ? filtro : f.material }));
    setErroModal(null);
    setMensagem(null);
    setModal({ id: null });
  }

  function editar(b) {
    setForm({
      material: b.material,
      dInternoMm: String(b.dInternoMm),
      dExternoMm: String(b.dExternoMm),
      comprimentoMm: String(b.comprimentoMm),
      quantidade: String(b.quantidade),
      observacao: b.observacao || "",
    });
    setErroModal(null);
    setMensagem(null);
    setModal({ id: b.id });
  }

  const fechar = useCallback(() => setModal(null), []);

  async function salvar(e) {
    e.preventDefault();
    setSalvando(true);
    setErroModal(null);
    try {
      if (editando) await adminApi.atualizarBucha(token, editando, form);
      else await adminApi.criarBucha(token, form);
      setMensagem({ ok: true, texto: editando ? "Bucha atualizada." : "Bucha cadastrada." });
      setModal(null);
      carregar();
    } catch (err) {
      setErroModal(err.message);
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(b) {
    if (!confirm(`Excluir a bucha Ø${fmt(b.dInternoMm)} × Ø${fmt(b.dExternoMm)} × ${fmt(b.comprimentoMm)} mm (${b.material})?`)) return;
    try {
      await adminApi.excluirBucha(token, b.id);
      if (editando === b.id) setModal(null);
      setMensagem({ ok: true, texto: "Bucha excluída." });
      carregar();
    } catch (err) {
      setMensagem({ ok: false, texto: err.message });
    }
  }

  const totalEstoque = (buchas || []).reduce((s, b) => s + b.quantidade, 0);
  const botaoNova = (
    <button type="button" className={`${botaoPrimario} shrink-0`} onClick={abrirNova}>
      <Icone nome="add" className="text-[18px]" />
      Nova bucha
    </button>
  );

  return (
    <div className="space-y-5">
      <Card
        titulo="Estoque de buchas"
        descricao={buchas ? `${buchas.length} medidas · ${totalEstoque} unidades` : null}
        icone="inventory"
        extra={
          <div className="flex w-full sm:w-auto flex-col-reverse sm:flex-row gap-2">
            <select className={`${input} sm:w-56`} value={filtro} onChange={(e) => setFiltro(e.target.value)} aria-label="Filtrar por material">
              <option value="todos">Todos os materiais</option>
              {materiais.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            {botaoNova}
          </div>
        }
      >
        {mensagem && <Alerta ok={mensagem.ok}>{mensagem.texto}</Alerta>}
        {erro && <Alerta ok={false}>{erro}</Alerta>}
        {!buchas && !erro ? (
          <Carregando texto="Carregando buchas…" />
        ) : lista.length === 0 ? (
          <Vazio icone="donut_large" titulo="Nenhuma bucha cadastrada" texto="Cadastre as medidas dos tubos em estoque para ver a compatibilidade nos orçamentos.">
            {botaoNova}
          </Vazio>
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
                      {["Ø interno", "Ø externo", "Comprimento", "Parede", "Estoque", "Pedidos", ""].map((t, i) => (
                        <th key={i} className={`px-3 py-2.5 ${rotuloCampo} whitespace-nowrap`}>
                          {t}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {itens.map((b) => (
                      <tr key={b.id} className={`group transition-colors ${editando === b.id ? "bg-secondary/5" : "hover:bg-surface-slate/60"}`}>
                        <td className="px-3 py-2 font-label-code tabular-nums whitespace-nowrap">{fmt(b.dInternoMm)} mm</td>
                        <td className="px-3 py-2 font-label-code tabular-nums whitespace-nowrap">{fmt(b.dExternoMm)} mm</td>
                        <td className="px-3 py-2 font-label-code tabular-nums whitespace-nowrap">{fmt(b.comprimentoMm)} mm</td>
                        <td className="px-3 py-2 font-label-code tabular-nums whitespace-nowrap text-on-surface-variant">{fmt((b.dExternoMm - b.dInternoMm) / 2)} mm</td>
                        <td className="px-3 py-2">
                          <Selo tom={b.quantidade > 0 ? "verde" : "vermelho"}>{b.quantidade} un</Selo>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <button
                            type="button"
                            title="Ver pedidos produzidos com esta bucha"
                            aria-label={`Pedidos produzidos com a bucha (${b.pedidos ?? 0})`}
                            className="inline-flex items-center gap-1 h-9 px-2 rounded-lg text-on-surface-variant hover:bg-secondary/10 hover:text-secondary transition"
                            onClick={() => setInfo(b)}
                          >
                            <Icone nome="info" className="text-[20px]" />
                            <span className="font-label-code tabular-nums text-xs">{b.pedidos ?? 0}</span>
                          </button>
                        </td>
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

      {info && <PedidosDaBucha token={token} bucha={info} onFechar={fecharInfo} />}

      {modal && (
        <Modal
          titulo={editando ? "Editar bucha" : "Cadastrar bucha"}
          descricao="Medidas do tubo de matéria-prima em mm. A compatibilidade com as peças usa o sobremetal e a largura de corte dos Parâmetros."
          icone="donut_large"
          onFechar={fechar}
        >
          <form className="grid grid-cols-2 gap-4 items-end" onSubmit={salvar}>
            <label className="flex flex-col gap-1.5 col-span-2">
              <span className="text-xs font-medium text-on-surface-variant">Material</span>
              <input
                className={input}
                list="buchas-materiais"
                value={form.material}
                onChange={(e) => set("material", e.target.value)}
                required
                autoFocus={!editando}
              />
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
            {erroModal && (
              <div className="col-span-2">
                <Alerta ok={false}>{erroModal}</Alerta>
              </div>
            )}
            <div className="col-span-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-border-subtle pt-4">
              <button type="button" className={botaoSecundario} onClick={fechar} disabled={salvando}>
                Cancelar
              </button>
              <button type="submit" className={botaoPrimario} disabled={salvando}>
                <Icone nome={salvando ? "progress_activity" : editando ? "save" : "add"} className={`text-[18px] ${salvando ? "animate-spin" : ""}`} />
                {editando ? "Salvar alterações" : "Adicionar bucha"}
              </button>
            </div>
          </form>
        </Modal>
      )}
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
  aguardando_material: { rotulo: "Aguardando material", tom: "ambar", icone: "inventory" },
  recusada: { rotulo: "Recusado", tom: "vermelho", icone: "cancel" },
  concluida: { rotulo: "Concluído", tom: "azul", icone: "task_alt" },
};
const infoStatus = (s) => STATUS[s] || STATUS.recebida;
/** Ordem das colunas do kanban. */
const ORDEM_STATUS = ["recebida", "aceita", "aguardando_material", "concluida", "recusada"];
/**
 * Mudanças de status permitidas (iguais às do servidor). "Aguardando material" = aceito, mas sem bucha
 * em estoque: quando a reposição chega, volta para aceito ou é concluído direto.
 */
const TRANSICOES = {
  recebida: ["aceita", "recusada"],
  aceita: ["recebida", "aguardando_material", "concluida"],
  aguardando_material: ["aceita", "recebida", "concluida"],
  concluida: ["aceita", "recebida"],
  recusada: ["recebida"],
};
const podeMover = (de, para) => (TRANSICOES[de || "recebida"] || []).includes(para);

/** Texto do confirm() antes de mudar o status (null = não pede confirmação). Concluir tem confirmação própria. */
function confirmacaoStatus(c, para) {
  const estorno = c.status === "concluida" ? "\nAs buchas baixadas voltam ao estoque." : "";
  if (para === "recusada") return `Recusar o orçamento ${c.protocolo}?`;
  if (para === "recebida") return `Reabrir o orçamento ${c.protocolo} como pendente?${estorno}`;
  if (para === "aceita" && c.status === "concluida") return `Reabrir a produção do orçamento ${c.protocolo}?${estorno}`;
  if (para === "aceita" && c.status === "aguardando_material") return `O material do orçamento ${c.protocolo} chegou? Ele volta para aceito.`;
  return null;
}

function SeloStatus({ status, className }) {
  const i = infoStatus(status);
  return (
    <Selo tom={i.tom} icone={i.icone} className={className}>
      {i.rotulo}
    </Selo>
  );
}

/** "1 × 52 mm, 2 × 4 mm" — retalhos que voltam ao estoque. */
const textoRetalhos = (rs) => rs.map((r) => `${r.quantidade} × ${fmt(r.comprimentoMm)} mm`).join(", ");

/** Bucha sugerida para concluir um item: a primeira opção (com estoque, melhor aproveitamento) que atende o lote. */
const buchaSugerida = (it) => it.buchas?.opcoes?.find((o) => o.atendeLote)?.id ?? null;

/** Escolha da bucha de cada item antes de concluir (só a conclusão baixa o estoque). */
function EscolhaBuchas({ itens, escolhas, setEscolha }) {
  return (
    <div className="space-y-2">
      <p className={rotuloCampo}>Buchas a baixar do estoque</p>
      <ul className="space-y-2">
        {itens.map((it) => {
          const opcoes = it.buchas?.opcoes || [];
          const escolhida = opcoes.find((o) => o.id === escolhas[it.id]);
          return (
            <li key={it.id} className="grid gap-1 sm:grid-cols-[minmax(0,14rem)_1fr] sm:items-center">
              <span className="truncate text-sm text-on-surface">
                <span className="font-label-code font-bold">{it.ordem}.</span> {it.perfil} · {it.quantidade} pçs
              </span>
              <select
                className={input}
                value={escolhas[it.id] ?? ""}
                onChange={(e) => setEscolha(it.id, e.target.value ? Number(e.target.value) : null)}
                aria-label={`Bucha do item ${it.ordem}`}
              >
                <option value="">Não baixar estoque</option>
                {opcoes.map((o) => (
                  <option key={o.id} value={o.id} disabled={!o.atendeLote}>
                    {o.material} Ø{fmt(o.dInternoMm)} × Ø{fmt(o.dExternoMm)} × {fmt(o.comprimentoMm)} — corta {o.buchasNecessarias}, estoque{" "}
                    {o.estoque}
                    {o.atendeLote ? "" : " (insuficiente)"}
                  </option>
                ))}
              </select>
              {escolhida && (
                <span className="text-xs text-on-surface-variant sm:col-start-2">
                  Corta {escolhida.buchasNecessarias} bucha{escolhida.buchasNecessarias > 1 ? "s" : ""} (restam{" "}
                  {escolhida.estoque - escolhida.buchasNecessarias} inteiras)
                  {escolhida.retalhos?.length ? `; volta ao estoque como retalho: ${textoRetalhos(escolhida.retalhos)}.` : "; sem retalho aproveitável."}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function AvisoMaterial({ children }) {
  return (
    <p role="status" className="flex items-start gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-sm font-medium text-amber-800 dark:text-amber-200">
      <Icone nome="inventory" className="text-[18px] mt-px" />
      <span>{children}</span>
    </p>
  );
}

/** Aceitar / recusar / concluir o orçamento (grava no banco), histórico e baixas de estoque. */
function DecisaoCotacao({ c, token, onAtualizada, concluirAoAbrir = false }) {
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(null);
  const [erro, setErro] = useState(null);
  const [concluindo, setConcluindo] = useState(false);
  const [escolhas, setEscolhas] = useState({});
  const pendente = !c.status || c.status === "recebida";
  const aceita = c.status === "aceita";
  const aguardando = c.status === "aguardando_material";
  /** Aceito ou aguardando material: pode ser concluído (com a escolha das buchas). */
  const emProducao = aceita || aguardando;
  const concluida = c.status === "concluida";
  const [marcandoEspera, setMarcandoEspera] = useState(false);
  const [aviso, setAviso] = useState(null);
  /** Última entrada em "aguardando material" (o histórico vem do mais recente para o mais antigo). */
  const espera = aguardando ? c.historico?.find((h) => h.status_novo === "aguardando_material") : null;
  const baixasAtivas = (c.baixas || []).filter((b) => !b.estornado_em);

  function abrirConclusao() {
    setEscolhas(Object.fromEntries(c.itens.map((it) => [it.id, buchaSugerida(it)])));
    setErro(null);
    setConcluindo(true);
  }
  // Card solto na coluna "Concluído" do kanban: já abre a escolha das buchas.
  useEffect(() => {
    if (concluirAoAbrir && (c.status === "aceita" || c.status === "aguardando_material")) abrirConclusao();
  }, [concluirAoAbrir]);

  async function decidir(status) {
    const pergunta = confirmacaoStatus(c, status);
    if (pergunta && !window.confirm(pergunta)) return;
    const buchas = status === "concluida" ? c.itens.map((it) => ({ itemId: it.id, buchaId: escolhas[it.id] ?? null })) : undefined;
    if (status === "concluida") {
      const total = buchas.filter((x) => x.buchaId != null).length;
      if (!window.confirm(`Concluir o orçamento ${c.protocolo}?\n${total ? `Serão baixadas do estoque as buchas de ${total} item(ns).` : "Nenhuma bucha será baixada do estoque."}`))
        return;
    }
    setEnviando(status);
    setErro(null);
    setAviso(null);
    try {
      const nova = await adminApi.decidirCotacao(token, c.id, status, motivo.trim() || undefined, buchas);
      onAtualizada(nova);
      if (status === "aceita" && nova.status === "aguardando_material")
        setAviso("Orçamento aceito, mas não há bucha em estoque para todos os itens: ele foi movido para \"Aguardando material\".");
      setMotivo("");
      setConcluindo(false);
      setMarcandoEspera(false);
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(null);
    }
  }

  const girando = (s) => (enviando === s ? "animate-spin" : "");
  const info = infoStatus(c.status);
  const campoMotivo = (placeholder) => (
    <label className="block space-y-1">
      <span className={rotuloCampo}>Observação (opcional)</span>
      <textarea
        className={`${input} min-h-[64px] resize-y`}
        maxLength={1000}
        placeholder={placeholder}
        value={motivo}
        onChange={(e) => setMotivo(e.target.value)}
      />
    </label>
  );

  return (
    <div
      className={`rounded-xl border p-4 space-y-3 ${
        concluida
          ? "border-sky-500/30 bg-sky-500/5"
          : aguardando
            ? "border-amber-500/30 bg-amber-500/5"
            : aceita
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
            {concluida || aguardando ? "Aceito" : info.rotulo} em {dataBr(c.decidido_em)}
          </span>
        )}
        {concluida && c.concluido_em && <span className="text-xs text-on-surface-variant">· Concluído em {dataBr(c.concluido_em)}</span>}
      </div>

      {!pendente && c.motivo_decisao && (
        <p className="text-sm text-on-surface">
          <span className="font-semibold">Observação:</span> {c.motivo_decisao}
        </p>
      )}

      {pendente && (
        <div className="space-y-3">
          {campoMotivo("Ex.: prazo aprovado pelo cliente / preço acima do orçamento do cliente…")}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={botaoPrimario} onClick={() => decidir("aceita")} disabled={!!enviando}>
              <Icone nome={enviando === "aceita" ? "progress_activity" : "check"} className={`text-[18px] ${girando("aceita")}`} />
              Aceitar orçamento
            </button>
            <button
              type="button"
              className={`${botaoSecundario} !text-urgent-red hover:!border-urgent-red/40 hover:!bg-urgent-red/5`}
              onClick={() => decidir("recusada")}
              disabled={!!enviando}
            >
              <Icone nome={enviando === "recusada" ? "progress_activity" : "close"} className={`text-[18px] ${girando("recusada")}`} />
              Recusar orçamento
            </button>
          </div>
        </div>
      )}

      {aviso && <AvisoMaterial>{aviso}</AvisoMaterial>}

      {aguardando && espera && (
        <p className="flex items-start gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-200">
          <Icone nome="inventory" className="text-[18px] mt-px" />
          <span>
            Aguardando reposição de material desde <strong>{dataBr(espera.criado_em)}</strong>
            {espera.motivo && <>: {espera.motivo}</>}
          </span>
        </p>
      )}

      {emProducao && concluindo && (
        <div className="space-y-3 rounded-lg border border-border-subtle bg-surface-card p-3">
          <EscolhaBuchas itens={c.itens} escolhas={escolhas} setEscolha={(id, v) => setEscolhas((e) => ({ ...e, [id]: v }))} />
          {campoMotivo("Ex.: peças entregues / NF 1234…")}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={botaoPrimario} onClick={() => decidir("concluida")} disabled={!!enviando}>
              <Icone nome={enviando === "concluida" ? "progress_activity" : "task_alt"} className={`text-[18px] ${girando("concluida")}`} />
              Concluir e baixar estoque
            </button>
            {aceita && (
              <button
                type="button"
                className={botaoSecundario}
                onClick={() => {
                  setConcluindo(false);
                  setMarcandoEspera(true);
                }}
                disabled={!!enviando}
                title="Sem bucha em estoque para algum item"
              >
                <Icone nome="inventory" className="text-[18px]" />
                Sem bucha: aguardar material
              </button>
            )}
            <button type="button" className={botaoSecundario} onClick={() => setConcluindo(false)} disabled={!!enviando}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {aceita && marcandoEspera && (
        <div className="space-y-3 rounded-lg border border-amber-500/30 bg-surface-card p-3">
          <p className="text-sm text-on-surface">
            O orçamento vai para a coluna <strong>Aguardando material</strong> até a reposição das buchas. Nada é baixado do estoque.
          </p>
          {campoMotivo("Ex.: falta bucha PU Ø60 × Ø80, pedido ao fornecedor com previsão para 15/12…")}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={botaoPrimario} onClick={() => decidir("aguardando_material")} disabled={!!enviando}>
              <Icone
                nome={enviando === "aguardando_material" ? "progress_activity" : "inventory"}
                className={`text-[18px] ${girando("aguardando_material")}`}
              />
              Marcar como aguardando material
            </button>
            <button type="button" className={botaoSecundario} onClick={() => setMarcandoEspera(false)} disabled={!!enviando}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {aguardando && !concluindo && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={botaoPrimario} onClick={abrirConclusao} disabled={!!enviando}>
            <Icone nome="task_alt" className="text-[18px]" />
            Material chegou: concluir
          </button>
          <button type="button" className={botaoSecundario} onClick={() => decidir("aceita")} disabled={!!enviando}>
            <Icone nome={enviando === "aceita" ? "progress_activity" : "undo"} className={`text-[18px] ${girando("aceita")}`} />
            Voltar para aceito
          </button>
          <button type="button" className={botaoSecundario} onClick={() => decidir("recebida")} disabled={!!enviando}>
            <Icone nome={enviando === "recebida" ? "progress_activity" : "undo"} className={`text-[18px] ${girando("recebida")}`} />
            Reabrir como pendente
          </button>
        </div>
      )}

      {aceita && !concluindo && !marcandoEspera && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={botaoPrimario} onClick={abrirConclusao} disabled={!!enviando}>
            <Icone nome="task_alt" className="text-[18px]" />
            Concluir orçamento
          </button>
          <button type="button" className={botaoSecundario} onClick={() => setMarcandoEspera(true)} disabled={!!enviando}>
            <Icone nome="inventory" className="text-[18px]" />
            Aguardar material
          </button>
          <button type="button" className={botaoSecundario} onClick={() => decidir("recebida")} disabled={!!enviando}>
            <Icone nome={enviando === "recebida" ? "progress_activity" : "undo"} className={`text-[18px] ${girando("recebida")}`} />
            Reabrir como pendente
          </button>
        </div>
      )}

      {c.status === "recusada" && (
        <button type="button" className={botaoSecundario} onClick={() => decidir("recebida")} disabled={!!enviando}>
          <Icone nome={enviando ? "progress_activity" : "undo"} className={`text-[18px] ${enviando ? "animate-spin" : ""}`} />
          Reabrir como pendente
        </button>
      )}

      {concluida && (
        <div className="space-y-3">
          <div className="text-sm">
            <p className={`${rotuloCampo} mb-1`}>Baixas de estoque</p>
            {baixasAtivas.length ? (
              <ul className="space-y-1">
                {baixasAtivas.map((b) => {
                  const item = c.itens.find((it) => it.id === b.item_id);
                  return (
                    <li key={b.id} className="flex flex-wrap items-center gap-2 text-on-surface">
                      <Icone nome="inventory_2" className="text-[16px] text-on-surface-variant" />
                      {item && <span className="font-label-code text-xs font-bold">Item {item.ordem}</span>}
                      <span>{b.bucha_descricao}</span>
                      <Selo tom="azul">−{b.quantidade}</Selo>
                      {b.retalhos?.length > 0 && <span className="text-xs text-on-surface-variant">retalho: +{textoRetalhos(b.retalhos)}</span>}
                      {b.bucha_id == null && <span className="text-xs text-on-surface-variant">(bucha excluída do cadastro)</span>}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-on-surface-variant">Nenhuma bucha foi baixada nesta conclusão.</p>
            )}
          </div>
          <button type="button" className={botaoSecundario} onClick={() => decidir("aceita")} disabled={!!enviando}>
            <Icone nome={enviando ? "progress_activity" : "undo"} className={`text-[18px] ${enviando ? "animate-spin" : ""}`} />
            Reabrir produção (estornar estoque)
          </button>
        </div>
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

function DetalheCotacao({ c, token, onAtualizada, concluirAoAbrir, onRecolher }) {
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
      <DecisaoCotacao c={c} token={token} onAtualizada={onAtualizada} concluirAoAbrir={concluirAoAbrir} />
      <div className="grid md:grid-cols-3 gap-3">
        <Painel titulo="Cliente" icone="person">
          <InfoLinha icone="badge">{c.nome}</InfoLinha>
          <InfoLinha icone="mail">
            {c.email ? (
              <a className="text-secondary hover:underline" href={`mailto:${c.email}?subject=${encodeURIComponent(`Cotação ${c.protocolo}`)}`}>
                {c.email}
              </a>
            ) : (
              "—"
            )}
          </InfoLinha>
          <InfoLinha icone="call">
            {c.telefone || "—"}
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
          {c.origem === "admin" && (
            <div className="mb-2">
              <SeloOrigem />
            </div>
          )}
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
      {onRecolher && (
        <button type="button" className={`${botaoSecundario} w-full`} onClick={onRecolher}>
          <Icone nome="expand_less" className="text-[20px]" />
          Recolher pedido {c.protocolo}
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Visualizações das cotações: lista, tabela e kanban
// ---------------------------------------------------------------------------------------------

const VISOES = [
  ["lista", "Lista", "view_agenda"],
  ["tabela", "Tabela", "table_rows"],
  ["kanban", "Kanban", "view_kanban"],
];
const CHAVE_VISAO = "admin-cotacoes-visao";
const margemDe = (c) => (c.valor_estimado != null && c.custo_estimado != null ? c.valor_estimado - c.custo_estimado : null);
const CANAIS = {
  email: ["E-mail", "mail"],
  whatsapp: ["WhatsApp", "chat"],
  telefone: ["Telefone", "call"],
  presencial: ["Presencial", "storefront"],
};
const nomeCanal = (c) => CANAIS[c]?.[0] || c;
const iconeCanal = (c) => CANAIS[c]?.[1] || "mail";

function SeletorVisao({ visao, setVisao }) {
  return (
    <div role="radiogroup" aria-label="Visualização" className="inline-flex rounded-xl border border-border-subtle bg-surface-card p-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      {VISOES.map(([id, rotulo, icone]) => {
        const ativo = visao === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={ativo}
            onClick={() => setVisao(id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
              ativo ? "bg-primary text-white shadow-sm" : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
            }`}
          >
            <Icone nome={icone} className="text-[18px]" />
            {rotulo}
          </button>
        );
      })}
    </div>
  );
}

/** Lista: cartões que expandem o detalhe no lugar. */
function VisaoLista({ lista, token, onAtualizada }) {
  const [aberta, setAberta] = useState(null);
  const cartoes = useRef(new Map());
  /** Cartão a levar para o topo da tela depois de renderizar (abrir ou recolher). */
  const rolarPara = useRef(null);

  // Ao abrir um pedido (e o anterior se fechar, mudando a altura da página), leva o início
  // dele para logo abaixo do cabeçalho fixo; ao recolher, volta ao cartão se ele saiu da tela.
  useLayoutEffect(() => {
    const id = rolarPara.current;
    rolarPara.current = null;
    const el = id != null && cartoes.current.get(id);
    if (!el) return;
    const topo = el.getBoundingClientRect().top;
    if (id !== aberta && topo >= 0 && topo < window.innerHeight - 120) return;
    const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
  }, [aberta]);

  const alternar = (id) => {
    rolarPara.current = id;
    setAberta((atual) => (atual === id ? null : id));
  };

  return (
    <div className="space-y-3">
      {lista.map((c) => {
        const margem = margemDe(c);
        const estaAberta = aberta === c.id;
        return (
          <section
            key={c.id}
            ref={(el) => (el ? cartoes.current.set(c.id, el) : cartoes.current.delete(c.id))}
            className={`relative scroll-mt-24 overflow-hidden rounded-2xl border bg-surface-card transition-all ${
              estaAberta
                ? "border-secondary/40 shadow-[0_12px_32px_-16px_rgba(0,50,30,0.35)] ring-1 ring-secondary/20"
                : "border-border-subtle shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-border-precision hover:shadow-md"
            }`}
          >
            <button
              type="button"
              aria-expanded={estaAberta}
              className="w-full p-4 sm:px-5 flex flex-wrap lg:flex-nowrap items-center gap-4 text-left"
              onClick={() => alternar(c.id)}
            >
              <span className="hidden sm:grid place-items-center w-11 h-11 shrink-0 rounded-xl bg-gradient-to-br from-primary to-primary-container font-headline-sm text-sm font-bold text-white">
                {iniciais(c.empresa)}
              </span>
              <div className="min-w-0 flex-1 pr-8 lg:pr-0">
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
                  {c.origem === "admin" && <SeloOrigem />}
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
                    <Icone nome={iconeCanal(c.canal)} className="text-[14px]" />
                    {nomeCanal(c.canal)}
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
                className={`absolute right-3 top-4 lg:static text-[24px] text-on-surface-variant transition-transform duration-300 ${estaAberta ? "rotate-180" : ""}`}
              />
            </button>
            {estaAberta && <DetalheCotacao c={c} token={token} onAtualizada={onAtualizada} onRecolher={() => alternar(c.id)} />}
          </section>
        );
      })}
    </div>
  );
}

/** Cabeçalhos da tabela; `ordem` = chave de ORDENS que o clique aplica (null = não ordena). */
const COLUNAS_TABELA = [
  ["Protocolo", null, ""],
  ["Empresa", null, ""],
  ["Situação", null, ""],
  ["Urgência", null, ""],
  ["Data", "recentes", ""],
  ["Itens", null, "text-right"],
  ["Preço", "valor", "text-right"],
  ["Custo", null, "text-right"],
  ["Margem", "margem", "text-right"],
];

/** Tabela compacta; clicar na linha abre o detalhe no painel lateral. */
function VisaoTabela({ lista, ordem, setOrdem, onAbrir }) {
  const alternarData = () => setOrdem(ordem === "recentes" ? "antigas" : "recentes");
  return (
    <div className="overflow-x-auto rounded-2xl border border-border-subtle bg-surface-card shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <table className="w-full min-w-[900px] text-sm">
        <thead className="sticky top-0 bg-surface-slate">
          <tr className="text-left">
            {COLUNAS_TABELA.map(([rotulo, chave, alinhar]) => {
              const ativa = chave && (ordem === chave || (chave === "recentes" && ordem === "antigas"));
              return (
                <th key={rotulo} className={`px-3 py-2.5 ${rotuloCampo} whitespace-nowrap ${alinhar}`} aria-sort={ativa ? "descending" : undefined}>
                  {chave ? (
                    <button
                      type="button"
                      className={`inline-flex items-center gap-0.5 uppercase tracking-wider font-semibold hover:text-on-surface ${ativa ? "text-on-surface" : ""}`}
                      onClick={() => (chave === "recentes" ? alternarData() : setOrdem(chave))}
                    >
                      {rotulo}
                      <Icone
                        nome={ativa ? (ordem === "antigas" ? "arrow_upward" : "arrow_downward") : "unfold_more"}
                        className="text-[14px]"
                      />
                    </button>
                  ) : (
                    rotulo
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {lista.map((c) => {
            const margem = margemDe(c);
            return (
              <tr key={c.id} className="cursor-pointer hover:bg-secondary/5 transition-colors" onClick={() => onAbrir(c)}>
                <td className="px-3 py-2.5 whitespace-nowrap">
                  <button
                    type="button"
                    className="font-label-code text-xs font-bold tracking-wide text-secondary hover:underline"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAbrir(c);
                    }}
                  >
                    {c.protocolo}
                  </button>
                </td>
                <td className="px-3 py-2.5 max-w-[16rem]">
                  <p className="truncate font-semibold text-on-surface">{c.empresa}</p>
                  <p className="truncate text-xs text-on-surface-variant">
                    {c.nome} · {nomeCanal(c.canal)}
                  </p>
                </td>
                <td className="px-3 py-2.5">
                  <SeloStatus status={c.status} />
                </td>
                <td className="px-3 py-2.5">
                  <Selo tom={tomUrgencia(c.urgencia)}>{c.urgencia}</Selo>
                </td>
                <td className="px-3 py-2.5 whitespace-nowrap font-label-code text-xs text-on-surface-variant">{dataBr(c.criado_em)}</td>
                <td className="px-3 py-2.5 text-right font-label-code tabular-nums">{c.itens.length}</td>
                <td className="px-3 py-2.5 text-right font-label-code font-bold tabular-nums whitespace-nowrap">
                  {c.valor_estimado == null ? <Selo tom="ambar">Análise</Selo> : brl(c.valor_estimado)}
                </td>
                <td className="px-3 py-2.5 text-right font-label-code tabular-nums text-on-surface-variant whitespace-nowrap">{brl(c.custo_estimado)}</td>
                <td className="px-3 py-2.5 text-right whitespace-nowrap">
                  <span className="font-label-code font-bold tabular-nums text-secondary">{brl(margem)}</span>
                  {margem != null && c.valor_estimado > 0 && (
                    <span className="block text-[11px] text-on-surface-variant">{pct(margem / c.valor_estimado)}</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const FUNDO_COLUNA = {
  recebida: "border-t-on-surface-variant/40",
  aceita: "border-t-secondary",
  aguardando_material: "border-t-amber-500",
  concluida: "border-t-sky-500",
  recusada: "border-t-urgent-red",
};

/**
 * Kanban por situação. Arrastar um cartão para outra coluna muda o status (só as transições
 * permitidas); soltar em "Concluído" abre o detalhe para escolher as buchas a baixar.
 */
function VisaoKanban({ lista, token, onAtualizada, onAbrir }) {
  const [arrastando, setArrastando] = useState(null);
  const [sobre, setSobre] = useState(null);
  const [movendo, setMovendo] = useState(null);
  const [erro, setErro] = useState(null);
  const [aviso, setAviso] = useState(null);

  const colunas = useMemo(
    () => ORDEM_STATUS.map((st) => ({ st, cards: lista.filter((c) => (c.status || "recebida") === st) })),
    [lista],
  );

  async function mover(c, para) {
    setSobre(null);
    setArrastando(null);
    if ((c.status || "recebida") === para || !podeMover(c.status, para)) return;
    if (para === "concluida") return onAbrir(c, true);
    const pergunta = confirmacaoStatus(c, para);
    if (pergunta && !window.confirm(pergunta)) return;
    // Aguardar material: pede (opcional) qual bucha falta / previsão; fica registrado no histórico.
    let motivo;
    if (para === "aguardando_material") {
      motivo = window.prompt(`${c.protocolo}: qual material está faltando? (opcional, ex.: bucha PU Ø60 × Ø80, previsão 15/12)`, "");
      if (motivo === null) return;
    }
    setMovendo(c.id);
    setErro(null);
    setAviso(null);
    try {
      const nova = await adminApi.decidirCotacao(token, c.id, para, motivo?.trim() || undefined);
      onAtualizada(nova);
      if (para === "aceita" && nova.status === "aguardando_material")
        setAviso(`${c.protocolo} foi aceito, mas não há bucha em estoque para todos os itens: foi movido para "Aguardando material".`);
    } catch (err) {
      setErro(`${c.protocolo}: ${err.message}`);
    } finally {
      setMovendo(null);
    }
  }

  return (
    <div className="space-y-3">
      {erro && <Alerta ok={false}>{erro}</Alerta>}
      {aviso && <AvisoMaterial>{aviso}</AvisoMaterial>}
      <p className="text-xs text-on-surface-variant">
        <Icone nome="drag_indicator" className="text-[14px] align-[-2px]" /> Arraste os cartões entre as colunas para mudar a situação. Ao aceitar, se
        faltar bucha em estoque, o cartão vai sozinho para "Aguardando material". Concluir abre a escolha das buchas a baixar do estoque.
      </p>
      <div className="relative grid grid-flow-col auto-cols-[minmax(240px,1fr)] gap-3 overflow-x-auto overscroll-x-contain snap-x snap-mandatory sm:snap-none pb-2 [&>section]:snap-start">
        {colunas.map(({ st, cards }) => {
          const info = STATUS[st];
          const valor = cards.reduce((s, c) => s + (c.valor_estimado ?? 0), 0);
          const destino = arrastando && podeMover(arrastando.status, st);
          const bloqueado = arrastando && !destino && (arrastando.status || "recebida") !== st;
          return (
            <section
              key={st}
              aria-label={info.rotulo}
              onDragOver={(e) => {
                if (!destino) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                setSobre(st);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setSobre((s) => (s === st ? null : s));
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (arrastando && destino) mover(arrastando, st);
              }}
              className={`flex min-h-[320px] flex-col rounded-2xl border border-t-4 ${FUNDO_COLUNA[st]} bg-surface-slate/50 transition ${
                sobre === st ? "border-secondary/60 bg-secondary/10 ring-2 ring-secondary/30" : destino ? "border-secondary/30 border-dashed" : "border-border-subtle"
              } ${bloqueado ? "opacity-50" : ""}`}
            >
              <header className="flex items-center gap-2 px-3 pt-3 pb-2" title={info.rotulo}>
                <span className="flex min-w-0 items-center gap-2">
                  <SeloStatus status={st} className="min-w-0 max-w-full" />
                  <span className="shrink-0 font-label-code text-xs font-bold text-on-surface-variant">{cards.length}</span>
                </span>
                <span className="ml-auto shrink-0 whitespace-nowrap font-label-code text-xs font-bold tabular-nums text-on-surface">{brl(valor)}</span>
              </header>
              <div className="flex-1 space-y-2 px-2 pb-2">
                {cards.length === 0 && (
                  <p className="rounded-xl border border-dashed border-border-subtle px-3 py-6 text-center text-xs text-on-surface-variant">
                    {destino ? "Solte aqui" : "Nenhuma cotação"}
                  </p>
                )}
                {cards.map((c) => (
                  <CartaoKanban
                    key={c.id}
                    c={c}
                    movendo={movendo === c.id}
                    arrastando={arrastando?.id === c.id}
                    onAbrir={() => onAbrir(c)}
                    onDragStart={() => {
                      setErro(null);
                      setArrastando(c);
                    }}
                    onDragEnd={() => {
                      setArrastando(null);
                      setSobre(null);
                    }}
                    onMover={(para) => mover(c, para)}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function CartaoKanban({ c, movendo, arrastando, onAbrir, onDragStart, onDragEnd, onMover }) {
  const margem = margemDe(c);
  const destinos = TRANSICOES[c.status || "recebida"] || [];
  return (
    <article
      draggable={!movendo}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(c.id));
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      className={`group rounded-xl border border-border-subtle bg-surface-card p-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition hover:border-border-precision hover:shadow-md ${
        arrastando ? "opacity-40" : ""
      } ${movendo ? "animate-pulse" : "cursor-grab active:cursor-grabbing"}`}
    >
      <button type="button" className="block w-full text-left" onClick={onAbrir}>
        <div className="flex items-center gap-2">
          <span className="font-label-code text-[11px] font-bold tracking-wide text-secondary">{c.protocolo}</span>
          {tomUrgencia(c.urgencia) !== "neutro" && (
            <Selo tom={tomUrgencia(c.urgencia)} icone="schedule">
              {c.urgencia}
            </Selo>
          )}
        </div>
        <p className="mt-1 truncate font-semibold text-on-surface">{c.empresa}</p>
        <p className="truncate text-xs text-on-surface-variant">{c.nome}</p>
        <div className="mt-2 flex items-end justify-between gap-2">
          <span className="flex items-center gap-2 text-[11px] text-on-surface-variant">
            <span className="inline-flex items-center gap-0.5">
              <Icone nome="calendar_today" className="text-[13px]" />
              {dataBr(c.criado_em).split(" ")[0]}
            </span>
            <span className="inline-flex items-center gap-0.5">
              <Icone nome="deployed_code" className="text-[13px]" />
              {c.itens.length}
            </span>
          </span>
          <span className="text-right">
            {c.valor_estimado == null ? (
              <Selo tom="ambar" icone="engineering">
                Análise
              </Selo>
            ) : (
              <>
                <strong className="block font-label-code text-sm tabular-nums text-on-surface">{brl(c.valor_estimado)}</strong>
                {margem != null && c.valor_estimado > 0 && (
                  <span className="font-label-code text-[11px] text-secondary">{pct(margem / c.valor_estimado)} margem</span>
                )}
              </>
            )}
          </span>
        </div>
      </button>
      {/* Alternativa ao arrastar (teclado / toque) */}
      <label className="mt-2 flex items-center gap-1 border-t border-border-subtle pt-2 text-[11px] text-on-surface-variant">
        <Icone nome="swap_horiz" className="text-[14px]" />
        <span className="sr-only">Mover {c.protocolo} para</span>
        <select
          className="flex-1 cursor-pointer rounded-md border-0 bg-transparent py-0.5 pl-1 pr-6 text-[11px] font-semibold text-on-surface-variant focus:ring-1 focus:ring-secondary"
          value=""
          disabled={movendo}
          onChange={(e) => e.target.value && onMover(e.target.value)}
        >
          <option value="">Mover para…</option>
          {destinos.map((d) => (
            <option key={d} value={d}>
              {STATUS[d].rotulo}
            </option>
          ))}
        </select>
      </label>
    </article>
  );
}

/** Painel lateral com o detalhe da cotação (usado pela tabela e pelo kanban). */
function GavetaCotacao({ c, token, onAtualizada, concluir, onFechar }) {
  useSobreposicao(onFechar);

  // Portal: ancestrais com transform (animações de entrada) prenderiam o position: fixed.
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`Cotação ${c.protocolo}`}>
      <button type="button" aria-label="Fechar" className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onFechar} />
      <div className="relative flex h-full w-full max-w-4xl flex-col bg-surface shadow-2xl">
        <header className="flex items-center gap-3 border-b border-border-subtle bg-surface-card px-4 py-3 sm:px-6">
          <span className="font-label-code text-xs font-bold tracking-wide text-secondary">{c.protocolo}</span>
          <SeloStatus status={c.status} />
          <h2 className="min-w-0 flex-1 truncate font-headline-sm text-base font-bold text-on-surface">{c.empresa}</h2>
          <strong className="hidden sm:block font-label-code text-sm tabular-nums text-on-surface">{brl(c.valor_estimado)}</strong>
          <button type="button" className={`${botaoSecundario} px-2.5`} onClick={onFechar} autoFocus>
            <Icone nome="close" className="text-[18px]" />
            <span className="sr-only">Fechar</span>
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <DetalheCotacao c={c} token={token} onAtualizada={onAtualizada} concluirAoAbrir={concluir} />
        </div>
      </div>
    </div>,
    document.body,
  );
}

// ---------------------------------------------------------------------------------------------
// Nova cotação aberta pelo painel (mesma sequência de protocolo da página de Orçamento)
// ---------------------------------------------------------------------------------------------

function SeloOrigem() {
  return (
    <Selo tom="azul" icone="admin_panel_settings">
      Aberta no painel
    </Selo>
  );
}

const MATERIAL_AVALIAR = "Técnico Avaliar / Não sei o material";
let proximaChaveItem = 1;
const itemNovo = (parametros, base = {}) => ({
  chave: proximaChaveItem++,
  profile: parametros.perfis[0]?.nome || "",
  material: parametros.materiais[0]?.nome || MATERIAL_AVALIAR,
  din: "",
  dout: "",
  h: "",
  unit: "mm",
  quantity: "1",
  ...base,
});
const erroDoItem = (it) => {
  const d = n(it.din);
  const D = n(it.dout);
  return it.din !== "" && it.dout !== "" && d >= D ? "Ø interno deve ser menor que o Ø externo." : null;
};

/** Protocolo que a próxima cotação vai receber (site ou painel), atualizado enquanto o formulário está aberto. */
function useProximoProtocolo(token) {
  const [protocolo, setProtocolo] = useState(null);
  useEffect(() => {
    let ativo = true;
    const buscar = () =>
      adminApi
        .proximoProtocolo(token)
        .then((r) => ativo && setProtocolo(r.protocolo))
        .catch(() => {});
    buscar();
    const timer = setInterval(buscar, 15_000);
    window.addEventListener("focus", buscar);
    return () => {
      ativo = false;
      clearInterval(timer);
      window.removeEventListener("focus", buscar);
    };
  }, [token]);
  return protocolo;
}

function NovaCotacao({ token, parametros, somenteAdmin, onCriada, onFechar }) {
  const protocoloPrevisto = useProximoProtocolo(token);
  const [cliente, setCliente] = useState({ empresa: "", nome: "", email: "", telefone: "" });
  const [canal, setCanal] = useState("telefone");
  const [urgencia, setUrgencia] = useState(Object.keys(parametros.comercial.urgencia)[0] || "Padrão");
  const [condicoes, setCondicoes] = useState({ pressao: "", temperatura: "", fluido: "" });
  const [itens, setItens] = useState(() => [itemNovo(parametros)]);
  const [arquivos, setArquivos] = useState([]);
  const [estimativa, setEstimativa] = useState(null);
  const [erro, setErro] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const setCampoCliente = (k, v) => setCliente((c) => ({ ...c, [k]: v }));
  const setCondicao = (k, v) => setCondicoes((c) => ({ ...c, [k]: v }));
  const setItem = (chave, k, v) => setItens((lista) => lista.map((it) => (it.chave === chave ? { ...it, [k]: v } : it)));
  const semChave = (lista) => lista.map(({ chave: _, ...it }) => it);

  // Preço estimado de cada item (mesmo cálculo do servidor), recalculado ao editar.
  useEffect(() => {
    const prontos = itens.every((it) => it.din !== "" && it.dout !== "" && it.h !== "" && !erroDoItem(it));
    if (!prontos) return setEstimativa(null);
    let ativo = true;
    const timer = setTimeout(() => {
      adminApi
        .simular(token, { urgencia, itens: semChave(itens) })
        .then((r) => ativo && setEstimativa({ ...r, para: itens }))
        .catch(() => ativo && setEstimativa(null));
    }, 300);
    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [token, itens, urgencia]);
  const estimativaAtual = estimativa?.para === itens ? estimativa : null;

  async function salvar(e) {
    e.preventDefault();
    setErro(null);
    if (!cliente.empresa.trim() || !cliente.nome.trim()) return setErro("Informe a empresa e o nome do contato.");
    if (!cliente.email.trim() && !cliente.telefone.trim()) return setErro("Informe o e-mail ou o telefone do cliente.");
    const invalido = itens.findIndex((it) => it.din === "" || it.dout === "" || it.h === "" || erroDoItem(it));
    if (invalido >= 0) return setErro(`Item ${invalido + 1}: ${erroDoItem(itens[invalido]) || "preencha Ø interno, Ø externo e altura."}`);
    setSalvando(true);
    try {
      const c = await adminApi.criarCotacao(
        token,
        { canal, cliente, condicoes, urgencia, autorizaProforma: true, itens: semChave(itens) },
        arquivos,
      );
      onCriada(c);
    } catch (err) {
      setErro(err.message);
      setSalvando(false);
    }
  }

  return (
    <Modal
      largo
      titulo="Nova cotação"
      descricao={
        protocoloPrevisto
          ? `Protocolo previsto: ${protocoloPrevisto} (confirmado ao salvar)`
          : somenteAdmin
            ? "Numeração sequencial por ano (CQ-AAAA-NNNNN)"
            : "Numeração da mesma sequência da página de Orçamento"
      }
      icone="note_add"
      onFechar={onFechar}
    >
      <form className="space-y-5" onSubmit={salvar}>
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border-subtle bg-surface-slate/70 px-4 py-3">
          <Icone nome="tag" className="text-[20px] text-secondary" />
          <span className="text-sm text-on-surface-variant">Próximo número da sequência:</span>
          <span className="font-label-code text-sm font-bold tracking-wide text-secondary">{protocoloPrevisto || "…"}</span>
          <span className="w-full text-xs text-on-surface-variant">
            {somenteAdmin
              ? "Se outra pessoa da equipe salvar uma cotação antes de você, esta recebe o número seguinte."
              : "Site e painel compartilham a numeração: se um cliente enviar uma cotação antes de você salvar, esta recebe o número seguinte."}
          </span>
        </div>

        <fieldset className="space-y-3">
          <legend className={rotuloCampo}>Cliente</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              ["empresa", "Empresa / CNPJ *"],
              ["nome", "Contato *"],
              ["email", "E-mail"],
            ].map(([k, rotulo]) => (
              <label key={k} className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-on-surface-variant">{rotulo}</span>
                <input
                  className={input}
                  type={k === "email" ? "email" : "text"}
                  value={cliente[k]}
                  onChange={(e) => setCampoCliente(k, e.target.value)}
                />
              </label>
            ))}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-on-surface-variant">Telefone / WhatsApp</span>
              <input
                className={input}
                {...propsTelefone}
                value={cliente.telefone}
                onChange={(e) => {
                  mascararTelefone(e);
                  setCampoCliente("telefone", e.target.value);
                }}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-on-surface-variant">Canal do pedido</span>
              <select className={input} value={canal} onChange={(e) => setCanal(e.target.value)}>
                {Object.entries(CANAIS).map(([id, [rotulo]]) => (
                  <option key={id} value={id}>
                    {rotulo}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-on-surface-variant">Urgência</span>
              <select className={input} value={urgencia} onChange={(e) => setUrgencia(e.target.value)}>
                {Object.keys(parametros.comercial.urgencia).map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </label>
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className={rotuloCampo}>Condições de operação</legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              ["pressao", "Pressão"],
              ["temperatura", "Temperatura"],
              ["fluido", "Fluido"],
            ].map(([k, rotulo]) => (
              <label key={k} className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-on-surface-variant">{rotulo}</span>
                <input className={input} value={condicoes[k]} onChange={(e) => setCondicao(k, e.target.value)} />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className={rotuloCampo}>Itens ({itens.length})</legend>
          {itens.map((it, i) => {
            const est = estimativaAtual?.itens?.[i];
            const erroItem = erroDoItem(it);
            return (
              <div key={it.chave} className="rounded-xl border border-border-subtle bg-surface-slate/50 p-3 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-code text-xs font-bold text-on-surface">Item #{String(i + 1).padStart(2, "0")}</span>
                  <div className="flex items-center gap-2">
                    {est &&
                      (est.status === "calculado" ? (
                        <span className="text-xs font-semibold text-secondary tabular-nums">
                          {brl(est.lote?.precoTotal)} · {brl(est.porPeca?.precoUnitario)}/un
                        </span>
                      ) : (
                        <Selo tom="ambar" icone="engineering">
                          Análise técnica
                        </Selo>
                      ))}
                    <button
                      type="button"
                      title="Duplicar item"
                      aria-label={`Duplicar item ${i + 1}`}
                      className="grid place-items-center w-8 h-8 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                      onClick={() => setItens((lista) => [...lista.slice(0, i + 1), { ...it, chave: proximaChaveItem++ }, ...lista.slice(i + 1)])}
                    >
                      <Icone nome="content_copy" className="text-[16px]" />
                    </button>
                    <button
                      type="button"
                      title="Remover item"
                      aria-label={`Remover item ${i + 1}`}
                      disabled={itens.length === 1}
                      className="grid place-items-center w-8 h-8 rounded-lg text-on-surface-variant hover:bg-urgent-red/10 hover:text-urgent-red disabled:opacity-30 disabled:pointer-events-none"
                      onClick={() => setItens((lista) => lista.filter((x) => x.chave !== it.chave))}
                    >
                      <Icone nome="delete" className="text-[16px]" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
                  <label className="flex flex-col gap-1.5 col-span-2 md:col-span-3">
                    <span className="text-xs font-medium text-on-surface-variant">Perfil</span>
                    <select className={input} value={it.profile} onChange={(e) => setItem(it.chave, "profile", e.target.value)}>
                      {parametros.perfis.map((p) => (
                        <option key={p.nome}>{p.nome}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 col-span-2 md:col-span-3">
                    <span className="text-xs font-medium text-on-surface-variant">Material</span>
                    <select className={input} value={it.material} onChange={(e) => setItem(it.chave, "material", e.target.value)}>
                      {parametros.materiais.map((m) => (
                        <option key={m.nome}>{m.nome}</option>
                      ))}
                      <option>{MATERIAL_AVALIAR}</option>
                    </select>
                  </label>
                  <CampoNumero rotulo="Ø interno" unidade={it.unit} value={it.din} onChange={(v) => setItem(it.chave, "din", v)} />
                  <CampoNumero rotulo="Ø externo" unidade={it.unit} value={it.dout} onChange={(v) => setItem(it.chave, "dout", v)} />
                  <CampoNumero rotulo="Altura" unidade={it.unit} value={it.h} onChange={(v) => setItem(it.chave, "h", v)} />
                  <label className="flex flex-col justify-between gap-1.5">
                    <span className="text-xs font-medium text-on-surface-variant">Unidade</span>
                    <select className={input} value={it.unit} onChange={(e) => setItem(it.chave, "unit", e.target.value)}>
                      <option value="mm">mm</option>
                      <option value="pol">pol</option>
                    </select>
                  </label>
                  <div className="col-span-2">
                    <CampoNumero rotulo="Quantidade" unidade="pçs" value={it.quantity} onChange={(v) => setItem(it.chave, "quantity", v)} />
                  </div>
                </div>
                {erroItem && <Alerta ok={false}>{erroItem}</Alerta>}
              </div>
            );
          })}
          <button type="button" className={`${botaoSecundario} w-full sm:w-auto border-dashed`} onClick={() => setItens((lista) => [...lista, itemNovo(parametros)])}>
            <Icone nome="add" className="text-[18px]" /> Adicionar item
          </button>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className={rotuloCampo}>Anexos (opcional)</legend>
          <input
            type="file"
            multiple
            className="block w-full text-sm text-on-surface-variant file:mr-3 file:h-9 file:rounded-lg file:border-0 file:bg-surface-container-low file:px-3 file:text-sm file:font-semibold file:text-on-surface hover:file:bg-surface-container"
            onChange={(e) => setArquivos([...e.target.files])}
          />
        </fieldset>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-border-subtle pt-4">
          <p className="text-sm text-on-surface-variant">
            Total estimado:{" "}
            <strong className="text-on-surface tabular-nums">
              {estimativaAtual ? (estimativaAtual.total != null ? brl(estimativaAtual.total) : "sob análise técnica") : "—"}
            </strong>
          </p>
          <div className="flex gap-2">
            <button type="button" className={botaoSecundario} onClick={onFechar} disabled={salvando}>
              Cancelar
            </button>
            <button type="submit" className={botaoPrimario} disabled={salvando}>
              <Icone nome={salvando ? "progress_activity" : "save"} className={`text-[18px] ${salvando ? "animate-spin" : ""}`} />
              {salvando ? "Salvando…" : "Abrir cotação"}
            </button>
          </div>
        </div>
        {erro && <Alerta ok={false}>{erro}</Alerta>}
      </form>
    </Modal>
  );
}

function AbaCotacoes({ token, parametros, somenteAdmin }) {
  const [cotacoes, setCotacoes] = useState(null);
  const [erro, setErro] = useState(null);
  const [busca, setBusca] = useState("");
  const [urgencia, setUrgencia] = useState("todas");
  const [canal, setCanal] = useState("todos");
  const [situacao, setSituacao] = useState("todas");
  const [ordem, setOrdem] = useState("recentes");
  const [recarregando, setRecarregando] = useState(false);
  const [visao, setVisaoEstado] = useState(() => {
    const salva = localStorage.getItem(CHAVE_VISAO);
    return VISOES.some(([id]) => id === salva) ? salva : "lista";
  });
  const setVisao = (v) => {
    setVisaoEstado(v);
    localStorage.setItem(CHAVE_VISAO, v);
  };
  /** Cotação aberta no painel lateral (tabela/kanban); concluir = abrir já na escolha das buchas. */
  const [gaveta, setGaveta] = useState(null);
  const fecharGaveta = useCallback(() => setGaveta(null), []);
  const [novaAberta, setNovaAberta] = useState(false);
  const fecharNova = useCallback(() => setNovaAberta(false), []);
  const [criada, setCriada] = useState(null);

  /** Cotação aberta no painel: entra no topo da lista e abre o detalhe para seguir o fluxo (aceitar, concluir...). */
  function aoCriar(c) {
    setNovaAberta(false);
    setCotacoes((lista) => [c, ...(lista || []).filter((x) => x.id !== c.id)]);
    setCriada(c.protocolo);
    setBusca("");
    setSituacao("todas");
    setUrgencia("todas");
    setCanal("todos");
    setGaveta({ id: c.id });
  }
  const botaoNova = (
    <button type="button" className={botaoPrimario} onClick={() => setNovaAberta(true)}>
      <Icone nome="note_add" className="text-[18px]" /> Nova cotação
    </button>
  );
  const modalNova = novaAberta && (
    <NovaCotacao token={token} parametros={parametros} somenteAdmin={somenteAdmin} onCriada={aoCriar} onFechar={fecharNova} />
  );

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
      margem: (a, b) => (margemDe(b) ?? -Infinity) - (margemDe(a) ?? -Infinity),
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
      aguardando: lista.filter((c) => c.status === "aguardando_material").length,
      concluidas: lista.filter((c) => c.status === "concluida").length,
      recusadas: lista.filter((c) => c.status === "recusada").length,
      ticket: calculadas.length ? valor / calculadas.length : null,
    };
  }, [lista]);

  if (erro && !cotacoes) return <Alerta ok={false}>{erro}</Alerta>;
  if (!cotacoes) return <Carregando texto="Carregando cotações…" />;
  if (cotacoes.length === 0)
    return (
      <>
        <Vazio
          icone="inbox"
          titulo={somenteAdmin ? "Nenhuma cotação ainda" : "Nenhuma cotação recebida ainda"}
          texto={
            somenteAdmin
              ? "Abra a primeira cotação pelo botão abaixo: cliente, itens e anexos. O preço é calculado com os parâmetros do painel."
              : "As cotações enviadas pela página de Orçamento ou abertas aqui no painel aparecem nesta aba."
          }
        >
          {botaoNova}
        </Vazio>
        {modalNova}
      </>
    );

  const filtrando = busca || urgencia !== "todas" || canal !== "todos" || situacao !== "todas";

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi destaque rotulo="Valor estimado" valor={brl(resumo.valor)} icone="payments" detalhe={`Ticket médio ${brl(resumo.ticket)}`} />
        <Kpi rotulo="Margem bruta" valor={brl(resumo.margem)} icone="trending_up" detalhe={`${pct(resumo.margemPct)} sobre o valor`} />
        <Kpi rotulo="Cotações" valor={fmt(resumo.total, 0)} icone="request_quote" detalhe={`${resumo.aceitas} aceitas · ${resumo.aguardando} aguardando material · ${resumo.concluidas} concluídas · ${resumo.recusadas} recusadas${filtrando ? ` · de ${cotacoes.length}` : ""}`} />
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
                {nomeCanal(c)}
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-on-surface-variant">
          <strong className="text-on-surface">{lista.length}</strong> {lista.length === 1 ? "cotação" : "cotações"}
          {filtrando && ` de ${cotacoes.length}`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <SeletorVisao visao={visao} setVisao={setVisao} />
          {botaoNova}
        </div>
      </div>

      {criada && (
        <Alerta ok>
          Cotação {criada} aberta.{!somenteAdmin && " A página de Orçamento segue a numeração a partir dela."}
        </Alerta>
      )}
      {erro && <Alerta ok={false}>{erro}</Alerta>}

      {lista.length === 0 ? (
        <Vazio icone="filter_alt_off" titulo="Nenhuma cotação encontrada" texto="Ajuste a busca ou os filtros." />
      ) : (
        <>
          {visao === "lista" && <VisaoLista lista={lista} token={token} onAtualizada={atualizarCotacao} />}
          {visao === "tabela" && <VisaoTabela lista={lista} ordem={ordem} setOrdem={setOrdem} onAbrir={(c) => setGaveta({ id: c.id })} />}
          {visao === "kanban" && (
            <VisaoKanban
              lista={lista}
              token={token}
              onAtualizada={atualizarCotacao}
              onAbrir={(c, concluir) => setGaveta({ id: c.id, concluir: !!concluir })}
            />
          )}
        </>
      )}

      {gaveta && cotacoes.some((c) => c.id === gaveta.id) && (
        <GavetaCotacao
          key={gaveta.id}
          c={cotacoes.find((c) => c.id === gaveta.id)}
          token={token}
          onAtualizada={atualizarCotacao}
          concluir={gaveta.concluir}
          onFechar={fecharGaveta}
        />
      )}
      {modalNova}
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

/** Cabeçalho no padrão do site (mesma barra, logo e botões), com as ações do painel. */
function CabecalhoAdmin({ onSair, somenteAdmin }) {
  const [rolado, setRolado] = useState(false);
  useEffect(() => {
    const onScroll = () => setRolado(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      data-rolado={rolado}
      className={`rh-header sticky top-0 w-full z-50 backdrop-blur-md border-b border-border-subtle ${
        rolado ? "bg-surface-card/80" : "bg-surface-card/95"
      }`}
    >
      <div className="rh-barra max-w-7xl mx-auto px-4 sm:px-margin flex items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-md min-w-0">
          <Link className="rh-logo flex items-center shrink-0 focus:outline-none" to={somenteAdmin ? "/admin/calculo" : "/"}>
            <img alt="RepSeal Vedações Industriais" className="h-12 w-auto object-contain rounded-md" src="/img/logo_horizontal.png" />
          </Link>
          <span className="hidden md:inline-flex items-center gap-space-xs border-l border-border-subtle pl-space-md font-headline-sm text-body-sm font-semibold text-on-surface-variant">
            <Icone nome="admin_panel_settings" className="text-[18px] text-secondary" />
            Painel administrativo
          </span>
        </div>
        <div className="flex items-center gap-space-sm">
          {!somenteAdmin && (
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-space-xs px-space-sm py-space-xs rounded-lg bg-surface-container text-primary font-headline-sm text-body-sm hover:bg-surface-container-high transition-colors"
            >
              <Icone nome="language" className="text-[18px] text-secondary" />
              <span className="hidden sm:inline">Ver site</span>
            </Link>
          )}
          <ThemeToggle />
          {onSair && (
            <button
              type="button"
              onClick={onSair}
              className="rh-brilho inline-flex items-center justify-center gap-space-xs px-space-md py-space-xs rounded-lg bg-secondary text-on-secondary font-headline-sm text-body-sm hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed shadow-sm"
            >
              <Icone nome="logout" className="text-[18px]" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

const fundoPagina =
  "min-h-screen bg-surface bg-[radial-gradient(1200px_500px_at_100%_-10%,rgba(16,185,129,0.08),transparent),radial-gradient(900px_400px_at_-10%_0%,rgba(0,50,30,0.06),transparent)]";

export default function AdminCalculo({ somenteAdmin = false }) {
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
      <div className={fundoPagina}>
        <CabecalhoAdmin somenteAdmin={somenteAdmin} />
        <main className="flex items-center justify-center px-4 py-space-2xl">
          <div className="w-full max-w-sm">
            <form onSubmit={entrar} className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-card shadow-xl">
              <div className="border-b border-border-subtle px-6 pt-8 pb-6 text-center">
                <span className="mx-auto grid place-items-center w-12 h-12 rounded-xl bg-primary-container text-on-primary-container">
                  <Icone nome="admin_panel_settings" className="text-[26px]" />
                </span>
                <h1 className="mt-space-md font-headline-lg text-headline-lg text-on-surface">Painel de Cálculo</h1>
                <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">Cotações, parâmetros de custo e simulador de preço.</p>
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
          </div>
        </main>
      </div>
    );
  }

  if (!parametros)
    return (
      <div className={fundoPagina}>
        <CabecalhoAdmin onSair={sair} somenteAdmin={somenteAdmin} />
        <main>
          <Carregando />
        </main>
      </div>
    );

  return (
    <div className={fundoPagina}>
      <CabecalhoAdmin onSair={sair} somenteAdmin={somenteAdmin} />
      <section className="max-w-7xl mx-auto px-4 sm:px-margin pt-space-lg sm:pt-space-xl">
        <div className="flex flex-col gap-space-md lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-space-xs rounded-full bg-primary-fixed/60 px-3 py-1 text-label-caps font-label-caps uppercase tracking-wider text-primary">
              <Icone nome="precision_manufacturing" className="text-[16px]" />
              Administração
            </span>
            <h1 className="mt-space-sm font-headline-xl-mobile text-headline-xl-mobile md:font-headline-xl md:text-headline-xl text-on-surface">
              Painel de Cálculo · Usinagem CNC
            </h1>
            <p className="mt-space-xs max-w-3xl font-body-md text-body-md text-on-surface-variant">
              Custo de material + operação da <strong className="text-on-surface">{parametros.maquina.modelo}</strong> → preço de venda.{" "}
              {info?.padrao ? (
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-300/60 dark:bg-amber-400/15 dark:text-amber-200 dark:ring-amber-300/30">
                  <Icone nome="warning" className="text-[14px]" />
                  Usando valores de EXEMPLO: ajuste com os números reais e salve.
                </span>
              ) : (
                <span className="whitespace-nowrap">Última alteração: {dataBr(info?.atualizadoEm)}</span>
              )}
            </p>
          </div>
          <nav
            className="grid grid-cols-4 lg:flex gap-1 rounded-xl border border-border-subtle bg-surface-card p-1 shadow-sm"
            role="tablist"
            aria-label="Seções do painel"
          >
            {ABAS.map(([id, rotulo, icone]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={aba === id}
                onClick={() => setAba(id)}
                className={`min-w-0 lg:flex-none inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-space-xs whitespace-nowrap rounded-lg px-1 sm:px-space-md py-1.5 sm:py-space-sm font-headline-sm text-[11px] sm:text-body-sm transition-colors duration-300 ${
                  aba === id
                    ? "bg-primary-container text-on-primary-container font-semibold shadow-sm"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                <Icone nome={icone} className="text-[18px]" />
                {rotulo}
              </button>
            ))}
          </nav>
        </div>
      </section>
      <main className="max-w-7xl mx-auto px-4 sm:px-margin py-space-lg sm:py-space-xl">
        {aba === "cotacoes" && <AbaCotacoes token={token} parametros={parametros} somenteAdmin={somenteAdmin} />}
        {aba === "parametros" && (
          <AbaParametros token={token} parametros={parametros} setParametros={setParametros} onSalvo={carregar} />
        )}
        {aba === "simulador" && <AbaSimulador token={token} parametros={parametros} />}
        {aba === "buchas" && <AbaBuchas token={token} parametros={parametros} />}
      </main>
    </div>
  );
}
