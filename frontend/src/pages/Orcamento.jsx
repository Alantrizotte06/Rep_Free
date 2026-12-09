import FooterOrcamento from "../components/FooterOrcamento";
import { useCallback, useEffect, useRef, useState } from "react";
import usePageMeta from "../hooks/usePageMeta";
import { api } from "../lib/api";
import { mascararTelefone, propsTelefone } from "../lib/telefone";


// E-mail da equipe técnica que recebe as cotações (mesmo destino do HTML original).
const EMAIL_EQUIPE_TECNICA = "trizotte.alan@gmail.com";
const WHATSAPP_NUMERO = "5541996141352";

const FILTROS_PERFIL = [
  { filter: "all", label: "Todos" },
  { filter: "rod", label: "Haste" },
  { filter: "piston", label: "Êmbolo" },
  { filter: "wiper", label: "Raspador" },
  { filter: "rotary", label: "Rotativo" },
  { filter: "guide", label: "Guia" },
];
const FILTER_ACTIVE = "filter-btn active px-2.5 py-1 rounded text-body-sm font-semibold transition-colors";
const FILTER_IDLE =
  "filter-btn px-2.5 py-1 rounded text-body-sm text-on-surface-variant hover:text-on-surface transition-colors";
const UNIT_ACTIVE = "px-2.5 py-0.5 rounded bg-surface-card text-primary font-bold shadow-sm";
const UNIT_IDLE = "px-2.5 py-0.5 rounded text-on-surface-variant font-medium";

const STATUS_INICIAL = {
  texto: "Aguardando Envio para Análise",
  badge: "inline-flex items-center gap-1 text-[9px] font-bold text-primary bg-primary-fixed px-1.5 py-0.2 rounded",
};
const STATUS_BADGE_ENVIADO =
  "inline-flex items-center gap-1 text-[9px] font-bold text-white bg-secondary px-1.5 py-0.2 rounded";

const ITEM_VAZIO = { din: "", dout: "", h: "", mat: "Técnico Avaliar / Não sei o material", qty: "" };

const pad2 = (n) => String(n).padStart(2, "0");
const numeroMedida = (v) => {
  const n = parseFloat(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
/** Mensagem de erro quando o Ø interno não é menor que o Ø externo (ou null se as medidas estão coerentes). */
function erroDiametros(din, dout) {
  const d = numeroMedida(din);
  const D = numeroMedida(dout);
  if (d === null || D === null || d < D) return null;
  return d === D
    ? "O Ø interno não pode ser igual ao Ø externo. Confira as medidas e preencha novamente."
    : "O Ø interno (d) está maior que o Ø externo (D). Confira as medidas e preencha novamente.";
}
const brl = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
/** Texto do preço estimado de um item (ou aviso de análise técnica). */
const textoPreco = (est) => (est?.status === "calculado" ? `${brl(est.precoTotal)} (${brl(est.precoUnitario)}/un)` : "sob análise técnica");
const hoje = () => new Date().toLocaleDateString("pt-BR");
const protocoloPadrao = () => `CQ-${new Date().getFullYear()}-00001`;

// Celular/tablet: lá o WhatsApp abre como app e o navegador bloqueia abrir abas fora do toque do usuário.
const ehMobile = () =>
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// Tela de conclusão guardada na aba: se o navegador recarregar a página ao voltar do WhatsApp/e-mail
// (comum no celular), a confirmação da cotação continua aparecendo.
const CHAVE_CONCLUSAO = "orcamento-conclusao";
function lerConclusao() {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE_CONCLUSAO)) || null;
  } catch {
    return null;
  }
}
function gravarConclusao(dados) {
  try {
    sessionStorage.setItem(CHAVE_CONCLUSAO, JSON.stringify(dados));
  } catch {
    /* armazenamento indisponível (aba anônima etc.): segue sem restaurar */
  }
}
function limparConclusao() {
  try {
    sessionStorage.removeItem(CHAVE_CONCLUSAO);
  } catch {
    /* idem */
  }
}

function badgeDoPerfil(name) {
  if (name.includes("S01")) return "SKF Seal Jet";
  if (name.includes("R01")) return "DIN 3760";
  return "Usinagem CNC";
}

/** Preço estimado de um item na lista da cotação. */
function PrecoEstimadoItem({ est, carregando }) {
  return (
    <div className="text-right min-w-[84px] sm:min-w-[92px] ml-auto md:ml-0" title={est?.observacao || ""}>
      <span className="font-label-caps text-[11px] text-on-surface-variant block">Estimado</span>
      {carregando ? (
        <span className="text-body-sm text-on-surface-variant">calculando…</span>
      ) : est?.status === "calculado" ? (
        <>
          <span className="font-headline-sm text-body-md font-bold text-secondary block whitespace-nowrap">{brl(est.precoTotal)}</span>
          <span className="text-[11px] text-on-surface-variant font-label-code whitespace-nowrap">{brl(est.precoUnitario)}/un</span>
        </>
      ) : (
        <span className="text-body-sm font-semibold text-on-surface-variant">Sob análise</span>
      )}
    </div>
  );
}

/** Total estimado da cotação, com o aviso de que depende da análise técnica. */
function TotalEstimado({ estimativa }) {
  if (!estimativa) return null;
  return (
    <div className="p-3.5 rounded-lg border border-secondary/30 bg-primary-fixed/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div className="flex items-start gap-2">
        <span className="material-symbols-outlined text-secondary text-[20px] shrink-0">calculate</span>
        <div>
          <span className="font-headline-sm text-body-sm font-bold text-on-surface block">
            Total estimado (material + usinagem CNC)
          </span>
          <span className="text-[11px] text-on-surface-variant leading-snug block">
            {estimativa.aviso}
            {estimativa.itensSobAnalise > 0 &&
              ` ${estimativa.itensSobAnalise} ${estimativa.itensSobAnalise === 1 ? "item será orçado" : "itens serão orçados"} pela equipe técnica.`}
          </span>
        </div>
      </div>
      <span className="font-headline-sm text-xl font-bold text-primary whitespace-nowrap self-end sm:self-auto">
        {brl(estimativa.total)}
      </span>
    </div>
  );
}

