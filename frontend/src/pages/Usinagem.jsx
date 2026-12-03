import Header from "../components/Header";
import FooterDefault from "../components/FooterDefault";
import { useEffect, useRef, useState } from "react";
import usePageMeta from "../hooks/usePageMeta";
import { api } from "../lib/api";

const FILTROS_PERFIL = [
  { filter: "all", label: "Todos" },
  { filter: "haste", label: "Haste" },
  { filter: "embolo", label: "Êmbolo" },
  { filter: "raspador", label: "Raspador" },
  { filter: "rotativo", label: "Rotativos" },
];
const TAB_ACTIVE =
  "profile-tab-btn active px-space-sm py-1 rounded bg-primary text-white font-headline-sm text-body-sm font-semibold transition-colors";
const TAB_IDLE =
  "profile-tab-btn px-space-sm py-1 rounded bg-surface-card text-on-surface-variant hover:text-on-surface font-headline-sm text-body-sm font-semibold transition-colors shadow-sm";

export default function Usinagem() {
  usePageMeta("Vedações e Gaxetas Industriais", "bg-surface font-body-md text-on-surface antialiased");

  const [filtroPerfil, setFiltroPerfil] = useState("all");
  const [arquivos, setArquivos] = useState([]);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const gridRef = useRef(null);
  const formRef = useRef(null);
  const fileRef = useRef(null);
  const perfilRef = useRef(null);

  useEffect(() => {
    gridRef.current?.querySelectorAll(".profile-card").forEach((card) => {
      const show = filtroPerfil === "all" || card.dataset.category === filtroPerfil;
      card.classList.toggle("hidden", !show);
    });
  }, [filtroPerfil]);

  // Leva o perfil escolhido direto para o formulário de cotação
  function selectProfile(profileName) {
    const input = perfilRef.current;
    if (!input) return;
    input.value = profileName;
    document.getElementById("solicitar-usinagem")?.scrollIntoView({ behavior: "smooth" });
    input.focus();
  }

  function handleFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length > 0) setArquivos(files);
  }

  async function submitMachiningQuote(event) {
    event.preventDefault();
    const f = formRef.current.elements;
    const payload = {
      nome: f["client-name"].value,
      empresa: f["client-company"].value,
      email: f["client-email"].value,
      telefone: f["client-phone"].value,
      diametroInterno: f["dim-internal"].value,
      diametroExterno: f["dim-external"].value,
      altura: f["dim-height"].value,
      perfil: f["profile-selected"].value,
      material: f["material-selected"].value,
      urgente: f["urgency-check"].checked,
    };
    setEnviando(true);
    try {
      await api.enviarUsinagem(payload, arquivos);
      setEnviado(true);
      setTimeout(() => {
        formRef.current?.reset();
        setArquivos([]);
        if (fileRef.current) fileRef.current.value = "";
      }, 2500);
    } catch (err) {
      alert(`Não foi possível enviar sua solicitação: ${err.message}`);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <Header />
      <main
        className="w-full bg-surface min-h-[calc(100vh-20rem)]"
      >
        {/* HERO SECTION WITH INDUSTRIAL CAD DEPTH */}
        <section
          className="w-full bg-industrial-dark text-on-primary relative overflow-hidden"
        >
          {/* CAD Precision Grid Overlay (CSS inline SVG) */}
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{ backgroundImage: "radial-gradient(\n                circle at 1px 1px,\n                rgba(16, 185, 129, 0.4) 1px,\n                transparent 0\n              )", backgroundSize: "32px 32px" }}
          ></div>
          <div
            className="max-w-7xl mx-auto px-margin py-space-3xl relative z-10"
          >
            <div
              className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center"
            >
              {/* Left: Technical Value Proposition */}
              <div className="lg:col-span-7 space-y-space-lg">
                <div
                  className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded bg-primary-container/80 text-emerald-glow"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    precision_manufacturing
                  </span>
                  <span
                    className="font-label-caps text-label-caps tracking-widest uppercase"
                  >
                    Tecnologia Homologada SKF SEAL JET®
                  </span>
                </div>
                <h1
                  className="font-headline-xl text-headline-xl text-white tracking-tight"
                >
                  Fabricação Imediata de Vedações Usinadas CNC{" "}
                  <span className="text-emerald-glow">
                    em Minutos
                  </span>
                </h1>
                <p
                  className="font-body-lg text-body-lg text-on-primary/80 max-w-2xl leading-relaxed"
                >
                  Elimine os altos custos de moldes e longos prazos de importação. Fabricamos vedações técnicas de{" "}
                  <strong className="text-white font-semibold">
                    Ø 5 mm até Ø 600 mm
                  </strong>
                  {" "}em Cidade/UF com tolerância micrométrica para cilindros hidráulicos e pneumáticos.
                </p>
                {/* Metric Badges Row */}
                <div
                  className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm pt-space-xs"
                >
                  <div className="bg-white/5 rounded p-space-sm backdrop-blur-sm">
                    <span
                      className="font-label-caps text-label-caps text-emerald-glow block"
                    >
                      TEMPO MÉDIO
                    </span>
                    {" "}
                    <span
                      className="font-headline-lg text-headline-lg font-bold text-white"
                    >
                      ~15 min
                    </span>
                    {" "}
                    <span
                      className="font-body-sm text-body-sm text-on-primary/60 block"
                    >
                      Usinagem de 1 peça
                    </span>
                  </div>
                  <div className="bg-white/5 rounded p-space-sm backdrop-blur-sm">
                    <span
                      className="font-label-caps text-label-caps text-emerald-glow block"
                    >
                      FAIXA DIMENSIONAL
                    </span>
                    {" "}
                    <span
                      className="font-headline-lg text-headline-lg font-bold text-white"
                    >
                      5 a 600 mm
                    </span>
                    {" "}
                    <span
                      className="font-body-sm text-body-sm text-on-primary/60 block"
                    >
                      Tolerâncias DIN/ISO
                    </span>
                  </div>
                  <div className="bg-white/5 rounded p-space-sm backdrop-blur-sm">
                    <span
                      className="font-label-caps text-label-caps text-emerald-glow block"
                    >
                      CUSTO DE MOLDE
                    </span>
                    {" "}
                    <span
                      className="font-headline-lg text-headline-lg font-bold text-white"
                    >
                      R$ 0,00
                    </span>
                    {" "}
                    <span
                      className="font-body-sm text-body-sm text-on-primary/60 block"
                    >
                      100% Usinado CNC
                    </span>
                  </div>
                  <div className="bg-white/5 rounded p-space-sm backdrop-blur-sm">
                    <span
                      className="font-label-caps text-label-caps text-emerald-glow block"
                    >
                      LOTE MÍNIMO
                    </span>
                    {" "}
                    <span
                      className="font-headline-lg text-headline-lg font-bold text-white"
                    >
                      1 Peça
                    </span>
                    {" "}
                    <span
                      className="font-body-sm text-body-sm text-on-primary/60 block"
                    >
                      Até grandes séries
                    </span>
                  </div>
                </div>
                {/* CTAs */}
                <div
                  className="flex flex-wrap items-center gap-space-md pt-space-xs"
                >
                  <a
                    className="inline-flex items-center justify-center gap-space-xs px-space-lg py-space-sm rounded bg-secondary text-on-secondary font-headline-sm text-body-md font-bold hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed transition-colors shadow-md"
                    href="#solicitar-usinagem"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      upload_file
                    </span>
                    <span>
                      Enviar Amostra ou Desenho
                    </span>
                  </a>
                  <a
                    className="inline-flex items-center justify-center gap-space-xs px-space-lg py-space-sm rounded bg-white/10 text-white font-headline-sm text-body-md font-semibold hover:bg-white/20 transition-colors"
                    href="https://wa.me/5541996141352?text=Ol%C3%A1%2C%20preciso%20de%20usinagem%20imediata%20de%20uma%20veda%C3%A7%C3%A3o%20urgente"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <span
                      className="material-symbols-outlined text-emerald-glow text-[20px]"
                    >
                      chat
                    </span>
                    <span>
                      WhatsApp Técnico Express
                    </span>
                  </a>
                </div>
              </div>
              {/* Right: CNC Visual Element & Blueprint Display */}
              <div className="lg:col-span-5 relative">
                <div
                  className="bg-primary-container/60 rounded-xl p-space-md backdrop-blur-md shadow-2xl relative overflow-hidden"
                >
                  <div className="flex items-center justify-between pb-space-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-glow"
                      ></span>
                      <span className="font-label-code text-label-code text-white/90">
                        SKF SEAL JET D-560 // ACTIVE
                      </span>
                    </div>
                    <span
                      className="font-label-caps text-label-caps text-emerald-glow bg-emerald-glow/10 px-2 py-0.5 rounded"
                    >
                      TOLERÂNCIA ±0.02mm
                    </span>
                  </div>
                  {/* Real Machined Seal CAD Render Image */}
                  <div
                    className="relative rounded overflow-hidden shadow-inner my-space-xs"
                  >
                    <img
                      className="w-full h-64 object-cover object-center"
                      data-alt="Close-up of a precision CNC lathe cutting head machining an engineering polyurethane seal ring from an authentic H-ECOPUR cylindrical billet, emerald glowing coolant droplets, crisp mechanical workshop lighting, industrial manufacturing photography in deep forest green and polished steel tones"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCzpU6hYjPnI2HPQLU0Um6UntkcUbEPQHXO06Tnnp7bWhsFS_R0-fR3TIhAmXO5th_BNaNOyWHijJlLmLqoNP3NkyUbFmWPW88MBq1RjvTjxVGM6biS6C7uWjgYLTcEvobzRBGIX2Dwks-vVhjCXSR9VGMT1fYC3IRjALzXpDdZtuCzdOw_2TkMKmrYduMu1ntbY6JcGXT6TfoNb-Pqts205NsdPBSYZwX2JZ5h4XolBOITjrtao5-tig"
                     />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-industrial-dark/90 via-transparent to-transparent flex items-end p-space-sm"
                    >
                      <div className="text-white">
                        <span
                          className="font-label-caps text-label-caps text-emerald-glow"
                        >
                          SISTEMA SEAL JET
                        </span>
                        <p className="font-headline-sm text-body-sm font-semibold">
                          Usinagem simultânea interna, externa e de lábio selante
                        </p>
                      </div>
                    </div>
                  </div>
                  {/* CNC Live Status Readout */}
                  <div
                    className="grid grid-cols-2 gap-2 text-white/80 font-label-code text-body-sm pt-space-xs"
                  >
                    <div className="bg-black/30 p-2 rounded">
                      <span className="block text-white/50 text-[10px] uppercase">
                        Material em Linha
                      </span>
                      {" "}
                      <span className="text-emerald-glow font-bold">
                        H-ECOPUR® 95 ShA
                      </span>
                    </div>
                    <div className="bg-black/30 p-2 rounded">
                      <span className="block text-white/50 text-[10px] uppercase">
                        Faixa de Pressão
                      </span>
                      {" "}
                      <span className="text-white font-bold">
                        Até 400 BAR
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* STEP-BY-STEP PROCESS SECTION */}
        <section
          className="w-full bg-surface-slate text-on-surface py-space-3xl"
        >
          <div className="max-w-7xl mx-auto px-margin">
            <div
              className="text-center max-w-3xl mx-auto space-y-space-xs mb-space-2xl"
            >
              <span
                className="font-label-caps text-label-caps text-secondary font-bold tracking-widest uppercase"
              >
                FLUXO OPERACIONAL INDUSTRIAL
              </span>
              <h2
                className="font-headline-xl text-headline-xl text-primary font-bold"
              >
                Como Funciona o Processo Seal Jet
              </h2>
              <p
                className="font-body-lg text-body-md text-on-surface-variant"
              >
                Do envio da amostra quebrada à peça pronta em mãos: máxima rapidez operacional sem burocracia técnica.
              </p>
            </div>
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md"
            >
              {/* Step 1 */}
              <div
                className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-headline-xl text-headline-xl font-bold text-surface-container-high text-primary-container/20"
                    >
                      01
                    </span>
                    <span
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-emerald-glow shadow-sm"
                    >
                      <span className="material-symbols-outlined text-[22px]">
                        troubleshoot
                      </span>
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm text-primary font-bold"
                  >
                    Identificação & Amostra
                  </h3>
                  <p
                    className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    Traga a gaxeta gasta, envie o alojamento com folga ou um croqui. Realizamos{" "}
                    <strong>
                      engenharia reversa completa
                    </strong>
                    {" "}sem custo adicional de medição tridimensional.
                  </p>
                </div>
                <div className="pt-space-md">
                  <span
                    className="inline-block px-space-xs py-0.5 rounded bg-surface-container font-label-caps text-[11px] text-primary font-semibold"
                  >
                    Engenharia Reversa Sem Custo
                  </span>
                </div>
              </div>
              {/* Step 2 */}
              <div
                className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-headline-xl text-headline-xl font-bold text-surface-container-high text-primary-container/20"
                    >
                      02
                    </span>
                    <span
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-emerald-glow shadow-sm"
                    >
                      <span className="material-symbols-outlined text-[22px]">
                        science
                      </span>
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm text-primary font-bold"
                  >
                    Seleção de Polímero
                  </h3>
                  <p
                    className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    Definição da matéria-prima certificada original SKF: poliuretanos termoplásticos, fluoroelastômeros para alta temperatura ou PTFE aditivado com bronze/carbono.
                  </p>
                </div>
                <div className="pt-space-md">
                  <span
                    className="inline-block px-space-xs py-0.5 rounded bg-surface-container font-label-caps text-[11px] text-primary font-semibold"
                  >
                    Tarugos Originais SKF
                  </span>
                </div>
              </div>
              {/* Step 3 */}
              <div
                className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-headline-xl text-headline-xl font-bold text-surface-container-high text-primary-container/20"
                    >
                      03
                    </span>
                    <span
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-emerald-glow shadow-sm"
                    >
                      <span className="material-symbols-outlined text-[22px]">
                        hardware
                      </span>
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm text-primary font-bold"
                  >
                    Usinagem CNC Rápida
                  </h3>
                  <p
                    className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    Programação do software CAD/CAM SKF e usinagem instantânea com ferramentas de corte diamantadas refrigeradas, gerando lábios de vedação sem rebarbas.
                  </p>
                </div>
                <div className="pt-space-md">
                  <span
                    className="inline-block px-space-xs py-0.5 rounded bg-surface-container font-label-caps text-[11px] text-primary font-semibold"
                  >
                    Ciclo de Usinagem {"<"} 20min
                  </span>
                </div>
              </div>
              {/* Step 4 */}
              <div
                className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-headline-xl text-headline-xl font-bold text-surface-container-high text-primary-container/20"
                    >
                      04
                    </span>
                    <span
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-emerald-glow shadow-sm"
                    >
                      <span className="material-symbols-outlined text-[22px]">
                        local_shipping
                      </span>
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm text-primary font-bold"
                  >
                    Controle & Despacho
                  </h3>
                  <p
                    className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    Inspeção óptica e dimensional micrométrica, emissão do certificado de conformidade técnica e envio imediato via motoboy local ou aéreo urgente nacional.
                  </p>
                </div>
                <div className="pt-space-md">
                  <span
                    className="inline-block px-space-xs py-0.5 rounded bg-surface-container font-label-caps text-[11px] text-primary font-semibold"
                  >
                    Envio Expresso Mesmo Dia
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* MATERIAL SELECTOR & TECHNICAL POLYMERS */}
        <section className="w-full bg-surface text-on-surface py-space-3xl">
          <div className="max-w-7xl mx-auto px-margin space-y-space-xl">
            <div
              className="flex flex-col md:flex-row md:items-end justify-between gap-space-md"
            >
              <div>
                <span
                  className="font-label-caps text-label-caps text-secondary font-bold tracking-widest uppercase"
                >
                  MATÉRIAS-PRIMAS HOMOLOGADAS
                </span>
                <h2
                  className="font-headline-xl text-headline-xl text-primary font-bold"
                >
                  Polímeros de Alta Performance SKF
                </h2>
                <p
                  className="font-body-md text-body-md text-on-surface-variant max-w-2xl mt-1"
                >
                  Tarugos sinterizados e extrudados com pureza atômica certificada, garantindo resistência à hidrólise, abrasão e ataques químicos extremos.
                </p>
              </div>
              <div className="flex items-center gap-space-xs">
                <span
                  className="font-label-caps text-label-caps bg-surface-container-high text-primary px-space-sm py-1 rounded font-bold"
                >
                  100% Matéria-Prima SKF Áustria
                </span>
              </div>
            </div>
            {/* Material Bento Grid */}
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md"
            >
              {/* H-ECOPUR */}
              <div
                className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-block px-space-xs py-0.5 rounded bg-primary-container text-white font-label-caps text-label-caps font-bold"
                    >
                      H-ECOPUR® (TPU)
                    </span>
                    <span
                      className="font-label-code text-body-sm text-secondary font-semibold"
                    >
                      95 Shore A
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm text-on-surface font-bold"
                  >
                    Poliuretano Resistente à Hidrólise
                  </h3>
                  <p
                    className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    O composto premium da SKF. Excepcional durabilidade contra água mineral, emulsões água-óleo (HFA, HFB) e fluidos biodegradáveis. Altíssima resistência à tração e rasgos.
                  </p>
                  <div
                    className="pt-2 grid grid-cols-2 gap-2 text-body-sm font-label-code text-on-surface-variant"
                  >
                    <div>
                      <strong className="text-on-surface">
                        Temp:
                      </strong>
                      {" "}-20°C a +110°C
                    </div>
                    <div>
                      <strong className="text-on-surface">
                        Pressão:
                      </strong>
                      {" "}até 400 bar
                    </div>
                  </div>
                </div>
                <div
                  className="mt-space-md pt-space-xs bg-surface-slate rounded p-2 text-body-sm text-on-surface flex items-center justify-between"
                >
                  <span className="text-[12px] font-medium">
                    Uso ideal: Cilindros Hidráulicos Pesados
                  </span>
                  <span
                    className="material-symbols-outlined text-secondary text-[16px]"
                  >
                    verified
                  </span>
                </div>
              </div>
              {/* T-ECOPUR */}
              <div
                className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-block px-space-xs py-0.5 rounded bg-primary-container text-white font-label-caps text-label-caps font-bold"
                    >
                      T-ECOPUR® (TPU)
                    </span>
                    <span
                      className="font-label-code text-body-sm text-secondary font-semibold"
                    >
                      95 Shore A
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm text-on-surface font-bold"
                  >
                    Baixas Temperaturas & Criogenia
                  </h3>
                  <p
                    className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    Formulado especialmente para flexibilidade em temperaturas negativas severas. Mantém a elasticidade mecânica sem trincas em câmaras frias e maquinário off-shore.
                  </p>
                  <div
                    className="pt-2 grid grid-cols-2 gap-2 text-body-sm font-label-code text-on-surface-variant"
                  >
                    <div>
                      <strong className="text-on-surface">
                        Temp:
                      </strong>
                      {" "}-50°C a +110°C
                    </div>
                    <div>
                      <strong className="text-on-surface">
                        Pressão:
                      </strong>
                      {" "}até 400 bar
                    </div>
                  </div>
                </div>
                <div
                  className="mt-space-md pt-space-xs bg-surface-slate rounded p-2 text-body-sm text-on-surface flex items-center justify-between"
                >
                  <span className="text-[12px] font-medium">
                    Uso ideal: Linha Frigorífica & Mineração Fria
                  </span>
                  <span
                    className="material-symbols-outlined text-secondary text-[16px]"
                  >
                    verified
                  </span>
                </div>
              </div>
              {/* SKF ECORUB (FKM / VITON) */}
              <div
                className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-block px-space-xs py-0.5 rounded bg-primary-container text-white font-label-caps text-label-caps font-bold"
                    >
                      SKF ECOFLUR (FKM/Viton)
                    </span>
                    <span
                      className="font-label-code text-body-sm text-secondary font-semibold"
                    >
                      85 Shore A
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm text-on-surface font-bold"
                  >
                    Altas Temperaturas & Agressão Química
                  </h3>
                  <p
                    className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    Fluoroelastômero de alta precisão para óleos sintéticos, fluidos HFD-U, solventes e calor extremo. Excelente estabilidade contra o envelhecimento térmico.
                  </p>
                  <div
                    className="pt-2 grid grid-cols-2 gap-2 text-body-sm font-label-code text-on-surface-variant"
                  >
                    <div>
                      <strong className="text-on-surface">
                        Temp:
                      </strong>
                      {" "}-20°C a +200°C
                    </div>
                    <div>
                      <strong className="text-on-surface">
                        Pressão:
                      </strong>
                      {" "}até 250 bar
                    </div>
                  </div>
                </div>
                <div
                  className="mt-space-md pt-space-xs bg-surface-slate rounded p-2 text-body-sm text-on-surface flex items-center justify-between"
                >
                  <span className="text-[12px] font-medium">
                    Uso ideal: Siderurgia & Indústria Química
                  </span>
                  <span
                    className="material-symbols-outlined text-secondary text-[16px]"
                  >
                    verified
                  </span>
                </div>
              </div>
              {/* SKF ECOFLON (PTFE ADITIVADO) */}
              <div
                className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-block px-space-xs py-0.5 rounded bg-primary-container text-white font-label-caps text-label-caps font-bold"
                    >
                      SKF ECOFLON 2 (PTFE + Bronze)
                    </span>
                    <span
                      className="font-label-code text-body-sm text-secondary font-semibold"
                    >
                      60 Shore D
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm text-on-surface font-bold"
                  >
                    Baixo Atrito & Velocidade Linear
                  </h3>
                  <p
                    className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    PTFE aditivado com bronze ou carbono. Elimina o efeito stick-slip (arrasto inicial) em cilindros servo-hidráulicos de alta frequência e velocidade contínua.
                  </p>
                  <div
                    className="pt-2 grid grid-cols-2 gap-2 text-body-sm font-label-code text-on-surface-variant"
                  >
                    <div>
                      <strong className="text-on-surface">
                        Temp:
                      </strong>
                      {" "}-200°C a +260°C
                    </div>
                    <div>
                      <strong className="text-on-surface">
                        Velocidade:
                      </strong>
                      {" "}até 15 m/s
                    </div>
                  </div>
                </div>
                <div
                  className="mt-space-md pt-space-xs bg-surface-slate rounded p-2 text-body-sm text-on-surface flex items-center justify-between"
                >
                  <span className="text-[12px] font-medium">
                    Uso ideal: Prensas Rápidas e Robótica
                  </span>
                  <span
                    className="material-symbols-outlined text-secondary text-[16px]"
                  >
                    verified
                  </span>
                </div>
              </div>
              {/* SKF ECORUB (NBR) */}
              <div
                className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-block px-space-xs py-0.5 rounded bg-primary-container text-white font-label-caps text-label-caps font-bold"
                    >
                      SKF ECORUB (NBR Industrial)
                    </span>
                    <span
                      className="font-label-code text-body-sm text-secondary font-semibold"
                    >
                      85 Shore A
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm text-on-surface font-bold"
                  >
                    Borracha Nitrílica de Uso Geral
                  </h3>
                  <p
                    className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    Elastômero clássico excelente para óleos minerais, graxas e sistemas pneumáticos gerais. Excelente conformidade elástica e retenção sob baixas pressões.
                  </p>
                  <div
                    className="pt-2 grid grid-cols-2 gap-2 text-body-sm font-label-code text-on-surface-variant"
                  >
                    <div>
                      <strong className="text-on-surface">
                        Temp:
                      </strong>
                      {" "}-30°C a +100°C
                    </div>
                    <div>
                      <strong className="text-on-surface">
                        Pressão:
                      </strong>
                      {" "}até 160 bar
                    </div>
                  </div>
                </div>
                <div
                  className="mt-space-md pt-space-xs bg-surface-slate rounded p-2 text-body-sm text-on-surface flex items-center justify-between"
                >
                  <span className="text-[12px] font-medium">
                    Uso ideal: Manutenção Hidráulica Padrão
                  </span>
                  <span
                    className="material-symbols-outlined text-secondary text-[16px]"
                  >
                    verified
                  </span>
                </div>
              </div>
              {/* SKF ECOTAL (POM / GUIA) */}
              <div
                className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-block px-space-xs py-0.5 rounded bg-primary-container text-white font-label-caps text-label-caps font-bold"
                    >
                      SKF ECOTAL (Poliacetal POM)
                    </span>
                    <span
                      className="font-label-code text-body-sm text-secondary font-semibold"
                    >
                      85 Shore D
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm text-on-surface font-bold"
                  >
                    Termoplástico para Anéis Guia & Back-Up
                  </h3>
                  <p
                    className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    Plástico técnico de engenharia de alta rigidez para absorção de cargas radiais e anéis antiextrusão sob altíssima pressão pulsante.
                  </p>
                  <div
                    className="pt-2 grid grid-cols-2 gap-2 text-body-sm font-label-code text-on-surface-variant"
                  >
                    <div>
                      <strong className="text-on-surface">
                        Temp:
                      </strong>
                      {" "}-50°C a +100°C
                    </div>
                    <div>
                      <strong className="text-on-surface">
                        Carga:
                      </strong>
                      {" "}25 N/mm²
                    </div>
                  </div>
                </div>
                <div
                  className="mt-space-md pt-space-xs bg-surface-slate rounded p-2 text-body-sm text-on-surface flex items-center justify-between"
                >
                  <span className="text-[12px] font-medium">
                    Uso ideal: Fitas Guia e Buchas de Encosto
                  </span>
                  <span
                    className="material-symbols-outlined text-secondary text-[16px]"
                  >
                    verified
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* PROFILE CATALOG GALLERY */}
        <section
          className="w-full bg-surface-slate text-on-surface py-space-3xl"
        >
          <div className="max-w-7xl mx-auto px-margin space-y-space-xl">
            <div
              className="flex flex-col md:flex-row md:items-end justify-between gap-space-md"
            >
              <div>
                <span
                  className="font-label-caps text-label-caps text-secondary font-bold tracking-widest uppercase"
                >
                  CATÁLOGO DE GEOMETRIAS CNC
                </span>
                <h2
                  className="font-headline-xl text-headline-xl text-primary font-bold"
                >
                  Mais de 150 Perfis Padronizados SKF
                </h2>
                <p
                  className="font-body-md text-body-md text-on-surface-variant max-w-2xl mt-1"
                >
                  Usinamos imediatamente geometrias padrão de catálogos internacionais ou desenhamos perfis sob medida para hastes recuperadas com retífica não padronizada.
                </p>
              </div>
              <div className="flex flex-wrap gap-2" id="profile-filters">
                {FILTROS_PERFIL.map((t) => (
                  <button
                    key={t.filter}
                    className={filtroPerfil === t.filter ? TAB_ACTIVE : TAB_IDLE}
                    data-filter={t.filter}
                    type="button"
                    onClick={() => setFiltroPerfil(t.filter)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            {/* Profiles Grid */}
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md"
              id="profile-grid"
              ref={gridRef}
            >
              {/* Profile 1: S01-R (Haste) */}
              <div
                className="profile-card bg-surface-card rounded-xl p-space-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                data-category="haste"
              >
                <div className="space-y-space-xs">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-label-caps text-label-caps bg-surface-container text-primary px-2 py-0.5 rounded font-bold"
                    >
                      PERFIL S01-R
                    </span>
                    <span
                      className="font-label-code text-[12px] text-on-surface-variant"
                    >
                      HASTE / ROD
                    </span>
                  </div>
                  {/* Technical CAD Diagram SVG */}
                  <div
                    className="w-full h-32 bg-surface-slate rounded flex items-center justify-center p-2 relative overflow-hidden"
                  >
                    <svg
                      className="w-24 h-24 text-primary"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 100 100"
                    >
                      <path
                        d="M20 20 L50 20 L65 35 L65 80 L35 80 L20 65 Z"
                        fill="currentColor"
                        fillOpacity="0.15"
                      ></path>
                      {" "}
                      <path d="M50 20 L65 35 L65 80" strokeLinecap="round"></path>
                      {" "}
                      <line
                        stroke="#10b981"
                        strokeDasharray="3 3"
                        strokeWidth="1.5"
                        x1="15"
                        x2="85"
                        y1="90"
                        y2="90"
                      ></line>
                      {" "}
                      <circle
                        cx="65"
                        cy="35"
                        fill="#10b981"
                        r="3"
                      ></circle>
                    </svg>
                    <span
                      className="absolute bottom-1 right-2 font-label-code text-[10px] text-on-surface-variant"
                    >
                      Lábio Assimétrico
                    </span>
                  </div>
                  <h4
                    className="font-headline-sm text-body-md font-bold text-on-surface pt-1"
                  >
                    Gaxeta de Haste Monobloco
                  </h4>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant"
                  >
                    Vedação de haste assimétrica para cilindros de média e alta pressão com excelente efeito estático.
                  </p>
                </div>
                <div className="pt-space-sm flex items-center justify-between">
                  <span
                    className="font-label-code text-body-sm text-secondary font-bold"
                  >
                    Ø 8 a 550 mm
                  </span>
                  <button
                    className="font-headline-sm text-body-sm font-semibold text-primary hover:text-secondary inline-flex items-center gap-1"
                    onClick={() => selectProfile("S01-R - Gaxeta de Haste")}
                    type="button"
                  >
                    <span>
                      Cotar
                    </span>
                    <span className="material-symbols-outlined text-[16px]">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
              {/* Profile 2: K01-P (Êmbolo) */}
              <div
                className="profile-card bg-surface-card rounded-xl p-space-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                data-category="embolo"
              >
                <div className="space-y-space-xs">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-label-caps text-label-caps bg-surface-container text-primary px-2 py-0.5 rounded font-bold"
                    >
                      PERFIL K01-P
                    </span>
                    <span
                      className="font-label-code text-[12px] text-on-surface-variant"
                    >
                      ÊMBOLO / PISTON
                    </span>
                  </div>
                  <div
                    className="w-full h-32 bg-surface-slate rounded flex items-center justify-center p-2 relative overflow-hidden"
                  >
                    <svg
                      className="w-24 h-24 text-primary"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 100 100"
                    >
                      <path
                        d="M35 20 L65 20 L80 35 L80 80 L50 80 L35 65 Z"
                        fill="currentColor"
                        fillOpacity="0.15"
                      ></path>
                      {" "}
                      <path d="M35 20 L50 35 L50 80" strokeLinecap="round"></path>
                      {" "}
                      <line
                        stroke="#10b981"
                        strokeDasharray="3 3"
                        strokeWidth="1.5"
                        x1="15"
                        x2="85"
                        y1="10"
                        y2="10"
                      ></line>
                      {" "}
                      <circle
                        cx="80"
                        cy="35"
                        fill="#10b981"
                        r="3"
                      ></circle>
                    </svg>
                    <span
                      className="absolute bottom-1 right-2 font-label-code text-[10px] text-on-surface-variant"
                    >
                      Pressão Externa
                    </span>
                  </div>
                  <h4
                    className="font-headline-sm text-body-md font-bold text-on-surface pt-1"
                  >
                    Gaxeta para Êmbolo
                  </h4>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant"
                  >
                    Projetada para montagem em alojamento fechado ou bipartido em cilindros de simples ação.
                  </p>
                </div>
                <div className="pt-space-sm flex items-center justify-between">
                  <span
                    className="font-label-code text-body-sm text-secondary font-bold"
                  >
                    Ø 12 a 600 mm
                  </span>
                  <button
                    className="font-headline-sm text-body-sm font-semibold text-primary hover:text-secondary inline-flex items-center gap-1"
                    onClick={() => selectProfile("K01-P - Gaxeta de Êmbolo")}
                    type="button"
                  >
                    <span>
                      Cotar
                    </span>
                    <span className="material-symbols-outlined text-[16px]">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
              {/* Profile 3: A01-A (Raspador) */}
              <div
                className="profile-card bg-surface-card rounded-xl p-space-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                data-category="raspador"
              >
                <div className="space-y-space-xs">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-label-caps text-label-caps bg-surface-container text-primary px-2 py-0.5 rounded font-bold"
                    >
                      PERFIL A01-A
                    </span>
                    <span
                      className="font-label-code text-[12px] text-on-surface-variant"
                    >
                      RASPADOR / WIPER
                    </span>
                  </div>
                  <div
                    className="w-full h-32 bg-surface-slate rounded flex items-center justify-center p-2 relative overflow-hidden"
                  >
                    <svg
                      className="w-24 h-24 text-primary"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 100 100"
                    >
                      <path
                        d="M25 25 L65 25 L75 40 L60 80 L35 75 L45 40 Z"
                        fill="currentColor"
                        fillOpacity="0.15"
                      ></path>
                      {" "}
                      <path d="M25 25 L40 60" strokeLinecap="round"></path>
                      {" "}
                      <circle
                        cx="75"
                        cy="40"
                        fill="#10b981"
                        r="3"
                      ></circle>
                    </svg>
                    <span
                      className="absolute bottom-1 right-2 font-label-code text-[10px] text-on-surface-variant"
                    >
                      Limpeza Rígida
                    </span>
                  </div>
                  <h4
                    className="font-headline-sm text-body-md font-bold text-on-surface pt-1"
                  >
                    Raspador Industrial Haste
                  </h4>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant"
                  >
                    Evita a contaminação externa por poeira, cascarilhas e umidade no sistema óleo-hidráulico.
                  </p>
                </div>
                <div className="pt-space-sm flex items-center justify-between">
                  <span
                    className="font-label-code text-body-sm text-secondary font-bold"
                  >
                    Ø 5 a 600 mm
                  </span>
                  <button
                    className="font-headline-sm text-body-sm font-semibold text-primary hover:text-secondary inline-flex items-center gap-1"
                    onClick={() => selectProfile("A01-A - Raspador Industrial")}
                    type="button"
                  >
                    <span>
                      Cotar
                    </span>
                    <span className="material-symbols-outlined text-[16px]">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
              {/* Profile 4: R01-R (Rotativo) */}
              <div
                className="profile-card bg-surface-card rounded-xl p-space-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                data-category="rotativo"
              >
                <div className="space-y-space-xs">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-label-caps text-label-caps bg-surface-container text-primary px-2 py-0.5 rounded font-bold"
                    >
                      PERFIL R01-R
                    </span>
                    <span
                      className="font-label-code text-[12px] text-on-surface-variant"
                    >
                      RETENTOR ROTATIVO
                    </span>
                  </div>
                  <div
                    className="w-full h-32 bg-surface-slate rounded flex items-center justify-center p-2 relative overflow-hidden"
                  >
                    <svg
                      className="w-24 h-24 text-primary"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 100 100"
                    >
                      <path
                        d="M20 30 L70 30 L70 45 L45 55 L45 80 L20 75 Z"
                        fill="currentColor"
                        fillOpacity="0.15"
                      ></path>
                      {" "}
                      <circle
                        cx="58"
                        cy="50"
                        fill="#d97706"
                        r="4"
                      ></circle>
                      {" "}
                      <path d="M45 55 L70 45" stroke="#10b981"></path>
                    </svg>
                    <span
                      className="absolute bottom-1 right-2 font-label-code text-[10px] text-on-surface-variant"
                    >
                      Alojamento c/ Mola
                    </span>
                  </div>
                  <h4
                    className="font-headline-sm text-body-md font-bold text-on-surface pt-1"
                  >
                    Retentor c/ Mola Helicoidal
                  </h4>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant"
                  >
                    Ideal para eixos rotativos de redutores e bombas sob rotação constante e respingos químicos.
                  </p>
                </div>
                <div className="pt-space-sm flex items-center justify-between">
                  <span
                    className="font-label-code text-body-sm text-secondary font-bold"
                  >
                    Ø 10 a 500 mm
                  </span>
                  <button
                    className="font-headline-sm text-body-sm font-semibold text-primary hover:text-secondary inline-flex items-center gap-1"
                    onClick={() => selectProfile("R01-R - Retentor Rotativo")}
                    type="button"
                  >
                    <span>
                      Cotar
                    </span>
                    <span className="material-symbols-outlined text-[16px]">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </div>
            {/* Custom Profile Banner Notice */}
            <div
              className="bg-surface-container-high/60 rounded-xl p-space-md flex flex-col md:flex-row items-center justify-between gap-space-md"
            >
              <div className="flex items-center gap-space-sm">
                <span
                  className="material-symbols-outlined text-secondary text-[28px]"
                >
                  design_services
                </span>
                <div>
                  <h5
                    className="font-headline-sm text-headline-sm text-primary font-bold"
                  >
                    Não encontrou a geometria exata do seu equipamento?
                  </h5>
                  <p
                    className="font-body-md text-body-sm text-on-surface-variant"
                  >
                    Possuímos CAD proprietário capaz de usinar qualquer perfil customizado para cilindros rebaixados ou antigos.
                  </p>
                </div>
              </div>
              <a
                className="whitespace-nowrap px-space-md py-space-xs rounded bg-primary text-white font-headline-sm text-body-sm font-bold hover:bg-primary-container transition-colors"
                href="#solicitar-usinagem"
              >
                Desenvolver Geometria Especial
              </a>
            </div>
          </div>
        </section>
        {/* ADVANTAGES COMPARISON MATRIX */}
        <section className="w-full bg-surface text-on-surface py-space-3xl">
          <div className="max-w-7xl mx-auto px-margin space-y-space-xl">
            <div className="text-center max-w-3xl mx-auto space-y-space-xs">
              <span
                className="font-label-caps text-label-caps text-secondary font-bold tracking-widest uppercase"
              >
                ENGENHARIA COMPARATIVA
              </span>
              <h2
                className="font-headline-xl text-headline-xl text-primary font-bold"
              >
                Sistema Seal Jet vs. Moldagem Convencional
              </h2>
              <p
                className="font-body-lg text-body-md text-on-surface-variant"
              >
                Entenda por que a usinagem CNC de vedações transformou a manutenção industrial e eliminou custos ocultos.
              </p>
            </div>
            {/* Engineering Table Card */}
            <div
              className="bg-surface-card rounded-xl shadow-sm overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left font-body-md text-body-md">
                  <thead>
                    <tr
                      className="bg-surface-slate text-primary font-headline-sm text-body-sm uppercase tracking-wider"
                    >
                      <th className="py-space-md px-space-lg">
                        Fator Operacional
                      </th>
                      <th
                        className="py-space-md px-space-lg bg-primary-container/10 text-primary font-bold"
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="material-symbols-outlined text-secondary text-[18px]"
                          >
                            verified
                          </span>
                          <span>
                            SEAL JET (CNC)
                          </span>
                        </div>
                      </th>
                      <th className="py-space-md px-space-lg text-on-surface-variant">
                        Injeção / Moldagem Convencional
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-0">
                    <tr className="hover:bg-surface-slate/50 transition-colors">
                      <td
                        className="py-space-md px-space-lg font-semibold text-on-surface"
                      >
                        Custo Inicial de Ferramental
                      </td>
                      <td
                        className="py-space-md px-space-lg bg-primary-container/5 font-bold text-secondary"
                      >
                        R$ 0,00 (Sem custo de molde)
                      </td>
                      <td className="py-space-md px-space-lg text-on-surface-variant">
                        R$ 3.000 a R$ 25.000 por molde matriz
                      </td>
                    </tr>
                    <tr
                      className="bg-surface-slate/30 hover:bg-surface-slate transition-colors"
                    >
                      <td
                        className="py-space-md px-space-lg font-semibold text-on-surface"
                      >
                        Prazo de Entrega Médio
                      </td>
                      <td
                        className="py-space-md px-space-lg bg-primary-container/5 font-bold text-secondary"
                      >
                        Mesmo dia (Minutos a poucas horas)
                      </td>
                      <td className="py-space-md px-space-lg text-on-surface-variant">
                        30 a 90 dias úteis para confecção do ferramental
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-slate/50 transition-colors">
                      <td
                        className="py-space-md px-space-lg font-semibold text-on-surface"
                      >
                        Lote Mínimo Viável
                      </td>
                      <td
                        className="py-space-md px-space-lg bg-primary-container/5 font-bold text-secondary"
                      >
                        1 única peça (unitário sob demanda)
                      </td>
                      <td className="py-space-md px-space-lg text-on-surface-variant">
                        Mínimo de 100 a 1.000 unidades
                      </td>
                    </tr>
                    <tr
                      className="bg-surface-slate/30 hover:bg-surface-slate transition-colors"
                    >
                      <td
                        className="py-space-md px-space-lg font-semibold text-on-surface"
                      >
                        Flexibilidade Dimensional
                      </td>
                      <td
                        className="py-space-md px-space-lg bg-primary-container/5 font-bold text-secondary"
                      >
                        Ajuste de diâmetro milímetro a milímetro
                      </td>
                      <td className="py-space-md px-space-lg text-on-surface-variant">
                        Engessado às cavidades fixas da matriz
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-slate/50 transition-colors">
                      <td
                        className="py-space-md px-space-lg font-semibold text-on-surface"
                      >
                        Cilindros Recuperados / Rebaixados
                      </td>
                      <td
                        className="py-space-md px-space-lg bg-primary-container/5 font-bold text-secondary"
                      >
                        Compensação exata do desgaste do eixo
                      </td>
                      <td className="py-space-md px-space-lg text-on-surface-variant">
                        Inviável (necessita fabricar nova matriz)
                      </td>
                    </tr>
                    <tr
                      className="bg-surface-slate/30 hover:bg-surface-slate transition-colors"
                    >
                      <td
                        className="py-space-md px-space-lg font-semibold text-on-surface"
                      >
                        Qualidade do Lábio de Vedação
                      </td>
                      <td
                        className="py-space-md px-space-lg bg-primary-container/5 font-bold text-secondary"
                      >
                        Corte diamantado perfeito sem rebarbas
                      </td>
                      <td className="py-space-md px-space-lg text-on-surface-variant">
                        Linha de fechamento de molde e rebarbas
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
        {/* INTEGRATED CAD UPLOAD & RAPID QUOTE MODULE */}
        <section
          className="w-full bg-industrial-dark text-on-primary py-space-3xl relative"
          id="solicitar-usinagem"
        >
          <div className="max-w-7xl mx-auto px-margin relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl">
              {/* Left: Guidance & SLA Commitments */}
              <div className="lg:col-span-5 space-y-space-lg">
                <div>
                  <span
                    className="font-label-caps text-label-caps text-emerald-glow tracking-widest uppercase"
                  >
                    MÓDULO DE USINAGEM EXPRESSA
                  </span>
                  <h2
                    className="font-headline-xl text-headline-xl text-white font-bold mt-1"
                  >
                    Cotação Rápida de Vedação Usinada
                  </h2>
                  <p
                    className="font-body-md text-body-md text-on-primary/80 mt-space-xs leading-relaxed"
                  >
                    Carregue o desenho técnico (PDF, DWG, STEP), um croqui feito à mão ou a foto da peça danificada com as medidas do alojamento.
                  </p>
                </div>
                {/* Technical Guarantee Checklist */}
                <div className="space-y-space-sm pt-space-xs">
                  <div
                    className="flex items-start gap-space-sm bg-white/5 p-space-sm rounded"
                  >
                    <span
                      className="material-symbols-outlined text-emerald-glow text-[22px]"
                    >
                      timer
                    </span>
                    <div>
                      <strong className="font-headline-sm text-body-md text-white block">
                        Resposta em até 30 Minutos
                      </strong>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-primary/70">
                        Nossa equipe técnica analisa a viabilidade e envia proposta imediata com prazo de despacho.
                      </span>
                    </div>
                  </div>
                  <div
                    className="flex items-start gap-space-sm bg-white/5 p-space-sm rounded"
                  >
                    <span
                      className="material-symbols-outlined text-emerald-glow text-[22px]"
                    >
                      architecture
                    </span>
                    <div>
                      <strong className="font-headline-sm text-body-md text-white block">
                        Consultoria de Materiais Inclusa
                      </strong>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-primary/70">
                        Ajudamos a selecionar o polímero correto caso sua peça original esteja se desintegrando por fluido incompatível.
                      </span>
                    </div>
                  </div>
                  <div
                    className="flex items-start gap-space-sm bg-white/5 p-space-sm rounded"
                  >
                    <span
                      className="material-symbols-outlined text-emerald-glow text-[22px]"
                    >
                      local_shipping
                    </span>
                    <div>
                      <strong className="font-headline-sm text-body-md text-white block">
                        Logística Dedicada Local e Nacional
                      </strong>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-primary/70">
                        Retirada no balcão, motoboy expresso para a região metropolitana ou embarque aéreo imediato.
                      </span>
                    </div>
                  </div>
                </div>
                {/* Direct Line Card */}
                <div
                  className="p-space-md rounded bg-primary-container text-white space-y-space-xs"
                >
                  <div
                    className="font-label-caps text-[11px] text-emerald-glow tracking-wider"
                  >
                    CANAL DIRETO ENGENHARIA CNC
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-headline-md text-headline-md font-bold">
                      (00) 0000-0000
                    </span>
                    <a
                      className="inline-flex items-center gap-1 text-emerald-glow text-body-sm font-semibold hover:underline"
                      href="tel:0000000000"
                    >
                      <span>
                        Ligar Agora
                      </span>
                      <span className="material-symbols-outlined text-[16px]">
                        call
                      </span>
                    </a>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-primary/75">
                    Plantão: Rua Exemplo, 000 - Cidade/UF
                  </p>
                </div>
              </div>
              {/* Right: Engineered Rapid Request Form */}
              <div className="lg:col-span-7">
                <form
                  className="bg-surface-card text-on-surface rounded-xl p-space-xl shadow-2xl space-y-space-md"
                  id="machining-form"
                  ref={formRef}
                  onSubmit={submitMachiningQuote}
                >
                  <div className="border-b-0 pb-space-xs">
                    <span
                      className="font-label-caps text-label-caps text-secondary uppercase font-bold tracking-wider"
                    >
                      FORMULÁRIO DE ENCOMENDA
                    </span>
                    <h3
                      className="font-headline-md text-headline-md text-primary font-bold"
                    >
                      Especificações da Vedação
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                    <div className="space-y-1">
                      <label
                        className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                        htmlFor="client-name"
                      >
                        Nome do Solicitante *
                      </label>
                      {" "}
                      <input
                        className="w-full h-11 px-3 bg-surface-slate rounded font-body-md text-body-md text-on-surface focus:outline-none focus:bg-surface-card transition-all shadow-inner"
                        id="client-name"
                        placeholder="Engenheiro / Comprador"
                        required
                        type="text"
                       />
                    </div>
                    <div className="space-y-1">
                      <label
                        className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                        htmlFor="client-company"
                      >
                        Empresa / CNPJ *
                      </label>
                      {" "}
                      <input
                        className="w-full h-11 px-3 bg-surface-slate rounded font-body-md text-body-md text-on-surface focus:outline-none focus:bg-surface-card transition-all shadow-inner"
                        id="client-company"
                        placeholder="Razão Social ou Nome Fantasia"
                        required
                        type="text"
                       />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                    <div className="space-y-1">
                      <label
                        className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                        htmlFor="client-email"
                      >
                        E-mail Corporativo *
                      </label>
                      {" "}
                      <input
                        className="w-full h-11 px-3 bg-surface-slate rounded font-body-md text-body-md text-on-surface focus:outline-none focus:bg-surface-card transition-all shadow-inner"
                        id="client-email"
                        placeholder="contato@industria.com.br"
                        required
                        type="email"
                       />
                    </div>
                    <div className="space-y-1">
                      <label
                        className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                        htmlFor="client-phone"
                      >
                        Telefone / WhatsApp Comercial *
                      </label>
                      {" "}
                      <input
                        className="w-full h-11 px-3 bg-surface-slate rounded font-body-md text-body-md text-on-surface focus:outline-none focus:bg-surface-card transition-all shadow-inner"
                        id="client-phone"
                        placeholder="(00) 00000-0000"
                        required
                        type="tel"
                       />
                    </div>
                  </div>
                  {/* Technical Dimensions Triad */}
                  <div
                    className="bg-surface-slate p-space-md rounded space-y-space-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="font-headline-sm text-body-sm font-bold text-primary"
                      >
                        Dimensões do Alojamento (mm)
                      </span>
                      <span
                        className="font-label-code text-[11px] text-on-surface-variant"
                      >
                        Tolerâncias em milímetros
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-space-sm pt-1">
                      <div>
                        <label
                          className="block font-label-code text-[11px] text-on-surface-variant"
                          htmlFor="dim-internal"
                        >
                          Ø Interno (d)
                        </label>
                        {" "}
                        <input
                          className="w-full h-10 px-2 bg-surface-card rounded font-body-md text-body-sm text-on-surface focus:outline-none shadow-sm"
                          id="dim-internal"
                          placeholder="Ex: 50.0"
                          type="text"
                         />
                      </div>
                      <div>
                        <label
                          className="block font-label-code text-[11px] text-on-surface-variant"
                          htmlFor="dim-external"
                        >
                          Ø Externo (D)
                        </label>
                        {" "}
                        <input
                          className="w-full h-10 px-2 bg-surface-card rounded font-body-md text-body-sm text-on-surface focus:outline-none shadow-sm"
                          id="dim-external"
                          placeholder="Ex: 65.0"
                          type="text"
                         />
                      </div>
                      <div>
                        <label
                          className="block font-label-code text-[11px] text-on-surface-variant"
                          htmlFor="dim-height"
                        >
                          Altura / Canal (L)
                        </label>
                        {" "}
                        <input
                          className="w-full h-10 px-2 bg-surface-card rounded font-body-md text-body-sm text-on-surface focus:outline-none shadow-sm"
                          id="dim-height"
                          placeholder="Ex: 10.5"
                          type="text"
                         />
                      </div>
                    </div>
                  </div>
                  {/* Technical Selections */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                    <div className="space-y-1">
                      <label
                        className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                        htmlFor="profile-selected"
                      >
                        Perfil Desejado
                      </label>
                      {" "}
                      <input
                        className="w-full h-11 px-3 bg-surface-slate rounded font-body-md text-body-md text-on-surface focus:outline-none shadow-inner"
                        id="profile-selected"
                        ref={perfilRef}
                        placeholder="Ex: S01-R ou Desconhecido"
                        type="text"
                       />
                    </div>
                    <div className="space-y-1">
                      <label
                        className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                        htmlFor="material-selected"
                      >
                        Material Homologado
                      </label>
                      <select
                        className="w-full h-11 px-3 bg-surface-slate rounded font-body-md text-body-md text-on-surface focus:outline-none shadow-inner"
                        id="material-selected"
                      >
                        <option value="H-ECOPUR">
                          H-ECOPUR® (Poliuretano Resistente Hidrólise)
                        </option>
                        <option value="T-ECOPUR">
                          T-ECOPUR® (Baixas Temperaturas)
                        </option>
                        <option value="FKM-VITON">
                          SKF ECOFLUR (FKM / Viton®)
                        </option>
                        <option value="PTFE-BRONZE">
                          SKF ECOFLON 2 (PTFE + Bronze)
                        </option>
                        <option value="NBR">
                          SKF ECORUB (Borracha Nitrílica NBR)
                        </option>
                        <option value="ECOTAL">
                          SKF ECOTAL (POM Guia)
                        </option>
                        <option value="NAO_SEI">
                          Não sei / Preciso de recomendação técnica
                        </option>
                      </select>
                    </div>
                  </div>
                  {/* File Drag & Drop Upload Zone */}
                  <div className="space-y-1">
                    <label
                      className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                    >
                      Upload de Desenho Técnico / Croqui / Foto da Peça
                    </label>
                    <div
                      className="relative bg-surface-slate rounded p-space-lg text-center cursor-pointer hover:bg-surface-container transition-colors"
                      id="drop-zone"
                      onClick={() => fileRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleFiles(e.dataTransfer.files);
                      }}
                    >
                      <input
                        accept=".pdf,.dwg,.dxf,.step,.stp,.jpg,.jpeg,.png"
                        className="hidden"
                        id="file-input"
                        multiple
                        ref={fileRef}
                        onChange={(e) => handleFiles(e.target.files)}
                        type="file"
                       />
                      <div className="space-y-2">
                        <span
                          className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary"
                        >
                          <span className="material-symbols-outlined text-[28px]">
                            cloud_upload
                          </span>
                        </span>
                        <div>
                          <span
                            className="font-headline-sm text-body-md font-semibold text-primary block"
                          >
                            Clique para enviar ou arraste o arquivo aqui
                          </span>
                          {" "}
                          <span
                            className="font-body-sm text-body-sm text-on-surface-variant block mt-0.5"
                          >
                            Formatos suportados: PDF, DWG, DXF, STEP, JPEG ou PNG (até 25MB)
                          </span>
                        </div>
                        <div
                          className={`${arquivos.length ? "" : "hidden "}font-label-code text-body-sm text-secondary font-bold pt-1`}
                          id="file-feedback"
                        >
                          {arquivos.length > 0 &&
                            `✓ ${arquivos.length} arquivo(s) selecionado(s): ${arquivos.map((a) => a.name).join(", ")}`}
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Urgency Level Selection */}
                  <div
                    className="bg-surface-slate p-space-sm rounded flex items-center justify-between"
                  >
                    <div className="flex items-center gap-space-sm">
                      <input
                        className="w-4 h-4 text-urgent-red rounded cursor-pointer"
                        id="urgency-check"
                        type="checkbox"
                       />
                      <label
                        className="font-headline-sm text-body-sm font-bold text-urgent-red cursor-pointer flex items-center gap-1"
                        htmlFor="urgency-check"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          warning
                        </span>
                        MÁQUINA PARADA: Preciso do despacho ainda hoje
                      </label>
                    </div>
                    <span
                      className="font-label-caps text-[10px] bg-urgent-red/10 text-urgent-red px-2 py-0.5 rounded font-bold"
                    >
                      ALTA PRIORIDADE
                    </span>
                  </div>
                  {/* Submit Button */}
                  {" "}
                  <button
                    className="w-full py-space-sm px-space-lg rounded bg-secondary text-on-secondary font-headline-sm text-body-lg font-bold hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed transition-colors shadow-md flex items-center justify-center gap-space-sm"
                    type="submit"
                    disabled={enviando}
                  >
                    <span className="material-symbols-outlined text-[22px]">
                      send
                    </span>
                    <span>
                      Solicitar Orçamento de Usinagem Imediata
                    </span>
                  </button>
                  <div
                    className={`${enviado ? "" : "hidden "}p-space-sm rounded bg-secondary/15 text-primary text-center font-headline-sm text-body-sm font-semibold`}
                    id="form-success-message"
                  >
                    ✓ Solicitação recebida! Nossa equipe técnica do Seal Jet entrará em contato em minutos.
                  </div>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant text-center"
                  >
                    Seus dados de engenharia são tratados com sigilo industrial absoluto (Acordo NDA padrão).
                  </p>
                </form>
              </div>
            </div>
          </div>
        </section>
        {/* WORKSHOP TOUR & CNC CAPACITY */}
        <section
          className="w-full bg-surface-slate text-on-surface py-space-3xl"
        >
          <div className="max-w-7xl mx-auto px-margin space-y-space-xl">
            <div
              className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center"
            >
              <div className="lg:col-span-6 space-y-space-md">
                <span
                  className="font-label-caps text-label-caps text-secondary font-bold tracking-widest uppercase"
                >
                  INFRAESTRUTURA TÉCNICA PRÓPRIA
                </span>
                <h2
                  className="font-headline-xl text-headline-xl text-primary font-bold"
                >
                  Capacidade Produtiva de Classe Mundial
                </h2>
                <p
                  className="font-body-md text-body-md text-on-surface-variant leading-relaxed"
                >
                  Localizada em nossa sede, a unidade de usinagem CNC da Empresa combina o software original de modelagem tridimensional SKF Seal Jet com operadores com mais de 10 anos de vivência em elastômeros pesados.
                </p>
                <div className="space-y-space-sm pt-space-xs">
                  <div className="flex items-center gap-space-sm">
                    <span
                      className="material-symbols-outlined text-secondary text-[20px]"
                    >
                      check_circle
                    </span>
                    <span
                      className="font-body-md text-body-md font-semibold text-on-surface"
                    >
                      Usinagem de peças métricas e polegadas fracionárias
                    </span>
                  </div>
                  <div className="flex items-center gap-space-sm">
                    <span
                      className="material-symbols-outlined text-secondary text-[20px]"
                    >
                      check_circle
                    </span>
                    <span
                      className="font-body-md text-body-md font-semibold text-on-surface"
                    >
                      Geometrias especiais sem custo de ferramental mecânico
                    </span>
                  </div>
                  <div className="flex items-center gap-space-sm">
                    <span
                      className="material-symbols-outlined text-secondary text-[20px]"
                    >
                      check_circle
                    </span>
                    <span
                      className="font-body-md text-body-md font-semibold text-on-surface"
                    >
                      Estoque permanente de tarugos SKF virgens em solo paranaense
                    </span>
                  </div>
                </div>
                <div className="pt-space-xs flex items-center gap-space-md">
                  <a
                    className="inline-flex items-center gap-2 px-space-md py-space-xs rounded bg-primary text-white font-headline-sm text-body-sm font-bold hover:bg-primary-container transition-colors"
                    href="tel:0000000000"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      engineering
                    </span>
                    <span>
                      Falar com Engenheiro Residente
                    </span>
                  </a>
                </div>
              </div>
              <div className="lg:col-span-6 grid grid-cols-2 gap-space-md">
                <div className="space-y-space-md">
                  <div className="rounded-xl overflow-hidden shadow-md">
                    <img
                      className="w-full h-48 object-cover"
                      data-alt="Close-up of a state of the art industrial lathe turret equipped with precision diamond cutting tools, glowing digital coordinate indicators, manufacturing an engineered hydraulic seal with exact tolerances in a clean workshop"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCU9TdKSt6izQXcSmFqZ0bL4YSreFQLSAlsv_vppbAEkqHFXrxB4YfVztWoXTHyuKosb5fDX_UFnTi_Ekm-n5Ny16cg3VODPuDsfN-JZbxcKC0wqzRiNdLta25DeuB2vBoY1Aj3ivz513kPKMNjtIyPWFnfw6CVZDHFI5ehMPWZ4MpwDhi7e7oz4a7-7GzseSPHOzsrPSPAiRcWNeK-J2ZiVRmlSoO-Mx2ACawfnd2LayInA4SP_jUZww"
                     />
                  </div>
                  <div className="bg-surface-card rounded-xl p-space-md shadow-sm">
                    <span
                      className="font-headline-xl text-headline-xl font-bold text-primary block"
                    >
                      +15.000
                    </span>
                    {" "}
                    <span
                      className="font-body-sm text-body-sm text-on-surface-variant"
                    >
                      Vedações usinadas anualmente para os setores de celulose, agrícola e mineração.
                    </span>
                  </div>
                </div>
                <div className="space-y-space-md pt-space-lg">
                  <div
                    className="bg-primary-container text-white rounded-xl p-space-md shadow-sm"
                  >
                    <span
                      className="font-label-caps text-[11px] text-emerald-glow tracking-wider uppercase block"
                    >
                      RIGOR DE MEDIÇÃO
                    </span>
                    {" "}
                    <span
                      className="font-headline-lg text-headline-lg font-bold block mt-1"
                    >
                      ± 0,02 mm
                    </span>
                    {" "}
                    <span
                      className="font-body-sm text-body-sm text-white/80 block mt-1"
                    >
                      Inspeção por paquímetros micrométricos e projetor de perfil óptico digital.
                    </span>
                  </div>
                  <div className="rounded-xl overflow-hidden shadow-md">
                    <img
                      className="w-full h-48 object-cover"
                      data-alt="Industrial quality technician measuring a finished large-diameter machined seal using high precision digital calipers inside an engineering laboratory with technical drawings and certificates"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBwoxHOdyu7UyhzmuWY5SxNbJIb36BGT0uBoW2AZ59-DpOraYGqZt2gf0E-z2lYz00GisGMY-0CmlO1lx2FElTV9XVlMf-P0MRx2Ud8pvW4s1zwSePd1pjveF4TKfQFyVEyp2ttwK3yTs8R-zgx1iFm5K_MKQdFWfLiN7-xJpvXcp_cvL2IADhYOuQQD1iN0-KZtm4A5JvcFvoOG14hTp4EzIXxRT_l4Bv0PSpHavTUgE7TxzXaM_cuww"
                     />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* QUICK FAQ SECTION */}
        <section className="w-full bg-surface text-on-surface py-space-3xl">
          <div className="max-w-4xl mx-auto px-margin space-y-space-xl">
            <div className="text-center space-y-space-xs">
              <span
                className="font-label-caps text-label-caps text-secondary font-bold tracking-widest uppercase"
              >
                DÚVIDAS FREQUENTES
              </span>
              <h2
                className="font-headline-xl text-headline-xl text-primary font-bold"
              >
                Perguntas sobre Usinagem sob Medida
              </h2>
            </div>
            <div className="space-y-space-sm" id="machining-faq">
              <details
                className="bg-surface-card rounded-xl shadow-sm p-space-md group cursor-pointer"
                open
              >
                <summary
                  className="font-headline-sm text-headline-sm text-primary font-bold flex items-center justify-between list-none"
                >
                  <span>
                    Qual o tempo real para usinar e entregar uma vedação?
                  </span>
                  <span
                    className="material-symbols-outlined text-secondary transition-transform group-open:rotate-180"
                  >
                    expand_more
                  </span>
                </summary>
                <p
                  className="font-body-md text-body-md text-on-surface-variant pt-space-sm leading-relaxed"
                >
                  O tempo de usinagem física de uma vedação no sistema SKF Seal Jet varia de{" "}
                  <strong>
                    10 a 25 minutos
                  </strong>
                  . Se você estiver na cidade ou região metropolitana, pode retirar diretamente em nossa expedição ou despachamos via motoboy express no mesmo turno. Para outras regiões do Brasil, postamos no mesmo dia via modal aéreo ou Sedex 10.
                </p>
              </details>
              <details
                className="bg-surface-card rounded-xl shadow-sm p-space-md group cursor-pointer"
              >
                <summary
                  className="font-headline-sm text-headline-sm text-primary font-bold flex items-center justify-between list-none"
                >
                  <span>
                    Vocês conseguem fabricar uma vedação a partir de uma peça partida ou gasta?
                  </span>
                  <span
                    className="material-symbols-outlined text-secondary transition-transform group-open:rotate-180"
                  >
                    expand_more
                  </span>
                </summary>
                <p
                  className="font-body-md text-body-md text-on-surface-variant pt-space-sm leading-relaxed"
                >
                  Sim! Essa é a nossa principal especialidade. Quando a peça original está danificada, coletamos as medidas exatas do alojamento metálico (diâmetro da haste, camisa e profundidade do canal) e recriamos a geometria ideal com a pré-tensão elástica correta, compensando eventuais deformações por calor ou desgaste do cilindro.
                </p>
              </details>
              <details
                className="bg-surface-card rounded-xl shadow-sm p-space-md group cursor-pointer"
              >
                <summary
                  className="font-headline-sm text-headline-sm text-primary font-bold flex items-center justify-between list-none"
                >
                  <span>
                    Existe quantidade mínima para fazer pedido de vedação usinada?
                  </span>
                  <span
                    className="material-symbols-outlined text-secondary transition-transform group-open:rotate-180"
                  >
                    expand_more
                  </span>
                </summary>
                <p
                  className="font-body-md text-body-md text-on-surface-variant pt-space-sm leading-relaxed"
                >
                  Não existe quantidade mínima. O sistema Seal Jet foi concebido exatamente para atender desde{" "}
                  <strong>
                    1 única peça para socorrer uma linha parada
                  </strong>
                  {" "}até lotes industriais seriados de reposição programada, sem que você precise pagar por moldes de ferramentaria.
                </p>
              </details>
              <details
                className="bg-surface-card rounded-xl shadow-sm p-space-md group cursor-pointer"
              >
                <summary
                  className="font-headline-sm text-headline-sm text-primary font-bold flex items-center justify-between list-none"
                >
                  <span>
                    Qual a diferença entre a vedação usinada e a injetada tradicional?
                  </span>
                  <span
                    className="material-symbols-outlined text-secondary transition-transform group-open:rotate-180"
                  >
                    expand_more
                  </span>
                </summary>
                <p
                  className="font-body-md text-body-md text-on-surface-variant pt-space-sm leading-relaxed"
                >
                  As vedações usinadas SKF são fabricadas a partir de tarugos poliméricos densos e homogêneos, livres das microbolhas e tensões residuais comuns na moldagem por injeção. Além disso, as arestas de corte usinadas por diamante são geometricamente perfeitas, sem a rebarba da linha de fechamento de molde que frequentemente causa vazamentos prematuros.
                </p>
              </details>
            </div>
          </div>
        </section>
        {/* CLIENT-SIDE SCRIPT FOR INTERACTION */}
        {" "}
      </main>
      <FooterDefault />
      <div
        className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2"
      >
        <a
          className="flex items-center gap-space-xs px-space-md py-space-sm rounded-full bg-secondary text-on-secondary shadow-lg hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed transition-all border border-emerald-glow/40 group"
          href="https://wa.me/5541996141352"
          rel="noopener noreferrer"
          target="_blank"
        >
          <span className="material-symbols-outlined text-[24px]">
            support_agent
          </span>
          <span className="font-headline-sm text-body-sm font-semibold pr-1">
            Suporte Técnico WhatsApp
          </span>
        </a>
      </div>
    </>
  );
}
