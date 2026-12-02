import { Link } from "react-router-dom";
import Header from "../components/Header";
import FooterDefault from "../components/FooterDefault";
import usePageMeta from "../hooks/usePageMeta";

export default function Sobre() {
  usePageMeta("Vedações e Gaxetas Industriais", "bg-surface font-body-md text-on-surface antialiased");

  return (
    <>
      <div
        className="w-full bg-industrial-dark text-on-primary border-b border-white/10"
      ></div>
      <Header />
      <main
        className="w-full bg-surface min-h-[calc(100vh-20rem)] pt-20"
      >
        <div className="flex flex-col w-full">
          {/* Top Hero Header with Technical Breadcrumb & Industrial Scrim */}
          <section
            className="relative w-full bg-industrial-dark text-on-primary overflow-hidden -mt-20 pt-32 pb-20 lg:pb-28"
          >
            {/* Fine laser-green matrix background grid (CSS gradient) */}
            <div
              className="absolute inset-0 opacity-15 pointer-events-none [background-image:linear-gradient(to_right,rgba(16,185,129,0.15)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.15)_1px,transparent_1px)] [background-size:48px_48px]"
            ></div>
            <div className="relative max-w-7xl mx-auto px-margin">
              {/* Breadcrumb Bar */}
              <nav
                className="flex items-center gap-space-xs font-label-caps text-label-caps text-tertiary-fixed mb-6 tracking-widest uppercase"
              >
                <Link
                  className="hover:text-emerald-glow transition-colors"
                  data-path="home"
                  to="/"
                >
                  Home
                </Link>
                <span
                  className="material-symbols-outlined text-[14px] text-outline"
                >
                  chevron_right
                </span>
                <span className="text-on-primary">
                  Institucional
                </span>
                <span
                  className="material-symbols-outlined text-[14px] text-outline"
                >
                  chevron_right
                </span>
                <span className="text-emerald-glow">
                  Sobre a Empresa
                </span>
              </nav>
              <div
                className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-end"
              >
                <div className="lg:col-span-8 space-y-space-md">
                  <div
                    className="inline-flex items-center gap-2 px-3 py-1 rounded bg-primary-container/80 text-emerald-glow text-label-caps tracking-widest uppercase font-semibold"
                  >
                    <span
                      className="h-2 w-2 rounded-full bg-emerald-glow animate-pulse"
                    ></span>
                    Engenharia de Vedações & Usinagem de Precisão
                  </div>
                  <h1
                    className="font-display-hero text-display-hero leading-tight text-white tracking-tight"
                  >
                    Engenharia, Tradição e Excelência em Soluções de Vedação Industrial.
                  </h1>
                  <p
                    className="font-body-lg text-body-lg text-on-primary/80 max-w-2xl leading-relaxed"
                  >
                    Com mais de 15 anos de pioneirismo técnico, atuamos a partir de nossa sede fabril própria no polo industrial de Cidade - UF, fornecendo confiabilidade crítica e componentes de alta performance para indústrias em todo o território nacional.
                  </p>
                </div>
                {/* Quick Spec Badge Box */}
                <div
                  className="lg:col-span-4 bg-primary-container/60 backdrop-blur-md p-6 rounded-xl space-y-4 shadow-xl"
                >
                  <div className="flex items-center justify-between pb-3">
                    <span
                      className="font-label-caps text-label-caps text-tertiary-fixed uppercase"
                    >
                      Polo Industrial
                    </span>
                    <span className="font-label-code text-body-sm text-emerald-glow">
                      Cidade/UF
                    </span>
                  </div>
                  <div
                    className="space-y-2 text-body-sm text-on-primary/90 font-body-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[18px]"
                      >
                        verified
                      </span>
                      <span>
                        Parceria Tecnológica SKF Seal Jet
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[18px]"
                      >
                        precision_manufacturing
                      </span>
                      <span>
                        Usinagem em minutos sem custo de molde
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[18px]"
                      >
                        local_shipping
                      </span>
                      <span>
                        Logística Expressa para Todo o Brasil
                      </span>
                    </div>
                  </div>
                  <div className="pt-2">
                    <a
                      className="inline-flex items-center gap-2 text-body-sm font-headline-sm font-semibold text-emerald-glow hover:underline"
                      href="#parque-tecnologico"
                    >
                      <span>
                        Conhecer Estrutura Operacional
                      </span>
                      <span className="material-symbols-outlined text-[16px]">
                        arrow_forward
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* Unidade Industrial & Metrics Showcase */}
          <section
            className="relative w-full max-w-7xl mx-auto px-margin -mt-10 lg:-mt-14 z-10 mb-20"
          >
            <div
              className="bg-surface-card rounded-xl shadow-xl overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Photo of Headquarters / Industrial Facade */}
                <div
                  className="lg:col-span-7 relative min-h-[360px] lg:min-h-[460px] overflow-hidden group"
                >
                  <img
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    data-alt="Modern high-tech industrial manufacturing facade and corporate headquarters in an industrial district, crisp daylight, architectural photography, steel and architectural glass, dark green and metallic corporate accents, corporate signage and logistic delivery bays."
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAHHt0S73NCloeO1TAFWAVOREMhQwI9QXPyItNrkuSCGZo_cK-1BY_yn-Zn040_AsjpJ85mrdhaKjRgi9AbMdb1Tf_4Bo5pGUt3lHhGPyQ0cgujtVBBRuRQb0CNULRHLmph9uh_e-_GcDciUCH0Aw283t3lr9xy6OsJSMVfDHOO4Drz0e76FUTyH0o7nBr4rB-gcgZueEHajcympENSNwLK732-rssTirhTyGR-sWopRTuvlGiX7f8lGm_r_0yT9o5cVw2huSywZYm48gc"
                   />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-industrial-dark/80 via-transparent to-transparent flex flex-col justify-end p-6 md:p-8"
                  >
                    <span
                      className="font-label-caps text-label-caps text-emerald-glow tracking-widest uppercase"
                    >
                      Sede Fabril Própria
                    </span>
                    <h3
                      className="font-headline-lg text-headline-lg text-white font-bold"
                    >
                      Unidade Industrial
                    </h3>
                    <p
                      className="font-body-sm text-body-sm text-white/80 mt-1 flex items-center gap-1.5"
                    >
                      <span
                        className="material-symbols-outlined text-[16px] text-emerald-glow"
                      >
                        location_on
                      </span>
                      Rua Exemplo, 000 - Bairro, Cidade - UF | CEP: 00000-000
                    </p>
                  </div>
                </div>
                {/* Metric Counter Bento Panel */}
                <div
                  className="lg:col-span-5 p-6 md:p-10 flex flex-col justify-between bg-surface-slate"
                >
                  <div>
                    <div
                      className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-secondary-container/30 text-secondary font-label-caps text-label-caps tracking-wider uppercase mb-4"
                    >
                      <span>
                        Escala Operacional Comprovada
                      </span>
                    </div>
                    <h2
                      className="font-headline-md text-headline-md text-on-surface font-bold leading-tight mb-2"
                    >
                      Segurança Operacional que Mantém Plantas em Movimento
                    </h2>
                    <p
                      className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed mb-6"
                    >
                      Apoiamos as maiores cadeias produtivas do Brasil com estoque estratégico, tecnologia de corte rápido e suporte técnico direto na linha de produção.
                    </p>
                  </div>
                  {/* Numbers Grid */}
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="p-4 rounded-lg bg-surface-card shadow-sm">
                      <span
                        className="font-display-hero-mobile text-display-hero-mobile font-bold text-primary-container block leading-none"
                      >
                        +15
                      </span>
                      {" "}
                      <span
                        className="font-label-caps text-label-caps text-on-surface-variant block mt-2"
                      >
                        Anos de Engenharia & Mercado
                      </span>
                      {" "}
                      <span
                        className="font-body-sm text-[0.75rem] text-outline mt-1 block"
                      >
                        Fundada por especialistas
                      </span>
                    </div>
                    <div className="p-4 rounded-lg bg-surface-card shadow-sm">
                      <span
                        className="font-display-hero-mobile text-display-hero-mobile font-bold text-secondary block leading-none"
                      >
                        +30M
                      </span>
                      {" "}
                      <span
                        className="font-label-caps text-label-caps text-on-surface-variant block mt-2"
                      >
                        Vedações Fornecidas
                      </span>
                      {" "}
                      <span
                        className="font-body-sm text-[0.75rem] text-outline mt-1 block"
                      >
                        Alta precisão dimensional
                      </span>
                    </div>
                    <div className="p-4 rounded-lg bg-surface-card shadow-sm">
                      <span
                        className="font-display-hero-mobile text-display-hero-mobile font-bold text-primary block leading-none"
                      >
                        +890
                      </span>
                      {" "}
                      <span
                        className="font-label-caps text-label-caps text-on-surface-variant block mt-2"
                      >
                        Plantas Industriais
                      </span>
                      {" "}
                      <span
                        className="font-body-sm text-[0.75rem] text-outline mt-1 block"
                      >
                        Grandes players ativos
                      </span>
                    </div>
                    <div className="p-4 rounded-lg bg-surface-card shadow-sm">
                      <span
                        className="font-display-hero-mobile text-display-hero-mobile font-bold text-emerald-glow block leading-none"
                      >
                        24/7
                      </span>
                      {" "}
                      <span
                        className="font-label-caps text-label-caps text-on-surface-variant block mt-2"
                      >
                        Plantão de Emergência
                      </span>
                      {" "}
                      <span
                        className="font-body-sm text-[0.75rem] text-outline mt-1 block"
                      >
                        Paradas de linha críticas
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* Key Industry Sectors Served (Ticker / Mosaic Strip) */}
          <section className="w-full bg-surface-container-low py-12 mb-20">
            <div className="max-w-7xl mx-auto px-margin">
              <div
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8"
              >
                <div>
                  <span
                    className="font-label-caps text-label-caps text-secondary font-bold tracking-widest uppercase"
                  >
                    Aplicações Severas
                  </span>
                  <h2
                    className="font-headline-lg text-headline-lg text-on-surface font-bold"
                  >
                    Setores Atendidos em Todo o Brasil
                  </h2>
                </div>
                <p
                  className="font-body-md text-body-md text-on-surface-variant max-w-md"
                >
                  Soluções customizadas com formulações de elastômeros e termoplásticos para suportar abrasão, fluidos agressivos e pressões elevadas.
                </p>
              </div>
              <div
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
              >
                <div
                  className="p-5 bg-surface-card rounded-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div
                    className="h-10 w-10 rounded bg-primary-container text-white flex items-center justify-center mb-4"
                  >
                    <span className="material-symbols-outlined text-[24px]">
                      forest
                    </span>
                  </div>
                  <div>
                    <h4
                      className="font-headline-sm text-headline-sm font-semibold text-on-surface"
                    >
                      Papel & Celulose
                    </h4>
                    <p
                      className="font-body-sm text-body-sm text-on-surface-variant mt-1"
                    >
                      Resistência química a lixívias e vapor contínuo em digestores.
                    </p>
                  </div>
                </div>
                <div
                  className="p-5 bg-surface-card rounded-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div
                    className="h-10 w-10 rounded bg-primary-container text-white flex items-center justify-center mb-4"
                  >
                    <span className="material-symbols-outlined text-[24px]">
                      factory
                    </span>
                  </div>
                  <div>
                    <h4
                      className="font-headline-sm text-headline-sm font-semibold text-on-surface"
                    >
                      Siderurgia & Metal
                    </h4>
                    <p
                      className="font-body-sm text-body-sm text-on-surface-variant mt-1"
                    >
                      Gaxetas e raspadores para altas temperaturas de laminação.
                    </p>
                  </div>
                </div>
                <div
                  className="p-5 bg-surface-card rounded-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div
                    className="h-10 w-10 rounded bg-primary-container text-white flex items-center justify-center mb-4"
                  >
                    <span className="material-symbols-outlined text-[24px]">
                      landslide
                    </span>
                  </div>
                  <div>
                    <h4
                      className="font-headline-sm text-headline-sm font-semibold text-on-surface"
                    >
                      Mineração Pesada
                    </h4>
                    <p
                      className="font-body-sm text-body-sm text-on-surface-variant mt-1"
                    >
                      Vedações para cilindros de escavadeiras, britadores e dragas.
                    </p>
                  </div>
                </div>
                <div
                  className="p-5 bg-surface-card rounded-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div
                    className="h-10 w-10 rounded bg-primary-container text-white flex items-center justify-center mb-4"
                  >
                    <span className="material-symbols-outlined text-[24px]">
                      agriculture
                    </span>
                  </div>
                  <div>
                    <h4
                      className="font-headline-sm text-headline-sm font-semibold text-on-surface"
                    >
                      Agronegócio
                    </h4>
                    <p
                      className="font-body-sm text-body-sm text-on-surface-variant mt-1"
                    >
                      Kits de cilindros hidráulicos para colheitadeiras e tratores.
                    </p>
                  </div>
                </div>
                <div
                  className="p-5 bg-surface-card rounded-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div
                    className="h-10 w-10 rounded bg-primary-container text-white flex items-center justify-center mb-4"
                  >
                    <span className="material-symbols-outlined text-[24px]">
                      oil_barrel
                    </span>
                  </div>
                  <div>
                    <h4
                      className="font-headline-sm text-headline-sm font-semibold text-on-surface"
                    >
                      Óleo & Gás
                    </h4>
                    <p
                      className="font-body-sm text-body-sm text-on-surface-variant mt-1"
                    >
                      Anéis e back-ups em compostos especiais anti-descompressão.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* Industrial Philosophy: Missão, Visão e Valores */}
          <section className="max-w-7xl mx-auto px-margin mb-24">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span
                className="font-label-caps text-label-caps text-secondary font-bold tracking-widest uppercase"
              >
                Pilares Institucionais
              </span>
              <h2
                className="font-headline-xl text-headline-xl text-on-surface font-bold mt-2"
              >
                Compromisso com o Tempo de Produção do Cliente
              </h2>
              <p
                className="font-body-lg text-body-lg text-on-surface-variant mt-3"
              >
                Desde a nossa fundação, entendemos que uma vedação danificada paralisa operações milionárias. Por isso nossa estrutura une prontidão fabril e responsabilidade técnica.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Missão Card */}
              <div
                className="bg-surface-card p-8 rounded-xl shadow-sm flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-all"
              >
                <div
                  className="absolute top-0 left-0 w-full h-1 bg-primary-container"
                ></div>
                <div>
                  <div
                    className="h-12 w-12 rounded-lg bg-surface-container flex items-center justify-center text-primary-container mb-6"
                  >
                    <span className="material-symbols-outlined text-[28px]">
                      rocket_launch
                    </span>
                  </div>
                  <span
                    className="font-label-code text-body-sm text-outline font-semibold"
                  >
                    01 // MISSÃO
                  </span>
                  <h3
                    className="font-headline-lg text-headline-lg font-bold text-on-surface mt-2 mb-4"
                  >
                    Fornecimento Ágil & Consultivo
                  </h3>
                  <p
                    className="font-body-md text-body-md text-on-surface-variant leading-relaxed"
                  >
                    Garantir peças e soluções de vedação para manutenção e OEM com a máxima velocidade operacional, superando exigências técnicas através de atendimento exclusivo, consultoria de engenharia e foco obsessivo na eliminação de perdas produtivas dos nossos clientes.
                  </p>
                </div>
                <div
                  className="pt-6 mt-6 flex items-center gap-2 text-primary font-headline-sm text-body-sm font-semibold"
                >
                  <span
                    className="material-symbols-outlined text-emerald-glow text-[18px]"
                  >
                    check_circle
                  </span>
                  <span>
                    Foco em Manutenção Crítica
                  </span>
                </div>
              </div>
              {/* Visão Card */}
              <div
                className="bg-primary-container text-on-primary p-8 rounded-xl shadow-lg flex flex-col justify-between relative overflow-hidden group"
              >
                <div
                  className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none"
                >
                  <span
                    className="material-symbols-outlined text-[200px] text-white"
                  >
                    target
                  </span>
                </div>
                <div>
                  <div
                    className="h-12 w-12 rounded-lg bg-white/10 text-emerald-glow flex items-center justify-center mb-6"
                  >
                    <span className="material-symbols-outlined text-[28px]">
                      visibility
                    </span>
                  </div>
                  <span
                    className="font-label-code text-body-sm text-tertiary-fixed font-semibold"
                  >
                    02 // VISÃO
                  </span>
                  <h3
                    className="font-headline-lg text-headline-lg font-bold text-white mt-2 mb-4"
                  >
                    Referencial Técnico Nacional
                  </h3>
                  <p
                    className="font-body-md text-body-md text-on-primary/80 leading-relaxed"
                  >
                    Consolidar a Empresa como a maior referência no Brasil em fornecimento de gaxetas usinadas, retentores especiais e componentes de estanqueidade para manutenção pesada, reconhecida pela velocidade de entrega, parque de usinagem e padrão de conformidade.
                  </p>
                </div>
                <div
                  className="pt-6 mt-6 flex items-center gap-2 text-emerald-glow font-headline-sm text-body-sm font-semibold"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    verified
                  </span>
                  <span>
                    Liderança em Usinagem Sob Medida
                  </span>
                </div>
              </div>
              {/* Valores Card */}
              <div
                className="bg-surface-card p-8 rounded-xl shadow-sm flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-all"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-secondary"></div>
                <div>
                  <div
                    className="h-12 w-12 rounded-lg bg-surface-container flex items-center justify-center text-secondary mb-6"
                  >
                    <span className="material-symbols-outlined text-[28px]">
                      handshake
                    </span>
                  </div>
                  <span
                    className="font-label-code text-body-sm text-outline font-semibold"
                  >
                    03 // VALORES
                  </span>
                  <h3
                    className="font-headline-lg text-headline-lg font-bold text-on-surface mt-2 mb-4"
                  >
                    Precisão, Ética e Prontidão
                  </h3>
                  <ul
                    className="space-y-3 font-body-sm text-body-sm text-on-surface-variant"
                  >
                    <li className="flex items-start gap-2">
                      <span
                        className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5"
                      >
                        done
                      </span>
                      <span>
                        <strong>
                          Precisão técnica:
                        </strong>
                        {" "}Tolerâncias dimensionalmente auditadas segundo normas DIN / ISO.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span
                        className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5"
                      >
                        done
                      </span>
                      <span>
                        <strong>
                          Transparência comercial:
                        </strong>
                        {" "}Especificações abertas de compostos com rastreabilidade total.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span
                        className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5"
                      >
                        done
                      </span>
                      <span>
                        <strong>
                          Senso de urgência:
                        </strong>
                        {" "}Resposta rápida para paradas emergenciais de linha 24 horas.
                      </span>
                    </li>
                  </ul>
                </div>
                <div
                  className="pt-6 mt-6 flex items-center gap-2 text-secondary font-headline-sm text-body-sm font-semibold"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    engineering
                  </span>
                  <span>
                    Rigor Técnico Alemão
                  </span>
                </div>
              </div>
            </div>
          </section>
          {/* Parque Fabril e Tecnologia SKF Seal Jet */}
          <section
            className="w-full bg-industrial-dark text-on-primary py-24 relative overflow-hidden"
            id="parque-tecnologico"
          >
            <div className="max-w-7xl mx-auto px-margin">
              <div
                className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center"
              >
                {/* Visual Presentation of SKF CNC Usinagem */}
                <div className="lg:col-span-6 relative space-y-4">
                  <div className="relative rounded-xl overflow-hidden shadow-2xl">
                    <img
                      className="w-full h-80 object-cover"
                      data-alt="CNC Machining center SKF Seal Jet manufacturing industrial hydraulic seals in real time, high precision lathe cutting virgin red polyurethane ECOPUR seal profile with coolant mist, high mechanical tolerances, macro engineering photography."
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBnGSBLKbuHX6R4luZ1KQ8yPcWwxM2XoKn-ozHlRUw46UbLTZlMf_BOzEQ7Z3BOc76beC1oRE18876KTVPHolUSEOMD98uLyrhhhuhJpBbKLp_gyAbPceSTHCzxrhTDjcPgRpUUIbc7nsmeFqYIiHW2isrt7bLQsGqq48m9ftRMJg21P2nADSJpjQmUZDpCPr6-iS46dsaG4aWE4vDiGEWF35ZT2cR98ntEYxW-aLNKTcpOxlGAgSrOzw"
                     />
                    <div
                      className="absolute top-4 left-4 bg-primary-container/90 backdrop-blur px-3 py-1 rounded text-white font-label-caps text-label-caps tracking-widest uppercase"
                    >
                      SKF Seal Jet CNC
                    </div>
                    <div
                      className="absolute bottom-4 right-4 bg-black/80 px-3 py-1 rounded text-emerald-glow font-label-code text-body-sm"
                    >
                      Tolerância ± 0.02mm
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg overflow-hidden h-40">
                      <img
                        className="w-full h-full object-cover"
                        data-alt="Technical clean room metrology inspection station in an industrial plant, engineer using digital optical comparator micrometer on black Viton O-ring seal, ambient laboratory lighting."
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDEN7we8aPnbUvXj4WjnyDsu_WggsmNs-ViHt-gcrR6aDwnU0mDKsXniTBECXIZlGVoI4KP1f_JaqAlWRZvFwG9KUbJ8ib26bFAp_Cp35kL2hOahLXiXR1PtXzd-Rf7OQPf_IubcXfvoFD0468AFCv9QikJozMiHDz9xuGGXSeojya6uXPyH5A2ZEMW9h294aOfJsE9m0BASZPmbu7cD3xTO8kh0v9X1il-PjQ6VfeWruVsr74zFQIvbQ"
                       />
                    </div>
                    <div className="rounded-lg overflow-hidden h-40">
                      <img
                        className="w-full h-full object-cover"
                        data-alt="Organized high-density warehouse storage racks full of raw polymer billets of polyurethanes, Viton, PTFE, and industrial gaskets ready for immediate machining at the factory."
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBXfUgb9qGUchc3Sl3Z80p3kKhqoe0kHzSBaR064fxUzmxOE4eVl7mSwCa0u6YpUyR-lM1AkxWcNwzmk0DXLuoLNHX0Fzlo_-3SphsH7F8m-HNmtJuCbTX3H4PRJ-yewR62oi3M8RcpGgTl-_xTuus-N-DY6V_JrheK6GzL7niXhmPGhu1KN34He3uBjO4NVVeRRQMbWBOpaxYTDUCvr2KKslxYCsUYqLgVD75OhhTk2Di0oaDQDzD5TA"
                       />
                    </div>
                  </div>
                </div>
                {/* Technical Description & Capabilities */}
                <div className="lg:col-span-6 space-y-6">
                  <div
                    className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/10 text-emerald-glow font-label-caps text-label-caps tracking-widest uppercase"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      precision_manufacturing
                    </span>
                    Infraestrutura de Ponta
                  </div>
                  <h2
                    className="font-headline-xl text-headline-xl text-white font-bold leading-tight"
                  >
                    Parque Fabril Computadorizado & Tecnologia CNC SKF Seal Jet
                  </h2>
                  <p
                    className="font-body-md text-body-md text-on-primary/80 leading-relaxed"
                  >
                    Eliminamos os atrasos tradicionais e o custo proibitivo de ferramentais de moldagem. Com a tecnologia líder mundial{" "}
                    <strong>
                      SKF SEAL JET
                    </strong>
                    , produzimos qualquer perfil de vedação padrão ou especial diretamente de barras maciças virgens, entregando peças prontas em questão de minutos.
                  </p>
                  <div className="space-y-4 pt-2">
                    <div className="p-4 rounded-lg bg-white/5 flex items-start gap-4">
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[26px] shrink-0 mt-1"
                      >
                        speed
                      </span>
                      <div>
                        <h4
                          className="font-headline-sm text-headline-sm text-white font-semibold"
                        >
                          Zero Custo de Ferramental & Moldes
                        </h4>
                        <p
                          className="font-body-sm text-body-sm text-on-primary/70 mt-1"
                        >
                          Desenvolvemos protótipos unitários ou lotes seriados sem a necessidade de construir moldes caros. Envie seu desenho ou traga sua amostra gasta.
                        </p>
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-white/5 flex items-start gap-4">
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[26px] shrink-0 mt-1"
                      >
                        straighten
                      </span>
                      <div>
                        <h4
                          className="font-headline-sm text-headline-sm text-white font-semibold"
                        >
                          Controle Dimensional Rígido DIN & ISO
                        </h4>
                        <p
                          className="font-body-sm text-body-sm text-on-primary/70 mt-1"
                        >
                          Laboratório metrológico com paquímetros digitais calibrados, micrômetros de ponta e projetores de perfil garantindo repetibilidade absoluta.
                        </p>
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-white/5 flex items-start gap-4">
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[26px] shrink-0 mt-1"
                      >
                        inventory_2
                      </span>
                      <div>
                        <h4
                          className="font-headline-sm text-headline-sm text-white font-semibold"
                        >
                          Amplo Estoque para Pronta-Entrega
                        </h4>
                        <p
                          className="font-body-sm text-body-sm text-on-primary/70 mt-1"
                        >
                          Milhares de itens padronizados em prateleira: retentores industriais, gaxetas convencionais, anéis O-Ring métricos e polegadas, raspadores e anéis guia.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* Diferenciais Competitivos */}
          <section className="max-w-7xl mx-auto px-margin py-24">
            <div
              className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6"
            >
              <div>
                <span
                  className="font-label-caps text-label-caps text-secondary font-bold tracking-widest uppercase"
                >
                  Por que Escolher a Empresa
                </span>
                <h2
                  className="font-headline-xl text-headline-xl text-on-surface font-bold mt-2"
                >
                  Nossos Diferenciais Competitivos
                </h2>
              </div>
              <p
                className="font-body-md text-body-md text-on-surface-variant max-w-lg"
              >
                Não somos apenas um distribuidor de balcão: somos uma extensão da sua equipe de engenharia e manutenção mecânica.
              </p>
            </div>
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {/* Card 1 */}
              <div
                className="p-6 bg-surface-card rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all"
              >
                <div>
                  <div
                    className="h-12 w-12 rounded-lg bg-surface-container flex items-center justify-center text-primary-container mb-4"
                  >
                    <span className="material-symbols-outlined text-[28px]">
                      support_agent
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm font-bold text-on-surface mb-2"
                  >
                    Engenharia Consultiva Direta
                  </h3>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    Seu atendimento é feito por técnicos que compreendem parâmetros de pressão (bar/PSI), velocidades lineares, folgas de extrusão e compatibilidade química.
                  </p>
                </div>
                <div
                  className="mt-6 pt-4 text-primary font-label-code text-body-sm font-semibold"
                >
                  Especificação Precisa
                </div>
              </div>
              {/* Card 2 */}
              <div
                className="p-6 bg-surface-card rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all"
              >
                <div>
                  <div
                    className="h-12 w-12 rounded-lg bg-surface-container flex items-center justify-center text-secondary mb-4"
                  >
                    <span className="material-symbols-outlined text-[28px]">
                      hourglass_disabled
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm font-bold text-on-surface mb-2"
                  >
                    Agilidade em Parada de Linha
                  </h3>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    Cilindro quebrado? Realizamos a engenharia reversa da sua amostra ou croqui técnico e usinamos novas gaxetas na hora para liberação rápida.
                  </p>
                </div>
                <div
                  className="mt-6 pt-4 text-secondary font-label-code text-body-sm font-semibold"
                >
                  Minimização de Downtime
                </div>
              </div>
              {/* Card 3 */}
              <div
                className="p-6 bg-surface-card rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all"
              >
                <div>
                  <div
                    className="h-12 w-12 rounded-lg bg-surface-container flex items-center justify-center text-primary-container mb-4"
                  >
                    <span className="material-symbols-outlined text-[28px]">
                      category
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm font-bold text-on-surface mb-2"
                  >
                    Peças sob Desenho ou Amostra
                  </h3>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    Perfis customizados fora de catálogo, vedações descontinuadas por montadoras internacionais ou melhorias de geometria para maior durabilidade.
                  </p>
                </div>
                <div
                  className="mt-6 pt-4 text-primary font-label-code text-body-sm font-semibold"
                >
                  Sob Medida Sem Limite
                </div>
              </div>
              {/* Card 4 */}
              <div
                className="p-6 bg-surface-card rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all"
              >
                <div>
                  <div
                    className="h-12 w-12 rounded-lg bg-surface-container flex items-center justify-center text-emerald-glow mb-4"
                  >
                    <span className="material-symbols-outlined text-[28px]">
                      workspace_premium
                    </span>
                  </div>
                  <h3
                    className="font-headline-sm text-headline-sm font-bold text-on-surface mb-2"
                  >
                    Matérias-Primas Homologadas
                  </h3>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed"
                  >
                    Trabalhamos exclusivamente com polímeros virgens certificados internacionalmente para garantir estabilidade térmica e mecânica extrema.
                  </p>
                </div>
                <div
                  className="mt-6 pt-4 text-emerald-glow font-label-code text-body-sm font-semibold"
                >
                  100% Matéria Virgem
                </div>
              </div>
            </div>
            {/* Tabela / Grade de Materiais Industriais Homologados */}
            <div className="mt-12 bg-surface-slate rounded-xl p-6 md:p-8">
              <div
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6"
              >
                <div>
                  <h4
                    className="font-headline-md text-headline-md text-on-surface font-bold"
                  >
                    Compostos e Polímeros de Alto Desempenho
                  </h4>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant"
                  >
                    Lotes rastreáveis com laudos técnicos de dureza (Shore A / D) e resistência à temperatura
                  </p>
                </div>
                <span
                  className="inline-flex items-center gap-1.5 font-label-caps text-label-caps text-outline uppercase"
                >
                  <span
                    className="material-symbols-outlined text-[16px] text-secondary"
                  >
                    verified_user
                  </span>
                  Certificação de Procedência
                </span>
              </div>
              <div
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3"
              >
                <div className="p-3 bg-surface-card rounded-lg shadow-sm">
                  <span
                    className="font-label-caps text-label-caps text-primary-container font-bold block"
                  >
                    ECOPUR (PU)
                  </span>
                  {" "}
                  <span
                    className="font-body-sm text-[0.75rem] text-on-surface-variant block mt-1"
                  >
                    Poliuretano termoplástico de ultra resistência à abrasão
                  </span>
                </div>
                <div className="p-3 bg-surface-card rounded-lg shadow-sm">
                  <span
                    className="font-label-caps text-label-caps text-primary-container font-bold block"
                  >
                    NBR (Nitrílica)
                  </span>
                  {" "}
                  <span
                    className="font-body-sm text-[0.75rem] text-on-surface-variant block mt-1"
                  >
                    Óleos minerais, graxas, água e derivados de petróleo
                  </span>
                </div>
                <div className="p-3 bg-surface-card rounded-lg shadow-sm">
                  <span
                    className="font-label-caps text-label-caps text-primary-container font-bold block"
                  >
                    FKM / VITON®
                  </span>
                  {" "}
                  <span
                    className="font-body-sm text-[0.75rem] text-on-surface-variant block mt-1"
                  >
                    Temperaturas até +200°C e agentes químicos agressivos
                  </span>
                </div>
                <div className="p-3 bg-surface-card rounded-lg shadow-sm">
                  <span
                    className="font-label-caps text-label-caps text-primary-container font-bold block"
                  >
                    PTFE Puro & Cargas
                  </span>
                  {" "}
                  <span
                    className="font-body-sm text-[0.75rem] text-on-surface-variant block mt-1"
                  >
                    Teflon aditivado com Bronze, Carbono, Grafite e Vidro
                  </span>
                </div>
                <div className="p-3 bg-surface-card rounded-lg shadow-sm">
                  <span
                    className="font-label-caps text-label-caps text-primary-container font-bold block"
                  >
                    SILICONE (VMQ)
                  </span>
                  {" "}
                  <span
                    className="font-body-sm text-[0.75rem] text-on-surface-variant block mt-1"
                  >
                    Ampla faixa térmica (-60°C a +200°C) e atóxico alimentar
                  </span>
                </div>
                <div className="p-3 bg-surface-card rounded-lg shadow-sm">
                  <span
                    className="font-label-caps text-label-caps text-primary-container font-bold block"
                  >
                    EPDM Especial
                  </span>
                  {" "}
                  <span
                    className="font-body-sm text-[0.75rem] text-on-surface-variant block mt-1"
                  >
                    Vapor, água quente, ozônio e fluidos de freio glicol
                  </span>
                </div>
              </div>
            </div>
          </section>
          {/* Interactive Timeline / History Micro-Module */}
          <section className="w-full bg-surface-container-low py-20">
            <div className="max-w-7xl mx-auto px-margin">
              <div className="max-w-2xl mb-12">
                <span
                  className="font-label-caps text-label-caps text-secondary font-bold tracking-widest uppercase"
                >
                  Evolução Contínua
                </span>
                <h2
                  className="font-headline-lg text-headline-lg text-on-surface font-bold mt-2"
                >
                  Construindo Confiabilidade Industrial Ano Após Ano
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
                <div
                  className="p-6 bg-surface-card rounded-xl shadow-sm relative"
                >
                  <span
                    className="font-display-hero-mobile text-headline-xl font-bold text-outline-variant block"
                  >
                    2009
                  </span>
                  <h4
                    className="font-headline-sm text-headline-sm font-bold text-on-surface mt-1"
                  >
                    Fundação Técnica
                  </h4>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant mt-2"
                  >
                    Início das operações por especialistas com vasta bagagem na indústria hidráulica, atendendo a região e o estado.
                  </p>
                </div>
                <div
                  className="p-6 bg-surface-card rounded-xl shadow-sm relative"
                >
                  <span
                    className="font-display-hero-mobile text-headline-xl font-bold text-outline-variant block"
                  >
                    2014
                  </span>
                  <h4
                    className="font-headline-sm text-headline-sm font-bold text-on-surface mt-1"
                  >
                    Pioneirismo CNC
                  </h4>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant mt-2"
                  >
                    Implementação da usinagem própria computadorizada SKF Seal Jet, rompendo a dependência de matrizes moldadas.
                  </p>
                </div>
                <div
                  className="p-6 bg-surface-card rounded-xl shadow-sm relative"
                >
                  <span
                    className="font-display-hero-mobile text-headline-xl font-bold text-outline-variant block"
                  >
                    2019
                  </span>
                  <h4
                    className="font-headline-sm text-headline-sm font-bold text-on-surface mt-1"
                  >
                    Expansão da Sede
                  </h4>
                  <p
                    className="font-body-sm text-body-sm text-on-surface-variant mt-2"
                  >
                    Inauguração da sede industrial própria no polo industrial com ampliação de estoques e sala de metrologia avançada.
                  </p>
                </div>
                <div
                  className="p-6 bg-primary-container text-on-primary rounded-xl shadow-md relative"
                >
                  <span
                    className="font-display-hero-mobile text-headline-xl font-bold text-emerald-glow block"
                  >
                    Hoje
                  </span>
                  <h4
                    className="font-headline-sm text-headline-sm font-bold text-white mt-1"
                  >
                    Cobertura Nacional
                  </h4>
                  <p
                    className="font-body-sm text-body-sm text-on-primary/80 mt-2"
                  >
                    Mais de 30 milhões de vedações produzidas e entregues, atendendo mais de 890 empresas de ponta de norte a sul do país.
                  </p>
                </div>
              </div>
            </div>
          </section>
          {/* Dual Action CTA: Visita Técnica & Cotação Imediata */}
          <section className="max-w-7xl mx-auto px-margin py-20 w-full">
            <div
              className="bg-industrial-dark text-on-primary rounded-2xl p-8 md:p-14 relative overflow-hidden shadow-2xl"
            >
              {/* Decorative background wave/circle */}
              <div
                className="absolute -right-20 -top-20 w-96 h-96 rounded-full bg-primary-container/40 blur-3xl pointer-events-none"
              ></div>
              <div
                className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-8 space-y-4">
                  <span
                    className="inline-flex items-center gap-2 px-3 py-1 rounded bg-secondary text-white font-label-caps text-label-caps tracking-widest uppercase"
                  >
                    Canal Direto de Engenharia
                  </span>
                  <h2
                    className="font-headline-xl text-headline-xl text-white font-bold leading-tight"
                  >
                    Pronto para Elevar a Confiabilidade das suas Vedações?
                  </h2>
                  <p
                    className="font-body-lg text-body-lg text-on-primary/80 max-w-2xl"
                  >
                    Agende uma visita técnica à nossa sede ou solicite um orçamento imediato enviando suas especificações dimensionais.
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-4">
                    <Link
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-secondary text-white font-headline-sm text-headline-sm hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed transition-colors shadow-lg"
                      data-path="solicitar-orcamento"
                      to="/orcamento"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        request_quote
                      </span>
                      <span>
                        Solicitar Orçamento Técnico
                      </span>
                    </Link>
                    <a
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-white/10 text-white font-headline-sm text-headline-sm hover:bg-white/20 transition-colors"
                      href="https://wa.me/5541996141352"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[20px]"
                      >
                        chat
                      </span>
                      <span>
                        Falar com Especialista no WhatsApp
                      </span>
                    </a>
                  </div>
                </div>
                <div
                  className="lg:col-span-4 bg-surface-card/10 backdrop-blur-md p-6 rounded-xl space-y-4"
                >
                  <h4
                    className="font-headline-sm text-headline-sm text-white font-semibold flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-emerald-glow">
                      business
                    </span>
                    Atendimento Central
                  </h4>
                  <div
                    className="space-y-3 font-body-sm text-body-sm text-on-primary/90"
                  >
                    <p className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[18px]"
                      >
                        call
                      </span>
                      <a
                        className="hover:text-emerald-glow transition-colors"
                        href="tel:0000000000"
                      >
                        (00) 0000-0000
                      </a>
                    </p>
                    <p className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[18px]"
                      >
                        phone_android
                      </span>
                      <a
                        className="hover:text-emerald-glow transition-colors"
                        href="tel:00000000000"
                      >
                        (00) 00000-0000
                      </a>
                    </p>
                    <p className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[18px]"
                      >
                        mail
                      </span>
                      <a
                        className="hover:text-emerald-glow transition-colors"
                        href="mailto:contato@empresa.com.br"
                      >
                        contato@empresa.com.br
                      </a>
                    </p>
                    <p
                      className="flex items-start gap-2 pt-2 text-[0.8rem] text-on-primary/70"
                    >
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[18px] shrink-0"
                      >
                        pin_drop
                      </span>
                      <span>
                        Rua Exemplo, 000 - Bairro, Cidade - UF
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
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