/** Conteúdo do espelho proforma (usado na pré-visualização lateral, no modal e na impressão). */
function ProformaContent({
  protocolo,
  data,
  status,
  statusBadgeClass,
  empresa,
  nome,
  email,
  telefone,
  urgencia,
  pressao,
  temperatura,
  fluido,
  itens,
  estimativa,
}) {
  return (
    <>
    <div
      className="flex flex-col sm:flex-row items-start justify-between border-b border-border-subtle pb-2.5 gap-2"
    >
      <div className="flex items-start gap-2.5">
        <img
          alt="RepSeal"
          className="h-10 w-10 object-contain rounded-md mt-0.5"
          src="/img/logo_icon.png"
         />
        <div className="flex flex-col leading-tight">
          <span
            className="font-headline-sm text-xs font-bold text-primary-container"
          >
            REPSEAL VEDAÇÕES INDUSTRIAIS
          </span>
          <span
            className="text-[9px] text-on-surface-variant font-label-code"
          >
            CNPJ: 00.000.000/0001-00 • Cidade - UF
          </span>
          <div
            className="text-[8.5px] text-on-surface-variant font-label-code mt-1 flex flex-wrap gap-x-2 gap-y-0.5"
          >
            <span>
              <strong>
                Telefone:
              </strong>
              {" "}(00) 0000-0000
            </span>
            <span>
              <strong>
                WhatsApp:
              </strong>
              {" "}(00) 00000-0000
            </span>
            <span>
              <strong>
                E-mail:
              </strong>
              {" "}contato@empresa.com.br
            </span>
          </div>
          <span
            className="text-[8px] text-on-surface-variant font-label-code mt-0.5"
          >
            Rua Exemplo, 000 - Bairro, Cidade/UF - CEP: 00000-000
          </span>
        </div>
      </div>
      <div className="text-right shrink-0">
        <span
          className="inline-block px-1.5 py-0.5 rounded bg-surface-container font-label-code text-[10px] font-bold text-primary"
        >
          #{protocolo}
        </span>
        <div
          className="text-[9px] text-on-surface-variant font-label-code mt-0.5"
              >
      Data: {data}
        </div>
      </div>
    </div>
    <div
      className="bg-surface-slate p-2 rounded border border-border-subtle flex flex-col gap-1.5"
    >
      <div
        className="flex items-center justify-between border-b border-border-subtle/60 pb-1"
      >
        <span
          className="font-label-caps text-[9px] uppercase font-bold text-on-surface-variant"
        >
          Cliente / Faturamento:
        </span>
        <span
          className={statusBadgeClass}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-glow"></span>
          <span>{status}</span>
        </span>
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px]">
        <div>
          <span className="text-on-surface-variant block text-[9px]">
            Razão Social:
          </span>
          {" "}
          <strong
            className="font-medium text-on-surface truncate block"
          >
            {empresa || "Não informada"}
          </strong>
        </div>
        <div>
          <span className="text-on-surface-variant block text-[9px]">
            Contato:
          </span>
          {" "}
          <strong
            className="font-medium text-on-surface truncate block"
          >
            {nome || "Não informado"}
          </strong>
        </div>
        <div>
          <span className="text-on-surface-variant block text-[9px]">
            E-mail:
          </span>
          {" "}
          <span
            className="text-on-surface font-label-code truncate block"
          >
            {email || "Não informado"}
          </span>
        </div>
        <div>
          <span className="text-on-surface-variant block text-[9px]">
            Telefone / WhatsApp:
          </span>
          {" "}
          <span
            className="text-primary font-bold font-label-code truncate block"
          >
            {telefone || "Não informado"}
          </span>
        </div>
        <div className="col-span-2">
          <span className="text-on-surface-variant inline text-[9px]">
            Regime de Urgência:
          </span>
          {" "}
          <span
            className="text-urgent-red font-bold font-label-code"
          >
            {urgencia}
          </span>
        </div>
      </div>
    </div>
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span
          className="font-label-caps text-[9px] uppercase font-bold text-primary-container"
        >
          Itens na Cotação
        </span>
        <span
          className="font-label-code text-[9px] text-on-surface-variant"
                    >
            Total: {itens.length} {itens.length === 1 ? "item" : "itens"}
        </span>
      </div>
      <div
        className="border border-border-subtle rounded overflow-x-auto"
      >
        <table className="w-full min-w-[360px] text-left border-collapse text-[10px]">
          <thead
            className="bg-surface-slate font-label-code text-[9px] text-on-surface-variant border-b border-border-subtle"
          >
            <tr>
              <th className="py-1 px-1.5">
                Item
              </th>
              <th className="py-1 px-1.5">
                Descrição & Perfil
              </th>
              <th className="py-1 px-1.5">
                Dimensões (d×D×L)
              </th>
              <th className="py-1 px-1.5 text-right">
                Qtd
              </th>
              <th className="py-1 px-1.5 text-right">
                Valor Est.
              </th>
            </tr>
          </thead>
          <tbody
            className="divide-y divide-border-subtle font-body-sm"
                        >
              {itens.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-4 text-center text-on-surface-variant font-label-code">
                    Nenhum item na proforma.
                  </td>
                </tr>
              ) : (
                itens.map((item, index) => (
                  <tr key={item.id}>
                    <td className="py-2 px-2 font-label-code text-on-surface-variant">#{pad2(index + 1)}</td>
                    <td className="py-2 px-2">
                      <strong className="text-on-surface block font-medium">{item.profile}</strong>
                      <span className="text-[10px] text-on-surface-variant">{item.material}</span>
                    </td>
                    <td className="py-2 px-2 font-label-code text-primary whitespace-nowrap">
                      {item.din}×{item.dout}×{item.h} {item.unit}
                    </td>
                    <td className="py-2 px-2 font-bold text-right whitespace-nowrap">{item.quantity} un</td>
                    <td className="py-2 px-2 text-right font-label-code whitespace-nowrap">
                      {estimativa?.itens[index]?.status === "calculado" ? (
                        <strong className="text-primary">{brl(estimativa.itens[index].precoTotal)}</strong>
                      ) : (
                        <span className="text-on-surface-variant">Sob análise</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {estimativa && itens.length > 0 && (
              <tfoot className="border-t border-border-subtle bg-surface-slate">
                <tr>
                  <td colSpan="4" className="py-1.5 px-2 font-label-caps text-[9px] uppercase font-bold text-primary-container">
                    Total Estimado{estimativa.itensSobAnalise > 0 ? ` (+${estimativa.itensSobAnalise} sob análise)` : ""}
                  </td>
                  <td className="py-1.5 px-2 text-right font-bold text-primary whitespace-nowrap">{brl(estimativa.total)}</td>
                </tr>
              </tfoot>
            )}
        </table>
      </div>
    </div>
    <div
      className="p-2 bg-surface-container-low rounded border border-border-subtle text-[9px] font-label-code text-on-surface-variant grid grid-cols-3 gap-1.5"
    >
      <div>
        <span className="text-on-surface-variant block">
          Pressão:
        </span>
        {" "}
        <strong className="text-primary">
          {pressao || "--"}
        </strong>
      </div>
      <div>
        <span className="text-on-surface-variant block">
          Temp:
        </span>
        {" "}
        <strong className="text-primary">
          {temperatura || "--"}
        </strong>
      </div>
      <div>
        <span className="text-on-surface-variant block">
          Fluido:
        </span>
        {" "}
        <strong
          className="text-primary truncate block"
        >
          {fluido || "--"}
        </strong>
      </div>
    </div>
    <div
      className="pt-2 border-t border-border-subtle space-y-1 text-[8.5px] text-on-surface-variant"
    >
      <div
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1"
      >
        <div className="flex items-center gap-1.5">
          <span
            className="inline-flex items-center gap-0.5 font-label-code text-primary-container font-semibold"
          >
            <span
              className="material-symbols-outlined text-secondary text-[12px]"
            >
              verified
            </span>
            ISO 9001:2015
          </span>
          <span>
            •
          </span>
          <span
            className="inline-flex items-center gap-0.5 font-label-code text-primary-container font-semibold"
          >
            <span
              className="material-symbols-outlined text-secondary text-[12px]"
            >
              precision_manufacturing
            </span>
            SKF CNC Seal Jet
          </span>
        </div>
        <div className="font-label-code text-primary font-semibold">
          Central Técnica: contato@empresa.com.br
        </div>
      </div>
      <div
        className="flex flex-wrap items-center justify-between gap-1 text-[8px] text-outline pt-0.5"
      >
        <span>
          Empresa: Tel (00) 0000-0000 | WhatsApp (00) 00000-0000 | contato@empresa.com.br
        </span>
        <span className="font-label-code">
          PAR-PRD-2026.REV1
        </span>
      </div>
    </div>
    </>
  );
}

export default function Orcamento() {
  usePageMeta("Solicitação de Orçamento & Engenharia de Vedações", "bg-surface font-body-md text-on-surface antialiased selection:bg-secondary selection:text-white min-h-screen flex flex-col w-full overflow-x-clip");

  const [conclusaoSalva] = useState(lerConclusao);
  const [filtroPerfil, setFiltroPerfil] = useState("all");
  const [perfil, setPerfil] = useState({ name: "Perfil S01-R", desc: "Gaxeta de Haste Asimétrica" });
  const [unidade, setUnidade] = useState("mm");
  const [itemForm, setItemForm] = useState({ ...ITEM_VAZIO, qty: "" });
  const [itens, setItens] = useState(() => conclusaoSalva?.itens ?? []);
  const [estimativa, setEstimativa] = useState(null);
  const [editandoId, setEditandoId] = useState(null);
  const [geral, setGeral] = useState(() => conclusaoSalva?.geral ?? { pressao: "", temperatura: "", fluido: "" });
  const [urgencia, setUrgencia] = useState(() => conclusaoSalva?.urgencia ?? "Padrão");
  const [cliente, setCliente] = useState(() => conclusaoSalva?.cliente ?? { empresa: "", nome: "", email: "", telefone: "" });
  const [arquivos, setArquivos] = useState([]);
  const [status, setStatus] = useState(() =>
    conclusaoSalva ? { texto: conclusaoSalva.statusTexto, badge: STATUS_BADGE_ENVIADO } : STATUS_INICIAL,
  );
  const [protocolo, setProtocolo] = useState(() => conclusaoSalva?.protocolo ?? protocoloPadrao());
  const [enviada, setEnviada] = useState(!!conclusaoSalva);
  // Link do WhatsApp já com a mensagem da cotação (botão na tela de conclusão, usado no celular)
  const [linkWhatsApp, setLinkWhatsApp] = useState(() => conclusaoSalva?.linkWhatsApp ?? null);
  const [enviando, setEnviando] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [erroMedida, setErroMedida] = useState(null);

  const fileRef = useRef(null);
  const sheetRef = useRef(null);
  const successRef = useRef(null);
  const empresaRef = useRef(null);
  const termsRef = useRef(null);

  const editandoIndex = itens.findIndex((i) => i.id === editandoId);
  const numeroItemAtual = editandoIndex >= 0 ? editandoIndex + 1 : itens.length + 1;

  const setItemField = (k, v) => {
    if (k === "din" || k === "dout") setErroMedida(null);
    setItemForm((f) => ({ ...f, [k]: v }));
  };
  const setGeralField = (k, v) => setGeral((g) => ({ ...g, [k]: v }));
  const setClienteField = (k, v) => setCliente((c) => ({ ...c, [k]: v }));
  const perfilVisivel = (cat) => filtroPerfil === "all" || cat === filtroPerfil || cat === "all";

  // Próximo protocolo disponível no banco (exibido no espelho proforma antes do envio)
  const carregarProximoProtocolo = useCallback(() => {
    api
      .proximoProtocolo()
      .then((r) => setProtocolo(r.protocolo))
      .catch(() => {});
  }, []);
  useEffect(() => {
    // Voltando para uma cotação já enviada: mantém o protocolo dela e mostra a conclusão.
    if (conclusaoSalva) {
      successRef.current?.scrollIntoView({ block: "center" });
      return;
    }
    carregarProximoProtocolo();
  }, [carregarProximoProtocolo, conclusaoSalva]);
  // A sequência é compartilhada com o painel admin (cotações abertas pela equipe): enquanto o
  // cliente preenche, o número exibido acompanha o banco. O definitivo vem na resposta do envio.
  useEffect(() => {
    if (enviada) return;
    const timer = setInterval(carregarProximoProtocolo, 30_000);
    const aoVoltar = () => document.visibilityState === "visible" && carregarProximoProtocolo();
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", aoVoltar);
    };
  }, [enviada, carregarProximoProtocolo]);

  // Preço estimado (material + operação da CNC), recalculado no servidor a cada mudança nos itens/urgência
  useEffect(() => {
    if (itens.length === 0) return setEstimativa(null);
    let ativo = true;
    const timer = setTimeout(() => {
      api
        .estimarCotacao({ urgencia, itens: itens.map(({ id, ...item }) => item) })
        .then((r) => ativo && setEstimativa({ ...r, para: itens }))
        .catch(() => ativo && setEstimativa(null));
    }, 250);
    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [itens, urgencia]);
  // Só usa a estimativa se ela corresponde à lista de itens atual
  const estimativaAtual = estimativa?.para === itens ? estimativa : null;

  const proforma = {
    protocolo,
    data: hoje(),
    status: status.texto,
    statusBadgeClass: status.badge,
    ...cliente,
    urgencia,
    ...geral,
    itens,
    estimativa: estimativaAtual,
  };

  function selectProfile(name, desc) {
    setPerfil({ name, desc });
  }

  function startNewItem() {
    setEditandoId(null);
    setErroMedida(null);
    setItemForm((f) => ({ ...f, din: "", dout: "", h: "", qty: "5" }));
  }

  function handleAddItem() {
    const erro = erroDiametros(itemForm.din, itemForm.dout);
    if (erro) {
      setErroMedida(erro);
      const campo = document.getElementById("item-din");
      campo?.scrollIntoView({ behavior: "smooth", block: "center" });
      campo?.focus({ preventScroll: true });
      campo?.select();
      return;
    }
    const dados = {
      profile: perfil.name,
      description: perfil.desc,
      din: itemForm.din || "--",
      dout: itemForm.dout || "--",
      h: itemForm.h || "--",
      unit: unidade,
      material: itemForm.mat,
      quantity: parseInt(itemForm.qty, 10) || 1,
    };
    if (editandoId) {
      setItens((list) => list.map((i) => (i.id === editandoId ? { ...i, ...dados } : i)));
    } else {
      setItens((list) => [...list, { id: Date.now(), ...dados, badge: badgeDoPerfil(perfil.name) }]);
    }
    startNewItem();
  }

  function removeItem(id) {
    setItens((list) => list.filter((i) => i.id !== id));
    if (editandoId === id) startNewItem();
  }

  function editItem(id) {
    const item = itens.find((i) => i.id === id);
    if (!item) return;
    setEditandoId(id);
    setErroMedida(null);
    setItemForm({
      din: item.din,
      dout: item.dout,
      h: item.h,
      mat: item.material,
      qty: String(item.quantity),
    });
    setUnidade(item.unit);
    document.getElementById("item-config-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function validarCotacao() {
    if (itens.length === 0) {
      alert("Por favor, adicione pelo menos um item à sua cotação.");
      return false;
    }
    const invalido = itens.findIndex((it) => erroDiametros(it.din, it.dout));
    if (invalido >= 0) {
      alert(
        `O item #${pad2(invalido + 1)} está com o Ø interno maior ou igual ao Ø externo. Corrija as medidas desse item antes de enviar a cotação.`,
      );
      editItem(itens[invalido].id);
      setErroMedida(erroDiametros(itens[invalido].din, itens[invalido].dout));
      return false;
    }
    const { empresa, nome, email, telefone } = cliente;
    if (!empresa.trim() || !nome.trim() || !email.trim() || !telefone.trim()) {
      alert(
        "Por favor, preencha os dados cadastrais da sua empresa (Razão Social, Responsável, E-mail e Telefone) no final da página antes de enviar a cotação.",
      );
      empresaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    return true;
  }

  /** Grava a cotação no banco de dados e devolve o protocolo gerado. */
  async function salvarCotacao(canal) {
    const resultado = await api.enviarCotacao(
      {
        canal,
        cliente,
        condicoes: geral,
        urgencia,
        autorizaProforma: !!termsRef.current?.checked,
        itens: itens.map(({ id, ...item }) => item),
      },
      arquivos,
    );
    setProtocolo(resultado.protocolo);
    return resultado.protocolo;
  }

  function mostrarSucesso(textoStatus, proto, link = null) {
    setStatus({ texto: textoStatus, badge: STATUS_BADGE_ENVIADO });
    setLinkWhatsApp(link);
    setEnviada(true);
    gravarConclusao({ protocolo: proto, statusTexto: textoStatus, linkWhatsApp: link, itens, cliente, geral, urgencia });
    setTimeout(() => successRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
  }

  function textoItens(separador, formatar) {
    return itens.map((it, idx) => formatar(it, pad2(idx + 1))).join(separador);
  }

  async function submitFullRfq() {
    if (!validarCotacao()) return;
    setEnviando(true);
    let proto;
    try {
      proto = await salvarCotacao("email");
    } catch (err) {
      alert(`Não foi possível registrar a cotação: ${err.message}`);
      return;
    } finally {
      setEnviando(false);
    }

    const { empresa, nome, email, telefone } = cliente;
    const itemsText = textoItens(
      "\n",
      (it, n) =>
        `Item #${n}: ${it.profile} (${it.description}) | Dimensões: ${it.din} x ${it.dout} x ${it.h} ${it.unit} | Material: ${it.material} | Qtd: ${it.quantity} pçs | Estimado: ${textoPreco(estimativaAtual?.itens[Number(n) - 1])}`,
    );
    const mailSubject = encodeURIComponent(`Solicitação de Cotação Técnica [${proto}] - ${empresa}`);
    const mailBody = encodeURIComponent(
      `SOLICITAÇÃO DE COTAÇÃO TÉCNICA - EMPRESA\n` +
        `Protocolo: ${proto}\n` +
        `Data: ${hoje()}\n\n` +
        `----------------------------------------\n` +
        `DADOS DO CLIENTE / SOLICITANTE:\n` +
        `Razão Social / CNPJ: ${empresa}\n` +
        `Responsável: ${nome}\n` +
        `E-mail: ${email}\n` +
        `WhatsApp / Telefone: ${telefone}\n` +
        `Regime de Prioridade: ${urgencia}\n\n` +
        `----------------------------------------\n` +
        `PARÂMETROS OPERACIONAIS:\n` +
        `Pressão de Trabalho: ${geral.pressao || "--"}\n` +
        `Temperatura: ${geral.temperatura || "--"}\n` +
        `Fluido em Contato: ${geral.fluido || "--"}\n\n` +
        `----------------------------------------\n` +
        `ITENS CONFIGURADOS (${itens.length}):\n` +
        `${itemsText}\n\n` +
        (estimativaAtual ? `TOTAL ESTIMADO: ${brl(estimativaAtual.total)} (sujeito à análise técnica)\n\n` : "") +
        `----------------------------------------\n` +
        `Atendimento Empresa:\n` +
        `Telefone: (00) 0000-0000 | WhatsApp: (00) 00000-0000\n` +
        `E-mail Oficial: contato@empresa.com.br\n` +
        `Rua Exemplo, 000 - Bairro, Cidade/UF`,
    );
    const mailtoLink = `mailto:${EMAIL_EQUIPE_TECNICA}?cc=${encodeURIComponent(email)}&subject=${mailSubject}&body=${mailBody}`;
    const a = document.createElement("a");
    a.href = mailtoLink;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    mostrarSucesso("Cotação Realizada • Encaminhar a equipe técnica", proto);
  }

  async function submitViaWhatsApp() {
    if (!validarCotacao()) return;
    // Computador: abre a aba já no clique (evita bloqueio de pop-up) e direciona após gravar no banco.
    // Celular: não abre aba vazia (ela ficava em branco); a conclusão mostra o botão que abre o WhatsApp.
    const mobile = ehMobile();
    const janela = mobile ? null : window.open("", "_blank");
    setEnviando(true);
    let proto;
    try {
      proto = await salvarCotacao("whatsapp");
    } catch (err) {
      janela?.close();
      alert(`Não foi possível registrar a cotação: ${err.message}`);
      return;
    } finally {
      setEnviando(false);
    }

    const { empresa, nome, email, telefone } = cliente;
    const itemsText = textoItens(
      "",
      (it, n) =>
        `\n• Item #${n}: ${it.profile} (${it.description}) - Ø ${it.din} x ${it.dout} x ${it.h} ${it.unit} | Mat: ${it.material} | Qtd: ${it.quantity} pçs | Estimado: ${textoPreco(estimativaAtual?.itens[Number(n) - 1])}`,
    );
    const waText = encodeURIComponent(
      `*SOLICITAÇÃO DE COTAÇÃO TÉCNICA - EMPRESA*\n` +
        `*Protocolo:* #${proto}\n` +
        `*Data:* ${hoje()}\n\n` +
        `*Empresa / CNPJ:* ${empresa}\n` +
        `*Solicitante:* ${nome}\n` +
        `*E-mail:* ${email}\n` +
        `*Telefone:* ${telefone}\n` +
        `*Urgência:* ${urgencia}\n\n` +
        `*CONDIÇÕES OPERACIONAIS:*\n` +
        `- Pressão: ${geral.pressao || "--"}\n` +
        `- Temperatura: ${geral.temperatura || "--"}\n` +
        `- Fluido: ${geral.fluido || "--"}\n\n` +
        `*ITENS DA COTAÇÃO:*${itemsText}\n\n` +
        (estimativaAtual ? `*TOTAL ESTIMADO:* ${brl(estimativaAtual.total)} (sujeito à análise técnica)\n\n` : "") +
        `Favor encaminhar o espelho proforma`,
    );
    const url = `https://wa.me/${WHATSAPP_NUMERO}?text=${waText}`;
    if (janela) janela.location.href = url;
    else if (!mobile) window.open(url, "_blank");

    mostrarSucesso(
      mobile ? "Cotação Registrada • Enviar via WhatsApp" : "Cotação Registrada • Enviada via WhatsApp",
      proto,
      url,
    );
  }

  function resetQuoteForm() {
    // Nova cotação: limpa itens/anexos (os dados cadastrais do cliente são mantidos)
    setEnviada(false);
    setLinkWhatsApp(null);
    limparConclusao();
    setItens([]);
    setArquivos([]);
    if (fileRef.current) fileRef.current.value = "";
    setStatus(STATUS_INICIAL);
    carregarProximoProtocolo();
    startNewItem();
    setTimeout(
      () => document.getElementById("item-config-card")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      0,
    );
  }

  function printProformaPDF() {
    const proformaElement = sheetRef.current;
    if (!proformaElement) return;

    const printFrame = document.createElement("iframe");
    Object.assign(printFrame.style, {
      position: "fixed",
      right: "0",
      bottom: "0",
      width: "0",
      height: "0",
      border: "0",
      visibility: "hidden",
    });
    document.body.appendChild(printFrame);

    const doc = printFrame.contentWindow.document;
    doc.open();
    doc.write(`
          <!DOCTYPE html>
          <html lang="pt-BR">
          <head>
            <meta charset="utf-8">
            <title>Espelho de Proforma ${protocolo}</title>
            <script src="https://cdn.tailwindcss.com"><\/script>
            <link rel="preconnect" href="https://fonts.googleapis.com">
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
            <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet">
            <style>
              @page { size: A4 portrait; margin: 8mm; }
              * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; box-sizing: border-box; }
              body { margin: 0; padding: 0; background: #ffffff !important; color: #111827 !important; font-family: 'Inter', sans-serif; }
              .a4-container { width: 100%; max-width: 190mm; margin: 0 auto; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 18px; }
              table { border-collapse: collapse; width: 100%; }
              th, td { border-bottom: 1px solid #e2e8f0; }
            </style>
          </head>
          <body class="p-4">
            <div class="a4-container">${proformaElement.innerHTML}</div>
            <script>
              window.onload = function() {
                setTimeout(function() {
                  window.focus();
                  window.print();
                  setTimeout(function() {
                    if (window.frameElement && window.frameElement.parentNode) {
                      window.frameElement.parentNode.removeChild(window.frameElement);
                    }
                  }, 1000);
                }, 400);
              };
            <\/script>
          </body>
          </html>`);
    doc.close();
  }

  function openPdfModalViewer() {
    setZoom(1);
    setModalAberto(true);
  }

  const closePdfModalViewer = useCallback(() => setModalAberto(false), []);

  function adjustModalZoom(delta) {
    setZoom((z) => Math.min(Math.max(z + delta, 0.7), 1.5));
  }

  // Trava a rolagem da página com o modal aberto e fecha com ESC
  useEffect(() => {
    if (!modalAberto) return undefined;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && closePdfModalViewer();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [modalAberto, closePdfModalViewer]);

  return (
    <>
      <main className="w-full flex-1">
        <section
          className="w-full bg-surface-slate text-on-surface py-10 lg:py-12 border-b border-border-subtle"
          id="quote-section"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
            >
              <div className="mx-auto flex flex-col items-center text-center gap-3 lg:gap-4 max-w-2xl">
                <div
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-surface-container text-primary font-label-caps text-label-caps font-semibold"
                >
                  <span
                    className="material-symbols-outlined text-secondary text-[16px]"
                  >
                    engineering
                  </span>
                  Portal de Cotação Multi-Itens
                </div>
                <h1
                  className="font-headline-xl text-3xl sm:text-4xl text-primary-container font-bold tracking-tight"
                >
                  Central de Cotações Rápidas & Dimensionamento de Perfis
                </h1>
                <p
                  className="font-body-lg text-base sm:text-lg text-on-surface-variant"
                >
                  Adicione múltiplos itens à sua cotação corporativa com suporte visual a perfis normatizados SKF, materiais de alto desempenho e pré-visualização instantânea do espelho técnico em PDF.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="w-full bg-surface py-8 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="w-full lg:col-span-7 space-y-6">
                <div
                  className="bg-surface-card p-5 sm:p-6 rounded-xl shadow-sm border border-border-subtle space-y-4"
                >
                  <div
                    className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-border-subtle gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-secondary text-[24px]"
                      >
                        fact_check
                      </span>
                      <div>
                        <h2
                          className="font-headline-sm text-lg text-primary-container font-bold"
                        >
                          Itens da Cotação
                        </h2>
                        <p
                          className="font-body-sm text-xs sm:text-sm text-on-surface-variant"
                        >
                          Vedações cadastradas nesta requisição formal
                        </p>
                      </div>
                    </div>
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container font-label-code text-body-sm font-semibold text-primary"
                      id="items-badge-count"
                    >
                      {itens.length} {itens.length === 1 ? "item configurado" : "itens configurados"}
                    </span>
                  </div>
                  <div className="space-y-3" id="configured-items-list">
                    {itens.length === 0 ? (
                      <div className="p-6 text-center text-on-surface-variant border border-dashed border-border-subtle rounded-lg">
                        Nenhum item adicionado ainda. Configure o formulário abaixo para incluir sua primeira vedação.
                      </div>
                    ) : (
                      itens.map((item, index) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-lg border border-border-subtle bg-surface-slate flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-border-precision transition-all group"
                          data-item-id={item.id}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-md bg-surface-card border border-border-subtle flex items-center justify-center shrink-0 text-primary-container font-headline-sm font-bold text-sm">
                              #{pad2(index + 1)}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-headline-sm text-body-md font-bold text-on-surface">
                                  {item.profile} - {item.description}
                                </span>
                                <span className="px-2 py-0.5 rounded text-[11px] font-label-code bg-surface-container text-primary font-semibold">
                                  {item.badge || "Técnico"}
                                </span>
                              </div>
                              <div className="text-body-sm text-on-surface-variant font-label-code flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                                <span>
                                  <strong>Alojamento:</strong> Ø {item.din} × {item.dout} × {item.h} {item.unit}
                                </span>
                                <span>
                                  <strong>Material:</strong> {item.material}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-border-subtle">
                            <div className="text-right">
                              <span className="font-label-caps text-[11px] text-on-surface-variant block">Qtd</span>
                              <span className="font-headline-sm text-body-md font-bold text-primary">
                                {pad2(item.quantity)} pçs
                              </span>
                            </div>
                            <PrecoEstimadoItem est={estimativaAtual?.itens[index]} carregando={!estimativaAtual} />
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => editItem(item.id)}
                                className="p-1.5 rounded-md hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"
                                title="Editar item"
                              >
                                <span className="material-symbols-outlined text-[18px]">edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                className="p-1.5 rounded-md hover:bg-error-container text-on-surface-variant hover:text-urgent-red transition-colors"
                                title="Excluir item"
                              >
                                <span className="material-symbols-outlined text-[18px]">delete</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  {itens.length > 0 && <TotalEstimado estimativa={estimativaAtual} />}
                  <div className="pt-2">
                    <a
                      className="w-full py-2.5 px-4 rounded-lg border-2 border-dashed border-primary-container/40 hover:border-primary-container bg-surface-container-low/60 hover:bg-surface-container text-primary-container font-headline-sm text-body-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                      href="#item-config-card"
                      onClick={startNewItem}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        add_circle
                      </span>
                      <span>
                        + Adicionar Outro Item / Vedação a Esta Cotação
                      </span>
                    </a>
                  </div>
                </div>
                <form
                  className={`${enviada ? "hidden " : ""}space-y-6`}
                  id="item-form"
                  onSubmit={(e) => e.preventDefault()}
                >
                  <div
                    className="bg-surface-card p-5 sm:p-6 rounded-xl shadow-sm border border-border-subtle space-y-5"
                    id="item-config-card"
                  >
                    <div
                      className="flex items-center justify-between border-b border-border-subtle pb-3"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-8 h-8 rounded-lg bg-primary-container text-white font-headline-sm flex items-center justify-center font-bold text-body-md"
                          id="current-item-number"
                        >
                          {pad2(numeroItemAtual)}
                        </span>
                        <div>
                          <h2
                            className="font-headline-sm text-lg text-on-surface font-bold"
                            id="item-form-title"
                          >
                            {editandoIndex >= 0 ? `Editar Vedação (Item #${pad2(editandoIndex + 1)})` : "Configurar Nova Vedação"}
                          </h2>
                          <p
                            className="font-body-sm text-xs sm:text-sm text-on-surface-variant"
                          >
                            Selecione o perfil geométrico SKF e preencha as medidas nominais
                          </p>
                        </div>
                      </div>
                      <span
                        className="font-label-caps text-label-caps text-secondary font-bold bg-surface-container-low px-2 py-1 rounded"
                      >
                        Passo Ativo
                      </span>
                    </div>
                    <div className="space-y-3">
                      <div
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <label
                          className="block font-headline-sm text-body-sm text-on-surface font-bold"
                        >
                          1. Geometria & Perfil SKF Seal Jet:
                        </label>
                        <div
                          className="flex flex-wrap gap-1 bg-surface-slate p-1 rounded-lg border border-border-subtle text-xs"
                        >
                          {FILTROS_PERFIL.map((f) => (
                            <button
                              key={f.filter}
                              className={filtroPerfil === f.filter ? FILTER_ACTIVE : FILTER_IDLE}
                              onClick={() => setFiltroPerfil(f.filter)}
                              type="button"
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div
                        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5"
                        id="profiles-grid"
                      >
                        <div
                          className={`profile-card${perfil.name === "Perfil S01-R" ? " active-profile" : ""}${perfilVisivel("rod") ? "" : " hidden"} cursor-pointer p-2.5 rounded-lg border border-border-subtle bg-surface-slate hover:bg-surface-container/50 transition-all relative flex flex-col justify-between`}
                          data-category="rod"
                          onClick={() => selectProfile("Perfil S01-R", "Gaxeta de Haste Asimétrica")}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span
                              className="font-label-code text-[11px] font-bold text-primary-container bg-surface-card px-1.5 py-0.5 rounded border border-border-subtle"
                            >
                              S01-R
                            </span>
                            <span
                              className={`selected-badge ${perfil.name === "Perfil S01-R" ? "inline-flex" : "hidden"} items-center text-[10px] font-bold text-emerald-glow bg-primary-container px-1.5 py-0.2 rounded`}
                            >
                              Ativo
                            </span>
                          </div>
                          <div
                            className="h-16 w-full flex items-center justify-center my-1 bg-white rounded border border-border-subtle p-1"
                          >
                            <svg
                              className="h-full w-auto text-primary-container stroke-current"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              viewBox="0 0 80 50"
                            >
                              <path
                                d="M15,10 L50,10 L50,22 L35,22 L30,40 L18,40 L15,10 Z"
                                fill="#b8efcd"
                                fillOpacity="0.4"
                              ></path>
                              {" "}
                              <path
                                d="M25,18 L32,18"
                                stroke="#154a32"
                                strokeWidth="2"
                              ></path>
                              {" "}
                              <circle
                                cx="28"
                                cy="18"
                                fill="#154a32"
                                r="3"
                              ></circle>
                            </svg>
                          </div>
                          <div className="mt-1">
                            <div
                              className="font-headline-sm text-[12px] font-bold text-on-surface truncate"
                            >
                              Gaxeta de Haste
                            </div>
                            <div
                              className="font-body-sm text-[11px] text-on-surface-variant truncate"
                            >
                              Lábio assimétrico dinâmico
                            </div>
                          </div>
                        </div>
                        <div
                          className={`profile-card${perfil.name === "Perfil K01-P" ? " active-profile" : ""}${perfilVisivel("piston") ? "" : " hidden"} cursor-pointer p-2.5 rounded-lg border border-border-subtle bg-surface-slate hover:bg-surface-container/50 transition-all relative flex flex-col justify-between`}
                          data-category="piston"
                          onClick={() => selectProfile("Perfil K01-P", "Gaxeta de Êmbolo/Pistão")}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span
                              className="font-label-code text-[11px] font-bold text-primary-container bg-surface-card px-1.5 py-0.5 rounded border border-border-subtle"
                            >
                              K01-P
                            </span>
                            <span
                              className={`selected-badge ${perfil.name === "Perfil K01-P" ? "inline-flex" : "hidden"} items-center text-[10px] font-bold text-emerald-glow bg-primary-container px-1.5 py-0.2 rounded`}
                            >
                              Ativo
                            </span>
                          </div>
                          <div
                            className="h-16 w-full flex items-center justify-center my-1 bg-white rounded border border-border-subtle p-1"
                          >
                            <svg
                              className="h-full w-auto text-primary-container stroke-current"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              viewBox="0 0 80 50"
                            >
                              <path
                                d="M20,40 L55,40 L55,28 L40,28 L35,10 L23,10 L20,40 Z"
                                fill="#b8efcd"
                                fillOpacity="0.4"
                              ></path>
                              {" "}
                              <circle
                                cx="48"
                                cy="20"
                                fill="#154a32"
                                r="3"
                              ></circle>
                            </svg>
                          </div>
                          <div className="mt-1">
                            <div
                              className="font-headline-sm text-[12px] font-bold text-on-surface truncate"
                            >
                              Gaxeta de Êmbolo
                            </div>
                            <div
                              className="font-body-sm text-[11px] text-on-surface-variant truncate"
                            >
                              Pressão bilateral/unilat.
                            </div>
                          </div>
                        </div>
                        <div
                          className={`profile-card${perfil.name === "Perfil A01-A" ? " active-profile" : ""}${perfilVisivel("wiper") ? "" : " hidden"} cursor-pointer p-2.5 rounded-lg border border-border-subtle bg-surface-slate hover:bg-surface-container/50 transition-all relative flex flex-col justify-between`}
                          data-category="wiper"
                          onClick={() => selectProfile("Perfil A01-A", "Raspador Industrial Simples")}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span
                              className="font-label-code text-[11px] font-bold text-primary-container bg-surface-card px-1.5 py-0.5 rounded border border-border-subtle"
                            >
                              A01-A
                            </span>
                            <span
                              className={`selected-badge ${perfil.name === "Perfil A01-A" ? "inline-flex" : "hidden"} items-center text-[10px] font-bold text-emerald-glow bg-primary-container px-1.5 py-0.2 rounded`}
                            >
                              Ativo
                            </span>
                          </div>
                          <div
                            className="h-16 w-full flex items-center justify-center my-1 bg-white rounded border border-border-subtle p-1"
                          >
                            <svg
                              className="h-full w-auto text-primary-container stroke-current"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              viewBox="0 0 80 50"
                            >
                              <path
                                d="M20,12 L50,12 L50,24 L42,38 L30,38 L30,24 L20,24 Z"
                                fill="#b8efcd"
                                fillOpacity="0.4"
                              ></path>
                            </svg>
                          </div>
                          <div className="mt-1">
                            <div
                              className="font-headline-sm text-[12px] font-bold text-on-surface truncate"
                            >
                              Raspador Industrial
                            </div>
                            <div
                              className="font-body-sm text-[11px] text-on-surface-variant truncate"
                            >
                              Proteção contra pó/cavaco
                            </div>
                          </div>
                        </div>
                        <div
                          className={`profile-card${perfil.name === "Perfil R01-R" ? " active-profile" : ""}${perfilVisivel("rotary") ? "" : " hidden"} cursor-pointer p-2.5 rounded-lg border border-border-subtle bg-surface-slate hover:bg-surface-container/50 transition-all relative flex flex-col justify-between`}
                          data-category="rotary"
                          onClick={() => selectProfile("Perfil R01-R", "Retentor com Mola Helicoidal")}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span
                              className="font-label-code text-[11px] font-bold text-primary-container bg-surface-card px-1.5 py-0.5 rounded border border-border-subtle"
                            >
                              R01-R
                            </span>
                            <span
                              className={`selected-badge ${perfil.name === "Perfil R01-R" ? "inline-flex" : "hidden"} items-center text-[10px] font-bold text-emerald-glow bg-primary-container px-1.5 py-0.2 rounded`}
                            >
                              Ativo
                            </span>
                          </div>
                          <div
                            className="h-16 w-full flex items-center justify-center my-1 bg-white rounded border border-border-subtle p-1"
                          >
                            <svg
                              className="h-full w-auto text-primary-container stroke-current"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              viewBox="0 0 80 50"
                            >
                              <path
                                d="M22,10 L58,10 L58,35 L48,35 L40,25 L32,25 L32,35 L22,35 Z"
                                fill="#b8efcd"
                                fillOpacity="0.4"
                              ></path>
                              {" "}
                              <circle
                                cx="36"
                                cy="18"
                                fill="#154a32"
                                r="3.5"
                              ></circle>
                            </svg>
                          </div>
                          <div className="mt-1">
                            <div
                              className="font-headline-sm text-[12px] font-bold text-on-surface truncate"
                            >
                              Retentor Rotativo
                            </div>
                            <div
                              className="font-body-sm text-[11px] text-on-surface-variant truncate"
                            >
                              C/ mola DIN 3760
                            </div>
                          </div>
                        </div>
                        <div
                          className={`profile-card${perfil.name === "O-Ring + Back-up" ? " active-profile" : ""}${perfilVisivel("all") ? "" : " hidden"} cursor-pointer p-2.5 rounded-lg border border-border-subtle bg-surface-slate hover:bg-surface-container/50 transition-all relative flex flex-col justify-between`}
                          data-category="all"
                          onClick={() => selectProfile("O-Ring + Back-up", "Anel O-Ring com Anel Anti-extrusão")}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span
                              className="font-label-code text-[11px] font-bold text-primary-container bg-surface-card px-1.5 py-0.5 rounded border border-border-subtle"
                            >
                              AS-568
                            </span>
                            <span
                              className={`selected-badge ${perfil.name === "O-Ring + Back-up" ? "inline-flex" : "hidden"} items-center text-[10px] font-bold text-emerald-glow bg-primary-container px-1.5 py-0.2 rounded`}
                            >
                              Ativo
                            </span>
                          </div>
                          <div
                            className="h-16 w-full flex items-center justify-center my-1 bg-white rounded border border-border-subtle p-1"
                          >
                            <svg
                              className="h-full w-auto text-primary-container stroke-current"
                              fill="none"
                              strokeWidth="2"
                              viewBox="0 0 80 50"
                            >
                              <circle
                                cx="32"
                                cy="25"
                                fill="#b8efcd"
                                fillOpacity="0.4"
                                r="14"
                              ></circle>
                              {" "}
                              <rect
                                fill="#154a32"
                                fillOpacity="0.3"
                                height="28"
                                rx="2"
                                width="8"
                                x="50"
                                y="11"
                              ></rect>
                            </svg>
                          </div>
                          <div className="mt-1">
                            <div
                              className="font-headline-sm text-[12px] font-bold text-on-surface truncate"
                            >
                              O-Ring + Anti-Extrusão
                            </div>
                            <div
                              className="font-body-sm text-[11px] text-on-surface-variant truncate"
                            >
                              Flanges e alta pressão
                            </div>
                          </div>
                        </div>
                        <div
                          className={`profile-card${perfil.name === "Perfil F01-G" ? " active-profile" : ""}${perfilVisivel("guide") ? "" : " hidden"} cursor-pointer p-2.5 rounded-lg border border-border-subtle bg-surface-slate hover:bg-surface-container/50 transition-all relative flex flex-col justify-between`}
                          data-category="guide"
                          onClick={() => selectProfile("Perfil F01-G", "Anel Guia / Cinta de Desgaste")}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span
                              className="font-label-code text-[11px] font-bold text-primary-container bg-surface-card px-1.5 py-0.5 rounded border border-border-subtle"
                            >
                              F01-G
                            </span>
                            <span
                              className={`selected-badge ${perfil.name === "Perfil F01-G" ? "inline-flex" : "hidden"} items-center text-[10px] font-bold text-emerald-glow bg-primary-container px-1.5 py-0.2 rounded`}
                            >
                              Ativo
                            </span>
                          </div>
                          <div
                            className="h-16 w-full flex items-center justify-center my-1 bg-white rounded border border-border-subtle p-1"
                          >
                            <svg
                              className="h-full w-auto text-primary-container stroke-current"
                              fill="none"
                              strokeWidth="2"
                              viewBox="0 0 80 50"
                            >
                              <rect
                                fill="#b8efcd"
                                fillOpacity="0.4"
                                height="22"
                                rx="3"
                                width="36"
                                x="22"
                                y="14"
                              ></rect>
                              {" "}
                              <line
                                stroke="#154a32"
                                strokeDasharray="2,2"
                                x1="28"
                                x2="28"
                                y1="14"
                                y2="36"
                              ></line>
                            </svg>
                          </div>
                          <div className="mt-1">
                            <div
                              className="font-headline-sm text-[12px] font-bold text-on-surface truncate"
                            >
                              Fita / Anel Guia
                            </div>
                            <div
                              className="font-body-sm text-[11px] text-on-surface-variant truncate"
                            >
                              Carga radial de cilindro
                            </div>
                          </div>
                        </div>
                      </div>
                      <input
                        id="item-profile-input"
                        type="hidden"
                        value={`${perfil.name} (${perfil.desc})`}
                       />
                    </div>
                    <div className="space-y-3 pt-3 border-t border-border-subtle">
                      <div className="flex items-center justify-between">
                        <label
                          className="block font-headline-sm text-body-sm text-on-surface font-bold"
                        >
                          2. Medidas Reais do Canal Metálico:
                        </label>
                        <div
                          className="flex items-center bg-surface-slate p-0.5 rounded border border-border-subtle text-xs"
                        >
                          <button
                            className={unidade === "mm" ? UNIT_ACTIVE : UNIT_IDLE}
                            id="btn-unit-mm"
                            onClick={() => setUnidade("mm")}
                            type="button"
                          >
                            Milímetros (mm)
                          </button>
                          <button
                            className={unidade === "pol" ? UNIT_ACTIVE : UNIT_IDLE}
                            id="btn-unit-in"
                            onClick={() => setUnidade("pol")}
                            type="button"
                          >
                            Polegadas (pol)
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label
                            className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-1"
                            htmlFor="item-din"
                          >
                            Ø Interno / Eixo (d){" "}
                            <span
                              className="unit-text text-on-surface-variant text-[11px] font-normal"
                            >
                              ({unidade})
                            </span>
                          </label>
                          {" "}
                          <input
                            className={`w-full h-10 px-3 bg-surface-slate rounded border font-label-code text-body-sm text-on-surface focus:bg-surface-card focus:outline-none ${erroMedida ? "border-urgent-red focus:border-urgent-red" : "border-border-subtle focus:border-primary-container"}`}
                            id="item-din"
                            aria-invalid={!!erroMedida}
                            aria-describedby={erroMedida ? "erro-medida" : undefined}
                            value={itemForm.din}
                            onChange={(e) => setItemField("din", e.target.value)}
                            placeholder="Ex: 50,00"
                            type="text"
                           />
                        </div>
                        <div>
                          <label
                            className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-1"
                            htmlFor="item-dout"
                          >
                            Ø Externo / Camisa (D){" "}
                            <span
                              className="unit-text text-on-surface-variant text-[11px] font-normal"
                            >
                              ({unidade})
                            </span>
                          </label>
                          {" "}
                          <input
                            className={`w-full h-10 px-3 bg-surface-slate rounded border font-label-code text-body-sm text-on-surface focus:bg-surface-card focus:outline-none ${erroMedida ? "border-urgent-red focus:border-urgent-red" : "border-border-subtle focus:border-primary-container"}`}
                            id="item-dout"
                            aria-invalid={!!erroMedida}
                            aria-describedby={erroMedida ? "erro-medida" : undefined}
                            value={itemForm.dout}
                            onChange={(e) => setItemField("dout", e.target.value)}
                            placeholder="Ex: 65,00"
                            type="text"
                           />
                        </div>
                        <div>
                          <label
                            className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-1"
                            htmlFor="item-h"
                          >
                            Altura / Canaleta (L/H){" "}
                            <span
                              className="unit-text text-on-surface-variant text-[11px] font-normal"
                            >
                              ({unidade})
                            </span>
                          </label>
                          {" "}
                          <input
                            className="w-full h-10 px-3 bg-surface-slate rounded border border-border-subtle font-label-code text-body-sm text-on-surface focus:bg-surface-card focus:border-primary-container focus:outline-none"
                            id="item-h"
                            value={itemForm.h}
                            onChange={(e) => setItemField("h", e.target.value)}
                            placeholder="Ex: 10,00"
                            type="text"
                           />
                        </div>
                      </div>
                      {erroMedida && (
                        <p
                          className="mt-2 flex items-center gap-1.5 text-[12px] font-semibold text-urgent-red"
                          id="erro-medida"
                          role="alert"
                        >
                          <span className="material-symbols-outlined text-[16px]">error</span>
                          {erroMedida}
                        </p>
                      )}
                    </div>
                    <div
                      className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-border-subtle items-end"
                    >
                      <div className="sm:col-span-8">
                        <label
                          className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-1"
                          htmlFor="item-mat"
                        >
                          Material / Elastômero Recomendado:
                        </label>
                        <select
                          className="w-full h-10 px-3 bg-surface-slate rounded border border-border-subtle font-body-sm text-body-sm text-on-surface focus:bg-surface-card focus:border-primary-container focus:outline-none"
                          id="item-mat"
                          value={itemForm.mat}
                          onChange={(e) => setItemField("mat", e.target.value)}
                        >
                          <option value="Técnico Avaliar / Não sei o material">
                            Deixar a Empresa Especificar
                          </option>
                          <option value="PU H-ECOPUR (Verde Hidráulico)">
                            PU H-ECOPUR Hidráulico (Atrito Reduzido e Alta Pressão)
                          </option>
                          <option value="NBR Nitrílica 70/90 Shore A">
                            NBR (Nitrílica Padrão 70 / 90 Shore A)
                          </option>
                          <option value="FKM Viton® Alta Temperatura">
                            FKM (Viton® Alta Temperatura / Fluidos Químicos)
                          </option>
                          <option value="PTFE + 15% Bronze / Carbono">
                            PTFE Virgem / Carregado com Bronze
                          </option>
                          <option value="Silicone VMQ Grau Farmacêutico">
                            Silicone VMQ Alimentício / Alta Temperatura
                          </option>
                        </select>
                      </div>
                      <div className="sm:col-span-4">
                        <label
                          className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-1"
                          htmlFor="item-qty"
                        >
                          Quantidade (Pçs):
                        </label>
                        {" "}
                        <input
                          className="w-full h-10 px-3 bg-surface-slate rounded border border-border-subtle font-label-code text-body-sm text-on-surface focus:bg-surface-card focus:border-primary-container focus:outline-none"
                          id="item-qty"
                          value={itemForm.qty}
                          onChange={(e) => setItemField("qty", e.target.value)}
                          min="1"
                          type="number"
                          placeholder="1"
                         />
                      </div>
                    </div>
                    <div
                      className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3"
                    >
                      <span
                        className="text-body-sm text-on-surface-variant font-label-code text-xs"
                      >
                        Validação geométrica automática para torno SKF Seal Jet
                      </span>
                      <button
                        className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-primary-container text-white font-headline-sm text-body-sm font-bold hover:bg-primary transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                        id="btn-save-item"
                        type="button"
                        onClick={handleAddItem}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {editandoIndex >= 0 ? "check" : "playlist_add"}
                        </span>
                        <span>
                          {editandoIndex >= 0
                            ? `Salvar Alterações no Item #${pad2(editandoIndex + 1)}`
                            : "Salvar & Incluir na Cotação"}
                        </span>
                      </button>
                    </div>
                  </div>
                  <div
                    className="bg-surface-card p-5 sm:p-6 rounded-xl shadow-sm border border-border-subtle space-y-4"
                  >
                    <div
                      className="flex items-center gap-3 border-b border-border-subtle pb-3"
                    >
                      <span
                        className="w-8 h-8 rounded-lg bg-surface-container text-primary-container font-headline-sm flex items-center justify-center font-bold text-body-md"
                      >
                        04
                      </span>
                      <div>
                        <h2
                          className="font-headline-sm text-lg text-on-surface font-bold"
                        >
                          Condições de Trabalho & Regime de Urgência
                        </h2>
                        <p
                          className="font-body-sm text-xs sm:text-sm text-on-surface-variant"
                        >
                          Parâmetros dinâmicos aplicados a toda a requisição técnica
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label
                          className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-1"
                          htmlFor="geral-pressao"
                        >
                          Pressão Máx. de Trabalho
                        </label>
                        {" "}
                        <input
                          className="w-full h-10 px-3 bg-surface-slate rounded border border-border-subtle text-body-sm text-on-surface focus:bg-surface-card focus:outline-none"
                          id="geral-pressao"
                          value={geral.pressao}
                          onChange={(e) => setGeralField("pressao", e.target.value)}
                          type="text"
                          placeholder="210 bar (3000 PSI)"
                         />
                      </div>
                      <div>
                        <label
                          className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-1"
                          htmlFor="geral-temp"
                        >
                          Temperatura Operacional
                        </label>
                        {" "}
                        <input
                          className="w-full h-10 px-3 bg-surface-slate rounded border border-border-subtle text-body-sm text-on-surface focus:bg-surface-card focus:outline-none"
                          id="geral-temp"
                          value={geral.temperatura}
                          onChange={(e) => setGeralField("temperatura", e.target.value)}
                          placeholder="Ex: -20°C a 120°C"
                          type="text"
                         />
                      </div>
                      <div>
                        <label
                          className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-1"
                          htmlFor="geral-fluido"
                        >
                          Fluido em Contato
                        </label>
                        {" "}
                        <input
                          className="w-full h-10 px-3 bg-surface-slate rounded border border-border-subtle text-body-sm text-on-surface focus:bg-surface-card focus:outline-none"
                          id="geral-fluido"
                          value={geral.fluido}
                          onChange={(e) => setGeralField("fluido", e.target.value)}
                          placeholder="Ex: Óleo Hidráulico ISO 68"
                          type="text"
                         />
                      </div>
                    </div>
                    <div>
                      <label
                        className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-2"
                      >
                        Classificação de Prioridade Logística:
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <label
                          className="p-2.5 rounded-lg border border-border-subtle bg-surface-slate cursor-pointer hover:border-primary-container flex items-center justify-between"
                        >
                          <div>
                            <span
                              className="font-headline-sm text-body-sm font-bold block text-on-surface"
                            >
                              Padrão / Estoque
                            </span>
                            {" "}
                            <span className="font-body-sm text-[11px] text-on-surface-variant">
                              Reposição programada
                            </span>
                          </div>
                          <input
                            className="text-primary-container focus:ring-secondary"
                            checked={urgencia === "Padrão"}
                            name="order_urgency"
                            onChange={() => setUrgencia("Padrão")}
                            type="radio"
                            value="Padrão"
                           />
                        </label>
                        <label
                          className="p-2.5 rounded-lg border border-border-subtle bg-surface-slate cursor-pointer hover:border-primary-container flex items-center justify-between"
                        >
                          <div>
                            <span
                              className="font-headline-sm text-body-sm font-bold block text-on-surface"
                            >
                              Projeto / Protótipo
                            </span>
                            {" "}
                            <span className="font-body-sm text-[11px] text-on-surface-variant">
                              Validação dimensional
                            </span>
                          </div>
                          <input
                            className="text-primary-container focus:ring-secondary"
                            checked={urgencia === "Projeto"}
                            name="order_urgency"
                            onChange={() => setUrgencia("Projeto")}
                            type="radio"
                            value="Projeto"
                           />
                        </label>
                        <label
                          className="p-2.5 rounded-lg border border-urgent-red/40 bg-error-container/20 cursor-pointer hover:border-urgent-red flex items-center justify-between"
                        >
                          <div>
                            <span
                              className="font-headline-sm text-body-sm font-bold block text-urgent-red flex items-center gap-1"
                            >
                              <span className="material-symbols-outlined text-[16px]">
                                warning
                              </span>
                              Linha Parada
                            </span>
                            {" "}
                            <span className="font-body-sm text-[11px] text-on-error-container">
                              Despacho em 24h
                            </span>
                          </div>
                          <input
                            className="text-urgent-red focus:ring-urgent-red"
                            checked={urgencia === "Linha Parada (Urgente)"}
                            name="order_urgency"
                            onChange={() => setUrgencia("Linha Parada (Urgente)")}
                            type="radio"
                            value="Linha Parada (Urgente)"
                           />
                        </label>
                      </div>
                    </div>
                    <div
                      className="bg-surface-slate p-5 rounded-lg border border-dashed border-border-precision flex flex-col items-center justify-center text-center cursor-pointer hover:bg-surface-container/50 transition-colors"
                      onClick={() => fileRef.current?.click()}
                    >
                      <input
                        accept=".pdf,.dwg,.dxf,.step,.stp,.jpg,.png"
                        className="hidden"
                        id="tech-file"
                        multiple
                        ref={fileRef}
                        onChange={(e) => setArquivos(Array.from(e.target.files || []))}
                        type="file"
                       />
                      <span
                        className="material-symbols-outlined text-primary-container text-[28px] mb-1"
                      >
                        attach_file
                      </span>
                      <span
                        className="font-headline-sm text-body-sm font-semibold text-on-surface"
                      >
                        Anexar Desenho Técnico, DWG ou Foto do Componente
                      </span>
                      <span className="font-body-sm text-[11px] text-on-surface-variant">
                        Extensões suportadas: PDF, DWG, STEP, PNG, JPG (Até 25MB)
                      </span>
                      <span
                        className={`font-label-code text-xs text-secondary font-bold mt-1${arquivos.length ? "" : " hidden"}`}
                        id="attached-files-text"
                      >
                        {arquivos.length > 0 && `Arquivos anexados: ${arquivos.map((f) => f.name).join(", ")}`}
                      </span>
                    </div>
                  </div>
                  <div
                    className="bg-surface-card p-5 sm:p-6 rounded-xl shadow-sm border border-border-subtle space-y-4 overflow-hidden"
                  >
                    <div
                      className="flex items-center gap-3 border-b border-border-subtle pb-3"
                    >
                      <span
                        className="w-8 h-8 rounded-lg bg-surface-container text-primary-container font-headline-sm flex items-center justify-center font-bold text-body-md"
                      >
                        05
                      </span>
                      <div>
                        <h2
                          className="font-headline-sm text-lg text-on-surface font-bold"
                        >
                          Dados Cadastrais para Proposta Comercial
                        </h2>
                        <p
                          className="font-body-sm text-xs sm:text-sm text-on-surface-variant"
                        >
                          Emissão nominal do espelho comercial e validação de faturamento
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-1"
                          htmlFor="cli-empresa"
                        >
                          Razão Social ou CNPJ *
                        </label>
                        {" "}
                        <input
                          className="w-full h-10 px-3 bg-surface-slate rounded border border-border-subtle text-body-sm text-on-surface focus:bg-surface-card focus:outline-none"
                          id="cli-empresa"
                          ref={empresaRef}
                          value={cliente.empresa}
                          onChange={(e) => setClienteField("empresa", e.target.value)}
                          required
                          type="text"
                          placeholder="Ex: Trizottech Tecnologia LTDA"
                         />
                      </div>
                      <div>
                        <label
                          className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-1"
                          htmlFor="cli-nome"
                        >
                          Nome do Responsável / Solicitante *
                        </label>
                        {" "}
                        <input
                          className="w-full h-10 px-3 bg-surface-slate rounded border border-border-subtle text-body-sm text-on-surface focus:bg-surface-card focus:outline-none"
                          id="cli-nome"
                                                    value={cliente.nome}
                          onChange={(e) => setClienteField("nome", e.target.value)}
                          required
                          type="text"
                          placeholder="Ex: Alan Trizotte"
                         />
                      </div>
                      <div>
                        <label
                          className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-1"
                          htmlFor="cli-email"
                        >
                          E-mail Corporativo *
                        </label>
                        {" "}
                        <input
                          className="w-full h-10 px-3 bg-surface-slate rounded border border-border-subtle text-body-sm text-on-surface focus:bg-surface-card focus:outline-none"
                          id="cli-email"
                                                    value={cliente.email}
                          onChange={(e) => setClienteField("email", e.target.value)}
                          required
                          type="email"
                          placeholder="Ex: alan.trizotte@trizottech.com.br"
                         />
                      </div>
                      <div>
                        <label
                          className="block font-headline-sm text-[12px] text-on-surface font-semibold mb-1"
                          htmlFor="cli-tel"
                        >
                          WhatsApp / Telefone Direto *
                        </label>
                        {" "}
                        <input
                          className="w-full h-10 px-3 bg-surface-slate rounded border border-border-subtle text-body-sm text-on-surface focus:bg-surface-card focus:outline-none"
                          id="cli-tel"
                                                    value={cliente.telefone}
                          onChange={(e) => {
                            mascararTelefone(e);
                            setClienteField("telefone", e.target.value);
                          }}
                          required
                          type="tel"
                          {...propsTelefone}
                          placeholder="Ex: (00) 00000-0000"
                         />
                      </div>
                    </div>
                    <div
                      className="p-3 bg-surface-container-low rounded-lg border border-primary-container/20 flex items-start gap-2.5"
                    >
                      <span
                        className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5"
                      >
                        forward_to_inbox
                      </span>
                      <div
                        className="font-body-sm text-xs text-on-surface-variant leading-relaxed"
                      >
                        <strong className="text-primary-container font-semibold">
                          Processamento Direto da Engenharia:
                        </strong>
                        {" "}A cotação técnica e o espelho proforma serão processados e deverão ser direcionados diretamente para a equipe técnica (
                        <span className="font-label-code text-primary font-bold">
                          {EMAIL_EQUIPE_TECNICA}
                        </span>
                        ).
                      </div>
                    </div>
                    <div className="pt-3 border-t border-border-subtle space-y-3">
                      <div className="flex items-start gap-2">
                        <input
                          defaultChecked
                          className="mt-0.5 rounded text-secondary focus:ring-secondary"
                          id="terms-agree"
                          ref={termsRef}
                          type="checkbox"
                         />
                        <label
                          className="font-body-sm text-[12px] text-on-surface-variant"
                          htmlFor="terms-agree"
                        >
                          Autorizo a geração do espelho proforma com análise técnica e emissão de laudos de compatibilidade química da Empresa.
                        </label>
                      </div>
                      <div className="pt-2 w-full space-y-3">
                        <div
                          className="flex items-center gap-2 text-xs text-on-surface-variant font-label-code"
                        >
                          <span
                            className="material-symbols-outlined text-emerald-glow text-[18px]"
                          >
                            verified_user
                          </span>
                          <span>
                            Canal Direto B2B sem Pedido Mínimo
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                          <button
                            className="w-full py-2.5 px-3 rounded-lg bg-primary-container text-white font-headline-sm text-xs font-semibold hover:bg-primary transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                            onClick={submitFullRfq}
                            disabled={enviando}
                            type="button"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              mail
                            </span>
                            <span className="truncate">
                              Enviar Cotação via E-mail
                            </span>
                          </button>
                          <button
                            className="w-full py-2.5 px-3 rounded-lg bg-[#25D366] hover:bg-[#1eb954] text-white font-headline-sm text-xs font-semibold transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                            onClick={submitViaWhatsApp}
                            disabled={enviando}
                            type="button"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              chat
                            </span>
                            <span className="truncate">
                              Enviar Cotação via WhatsApp
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
                <div
                  className={`${enviada ? "" : "hidden "}bg-surface-card p-6 sm:p-8 rounded-xl shadow-lg border-2 border-secondary space-y-4`}
                  id="rfq-success-card"
                  ref={successRef}
                >
                  <div className="flex items-center gap-3 text-secondary">
                    <span className="material-symbols-outlined text-[42px]">
                      check_circle
                    </span>
                    <div>
                      <h3
                        className="font-headline-lg text-xl sm:text-2xl text-primary-container font-bold"
                      >
                        Cotação #{protocolo} realizada com sucesso!
                      </h3>
                    </div>
                  </div>
                  <div
                    className="p-3.5 bg-surface-container rounded-lg border border-secondary/30 text-on-surface font-body-sm space-y-1"
                  >
                    <div
                      className="font-semibold text-primary-container flex items-center gap-1.5"
                    >
                      <span
                        className="material-symbols-outlined text-secondary text-[18px]"
                      >
                        mail
                      </span>
                      <span>
                        Confirmação de Encaminhamento Técnico:
                      </span>
                    </div>
                    <p
                      className="text-xs sm:text-sm text-on-surface leading-relaxed"
                    >
                      Cotação realizada com sucesso, encaminhe para nossa central técnica com espelho proforma (
                      <strong className="font-label-code text-primary">
                        {EMAIL_EQUIPE_TECNICA}
                      </strong>
                      )
                    </p>
                  </div>
                  <p
                    className="font-body-md text-on-surface text-sm sm:text-base"
                  >
                    Após o envio nossa equipe técnica realizara a verificação das tolerâncias e enviará a proposta comercial formal carimbada no seu e-mail corporativo em até{" "}
                    <strong>
                      2 horas úteis
                    </strong>
                    .
                  </p>
                  {linkWhatsApp && (
                    <a
                      className="w-full sm:w-auto justify-center px-5 py-3 rounded-lg bg-secondary text-white font-headline-sm text-base font-bold flex items-center gap-2 hover:bg-secondary-fixed-dim shadow-md"
                      href={linkWhatsApp}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span className="material-symbols-outlined text-[22px]">send</span>
                      Enviar cotação #{protocolo} pelo WhatsApp
                    </a>
                  )}
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      className="px-4 py-2.5 rounded-lg bg-primary-container text-white font-headline-sm text-body-sm font-semibold flex items-center gap-1.5 hover:bg-primary shadow-sm"
                      onClick={printProformaPDF}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        print
                      </span>
                      Imprimir / Baixar Espelho PDF
                    </button>
                    <button
                      className="px-4 py-2.5 rounded-lg bg-surface-container text-primary font-headline-sm text-body-sm font-semibold flex items-center gap-1.5 hover:bg-surface-container-high transition-colors"
                      onClick={resetQuoteForm}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        add_circle
                      </span>
                      Iniciar Nova Cotação
                    </button>
                    <a
                      className="px-4 py-2.5 rounded-lg bg-secondary text-white font-headline-sm text-body-sm font-semibold flex items-center gap-1.5 hover:bg-secondary-fixed-dim shadow-sm"
                      href="https://wa.me/5541996141352"
                      target="_blank"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        chat
                      </span>
                      Priorizar via WhatsApp
                    </a>
                  </div>
                </div>
              </div>
              <aside
                className="w-full lg:col-span-5 lg:sticky lg:top-24 self-start space-y-6"
              >
                <div
                  className="bg-surface-card rounded-xl border border-border-subtle shadow-lg overflow-hidden flex flex-col"
                >
                  <div
                    className="bg-industrial-dark text-white px-3.5 py-2.5 flex items-center justify-between border-b border-white/10"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[18px]"
                      >
                        picture_as_pdf
                      </span>
                      <span
                        className="font-label-code text-xs font-bold text-white/90"
                      >
                        Espelho Proforma (PDF)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="hidden sm:inline-block px-2 py-0.5 rounded bg-white/10 font-label-code text-[10px] text-white/70"
                      >
                        Pág. 1 / 1 • 100%
                      </span>
                      <button
                        className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[11px] font-label-code flex items-center gap-1 transition-colors"
                        onClick={openPdfModalViewer}
                        title="Visualizar em Tela Cheia"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          visibility
                        </span>
                        <span className="hidden sm:inline">
                          Visualizar
                        </span>
                      </button>
                      <button
                        className="px-2.5 py-1 rounded bg-secondary hover:bg-secondary-fixed-dim text-white text-[11px] font-label-code flex items-center gap-1 transition-colors shadow-sm"
                        onClick={printProformaPDF}
                        title="Imprimir / Salvar em PDF"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          download
                        </span>
                        <span className="hidden sm:inline">
                          Baixar PDF
                        </span>
                      </button>
                    </div>
                  </div>
                  <div
                    className="bg-surface-slate/80 p-3 sm:p-4 flex justify-center items-start overflow-hidden"
                  >
                    <div
                      className="theme-light w-full bg-white rounded border border-border-subtle shadow-md font-body-sm text-on-surface text-[11px] p-4 space-y-3 relative"
                      id="proforma-a4-sheet"
                      ref={sheetRef}
                    >
                      <ProformaContent {...proforma} />
                    </div>
                  </div>
                  <div
                    className="p-2.5 bg-surface-slate border-t border-border-subtle flex items-center justify-between text-xs"
                  >
                    <span
                      className="text-on-surface-variant flex items-center gap-1 font-label-code text-[11px]"
                    >
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[15px]"
                      >
                        check_circle
                      </span>
                      Tolerâncias DIN/ISO garantidas
                    </span>
                    <a
                      className="text-primary font-bold hover:underline flex items-center gap-1 text-[11px]"
                      href="https://wa.me/5541996141352"
                      target="_blank"
                    >
                      <span>
                        Dúvida Técnica?
                      </span>
                      <span className="material-symbols-outlined text-[13px]">
                        open_in_new
                      </span>
                    </a>
                  </div>
                </div>
                <div
                  className="bg-industrial-dark text-white p-5 rounded-xl space-y-3 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="font-label-caps text-label-caps text-emerald-glow font-bold"
                    >
                      Plantão de Técnico
                    </span>
                    <span
                      className="w-2 h-2 rounded-full bg-emerald-glow"
                    ></span>
                  </div>
                  <p className="font-body-sm text-sm text-white/80">
                    Precisa de consultoria para dimensionamento de alojamento ou usinagem imediata?
                  </p>
                  <div className="space-y-2 pt-1 font-label-code text-sm">
                    <a
                      className="flex items-center justify-between p-2 rounded bg-white/5 hover:bg-white/10 transition-colors text-white"
                      href="tel:0000000000"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="material-symbols-outlined text-emerald-glow text-[18px]"
                        >
                          call
                        </span>
                        <span>
                          (00) 0000-0000
                        </span>
                      </div>
                      <span className="text-white/60 text-xs">
                        Telefone
                      </span>
                    </a>
                    {" "}
                    <a
                      className="flex items-center justify-between p-2 rounded bg-secondary hover:bg-secondary-fixed-dim transition-colors text-white font-semibold"
                      href="https://wa.me/5541996141352"
                      target="_blank"
                    >
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px]">
                          chat
                        </span>
                        <span>
                          (00) 00000-0000
                        </span>
                      </div>
                      <span className="text-xs">
                        WhatsApp Direto
                      </span>
                    </a>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>
      <FooterOrcamento />
      <div
        aria-modal="true"
        className={`fixed inset-0 z-[100]${modalAberto ? "" : " hidden"} bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-between p-2 sm:p-4`}
        id="pdf-modal-viewer"
        role="dialog"
      >
        <div
          className="w-full max-w-4xl bg-industrial-dark/95 border border-white/15 text-white rounded-lg px-4 py-2.5 flex items-center justify-between shadow-xl shrink-0"
        >
          <div className="flex items-center gap-3">
            <span
              className="material-symbols-outlined text-emerald-glow text-[22px]"
            >
              picture_as_pdf
            </span>
            <div className="flex flex-col">
              <span
                className="font-label-code text-xs font-bold text-white"
              >
                Espelho Proforma Técnico - {protocolo}
              </span>
              <span className="text-[10px] text-white/60 font-body-sm">
                Formato A4 Normatizado • ISO 9001:2015 / SKF Seal Jet
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="hidden sm:flex items-center gap-1 bg-white/10 rounded px-1.5 py-0.5 text-xs font-label-code text-white/80 mr-2"
            >
              <button
                className="hover:text-white p-1"
                onClick={() => adjustModalZoom(-0.1)}
                title="Diminuir Zoom"
                type="button"
              >
                <span className="material-symbols-outlined text-[16px]">
                  remove
                </span>
              </button>
              <span id="zoom-percentage-text">
                {Math.round(zoom * 100)}%
              </span>
              <button
                className="hover:text-white p-1"
                onClick={() => adjustModalZoom(0.1)}
                title="Aumentar Zoom"
                type="button"
              >
                <span className="material-symbols-outlined text-[16px]">
                  add
                </span>
              </button>
            </div>
            <button
              className="px-3 py-1.5 rounded bg-secondary hover:bg-secondary-fixed-dim text-white font-headline-sm text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
              onClick={printProformaPDF}
              type="button"
            >
              <span className="material-symbols-outlined text-[16px]">
                print
              </span>
              <span>
                Imprimir / Salvar PDF
              </span>
            </button>
            <button
              className="p-1.5 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"
              onClick={closePdfModalViewer}
              title="Fechar Visualização"
              type="button"
            >
              <span className="material-symbols-outlined text-[20px]">
                close
              </span>
            </button>
          </div>
        </div>
        <div
          className="w-full flex-1 overflow-auto flex justify-center items-start py-6 px-2"
        >
          <div
            className="transition-transform duration-200 origin-top"
            id="modal-a4-wrapper"
            style={{ transform: `scale(${zoom.toFixed(1)})` }}
          >
            <div
              className="theme-light w-[210mm] max-w-full bg-white text-on-surface rounded shadow-2xl p-8 border border-border-precision space-y-4 text-xs font-body-sm"
              id="modal-proforma-cloned-sheet"
            >
              {modalAberto && <ProformaContent {...proforma} />}
            </div>
          </div>
        </div>
        <div
          className="text-[11px] text-white/60 font-label-code text-center py-1"
        >
          Pressione ESC ou clique em Fechar para retornar ao portal de cotações da Empresa.
        </div>
      </div>
    </>
  );
}
