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
const n = (v) => Number(String(v).replace(",", ".")) || 0;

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

const input =
  "w-full rounded-md border border-border-precision bg-surface-card px-2 py-2 sm:py-1.5 text-base sm:text-sm text-on-surface focus:border-secondary focus:ring-secondary";
const botao = "px-3 py-2 sm:py-1.5 rounded-md text-sm font-semibold transition-colors disabled:opacity-50";
const botaoPrimario = `${botao} bg-primary text-white hover:bg-primary-container`;
const botaoSecundario = `${botao} border border-border-precision bg-surface-card text-on-surface hover:bg-surface-container`;

function Card({ titulo, children, extra }) {
  return (
    <section className="bg-surface-card rounded-xl border border-border-subtle shadow-sm p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-headline-sm text-base font-bold text-primary break-words">{titulo}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}

function CampoNumero({ rotulo, unidade, value, onChange }) {
  return (
    <label className="flex flex-col justify-between gap-1 text-xs text-on-surface-variant">
      <span>
        {rotulo} <span className="font-label-code whitespace-nowrap">({unidade})</span>
      </span>
      <input className={input} inputMode="decimal" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function TabelaEditavel({ linhas, campos, onChange, onRemover, onAdicionar, rotuloAdicionar }) {
  return (
    <div className="space-y-2">
      <div className="md:hidden space-y-2">
        {linhas.map((linha, i) => (
          <div key={i} className="rounded-lg border border-border-subtle bg-surface-slate p-3 grid grid-cols-2 gap-2">
            {campos.map(([k, rotulo, tipo]) => (
              <label key={k} className={`flex flex-col justify-between gap-1 text-xs text-on-surface-variant ${tipo === "text" ? "col-span-2" : ""}`}>
                <span>{rotulo}</span>
                <input
                  className={input}
                  inputMode={tipo === "text" ? undefined : "decimal"}
                  value={linha[k] ?? ""}
                  onChange={(e) => onChange(i, k, e.target.value)}
                />
              </label>
            ))}
            <button
              type="button"
              className="col-span-2 justify-self-end px-2 py-1.5 text-urgent-red text-xs font-semibold"
              onClick={() => onRemover(i)}
            >
              Remover
            </button>
          </div>
        ))}
      </div>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-on-surface-variant">
              {campos.map(([k, rotulo]) => (
                <th key={k} className="py-1 pr-2 font-medium">
                  {rotulo}
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {linhas.map((linha, i) => (
              <tr key={i}>
                {campos.map(([k, , tipo]) => (
                  <td key={k} className={`py-1 pr-2 ${tipo === "text" ? "min-w-[220px]" : "min-w-[90px]"}`}>
                    <input
                      className={input}
                      inputMode={tipo === "text" ? undefined : "decimal"}
                      value={linha[k] ?? ""}
                      onChange={(e) => onChange(i, k, e.target.value)}
                    />
                  </td>
                ))}
                <td className="py-1">
                  <button type="button" className="text-urgent-red text-xs font-semibold" onClick={() => onRemover(i)}>
                    Remover
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className={`${botaoSecundario} w-full sm:w-auto`} onClick={onAdicionar}>
        + {rotuloAdicionar}
      </button>
    </div>
  );
}

/** Detalhamento de um item calculado (material, tubo, tempos, custos, formação de preço). */
export function DetalheItem({ d }) {
  if (!d) return <p className="text-sm text-on-surface-variant">Sem cálculo registrado.</p>;
  if (d.status !== "calculado") {
    return <p className="text-sm font-semibold text-urgent-red">Sob análise técnica: {d.motivo}</p>;
  }
  const linhas = [
    ["Material (com perdas)", d.porPeca.material],
    ["Operação CNC", d.porPeca.operacao],
    ["Setup rateado", d.porPeca.setup],
    ["= Custo direto", d.porPeca.custoDireto, true],
    ["Custos indiretos", d.porPeca.custosIndiretos],
    ["= Custo total", d.porPeca.custoTotal, true],
    ["Margem", d.porPeca.margem],
    ["Impostos", d.porPeca.impostos],
    ["Acréscimo de urgência", d.porPeca.urgencia],
    ["= Preço unitário", d.porPeca.precoUnitario, true],
  ];
  return (
    <div className="grid md:grid-cols-3 gap-4 md:gap-3 text-sm break-words">
      <div className="space-y-1">
        <h3 className="font-bold text-on-surface">Matéria-prima</h3>
        <p>{d.material}</p>
        <p>
          Peça: Ø{fmt(d.dimensoesMm.dInterno)} × Ø{fmt(d.dimensoesMm.dExterno)} × {fmt(d.dimensoesMm.altura)} mm
        </p>
        <p>
          Tubo: Ø{fmt(d.tubo.diametroInternoMm)} × Ø{fmt(d.tubo.diametroExternoMm)} mm
        </p>
        <p>
          Consumo: {fmt(d.tubo.comprimentoPorPecaMm)} mm/peça · {fmt(d.tubo.comprimentoTotalMm)} mm no lote
        </p>
        <p>
          Massa: {fmt(d.tubo.massaPorPecaKg * 1000, 1)} g/peça · volume removido {fmt(d.volumes.removidoCm3)} cm³
        </p>
      </div>
      <div className="space-y-1">
        <h3 className="font-bold text-on-surface">Operação ({d.perfil})</h3>
        <p>Usinagem: {fmt(d.tempos.usinagemMinPorPeca)} min/peça</p>
        <p>Com eficiência: {fmt(d.tempos.efetivoMinPorPeca)} min/peça</p>
        <p>Setup: {fmt(d.tempos.setupMinLote)} min</p>
        <p>
          Lote ({d.quantidade} pçs): {fmt(d.tempos.totalLoteMin / 60)} h de máquina
        </p>
        <p>Hora-máquina: {brl(d.custoHoraMaquina)}</p>
      </div>
      <div>
        <h3 className="font-bold text-on-surface mb-1">Formação do preço (por peça)</h3>
        <table className="w-full">
          <tbody>
            {linhas.map(([rotulo, valor, destaque]) => (
              <tr key={rotulo} className={destaque ? "font-bold border-t border-border-subtle" : ""}>
                <td className="py-0.5">{rotulo}</td>
                <td className="py-0.5 text-right font-label-code">{brl(valor)}</td>
              </tr>
            ))}
            <tr className="font-bold text-primary border-t-2 border-primary">
              <td className="py-1">Total do lote</td>
              <td className="py-1 text-right font-label-code">{brl(d.lote.precoTotal)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      {d.observacoes?.length > 0 && (
        <ul className="md:col-span-3 text-xs text-on-surface-variant list-disc pl-4">
          {d.observacoes.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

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
    <div className="space-y-4">
      <Card titulo={`Máquina — custo da hora: ${brl(custoHora)}`}>
        <label className="block text-xs text-on-surface-variant space-y-1 max-w-md">
          <span>Modelo / identificação</span>
          <input className={input} value={p.maquina.modelo} onChange={(e) => setSecao("maquina", "modelo", e.target.value)} />
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CAMPOS_MAQUINA.map(([k, rotulo, unidade]) => (
            <CampoNumero key={k} rotulo={rotulo} unidade={unidade} value={p.maquina[k]} onChange={(v) => setSecao("maquina", k, v)} />
          ))}
        </div>
      </Card>

      <Card titulo="Tubo de matéria-prima">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CAMPOS_TUBO.map(([k, rotulo, unidade]) => (
            <CampoNumero key={k} rotulo={rotulo} unidade={unidade} value={p.tubo[k]} onChange={(v) => setSecao("tubo", k, v)} />
          ))}
        </div>
      </Card>

      <Card titulo="Materiais">
        <TabelaEditavel
          linhas={p.materiais}
          campos={CAMPOS_MATERIAL}
          onChange={(i, k, v) => setLista("materiais", i, k, v)}
          onRemover={(i) => removerDaLista("materiais", i)}
          onAdicionar={() => adicionarNaLista("materiais", { nome: "", densidade: "", precoKg: "", taxaRemocao: "", perdaPct: "10" })}
          rotuloAdicionar="Adicionar material"
        />
      </Card>

      <Card titulo="Perfis">
        <TabelaEditavel
          linhas={p.perfis}
          campos={CAMPOS_PERFIL}
          onChange={(i, k, v) => setLista("perfis", i, k, v)}
          onRemover={(i) => removerDaLista("perfis", i)}
          onAdicionar={() => adicionarNaLista("perfis", { nome: "", fatorSecao: "0.7", fatorComplexidade: "1", tempoExtraMin: "0" })}
          rotuloAdicionar="Adicionar perfil"
        />
        <p className="text-xs text-on-surface-variant">Perfil não cadastrado usa os fatores padrão abaixo.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl">
          {CAMPOS_PERFIL.slice(1).map(([k, rotulo]) => (
            <CampoNumero key={k} rotulo={rotulo} unidade="padrão" value={p.perfilPadrao[k]} onChange={(v) => setSecao("perfilPadrao", k, v)} />
          ))}
        </div>
      </Card>

      <Card titulo="Comercial">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CAMPOS_COMERCIAL.map(([k, rotulo, unidade]) => (
            <CampoNumero key={k} rotulo={rotulo} unidade={unidade} value={p.comercial[k]} onChange={(v) => setSecao("comercial", k, v)} />
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(p.comercial.urgencia).map(([chave, valor]) => (
            <CampoNumero
              key={chave}
              rotulo={`Urgência: ${chave}`}
              unidade="× preço"
              value={valor}
              onChange={(v) => setSecao("comercial", "urgencia", { ...p.comercial.urgencia, [chave]: v })}
            />
          ))}
          <label className="col-span-2 md:col-span-1 flex flex-col justify-between gap-1 text-xs text-on-surface-variant">
            <span>Material de referência (cliente “não sei”)</span>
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

      <div className="sticky bottom-0 z-10 -mx-4 sm:mx-0 px-4 sm:px-0 bg-surface/95 backdrop-blur border-t border-border-subtle py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-wrap items-center gap-2 sm:gap-3">
        <button type="button" className={`${botaoPrimario} flex-1 sm:flex-none`} disabled={salvando} onClick={salvar}>
          {salvando ? "Salvando…" : "Salvar parâmetros"}
        </button>
        <button type="button" className={`${botaoSecundario} flex-1 sm:flex-none`} disabled={salvando} onClick={restaurar}>
          <span className="sm:hidden">Restaurar exemplo</span>
          <span className="hidden sm:inline">Restaurar valores de exemplo</span>
        </button>
        {mensagem && (
          <span className={`w-full sm:w-auto text-sm font-semibold ${mensagem.ok ? "text-secondary" : "text-urgent-red"}`}>{mensagem.texto}</span>
        )}
      </div>
    </div>
  );
}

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
  const set = (k, v) => setItem((it) => ({ ...it, [k]: v }));

  async function simular(e) {
    e.preventDefault();
    setErro(null);
    try {
      setResultado(await adminApi.simular(token, { urgencia, itens: [item] }));
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div className="space-y-4">
      <Card titulo="Simular um item (usa os parâmetros salvos)">
        <form className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end" onSubmit={simular}>
          <label className="flex flex-col gap-1 text-xs text-on-surface-variant col-span-2">
            <span>Perfil</span>
            <select className={input} value={item.profile} onChange={(e) => set("profile", e.target.value)}>
              {parametros.perfis.map((p) => (
                <option key={p.nome}>{p.nome}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-on-surface-variant col-span-2">
            <span>Material</span>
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
          <label className="flex flex-col justify-between gap-1 text-xs text-on-surface-variant">
            <span>Unidade</span>
            <select className={input} value={item.unit} onChange={(e) => set("unit", e.target.value)}>
              <option value="mm">mm</option>
              <option value="pol">pol</option>
            </select>
          </label>
          <label className="flex flex-col justify-between gap-1 text-xs text-on-surface-variant">
            <span>Urgência</span>
            <select className={input} value={urgencia} onChange={(e) => setUrgencia(e.target.value)}>
              {Object.keys(parametros.comercial.urgencia).map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </label>
          <button type="submit" className={`${botaoPrimario} col-span-2 md:col-span-1`}>
            Calcular
          </button>
        </form>
        {erro && <p className="text-sm text-urgent-red font-semibold">{erro}</p>}
      </Card>
      {resultado && (
        <Card titulo={`Resultado: ${brl(resultado.total)} · custo ${brl(resultado.custoTotal)}`}>
          <DetalheItem d={resultado.itens[0]} />
        </Card>
      )}
    </div>
  );
}

function AbaCotacoes({ token }) {
  const [cotacoes, setCotacoes] = useState(null);
  const [erro, setErro] = useState(null);
  const [aberta, setAberta] = useState(null);

  useEffect(() => {
    adminApi.cotacoes(token).then(setCotacoes).catch((err) => setErro(err.message));
  }, [token]);

  if (erro) return <p className="text-urgent-red font-semibold">{erro}</p>;
  if (!cotacoes) return <p className="text-on-surface-variant">Carregando…</p>;
  if (cotacoes.length === 0) return <p className="text-on-surface-variant">Nenhuma cotação recebida ainda.</p>;

  return (
    <div className="space-y-3">
      {cotacoes.map((c) => {
        const margem = c.valor_estimado != null && c.custo_estimado != null ? c.valor_estimado - c.custo_estimado : null;
        return (
          <section key={c.id} className="bg-surface-card rounded-xl border border-border-subtle shadow-sm">
            <button
              type="button"
              className="w-full p-4 flex flex-wrap items-center justify-between gap-3 text-left"
              onClick={() => setAberta(aberta === c.id ? null : c.id)}
            >
              <div className="min-w-0">
                <span className="font-label-code font-bold text-primary">{c.protocolo}</span>
                <span className="text-sm text-on-surface"> · {c.empresa}</span>
                <span className="block text-xs text-on-surface-variant">
                  {c.criado_em} · {c.itens.length} {c.itens.length === 1 ? "item" : "itens"} · {c.urgencia} · via {c.canal}
                </span>
              </div>
              <div className="w-full sm:w-auto grid grid-cols-3 gap-2 sm:flex sm:gap-5 text-left sm:text-right text-sm border-t sm:border-t-0 border-border-subtle pt-2 sm:pt-0">
                <div>
                  <span className="block text-xs text-on-surface-variant">Preço estimado</span>
                  <strong className="text-primary">{brl(c.valor_estimado)}</strong>
                </div>
                <div>
                  <span className="block text-xs text-on-surface-variant">Custo</span>
                  <strong>{brl(c.custo_estimado)}</strong>
                </div>
                <div>
                  <span className="block text-xs text-on-surface-variant">Margem bruta</span>
                  <strong className="text-secondary">{brl(margem)}</strong>
                </div>
              </div>
            </button>
            {aberta === c.id && (
              <div className="border-t border-border-subtle p-3 sm:p-4 space-y-4">
                {c.itens.map((it) => (
                  <div key={it.id} className="space-y-2">
                    <h3 className="text-sm font-bold text-on-surface break-words">
                      #{it.ordem} {it.perfil} — {it.d_interno}×{it.d_externo}×{it.altura} {it.unidade} · {it.material} ·{" "}
                      {it.quantidade} pçs
                    </h3>
                    <DetalheItem d={it.calculo} />
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

const ABAS = [
  ["parametros", "Parâmetros"],
  ["simulador", "Simulador"],
  ["cotacoes", "Cotações"],
];

export default function AdminCalculo() {
  usePageMeta("Painel de Cálculo", "bg-surface font-body-md text-on-surface antialiased");
  const [token, setToken] = useState(() => sessionStorage.getItem(CHAVE_TOKEN) || "");
  const [tokenDigitado, setTokenDigitado] = useState("");
  const [parametros, setParametros] = useState(null);
  const [info, setInfo] = useState(null);
  const [erro, setErro] = useState(null);
  const [aba, setAba] = useState("parametros");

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
      <main className="min-h-screen flex items-center justify-center p-4">
        <form onSubmit={entrar} className="bg-surface-card border border-border-subtle rounded-xl shadow-sm p-6 w-full max-w-sm space-y-4">
          <h1 className="font-headline-sm text-xl font-bold text-primary">Painel de Cálculo</h1>
          <p className="text-sm text-on-surface-variant">Acesso restrito à equipe. Informe o token administrativo (ADMIN_TOKEN).</p>
          <input
            type="password"
            className={input}
            value={tokenDigitado}
            onChange={(e) => setTokenDigitado(e.target.value)}
            placeholder="Token"
            autoFocus
          />
          {erro && <p className="text-sm font-semibold text-urgent-red">{erro}</p>}
          <button type="submit" className={`${botaoPrimario} w-full`}>
            Entrar
          </button>
          <Link to="/" className="block text-center text-xs text-on-surface-variant underline">
            Voltar ao site
          </Link>
        </form>
      </main>
    );
  }

  if (!parametros) return <main className="p-6 text-on-surface-variant">Carregando…</main>;

  return (
    <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
      <header className="flex items-start sm:items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-headline-sm text-xl sm:text-2xl font-bold text-primary">Painel de Cálculo — Usinagem CNC</h1>
          <p className="text-sm text-on-surface-variant">
            Custo de material + operação da {parametros.maquina.modelo} → preço de venda.{" "}
            {info?.padrao ? (
              <strong className="text-urgent-red">Usando valores de EXEMPLO: ajuste com os números reais e salve.</strong>
            ) : (
              <>Última alteração: {info?.atualizadoEm}</>
            )}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <ThemeToggle />
          <button type="button" className={botaoSecundario} onClick={sair}>
            Sair
          </button>
        </div>
      </header>
      <nav className="flex gap-1 border-b border-border-subtle overflow-x-auto">
        {ABAS.map(([id, rotulo]) => (
          <button
            key={id}
            type="button"
            onClick={() => setAba(id)}
            className={`flex-1 sm:flex-none whitespace-nowrap px-3 sm:px-4 py-2.5 sm:py-2 text-sm font-semibold border-b-2 -mb-px ${
              aba === id ? "border-secondary text-primary" : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {rotulo}
          </button>
        ))}
      </nav>
      {aba === "parametros" && (
        <AbaParametros token={token} parametros={parametros} setParametros={setParametros} onSalvo={carregar} />
      )}
      {aba === "simulador" && <AbaSimulador token={token} parametros={parametros} />}
      {aba === "cotacoes" && <AbaCotacoes token={token} />}
    </main>
  );
}
