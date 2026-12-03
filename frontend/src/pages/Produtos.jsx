import { Link } from "react-router-dom";
import Header from "../components/Header";
import FooterDefault from "../components/FooterDefault";
import { useEffect, useRef, useState } from "react";
import usePageMeta from "../hooks/usePageMeta";

const CATEGORIAS = [
  { filter: "all", label: "Todos (6 Linhas)" },
  { filter: "retentores", label: "Retentores Industriais" },
  { filter: "gaxetas-hidraulicas", label: "Gaxetas Hidráulicas & Pneumáticas" },
  { filter: "gaxetas-especiais", label: "Gaxetas Especiais & Anéis Químicos" },
  { filter: "oring-backup", label: "Anéis O-Ring & Back-up Rings" },
  { filter: "usinadas-cnc", label: "Vedações Usinadas CNC (SKF Seal Jet)" },
  { filter: "raspadores-guias", label: "Raspadores & Fitas Guia" },
];
const PILL_BASE = "category-pill px-3 py-1.5 rounded font-label-code text-body-sm";
const PILL_ACTIVE = "active bg-primary-container text-white shadow-sm transition-all";
const PILL_IDLE = "bg-surface-slate text-on-surface-variant hover:bg-surface-container transition-all";

export default function Produtos() {
  usePageMeta("Vedações e Gaxetas Industriais", "bg-surface font-body-md text-on-surface antialiased");

  const [categoria, setCategoria] = useState("all");
  const [busca, setBusca] = useState("");
  const [composto, setComposto] = useState("all");
  const gridRef = useRef(null);

  // Mesmo critério do script original: filtra pelos dados do card (categoria + texto visível).
  useEffect(() => {
    const query = busca.toLowerCase().trim();
    const comp = composto.toLowerCase();
    gridRef.current?.querySelectorAll(".product-item").forEach((item) => {
      const text = item.innerText.toLowerCase();
      const ok =
        (categoria === "all" || item.dataset.category === categoria) &&
        (!query || text.includes(query)) &&
        (comp === "all" || text.includes(comp));
      item.style.display = ok ? "flex" : "none";
    });
  }, [categoria, busca, composto]);

  return (
    <>
      <div
        className="w-full bg-industrial-dark text-on-primary border-b border-white/10"
      ></div>
      <Header />
      <main
        className="w-full bg-surface min-h-[calc(100vh-20rem)]"
      >
        <div className="flex flex-col w-full">
          {/* Technical Header & Rapid Search Hub */}
          <section
            className="w-full bg-industrial-dark text-on-primary py-space-xl px-margin relative overflow-hidden"
          >
            {/* Laser-grid ambient detail */}
            <div
              className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px]"
            ></div>
            <div className="max-w-7xl mx-auto relative z-10 space-y-space-lg">
              <div
                className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md"
              >
                <div className="space-y-space-xs max-w-3xl">
                  <div
                    className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded bg-white/10 text-emerald-glow font-label-caps text-label-caps"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      verified
                    </span>
                    SISTEMAS HIDRÁULICOS, PNEUMÁTICOS E ROTATIVOS
                  </div>
                  <h1
                    className="font-headline-xl text-headline-xl text-white tracking-tight"
                  >
                    Catálogo Industrial de Vedações & Gaxetas de Alta Performance
                  </h1>
                  <p
                    className="font-body-lg text-body-lg text-on-primary/80 max-w-2xl"
                  >
                    Soluções para manutenção pesada, reposição direta de linhas fabris e usinagem CNC dimensional sob desenho. Selecione abaixo pelo perfil mecânico, composto elastomérico ou fluido de operação.
                  </p>
                </div>
                {/* Metric badges block */}
                <div
                  className="grid grid-cols-3 gap-space-sm bg-white/5 p-space-md rounded-xl backdrop-blur-sm"
                >
                  <div className="space-y-0.5">
                    <span
                      className="block font-label-caps text-label-caps text-on-primary/60"
                    >
                      PRESSÃO MÁX.
                    </span>
                    {" "}
                    <span
                      className="font-headline-md text-headline-md text-emerald-glow"
                    >
                      700 bar
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span
                      className="block font-label-caps text-label-caps text-on-primary/60"
                    >
                      TEMPERATURA
                    </span>
                    {" "}
                    <span className="font-headline-md text-headline-md text-white">
                      -50 a +260°C
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span
                      className="block font-label-caps text-label-caps text-on-primary/60"
                    >
                      TEMPO CNC
                    </span>
                    {" "}
                    <span
                      className="font-headline-md text-headline-md text-secondary-fixed"
                    >
                      Sob Minutos
                    </span>
                  </div>
                </div>
              </div>
              {/* Live Search & Filtering Panel */}
              <div
                className="bg-surface-card text-on-surface p-space-md rounded-xl shadow-xl space-y-space-md"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-space-sm">
                  {/* Search input */}
                  <div className="md:col-span-6 relative">
                    <label
                      className="block font-headline-sm text-body-sm text-primary-container mb-1"
                      htmlFor="catalog-search"
                    >
                      Busca Rápida de Perfil, Norma ou Código
                    </label>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[20px]"
                      >
                        search
                      </span>
                      <input
                        className="w-full h-11 pl-10 pr-4 bg-surface-slate rounded text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-card transition-all"
                        id="catalog-search"
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                        placeholder="Ex.: Retentor BABSL, Gaxeta Chevron, O-ring NBR 70, PTFE Bronze..."
                        type="text"
                       />
                    </div>
                  </div>
                  {/* Compound / Material Selector */}
                  <div className="md:col-span-3">
                    <label
                      className="block font-headline-sm text-body-sm text-primary-container mb-1"
                      htmlFor="compound-filter"
                    >
                      Elastômero / Polímero
                    </label>
                    <select
                      className="w-full h-11 px-3 bg-surface-slate rounded text-body-md text-on-surface focus:outline-none focus:bg-surface-card transition-all"
                      id="compound-filter"
                      value={composto}
                      onChange={(e) => setComposto(e.target.value)}
                    >
                      <option value="all">
                        Todos os Compostos
                      </option>
                      <option value="nbr">
                        NBR (Nitrílica 70/80 Shore)
                      </option>
                      <option value="fkm">
                        Viton® / FKM Fluorocarbono
                      </option>
                      <option value="ptfe">
                        PTFE Puro / Grafite / Bronze
                      </option>
                      <option value="pu">
                        Poliuretano Termoplástico (H-PU)
                      </option>
                      <option value="epdm">
                        EPDM Grau Alimentício/Sanitário
                      </option>
                      <option value="silicone">
                        Silicone VMQ Alta Temperatura
                      </option>
                      <option value="ffkm">
                        Kalrez® / FFKM Químico Extremo
                      </option>
                    </select>
                  </div>
                  {/* Quick Action / CAD upload trigger */}
                  <div className="md:col-span-3 flex items-end">
                    <Link
                      className="w-full h-11 inline-flex items-center justify-center gap-space-xs bg-primary-container text-white font-headline-sm text-body-sm rounded hover:bg-primary transition-colors shadow-sm"
                      data-path="solicitar-orcamento"
                      to="/orcamento"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        upload_file
                      </span>
                      <span>
                        Enviar Desenho Técnico
                      </span>
                    </Link>
                  </div>
                </div>
                {/* Technical Category Chips (Dynamic Switcher) */}
                <div
                  className="pt-space-xs flex flex-wrap items-center gap-space-xs"
                >
                  <span
                    className="font-label-caps text-label-caps text-on-surface-variant mr-1"
                  >
                    FAMÍLIA:
                  </span>
                  {CATEGORIAS.map((c) => (
                    <button
                      key={c.filter}
                      className={`${PILL_BASE} ${categoria === c.filter ? PILL_ACTIVE : PILL_IDLE}`}
                      data-filter={c.filter}
                      type="button"
                      onClick={() => setCategoria(c.filter)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
          {/* Technical Spec & Live Catalog Grid */}
          <section className="w-full py-space-2xl px-margin bg-surface">
            <div className="max-w-7xl mx-auto space-y-space-xl">
              {/* Section Intro / Context */}
              <div
                className="flex flex-col md:flex-row md:items-end justify-between gap-space-md"
              >
                <div>
                  <span
                    className="font-label-caps text-label-caps text-secondary font-bold"
                  >
                    ESPECIFICAÇÕES RIGOROSAS DIN / ISO / SAE
                  </span>
                  <h2
                    className="font-headline-lg text-headline-lg text-primary tracking-tight"
                  >
                    Sistemas de Vedação Industrial de Alta Confiabilidade
                  </h2>
                </div>
                <div
                  className="flex items-center gap-space-md text-on-surface-variant font-label-code text-body-sm"
                >
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-glow"></span>
                    Em Estoque
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-secondary-fixed-dim"></span>
                    Usinagem em 15 min
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-tertiary-fixed-dim"></span>
                    Certificado de Material Incluso
                  </span>
                </div>
              </div>
              {/* Main Products Technical Cards Grid */}
              <div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg"
                id="product-grid"
                ref={gridRef}
              >
                {/* CARD 1: Retentores Industriais */}
                <article
                  className="product-item flex flex-col bg-surface-card rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all group"
                  data-category="retentores"
                >
                  <div className="relative h-56 bg-surface-slate overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      data-alt="Industrial rotary shaft oil seals BA and BABSL cross section diagram macro photography on clean slate engineering background, matte finish, green precision ambient illumination, hyper-detailed mechanical parts"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuB4jEMSc5oKO25NPVrwP2LLzeMBIP06F3RP4VUvsDsnySeKhLc-fwdugqXiv2A2jvqtmvui9hadkvmqt7SAuq4JrPIawLjaavNkBL8p_7oNeyXE6j1wBUVr7ZBPo2_xVi6kvR4UeyTeQyNPxXLcb5a7YKiHQNEGUAaldTFIemT3Uwf0ZuVCGOtCg15TqQTPD6JVViyikHhVm-hEzLPn6LIycByh-gHvD940yNWKOYnJTlETIAuZIdxylA"
                     />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                      <span
                        className="px-2 py-0.5 rounded bg-primary-container text-white font-label-caps text-label-caps"
                      >
                        LINHA 01
                      </span>
                      <span
                        className="px-2 py-0.5 rounded bg-emerald-glow text-industrial-dark font-label-caps text-label-caps font-bold"
                      >
                        DIN 3760
                      </span>
                    </div>
                    <div
                      className="absolute bottom-3 right-3 bg-industrial-dark/90 text-white px-2.5 py-1 rounded font-label-code text-body-sm"
                    >
                      Pressão: até 10 bar (BABSL)
                    </div>
                  </div>
                  <div
                    className="p-space-lg flex-1 flex flex-col justify-between space-y-space-md"
                  >
                    <div className="space-y-space-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-label-caps text-label-caps text-secondary">
                          EIXOS ROTATIVOS E REDUTORES
                        </span>
                        <span
                          className="font-label-code text-body-sm text-on-surface-variant"
                        >
                          Código: RET-IND
                        </span>
                      </div>
                      <h3
                        className="font-headline-md text-headline-md text-on-surface"
                      >
                        Retentores Industriais de Precisão
                      </h3>
                      <p
                        className="font-body-md text-body-md text-on-surface-variant"
                      >
                        Desenvolvidos para motores elétricos, bombas centrífugas, redutores planetários e caixas de transmissão com lábio de vedação elastomérico energizado por mola de tração.
                      </p>
                    </div>
                    {/* Detailed Specifications List */}
                    <div
                      className="bg-surface-slate p-space-sm rounded space-y-1.5 font-label-code text-body-sm"
                    >
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Perfis Disponíveis:
                        </span>
                        <span className="font-semibold text-primary">
                          BA, B1, B2, BABSL, BAOF
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Materiais Elastoméricos:
                        </span>
                        <span className="font-semibold text-primary">
                          NBR 70/80, Viton® FKM, Silicone
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Velocidade Periférica:
                        </span>
                        <span className="font-semibold text-primary">
                          até 35 m/s
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Faixa Térmica:
                        </span>
                        <span className="font-semibold text-primary">
                          -40°C a +200°C
                        </span>
                      </div>
                    </div>
                    {/* Action Block */}
                    <div className="pt-space-xs flex items-center gap-space-xs">
                      <Link
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-11 bg-primary-container text-white font-headline-sm text-body-sm rounded hover:bg-primary transition-colors"
                        data-path="solicitar-orcamento"
                        to="/orcamento"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          request_quote
                        </span>
                        <span>
                          Cotar Dimensões
                        </span>
                      </Link>
                      <a
                        className="h-11 px-3 inline-flex items-center justify-center rounded bg-surface-container hover:bg-surface-container-high text-primary transition-colors"
                        href="https://wa.me/5541996141352?text=Olá,%20preciso%20de%20cotação%20para%20Retentores%20Industriais"
                        rel="noopener noreferrer"
                        target="_blank"
                        title="Suporte Técnico Imediato"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          chat
                        </span>
                      </a>
                    </div>
                  </div>
                </article>
                {/* CARD 2: Gaxetas Hidráulicas & Pneumáticas */}
                <article
                  className="product-item flex flex-col bg-surface-card rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all group"
                  data-category="gaxetas-hidraulicas"
                >
                  <div className="relative h-56 bg-surface-slate overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      data-alt="Hydraulic cylinder u-cup chevron seals pack on steel rod precision background, industrial high pressure seal components with sharp technical focus, studio lighting with green reflections"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDHy6TUsAG8omWzNPeueB03kEvsw5AW7BCzNPG0W_gzzHw-akXft2yAnI5wlQXTENoz_eZQKe2wwMpklWksYtpUwnyxQ_nKKn8PH0RV-Q_lQPt9Qy6OPCZueIabypcK3QlAsPfm-gl0yy0CP0nVOPDWUmSrkBSHXVkOYzejPdMioN3CGbVK4zX6uX-VRpBUoKDxf8GRgYG_jwW9P3EDQ6HgeG8QEEscBVz8p3_cU9e8bnt2mI2NqG8PpQ"
                     />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                      <span
                        className="px-2 py-0.5 rounded bg-primary-container text-white font-label-caps text-label-caps"
                      >
                        LINHA 02
                      </span>
                      <span
                        className="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-label-caps text-label-caps font-bold"
                      >
                        HEAVY DUTY
                      </span>
                    </div>
                    <div
                      className="absolute bottom-3 right-3 bg-industrial-dark/90 text-white px-2.5 py-1 rounded font-label-code text-body-sm"
                    >
                      Pressão: até 700 bar
                    </div>
                  </div>
                  <div
                    className="p-space-lg flex-1 flex flex-col justify-between space-y-space-md"
                  >
                    <div className="space-y-space-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-label-caps text-label-caps text-secondary">
                          CILINDROS PESADOS & PRENSAS
                        </span>
                        <span
                          className="font-label-code text-body-sm text-on-surface-variant"
                        >
                          Código: GAX-HP
                        </span>
                      </div>
                      <h3
                        className="font-headline-md text-headline-md text-on-surface"
                      >
                        Gaxetas Hidráulicas & Pneumáticas
                      </h3>
                      <p
                        className="font-body-md text-body-md text-on-surface-variant"
                      >
                        Vedações de êmbolo e haste com lábios simétricos e assimétricos, projetadas para resistir a picos intensos de pressão, choques mecânicos e atrito dinâmico contínuo.
                      </p>
                    </div>
                    {/* Detailed Specifications List */}
                    <div
                      className="bg-surface-slate p-space-sm rounded space-y-1.5 font-label-code text-body-sm"
                    >
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Configurações:
                        </span>
                        <span className="font-semibold text-primary">
                          U-Cup, Chevron Multianéis, Compacta
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Compostos:
                        </span>
                        <span className="font-semibold text-primary">
                          Poliuretano TPU 95, NBR + Lona, Viton
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Velocidade Máxima:
                        </span>
                        <span className="font-semibold text-primary">
                          1.0 m/s (TPU) | 0.5 m/s (Lona)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Aplicações Típicas:
                        </span>
                        <span className="font-semibold text-primary">
                          Prensas, Britadores, Mineração
                        </span>
                      </div>
                    </div>
                    {/* Action Block */}
                    <div className="pt-space-xs flex items-center gap-space-xs">
                      <Link
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-11 bg-primary-container text-white font-headline-sm text-body-sm rounded hover:bg-primary transition-colors"
                        data-path="solicitar-orcamento"
                        to="/orcamento"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          request_quote
                        </span>
                        <span>
                          Cotar Gaxetas
                        </span>
                      </Link>
                      <a
                        className="h-11 px-3 inline-flex items-center justify-center rounded bg-surface-container hover:bg-surface-container-high text-primary transition-colors"
                        href="https://wa.me/5541996141352?text=Olá,%20gostaria%20de%20orçamento%20para%20Gaxetas%20Hidráulicas"
                        rel="noopener noreferrer"
                        target="_blank"
                        title="Suporte Técnico Imediato"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          chat
                        </span>
                      </a>
                    </div>
                  </div>
                </article>
                {/* CARD 3: Gaxetas Especiais & Anéis Químicos */}
                <article
                  className="product-item flex flex-col bg-surface-card rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all group"
                  data-category="gaxetas-especiais"
                >
                  <div className="relative h-56 bg-surface-slate overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      data-alt="High performance PTFE seals, carbon filled machined gasket rings, Kalrez components for chemical industry, pristine technical industrial showcase"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDANcq2-rkrjzbmCPW5qznM5D0mYDU1UNl4A_4Jq-TSJNyu50GXCw-F0lJoSR2PF1m3u8MiifF1gwORJZ1h0JEPV1PJ0G3zbItQ5B7jkN0nZZQmd-OL3PehYEesSGpiaXk4SX_FgyXhgSOjVkP-sEtOYVNR0gUW3bvqo0htxsKzeoK0oq-Aji-PxcnPUOlsKW6ZR5r1YrwoAYOkOw7-fiMhJhM3pkU4VxLkQWxEYVdh9EuILCvL4o9BNw"
                     />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                      <span
                        className="px-2 py-0.5 rounded bg-primary-container text-white font-label-caps text-label-caps"
                      >
                        LINHA 03
                      </span>
                      <span
                        className="px-2 py-0.5 rounded bg-urgent-red text-white font-label-caps text-label-caps font-bold"
                      >
                        FLUIDOS CORROSIVOS
                      </span>
                    </div>
                    <div
                      className="absolute bottom-3 right-3 bg-industrial-dark/90 text-white px-2.5 py-1 rounded font-label-code text-body-sm"
                    >
                      Temp: -50°C a +260°C
                    </div>
                  </div>
                  <div
                    className="p-space-lg flex-1 flex flex-col justify-between space-y-space-md"
                  >
                    <div className="space-y-space-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-label-caps text-label-caps text-secondary">
                          INDÚSTRIA QUÍMICA & ÓLEO & GÁS
                        </span>
                        <span
                          className="font-label-code text-body-sm text-on-surface-variant"
                        >
                          Código: GAX-ESP
                        </span>
                      </div>
                      <h3
                        className="font-headline-md text-headline-md text-on-surface"
                      >
                        Gaxetas Especiais & Anéis Químicos
                      </h3>
                      <p
                        className="font-body-md text-body-md text-on-surface-variant"
                      >
                        Soluções de engenharia avançada desenvolvidas para ambientes com ácidos, vapor superaquecido, solventes clorados, bases concentradas e temperaturas críticas.
                      </p>
                    </div>
                    {/* Detailed Specifications List */}
                    <div
                      className="bg-surface-slate p-space-sm rounded space-y-1.5 font-label-code text-body-sm"
                    >
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Materiais Especiais:
                        </span>
                        <span className="font-semibold text-primary">
                          PTFE Virgem, Grafite, Bronze, Kalrez®
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Inércia Química:
                        </span>
                        <span className="font-semibold text-primary">
                          Compatível pH 0 a 14
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Coeficiente de Atrito:
                        </span>
                        <span className="font-semibold text-primary">
                          0.04 (Autolubrificante)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Conformidade:
                        </span>
                        <span className="font-semibold text-primary">
                          FDA 21 CFR / NACE MR0175
                        </span>
                      </div>
                    </div>
                    {/* Action Block */}
                    <div className="pt-space-xs flex items-center gap-space-xs">
                      <Link
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-11 bg-primary-container text-white font-headline-sm text-body-sm rounded hover:bg-primary transition-colors"
                        data-path="solicitar-orcamento"
                        to="/orcamento"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          request_quote
                        </span>
                        <span>
                          Análise de Fluido
                        </span>
                      </Link>
                      <a
                        className="h-11 px-3 inline-flex items-center justify-center rounded bg-surface-container hover:bg-surface-container-high text-primary transition-colors"
                        href="https://wa.me/5541996141352?text=Olá,%20preciso%20de%20Gaxetas%20Especiais%20para%20produtos%20químicos"
                        rel="noopener noreferrer"
                        target="_blank"
                        title="Suporte Técnico Imediato"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          chat
                        </span>
                      </a>
                    </div>
                  </div>
                </article>
                {/* CARD 4: Anéis O-Ring & Back-up Rings */}
                <article
                  className="product-item flex flex-col bg-surface-card rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all group"
                  data-category="oring-backup"
                >
                  <div className="relative h-56 bg-surface-slate overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      data-alt="Assortment of black NBR, brown Viton and translucent silicone O-rings with back-up spiral rings neatly arranged on industrial measurement caliper blueprint"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBEymQ09kpkD6VCawJXVPuG_rKHRg-8CBYK6nTQl9XVuWBa6U963fWWRxTtiH3dQTt52tlGDp_B25dEl_fn0LRBrQr9DPAxnTrAI4P2x23oVtvWb2ctQYnvCKcPBHUYrvvvCConb0uKomst_Q7UzlIIpIoZWNcsEoucGyxBS4XKwbBxFzSxM9P0O0sCYBguZHKJqi41JeBbrkQ95_Ngm5oowZYsH5aQpuz0j3hWCTri-Y2QrGN3Z8J30w"
                     />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                      <span
                        className="px-2 py-0.5 rounded bg-primary-container text-white font-label-caps text-label-caps"
                      >
                        LINHA 04
                      </span>
                      <span
                        className="px-2 py-0.5 rounded bg-surface-container-high text-primary font-label-caps text-label-caps font-bold"
                      >
                        AS-568 / MÉTRICO
                      </span>
                    </div>
                    <div
                      className="absolute bottom-3 right-3 bg-industrial-dark/90 text-white px-2.5 py-1 rounded font-label-code text-body-sm"
                    >
                      Estoque Pronta Entrega
                    </div>
                  </div>
                  <div
                    className="p-space-lg flex-1 flex flex-col justify-between space-y-space-md"
                  >
                    <div className="space-y-space-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-label-caps text-label-caps text-secondary">
                          VEDAÇÃO ESTÁTICA & QUASE-ESTÁTICA
                        </span>
                        <span
                          className="font-label-code text-body-sm text-on-surface-variant"
                        >
                          Código: ORING-BK
                        </span>
                      </div>
                      <h3
                        className="font-headline-md text-headline-md text-on-surface"
                      >
                        Anéis O-Ring & Back-up Rings
                      </h3>
                      <p
                        className="font-body-md text-body-md text-on-surface-variant"
                      >
                        Normas internacionais em polegadas (AS-568, BS 1806) e milimétricas (DIN 3771). Acompanhados de anéis antiextrusão para altas pressões com folgas diametrais elevadas.
                      </p>
                    </div>
                    {/* Detailed Specifications List */}
                    <div
                      className="bg-surface-slate p-space-sm rounded space-y-1.5 font-label-code text-body-sm"
                    >
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Elastômeros:
                        </span>
                        <span className="font-semibold text-primary">
                          NBR 70/90, Viton® FKM, EPDM, Silicone
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Back-up Rings:
                        </span>
                        <span className="font-semibold text-primary">
                          PTFE Virgem (Espiral, Côncavo, Sólido)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Dureza Shore A:
                        </span>
                        <span className="font-semibold text-primary">
                          60 a 95 Shore A
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Disponibilidade:
                        </span>
                        <span className="font-semibold text-primary">
                          +8.500 medidas em catálogo
                        </span>
                      </div>
                    </div>
                    {/* Action Block */}
                    <div className="pt-space-xs flex items-center gap-space-xs">
                      <Link
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-11 bg-primary-container text-white font-headline-sm text-body-sm rounded hover:bg-primary transition-colors"
                        data-path="solicitar-orcamento"
                        to="/orcamento"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          request_quote
                        </span>
                        <span>
                          Tabela AS-568
                        </span>
                      </Link>
                      <a
                        className="h-11 px-3 inline-flex items-center justify-center rounded bg-surface-container hover:bg-surface-container-high text-primary transition-colors"
                        href="https://wa.me/5541996141352?text=Olá,%20preciso%20consultar%20medidas%20de%20O-Rings"
                        rel="noopener noreferrer"
                        target="_blank"
                        title="Suporte Técnico Imediato"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          chat
                        </span>
                      </a>
                    </div>
                  </div>
                </article>
                {/* CARD 5: Vedações Usinadas CNC SKF SEAL JET */}
                <article
                  className="product-item flex flex-col bg-surface-card rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all group"
                  data-category="usinadas-cnc"
                >
                  <div className="relative h-56 bg-surface-slate overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      data-alt="High precision CNC lathe manufacturing custom polymer seal with fine shavings, green industrial lubricant fluid, machining customized seal jet components"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDL4TcjHAmr0wgFwao5p3HROZbCKrqmErp1V0dW4kTv23p4uZL9nJwU6PB24yYZ2wy9oyLgYX1ekcZvbeDWL7071psWokkbK7t9OwZA5zM9lImPAk30X4DeWMPAk0N565tXF5fKwIob6VigfPCq4WiytQIaswnyEzJsoR0Ysu0NK0aChoIO2zRw0iDiM8z5oPzhFgne_96CSuXnHawwKvK2QSGCP19dn3kLWxhrSMtvyn51-kLrKOIg1Q"
                     />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                      <span
                        className="px-2 py-0.5 rounded bg-primary-container text-white font-label-caps text-label-caps"
                      >
                        LINHA 05
                      </span>
                      <span
                        className="px-2 py-0.5 rounded bg-emerald-glow text-industrial-dark font-label-caps text-label-caps font-bold"
                      >
                        SKF SEAL JET
                      </span>
                    </div>
                    <div
                      className="absolute bottom-3 right-3 bg-industrial-dark/90 text-white px-2.5 py-1 rounded font-label-code text-body-sm"
                    >
                      Fabricação: Em Minutos
                    </div>
                  </div>
                  <div
                    className="p-space-lg flex-1 flex flex-col justify-between space-y-space-md"
                  >
                    <div className="space-y-space-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-label-caps text-label-caps text-secondary">
                          USINAGEM SOB MEDIDA CNC
                        </span>
                        <span
                          className="font-label-code text-body-sm text-on-surface-variant"
                        >
                          Código: CNC-SKF
                        </span>
                      </div>
                      <h3
                        className="font-headline-md text-headline-md text-on-surface"
                      >
                        Vedações Usinadas CNC Express
                      </h3>
                      <p
                        className="font-body-md text-body-md text-on-surface-variant"
                      >
                        Tecnologia proprietária que dispensa moldes caros. Produção imediata de perfis sob amostra desgastada ou desenho dimensional para cilindros especiais e importados.
                      </p>
                    </div>
                    {/* Detailed Specifications List */}
                    <div
                      className="bg-surface-slate p-space-sm rounded space-y-1.5 font-label-code text-body-sm"
                    >
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Diâmetro de Usinagem:
                        </span>
                        <span className="font-semibold text-primary">
                          Ø 4mm até Ø 600mm
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Materiais Certificados:
                        </span>
                        <span className="font-semibold text-primary">
                          ECOPUR, H-PU, X-ECOPUR, POM, PTFE
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Tolerância Dimensional:
                        </span>
                        <span className="font-semibold text-primary">
                          Grau ISO IT8 / IT9
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Prazo de Envio:
                        </span>
                        <span className="font-semibold text-primary">
                          Despacho no mesmo dia
                        </span>
                      </div>
                    </div>
                    {/* Action Block */}
                    <div className="pt-space-xs flex items-center gap-space-xs">
                      <Link
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-11 bg-secondary text-on-secondary font-headline-sm text-body-sm rounded hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed transition-colors font-semibold"
                        data-path="solicitar-orcamento"
                        to="/orcamento"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          precision_manufacturing
                        </span>
                        <span>
                          Fabricar Peça CNC
                        </span>
                      </Link>
                      <a
                        className="h-11 px-3 inline-flex items-center justify-center rounded bg-surface-container hover:bg-surface-container-high text-primary transition-colors"
                        href="https://wa.me/5541996141352?text=Olá,%20preciso%20de%20usinagem%20expressa%20SKF%20Seal%20Jet"
                        rel="noopener noreferrer"
                        target="_blank"
                        title="Suporte Técnico Imediato"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          chat
                        </span>
                      </a>
                    </div>
                  </div>
                </article>
                {/* CARD 6: Raspadores e Fitas Guia */}
                <article
                  className="product-item flex flex-col bg-surface-card rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all group"
                  data-category="raspadores-guias"
                >
                  <div className="relative h-56 bg-surface-slate overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      data-alt="Industrial metal-cased polyurethane rod wiper seal and turquoise wear guide strip on hydraulic chrome plated piston rod"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDYZlbWGbpHXYnQdgeu4ZQlJ6Fx28Lt6MfL9QHf9HaPfsiP2I0fKHG8Ri3CFOI92y2E8FLLnfWV2qQfwOzgCfgQ5b9M9Sl_pVRzO-BKeOij2ld8K_fKoE8JdLblfB1o3zYcGXCcmSCEVsuBGSdJnE939CzW5C2a-knAIS0Apg10t8qPuY0ekjpnI_iK007FoPe2LuKDhWkHMvPQHkMJ1E5oKd3r6I-_gIpg2YV0k1lZke0rTDQd66Y8IA"
                     />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                      <span
                        className="px-2 py-0.5 rounded bg-primary-container text-white font-label-caps text-label-caps"
                      >
                        LINHA 06
                      </span>
                      <span
                        className="px-2 py-0.5 rounded bg-outline-variant text-on-surface font-label-caps text-label-caps font-bold"
                      >
                        PROTEÇÃO DE HASTE
                      </span>
                    </div>
                    <div
                      className="absolute bottom-3 right-3 bg-industrial-dark/90 text-white px-2.5 py-1 rounded font-label-code text-body-sm"
                    >
                      Carga Guia: até 280 N/mm²
                    </div>
                  </div>
                  <div
                    className="p-space-lg flex-1 flex flex-col justify-between space-y-space-md"
                  >
                    <div className="space-y-space-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-label-caps text-label-caps text-secondary">
                          PROTEÇÃO CONTRA CONTAMINANTES
                        </span>
                        <span
                          className="font-label-code text-body-sm text-on-surface-variant"
                        >
                          Código: GUI-RASP
                        </span>
                      </div>
                      <h3
                        className="font-headline-md text-headline-md text-on-surface"
                      >
                        Raspadores de Haste & Fitas Guia
                      </h3>
                      <p
                        className="font-body-md text-body-md text-on-surface-variant"
                      >
                        Barreira mecânica contra poeira abrasiva, cascalho, resíduos químicos e umidade externa. Fitas de desgaste evitam o contato metal-metal em êmbolos e cabeçotes.
                      </p>
                    </div>
                    {/* Detailed Specifications List */}
                    <div
                      className="bg-surface-slate p-space-sm rounded space-y-1.5 font-label-code text-body-sm"
                    >
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Modelos de Raspador:
                        </span>
                        <span className="font-semibold text-primary">
                          Lábio PU, Carcaça Metálica, Duplo Lábio
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Fitas Guia:
                        </span>
                        <span className="font-semibold text-primary">
                          PTFE + Bronze, Resina Fenólica reforçada
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Absorção de Umidade:
                        </span>
                        <span className="font-semibold text-primary">
                          {"<"} 0.1% (estabilidade geométrica)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">
                          Fornecimento:
                        </span>
                        <span className="font-semibold text-primary">
                          Em rolo ou cortado sob medida exata
                        </span>
                      </div>
                    </div>
                    {/* Action Block */}
                    <div className="pt-space-xs flex items-center gap-space-xs">
                      <Link
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-11 bg-primary-container text-white font-headline-sm text-body-sm rounded hover:bg-primary transition-colors"
                        data-path="solicitar-orcamento"
                        to="/orcamento"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          request_quote
                        </span>
                        <span>
                          Cotar Linha Guia
                        </span>
                      </Link>
                      <a
                        className="h-11 px-3 inline-flex items-center justify-center rounded bg-surface-container hover:bg-surface-container-high text-primary transition-colors"
                        href="https://wa.me/5541996141352?text=Olá,%20preciso%20de%20Raspadores%20e%20Fitas%20Guia"
                        rel="noopener noreferrer"
                        target="_blank"
                        title="Suporte Técnico Imediato"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          chat
                        </span>
                      </a>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </section>
          {/* Polymer & Elastomer Compatibility Engineering Table */}
          <section className="w-full py-space-2xl px-margin bg-surface-slate">
            <div className="max-w-7xl mx-auto space-y-space-lg">
              <div
                className="flex flex-col md:flex-row md:items-end justify-between gap-space-md"
              >
                <div className="space-y-space-xs max-w-2xl">
                  <div
                    className="inline-flex items-center gap-space-xs px-2.5 py-0.5 rounded bg-primary-container/10 text-primary font-label-caps text-label-caps"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      science
                    </span>
                    ENGENHARIA DE MATERIAIS
                  </div>
                  <h2
                    className="font-headline-lg text-headline-lg text-on-surface"
                  >
                    Guia Rápido de Compatibilidade de Polímeros & Elastômeros
                  </h2>
                  <p
                    className="font-body-md text-body-md text-on-surface-variant"
                  >
                    Matriz de decisão técnica para dimensionamento seguro de vedações frente a temperaturas limites, agressividade química e pressões operacionais.
                  </p>
                </div>
                <Link
                  className="inline-flex items-center gap-space-xs text-secondary font-headline-sm text-body-sm font-semibold hover:underline"
                  data-path="solicitar-orcamento"
                  to="/orcamento"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    help_center
                  </span>
                  <span>
                    Consultar Engenheiro de Aplicação
                  </span>
                </Link>
              </div>
              {/* Mechanical Specification Table Card */}
              <div
                className="bg-surface-card rounded-xl shadow-md overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table
                    className="w-full text-left font-body-sm text-body-sm border-collapse"
                  >
                    <thead>
                      <tr
                        className="bg-surface-slate text-primary-container font-headline-sm text-body-sm"
                      >
                        <th className="p-space-md">
                          Composto / Elastômero
                        </th>
                        <th className="p-space-md">
                          Faixa de Temperatura
                        </th>
                        <th className="p-space-md">
                          Resistência Química Principal
                        </th>
                        <th className="p-space-md">
                          Fluidos NÃO Recomendados
                        </th>
                        <th className="p-space-md text-right">
                          Pressão Típica Suportada
                        </th>
                        <th className="p-space-md text-center">
                          Status Interno
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle font-label-code">
                      {/* NBR Row */}
                      <tr className="hover:bg-surface-slate/60 transition-colors">
                        <td className="p-space-md">
                          <div className="font-headline-sm text-body-sm text-on-surface">
                            NBR (Borracha Nitrílica)
                          </div>
                          <span
                            className="font-label-caps text-[0.65rem] text-on-surface-variant"
                          >
                            70 / 80 / 90 Shore A
                          </span>
                        </td>
                        <td className="p-space-md text-on-surface">
                          -30°C a +100°C
                        </td>
                        <td className="p-space-md text-on-surface">
                          Óleos minerais, graxas, água até 80°C, GLP
                        </td>
                        <td className="p-space-md text-urgent-red">
                          Fluidos de freio (glicol), ozônio, cetonas
                        </td>
                        <td className="p-space-md text-right font-semibold text-primary">
                          Até 400 bar (c/ backup)
                        </td>
                        <td className="p-space-md text-center">
                          <span
                            className="inline-block px-2 py-0.5 rounded bg-primary-container/10 text-primary text-[0.7rem] font-bold"
                          >
                            Estoque Imediato
                          </span>
                        </td>
                      </tr>
                      {/* Viton / FKM Row */}
                      <tr
                        className="bg-surface-slate/30 hover:bg-surface-slate/60 transition-colors"
                      >
                        <td className="p-space-md">
                          <div className="font-headline-sm text-body-sm text-on-surface">
                            Viton® (FKM Fluorocarbono)
                          </div>
                          <span
                            className="font-label-caps text-[0.65rem] text-on-surface-variant"
                          >
                            75 / 80 / 90 Shore A
                          </span>
                        </td>
                        <td className="p-space-md text-on-surface">
                          -20°C a +200°C
                        </td>
                        <td className="p-space-md text-on-surface">
                          Combustíveis, hidrocarbonetos aromáticos, vácuo alto
                        </td>
                        <td className="p-space-md text-urgent-red">
                          Amônia anidra, vapor acima de 150°C, ésteres
                        </td>
                        <td className="p-space-md text-right font-semibold text-primary">
                          Até 450 bar
                        </td>
                        <td className="p-space-md text-center">
                          <span
                            className="inline-block px-2 py-0.5 rounded bg-primary-container/10 text-primary text-[0.7rem] font-bold"
                          >
                            Estoque Imediato
                          </span>
                        </td>
                      </tr>
                      {/* PTFE Composto Row */}
                      <tr className="hover:bg-surface-slate/60 transition-colors">
                        <td className="p-space-md">
                          <div className="font-headline-sm text-body-sm text-on-surface">
                            PTFE + 15% Bronze / Carbono
                          </div>
                          <span
                            className="font-label-caps text-[0.65rem] text-on-surface-variant"
                          >
                            Autolubrificante
                          </span>
                        </td>
                        <td className="p-space-md text-on-surface">
                          -200°C a +260°C
                        </td>
                        <td className="p-space-md text-on-surface">
                          Inerte a quase todos os agentes químicos industriais
                        </td>
                        <td className="p-space-md text-urgent-red">
                          Metais alcalinos fundidos, flúor elementar gasoso
                        </td>
                        <td
                          className="p-space-md text-right font-semibold text-emerald-glow"
                        >
                          Até 700 bar
                        </td>
                        <td className="p-space-md text-center">
                          <span
                            className="inline-block px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed text-[0.7rem] font-bold"
                          >
                            Usinagem Express
                          </span>
                        </td>
                      </tr>
                      {/* Poliuretano H-PU Row */}
                      <tr
                        className="bg-surface-slate/30 hover:bg-surface-slate/60 transition-colors"
                      >
                        <td className="p-space-md">
                          <div className="font-headline-sm text-body-sm text-on-surface">
                            Poliuretano Hidráulico (H-PU)
                          </div>
                          <span
                            className="font-label-caps text-[0.65rem] text-on-surface-variant"
                          >
                            95 Shore A / SKF ECOPUR
                          </span>
                        </td>
                        <td className="p-space-md text-on-surface">
                          -30°C a +115°C
                        </td>
                        <td className="p-space-md text-on-surface">
                          Resistência extrema à abrasão, corte e extrusão mecânica
                        </td>
                        <td className="p-space-md text-urgent-red">
                          Ácidos concentrados, solventes puros
                        </td>
                        <td
                          className="p-space-md text-right font-semibold text-emerald-glow"
                        >
                          Até 600 bar
                        </td>
                        <td className="p-space-md text-center">
                          <span
                            className="inline-block px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed text-[0.7rem] font-bold"
                          >
                            Usinagem Express
                          </span>
                        </td>
                      </tr>
                      {/* EPDM Sanitário Row */}
                      <tr className="hover:bg-surface-slate/60 transition-colors">
                        <td className="p-space-md">
                          <div className="font-headline-sm text-body-sm text-on-surface">
                            EPDM Sanitário / Alimentício
                          </div>
                          <span
                            className="font-label-caps text-[0.65rem] text-on-surface-variant"
                          >
                            FDA Compliant
                          </span>
                        </td>
                        <td className="p-space-md text-on-surface">
                          -45°C a +150°C
                        </td>
                        <td className="p-space-md text-on-surface">
                          Vapor d'água, sistemas CIP/SIP, fluidos sanitários
                        </td>
                        <td className="p-space-md text-urgent-red">
                          Óleos minerais, graxas fósseis, querosene
                        </td>
                        <td className="p-space-md text-right font-semibold text-primary">
                          Até 250 bar
                        </td>
                        <td className="p-space-md text-center">
                          <span
                            className="inline-block px-2 py-0.5 rounded bg-primary-container/10 text-primary text-[0.7rem] font-bold"
                          >
                            Estoque Imediato
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
          {/* Technical Custom Engineering Banner / Call to Action */}
          <section
            className="w-full py-space-2xl px-margin bg-primary-container text-white relative overflow-hidden"
          >
            <div
              className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center relative z-10"
            >
              <div className="lg:col-span-8 space-y-space-md">
                <div
                  className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded bg-white/10 text-emerald-glow font-label-caps text-label-caps"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    build_circle
                  </span>
                  NÃO ENCONTROU O PERFIL OU A MEDIDA EXATA?
                </div>
                <h2
                  className="font-headline-xl text-headline-xl text-white tracking-tight"
                >
                  Desenvolvemos Vedações Sob Medida, Desenho 2D/3D ou Amostra Desgastada
                </h2>
                <p
                  className="font-body-lg text-body-lg text-white/80 max-w-3xl"
                >
                  Nossa bancada de engenharia em nossa sede dispõe de paquímetros digitais micrométricos e sistema CAD/CAM integrado à máquina SKF Seal Jet. Traga a sua gaxeta gasta ou retentor danificado para replicação precisa no mesmo dia.
                </p>
                <div
                  className="grid grid-cols-1 sm:grid-cols-3 gap-space-md pt-space-xs"
                >
                  <div className="flex items-center gap-space-xs">
                    <span
                      className="material-symbols-outlined text-secondary-fixed text-[24px]"
                    >
                      verified_user
                    </span>
                    <span className="font-label-code text-body-sm text-white/90">
                      Garantia Dimensional Estrita
                    </span>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    <span
                      className="material-symbols-outlined text-secondary-fixed text-[24px]"
                    >
                      local_shipping
                    </span>
                    <span className="font-label-code text-body-sm text-white/90">
                      Despacho para Todo o Brasil
                    </span>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    <span
                      className="material-symbols-outlined text-secondary-fixed text-[24px]"
                    >
                      contact_support
                    </span>
                    <span className="font-label-code text-body-sm text-white/90">
                      Atendimento Técnico
                    </span>
                  </div>
                </div>
              </div>
              <div
                className="lg:col-span-4 bg-industrial-dark p-space-lg rounded-xl space-y-space-md shadow-2xl"
              >
                <div className="space-y-space-xs">
                  <h3 className="font-headline-md text-headline-md text-white">
                    Canal Direto de Cotação
                  </h3>
                  <p className="font-body-sm text-body-sm text-white/70">
                    Resposta de viabilidade técnica em até 30 minutos úteis.
                  </p>
                </div>
                <div className="space-y-space-xs">
                  <Link
                    className="w-full h-12 inline-flex items-center justify-center gap-space-xs bg-secondary text-on-secondary font-headline-sm text-body-sm font-semibold rounded hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed transition-colors shadow-md"
                    data-path="solicitar-orcamento"
                    to="/orcamento"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      request_quote
                    </span>
                    <span>
                      Solicitar Orçamento Formal
                    </span>
                  </Link>
                  {" "}
                  <a
                    className="w-full h-12 inline-flex items-center justify-center gap-space-xs bg-white/10 text-white font-headline-sm text-body-sm font-semibold rounded hover:bg-white/20 transition-colors"
                    href="https://wa.me/5541996141352?text=Olá,%20tenho%20um%20desenho%20técnico%20para%20cotação%20imediata"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <span
                      className="material-symbols-outlined text-emerald-glow text-[20px]"
                    >
                      chat
                    </span>
                    <span>
                      Enviar WhatsApp: (00) 00000-0000
                    </span>
                  </a>
                </div>
                <div
                  className="pt-space-xs border-t border-white/10 text-center font-label-code text-[0.75rem] text-white/60"
                >
                  Atendimento PABX:{" "}
                  <a
                    className="text-emerald-glow hover:underline"
                    href="tel:0000000000"
                  >
                    (00) 0000-0000
                  </a>
                </div>
              </div>
            </div>
          </section>
          {/* Interactive Client-side Script for Filtering and Search */}
        </div>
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
