import Header from "../components/Header";
import FooterHome from "../components/FooterHome";
import usePageMeta from "../hooks/usePageMeta";

export default function Home() {
  usePageMeta("Vedações e Gaxetas Industriais", "bg-surface font-body-md text-on-surface antialiased");

  return (
    <>
      <svg
        className="inline-defs-container"
        aria-hidden="true"
        style={{ position: "absolute", width: "0", height: "0", overflow: "hidden" }}
      ></svg>
      <Header />
      <main className="w-full bg-surface min-h-[calc(100vh-20rem)]">
        <div className="flex flex-col w-full">
          {/* HERO SECTION TÉCNICO DE ALTO IMPACTO */}
          <section
            className="relative overflow-hidden bg-industrial-dark text-on-primary py-space-2xl md:py-space-3xl"
          >
            {/* Grade Decorativa Industrial Vector */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern
                    height="40"
                    id="industrial-grid"
                    patternUnits="userSpaceOnUse"
                    width="40"
                  >
                    <path
                      d="M 40 0 L 0 0 0 40"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="0.75"
                    ></path>
                    {" "}
                    <circle
                      cx="40"
                      cy="40"
                      fill="#10b981"
                      r="1.5"
                    ></circle>
                  </pattern>
                </defs>
                {" "}
                <rect
                  fill="url(#industrial-grid)"
                  height="100%"
                  width="100%"
                ></rect>
              </svg>
            </div>
            {/* Círculos de Difusão Gradiente Suave */}
            <div
              className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary-container opacity-40 blur-3xl pointer-events-none"
            ></div>
            <div
              className="absolute top-1/2 -right-32 w-80 h-80 rounded-full bg-emerald-glow opacity-15 blur-3xl pointer-events-none"
            ></div>
            <div className="relative max-w-7xl mx-auto px-margin">
              <div
                className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center"
              >
                {/* Coluna de Texto & Proposta de Valor */}
                <div className="lg:col-span-7 space-y-space-lg">
                  <div
                    className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-primary-container/80 text-emerald-glow font-label-caps text-label-caps border border-emerald-glow/30"
                  >
                    <span
                      className="inline-block w-2 h-2 rounded-full bg-emerald-glow animate-pulse"
                    ></span>
                    USINAGEM CNC EXPRESSA • CENTRO TÉCNICO PRÓPRIO
                  </div>
                  <div className="space-y-space-xs">
                    <h1
                      className="font-headline-xl text-headline-xl md:text-display-hero text-white tracking-tight leading-[1.08]"
                    >
                      Soluções de Alta Precisão em{" "}
                      <span className="text-secondary-fixed">
                        Vedações Industriais
                      </span>
                      {" "}e Gaxetas Usinadas
                    </h1>
                    <p
                      className="font-body-lg text-body-lg text-white/80 max-w-2xl pt-space-xs leading-relaxed"
                    >
                      Especialistas há mais de 15 anos no fornecimento técnico de retentores, gaxetas, anéis O-Ring e vedações usinadas SKF SEAL JET para cilindros hidráulicos e pneumáticos em todo o Brasil.
                    </p>
                  </div>
                  {/* CTAs Primários */}
                  <div
                    className="flex flex-wrap items-center gap-space-md pt-space-xs"
                  >
                    <a
                      className="inline-flex items-center justify-center gap-space-xs px-space-xl py-space-md rounded-lg bg-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed text-white font-headline-sm text-body-md transition-all shadow-lg shadow-secondary/20 group"
                      href="#cotacao-rapida"
                    >
                      <span
                        className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-0.5"
                      >
                        request_quote
                      </span>
                      Solicitar Orçamento Rápido
                    </a>
                    <a
                      className="inline-flex items-center justify-center gap-space-xs px-space-lg py-space-md rounded-lg bg-white/10 hover:bg-white/20 text-white font-headline-sm text-body-md transition-all border border-white/20"
                      href="#catalogo-produtos"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        layers
                      </span>
                      Ver Catálogo de Produtos
                    </a>
                  </div>
                  {/* Badges de Engenharia & Confiabilidade */}
                  <div
                    className="grid grid-cols-3 gap-space-sm pt-space-md border-t border-white/10"
                  >
                    <div
                      className="min-w-0 bg-white/5 p-space-sm rounded-lg backdrop-blur-sm break-words"
                    >
                      <div
                        className="font-headline-lg text-lg sm:text-headline-lg text-secondary-fixed font-bold leading-tight sm:leading-none"
                      >
                        +15 Anos
                      </div>
                      <div className="font-label-code text-xs sm:text-body-sm text-white/70 mt-1">
                        Engenharia & Mercado
                      </div>
                    </div>
                    <div
                      className="min-w-0 bg-white/5 p-space-sm rounded-lg backdrop-blur-sm break-words"
                    >
                      <div
                        className="font-headline-lg text-lg sm:text-headline-lg text-emerald-glow font-bold leading-tight sm:leading-none"
                      >
                        +30 Milhões
                      </div>
                      <div className="font-label-code text-xs sm:text-body-sm text-white/70 mt-1">
                        Peças Entregues
                      </div>
                    </div>
                    <div
                      className="min-w-0 bg-white/5 p-space-sm rounded-lg backdrop-blur-sm break-words"
                    >
                      <div
                        className="font-headline-lg text-lg sm:text-headline-lg text-secondary-fixed-dim font-bold leading-tight sm:leading-none"
                      >
                        Minutos
                      </div>
                      <div className="font-label-code text-xs sm:text-body-sm text-white/70 mt-1">
                        SKF SEAL JET Express
                      </div>
                    </div>
                  </div>
                </div>
                {/* Coluna Visual: Mostruário de Precisão e Fotografia Técnica */}
                <div className="lg:col-span-5 relative">
                  <div
                    className="relative rounded-xl overflow-hidden shadow-2xl bg-primary-container/40 p-2 border border-white/15"
                  >
                    <div
                      className="relative h-[420px] w-full rounded-lg overflow-hidden"
                    >
                      <img
                        className="w-full h-full object-cover object-center"
                        data-alt="Close-up macro industrial photograph of precision engineered black rubber oil seals, rotary shaft seals, and high-pressure Viton polyurethane gaskets neatly arranged on an industrial brushed aluminum workstation. Precision lighting highlighting machined mechanical lips and bevels, with deep green and metallic technical reflections, creating an authoritative industrial engineering atmosphere."
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBQ7vZcJREiRIcJo_wfPkOSWveRrnD0cYqHPljibzft9Fab2-lzLfwjac-TQgWfKbzP_Negl8yC3WoJ2fDJaiTlmBMPIOYcZhLFLx3Cs_NJgB50-vdrPupR7UfGKHKEe5iowV52fAnTqWkgVInVH271jsLYDSvNNMyvMi4UdSUu_xz10ZdTKblBrNI8uF38F_hImAaAEcH2FVSbS_Zfyi-s1mDH3q2tlt0s2yT-aYR6QMC6GunV4tMKZw"
                       />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-industrial-dark/90 via-industrial-dark/20 to-transparent"
                      ></div>
                      {/* Cartão Flutuante de Especificação Técnica */}
                      <div
                        className="absolute bottom-4 left-4 right-4 bg-industrial-dark/95 backdrop-blur-md p-space-md rounded-lg border border-emerald-glow/30"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="font-label-caps text-[0.6875rem] text-emerald-glow"
                          >
                            SISTEMA SEAL JET DD
                          </span>
                          <span className="font-label-code text-body-sm text-white/80">
                            Tolerância DIN ISO 2768
                          </span>
                        </div>
                        <div
                          className="font-headline-sm text-headline-sm text-white mt-1"
                        >
                          Fabricação Imediata sob Desenho ou Amostra
                        </div>
                        <div
                          className="flex items-center gap-2 mt-2 font-label-code text-[0.75rem] text-white/70"
                        >
                          <span className="inline-block px-1.5 py-0.5 rounded bg-white/10">
                            ECOPUR
                          </span>
                          <span className="inline-block px-1.5 py-0.5 rounded bg-white/10">
                            FKM/VITON
                          </span>
                          <span className="inline-block px-1.5 py-0.5 rounded bg-white/10">
                            NBR 90
                          </span>
                          <span className="inline-block px-1.5 py-0.5 rounded bg-white/10">
                            PTFE + BRONZE
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* SEÇÃO DE COTAÇÃO RÁPIDA */}
          {/* CATÁLOGO DE PRODUTOS TÉCNICO REDESENHADO EM CARDS INTERATIVOS */}
          <section className="py-space-2xl bg-surface" id="catalogo-produtos">
            <div className="max-w-7xl mx-auto px-margin space-y-space-xl">
              {/* Cabeçalho da Seção de Produtos */}
              <div
                className="flex flex-col md:flex-row md:items-end justify-between gap-space-md border-b border-border-subtle pb-space-lg"
              >
                <div className="space-y-space-xs max-w-2xl">
                  <div
                    className="inline-block font-label-caps text-label-caps text-secondary uppercase font-bold tracking-widest"
                  >
                    Catálogo Industrial Especializado
                  </div>
                  <h2
                    className="font-headline-xl text-headline-xl text-primary font-bold"
                  >
                    Vedações de Alta Performance e Fluid Power
                  </h2>
                  <p
                    className="font-body-md text-body-md text-on-surface-variant"
                  >
                    Componentes homologados para trabalho contínuo sob pressões severas, agentes químicos agressivos e temperaturas extremas.
                  </p>
                </div>
                <div className="flex items-center gap-space-xs">
                  <span
                    className="font-label-code text-body-sm text-on-surface-variant"
                  >
                    Normas Técnicas:
                  </span>
                  <span
                    className="px-2 py-0.5 rounded bg-surface-container text-primary font-label-caps text-[0.75rem]"
                  >
                    DIN 3760
                  </span>
                  <span
                    className="px-2 py-0.5 rounded bg-surface-container text-primary font-label-caps text-[0.75rem]"
                  >
                    ISO 6194
                  </span>
                  <span
                    className="px-2 py-0.5 rounded bg-surface-container text-primary font-label-caps text-[0.75rem]"
                  >
                    AS-568
                  </span>
                </div>
              </div>
              {/* Grid de Produtos Técnicos */}
              <div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg"
              >
                {/* Card 1: Retentores Industriais */}
                <div
                  className="bg-surface-card rounded-xl border border-border-subtle overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="p-space-lg space-y-space-md">
                    <div className="flex items-center justify-between">
                      <span
                        className="font-label-caps text-label-caps px-2 py-1 rounded bg-surface-container-low text-primary border border-border-subtle"
                      >
                        SISTEMAS ROTATIVOS
                      </span>
                      <span
                        className="material-symbols-outlined text-secondary text-[24px]"
                      >
                        adjust
                      </span>
                    </div>
                    <div
                      className="relative h-48 w-full bg-surface-slate rounded-lg overflow-hidden flex items-center justify-center p-space-sm border border-border-subtle/60"
                    >
                      <img
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        data-alt="Technical studio photo of industrial rotary shaft oil seals of various sizes with elastomer lips, garter springs, and outer metal cases, isolated on a crisp white technical backdrop with engineering dimensional measurement grids in the background."
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBrkNv5MWWQq7iyUpchL-EeEWVMJmcOmshafb9S4th7lUMP5Tfs-It3kpa83OwRVxzaCoDIf2B1oiW3N5tTK8nhyXlikv06AjRXJaoJ7cgOhS83sYgUng6zx9929kLReN_TSmxZTvMZrJ5PD2_fFvoRdT02_ui5qxwDBjpMVFGq_-WYIQ6Ozn8mpfxZOoAblkC_i0p_kkaYa_QBacOiARQdhF0koCZhjLtq5nKBYe6KXt67UOQZHuJe2Q"
                       />
                    </div>
                    <div>
                      <h3
                        className="font-headline-md text-headline-md text-primary font-bold"
                      >
                        Retentores Industriais
                      </h3>
                      <p
                        className="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed"
                      >
                        Fundamentais para eixos rotativos de redutores, motores elétricos, bombas e transmissões pesadas. Retém lubrificantes e previne a entrada de contaminantes abrasivos.
                      </p>
                    </div>
                    <div
                      className="space-y-1.5 pt-space-xs border-t border-border-subtle"
                    >
                      <div className="flex items-start justify-between gap-space-sm text-body-sm">
                        <span className="shrink-0 text-on-surface-variant font-label-code">
                          Perfis:
                        </span>
                        <span className="font-semibold text-on-surface text-right">
                          BA, B1, B2, BABSL (Alta Pressão)
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-space-sm text-body-sm">
                        <span className="shrink-0 text-on-surface-variant font-label-code">
                          Compostos:
                        </span>
                        <span className="font-semibold text-on-surface text-right">
                          NBR 70/80, Viton (FKM), Silicone
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="p-space-lg pt-0 flex items-center gap-space-xs">
                    <a
                      className="w-full py-2 px-3 rounded bg-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed text-white font-headline-sm text-body-sm font-semibold text-center transition-colors"
                      href="#cotacao-rapida"
                    >
                      Cotar Retentor
                    </a>
                  </div>
                </div>
                {/* Card 2: Gaxetas Hidráulicas e Pneumáticas */}
                <div
                  className="bg-surface-card rounded-xl border border-border-subtle overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="p-space-lg space-y-space-md">
                    <div className="flex items-center justify-between">
                      <span
                        className="font-label-caps text-label-caps px-2 py-1 rounded bg-surface-container-low text-primary border border-border-subtle"
                      >
                        RECIPROCANTE • CILINDROS
                      </span>
                      <span
                        className="material-symbols-outlined text-secondary text-[24px]"
                      >
                        line_weight
                      </span>
                    </div>
                    <div
                      className="relative h-48 w-full bg-surface-slate rounded-lg overflow-hidden flex items-center justify-center p-space-sm border border-border-subtle/60"
                    >
                      <img
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        data-alt="Technical product photography of hydraulic cylinder rod and piston seals, chevron packing sets, and blue and orange polyurethane U-cup packings laid out neatly on an industrial slate inspection surface."
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuChi3sxzG3gNlrQsZLKPEcF-hgwq7LESG5q4G_CEhAMDY7nV4dJDuvdx6wMJNIXWzTQyusq-F8lpLmZh_BL98VrEuAgNSNfXHUKocrmaAcOYkYB1Dr-rM62XLA0HpvvXV1OlJLAwUCCDBJNRxNmCaaJmE6OZBe7ifJ1ufVceJHmqh1mFRIg3_rXQRcM8cX6Q6zxbqB4N5U7Nd64DqYh1xBIYCBe6qXQZ8OiQ_wwSFGGFBPEFPEjjKqT_A"
                       />
                    </div>
                    <div>
                      <h3
                        className="font-headline-md text-headline-md text-primary font-bold"
                      >
                        Gaxetas Hidráulicas
                      </h3>
                      <p
                        className="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed"
                      >
                        Vedação dinâmica de alta confiabilidade para líquidos e gases em êmbolos e hastes de atuadores. Desenvolvidas para eliminar atrito e suportar picos de pressão de até 700 bar.
                      </p>
                    </div>
                    <div
                      className="space-y-1.5 pt-space-xs border-t border-border-subtle"
                    >
                      <div className="flex items-start justify-between gap-space-sm text-body-sm">
                        <span className="shrink-0 text-on-surface-variant font-label-code">
                          Modelos:
                        </span>
                        <span className="font-semibold text-on-surface text-right">
                          U-Cup, Chevron, Gaxeta Compacta
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-space-sm text-body-sm">
                        <span className="shrink-0 text-on-surface-variant font-label-code">
                          Pressão:
                        </span>
                        <span className="font-semibold text-on-surface text-right">
                          Até 400 - 700 bar
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="p-space-lg pt-0 flex items-center gap-space-xs">
                    <a
                      className="w-full py-2 px-3 rounded bg-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed text-white font-headline-sm text-body-sm font-semibold text-center transition-colors"
                      href="#cotacao-rapida"
                    >
                      Cotar Gaxeta
                    </a>
                  </div>
                </div>
                {/* Card 3: Gaxetas Especiais & Materiais Nobres */}
                <div
                  className="bg-surface-card rounded-xl border border-border-subtle overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="p-space-lg space-y-space-md">
                    <div className="flex items-center justify-between">
                      <span
                        className="font-label-caps text-label-caps px-2 py-1 rounded bg-surface-container-low text-primary border border-border-subtle"
                      >
                        ALTA TEMPERATURA • QUÍMICA
                      </span>
                      <span
                        className="material-symbols-outlined text-secondary text-[24px]"
                      >
                        thermostat
                      </span>
                    </div>
                    <div
                      className="relative h-48 w-full bg-surface-slate rounded-lg overflow-hidden flex items-center justify-center p-space-sm border border-border-subtle/60"
                    >
                      <img
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        data-alt="Technical photography of specialized high-temperature industrial chevron packings, braided carbon and PTFE packing rings, and custom Viton hydraulic seals on a clean white surface."
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBuaUaTTmfFdqrCt5RPajLQR-ew9RMyiNLVWRe7_3VqFiJAVetsywQjvVNxjLkGPONLg8cA_UP45kzXrbQxQMNJLe-NBqY6kUebF62QGSOFAo77Yn4XKAAv2TUj-TTCB3sltTaBaDtclfw4_PU7i2CoeWpS5Qvf5DWZWDtf3VrniR3q7RTATmnxYTpzPgD6NINrsExZhmZLRcEtWrEC4EPTeDHmNX04Y9-ocJcNoBT_A8Teu6OIq32qJw"
                       />
                    </div>
                    <div>
                      <h3
                        className="font-headline-md text-headline-md text-primary font-bold"
                      >
                        Gaxetas Especiais
                      </h3>
                      <p
                        className="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed"
                      >
                        Produzidas com compostos customizados para serviços pesados em siderurgia, mineração, celulose e química, onde elastômeros convencionais degradam prematuramente.
                      </p>
                    </div>
                    <div
                      className="space-y-1.5 pt-space-xs border-t border-border-subtle"
                    >
                      <div className="flex items-start justify-between gap-space-sm text-body-sm">
                        <span className="shrink-0 text-on-surface-variant font-label-code">
                          Compostos:
                        </span>
                        <span className="font-semibold text-on-surface text-right">
                          PTFE Puro, Bronze, Grafitado, Kalrez
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-space-sm text-body-sm">
                        <span className="shrink-0 text-on-surface-variant font-label-code">
                          Temp. Trabalho:
                        </span>
                        <span className="font-semibold text-on-surface text-right">
                          -50°C até +260°C contínuos
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="p-space-lg pt-0 flex items-center gap-space-xs">
                    <a
                      className="w-full py-2 px-3 rounded bg-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed text-white font-headline-sm text-body-sm font-semibold text-center transition-colors"
                      href="#cotacao-rapida"
                    >
                      Cotar Gaxeta Especial
                    </a>
                  </div>
                </div>
                {/* Card 4: Anéis O-Ring & Back-up Rings */}
                <div
                  className="bg-surface-card rounded-xl border border-border-subtle overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="p-space-lg space-y-space-md">
                    <div className="flex items-center justify-between">
                      <span
                        className="font-label-caps text-label-caps px-2 py-1 rounded bg-surface-container-low text-primary border border-border-subtle"
                      >
                        ESTÁTICA • DINÂMICA
                      </span>
                      <span
                        className="material-symbols-outlined text-secondary text-[24px]"
                      >
                        radio_button_unchecked
                      </span>
                    </div>
                    <div
                      className="relative h-48 w-full bg-surface-slate rounded-lg overflow-hidden flex items-center justify-center p-space-sm border border-border-subtle/60"
                    >
                      <img
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        data-alt="Technical close-up photo of organized O-rings in vivid orange silicone, deep green FKM Viton, and glossy black NBR rubber, with calipers measuring section thickness on technical blueprint background."
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuAnS4NQWIl6PiOWtkEC4ZuLiBsjPWNlshG9BHy5FksWtH4wpBkN9O66W3JNk7-ujDfW6r-4lXSYl0mITT1y3gNg73G7nCFzlsuwktaK6fQ4EOfQPyJUtsnxdY_ed5_8HdFZzGKhe8VuA_nAYsWXW1kKP2UVuthg9b7aYW_bwqRfNsnA5hnRIL8jPvFqWHjzZA0MLTHWAuCWbmPSOVamHMdZYdEnSKXxUOIpLUYiZe6z_-c4L7eqr8ztPw"
                       />
                    </div>
                    <div>
                      <h3
                        className="font-headline-md text-headline-md text-primary font-bold"
                      >
                        Anéis O-Ring
                      </h3>
                      <p
                        className="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed"
                      >
                        Estoque integral em dimensões milimétricas e polegadas (Série AS-568). Solução versátil para acoplamentos flangeados, tampas de válvulas, conexões hidráulicas e bombas.
                      </p>
                    </div>
                    <div
                      className="space-y-1.5 pt-space-xs border-t border-border-subtle"
                    >
                      <div className="flex items-start justify-between gap-space-sm text-body-sm">
                        <span className="shrink-0 text-on-surface-variant font-label-code">
                          Dureza Shore A:
                        </span>
                        <span className="font-semibold text-on-surface text-right">
                          70, 75, 80 e 90 Shore A
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-space-sm text-body-sm">
                        <span className="shrink-0 text-on-surface-variant font-label-code">
                          Acessórios:
                        </span>
                        <span className="font-semibold text-on-surface text-right">
                          Anéis Antiextrusão (Back-up)
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="p-space-lg pt-0 flex items-center gap-space-xs">
                    <a
                      className="w-full py-2 px-3 rounded bg-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed text-white font-headline-sm text-body-sm font-semibold text-center transition-colors"
                      href="#cotacao-rapida"
                    >
                      Cotar O-Rings
                    </a>
                  </div>
                </div>
                {/* Card 5: Vedações Usinadas CNC (SKF SEAL JET) */}
                <div
                  className="lg:col-span-2 bg-gradient-to-br from-primary via-primary-container to-industrial-dark rounded-xl text-on-primary overflow-hidden shadow-xl p-space-xl flex flex-col justify-between relative"
                >
                  <div className="absolute top-0 right-0 p-space-md opacity-10">
                    <span
                      className="material-symbols-outlined text-[160px] text-white"
                    >
                      precision_manufacturing
                    </span>
                  </div>
                  <div className="relative z-10 space-y-space-md">
                    <div
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <span
                        className="font-label-caps text-label-caps px-3 py-1 rounded-full bg-emerald-glow/20 text-emerald-glow border border-emerald-glow/40"
                      >
                        TECNOLOGIA EXCLUSIVA • PRODUÇÃO EXPRESSA
                      </span>
                      <span
                        className="font-label-code text-body-sm text-secondary-fixed"
                      >
                        Disponível em nossa sede
                      </span>
                    </div>
                    <div className="space-y-space-xs">
                      <h3
                        className="font-headline-xl text-headline-xl text-white font-bold"
                      >
                        Vedações Usinadas CNC (SKF SEAL JET)
                      </h3>
                      <p
                        className="font-body-lg text-body-lg text-white/85 max-w-2xl leading-relaxed"
                      >
                        Fornecemos vedações hidráulicas e pneumáticas sob medida em poucos minutos. Elimine o custo elevado de matrizes e prazos de semanas: usinagem de perfis padronizados ou customizados de 5 mm a mais de 600 mm de diâmetro.
                      </p>
                    </div>
                    {/* Tabela Técnica Sintética */}
                    <div
                      className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm pt-space-xs"
                    >
                      <div className="bg-white/10 p-space-sm rounded backdrop-blur-sm">
                        <span
                          className="font-label-caps text-[0.6875rem] text-emerald-glow block"
                        >
                          AGILIDADE
                        </span>
                        {" "}
                        <span
                          className="font-headline-sm text-body-md text-white font-semibold"
                        >
                          Pronto em Poucos Minutos
                        </span>
                        <p className="text-body-sm text-white/70 text-[0.75rem] mt-1">
                          Ideal para paradas de manutenção.
                        </p>
                      </div>
                      <div className="bg-white/10 p-space-sm rounded backdrop-blur-sm">
                        <span
                          className="font-label-caps text-[0.6875rem] text-emerald-glow block"
                        >
                          MATERIAIS VIRGENS
                        </span>
                        {" "}
                        <span
                          className="font-headline-sm text-body-md text-white font-semibold"
                        >
                          Tubos SKF Originais
                        </span>
                        <p className="text-body-sm text-white/70 text-[0.75rem] mt-1">
                          H-ECOPUR, T-ECOPUR, SKF Ecorub.
                        </p>
                      </div>
                      <div className="bg-white/10 p-space-sm rounded backdrop-blur-sm">
                        <span
                          className="font-label-caps text-[0.6875rem] text-emerald-glow block"
                        >
                          ENGENHARIA REVERSA
                        </span>
                        {" "}
                        <span
                          className="font-headline-sm text-body-md text-white font-semibold"
                        >
                          A Partir de Amostra Danificada
                        </span>
                        <p className="text-body-sm text-white/70 text-[0.75rem] mt-1">
                          Redesenho do perfil original.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div
                    className="relative z-10 pt-space-lg flex flex-wrap items-center gap-space-md border-t border-white/15 mt-space-md"
                  >
                    <a
                      className="w-full sm:w-auto justify-center px-space-md sm:px-space-xl py-space-sm rounded-lg bg-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed text-white font-headline-sm text-body-md font-semibold transition-colors inline-flex items-center gap-2"
                      href="#cotacao-rapida"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        bolt
                      </span>
                      Solicitar Usinagem Urgente
                    </a>
                    <span
                      className="text-white/70 font-label-code text-body-sm flex items-center gap-1.5"
                    >
                      <span
                        className="material-symbols-outlined text-emerald-glow text-[18px]"
                      >
                        verified
                      </span>
                      Tolerância micrométrica garantida
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* DIFERENCIAIS COMPETITIVOS & SOBRE A EMPRESA COM INSTALAÇÕES REAIS */}
          <section className="py-space-2xl bg-surface-slate relative">
            <div className="max-w-7xl mx-auto px-margin">
              <div
                className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center"
              >
                {/* Imagem da Sede Industrial da Empresa */}
                <div className="lg:col-span-6 relative">
                  <div
                    className="relative rounded-xl overflow-hidden shadow-xl border border-border-subtle"
                  >
                    <div className="h-[400px] w-full">
                      <img
                        className="w-full h-full object-cover"
                        data-alt="Industrial facade of the headquarters building in an industrial district featuring the corporate green color and company sign on the modern glass windows, clean paved entrance, and industrial precision facility exterior under daytime clear sky."
                        alt="Fachada da sede da empresa"
                        src="/img/fotos-da-empresa.jpg"
                       />
                    </div>
                    {/* Legenda da Unidade */}
                    <div
                      className="p-space-md bg-surface-card border-t border-border-subtle flex items-center justify-between"
                    >
                      <div>
                        <div
                          className="font-headline-sm text-headline-sm text-primary font-bold"
                        >
                          Unidade Industrial
                        </div>
                        <div
                          className="font-body-sm text-body-sm text-on-surface-variant"
                        >
                          Rua Exemplo, 000 - Cidade - UF
                        </div>
                      </div>
                      <span
                        className="px-space-xs py-1 rounded bg-secondary/10 text-secondary font-label-caps text-label-caps"
                      >
                        SEDE PRÓPRIA
                      </span>
                    </div>
                  </div>
                </div>
                {/* Descrição Institucional & Missão */}
                <div className="lg:col-span-6 space-y-space-md">
                  <div
                    className="inline-block font-label-caps text-label-caps text-secondary uppercase font-bold tracking-widest"
                  >
                    Autoridade Industrial Paranaense
                  </div>
                  <h2
                    className="font-headline-xl text-headline-xl text-primary font-bold leading-tight"
                  >
                    Sobre a Empresa: Excelência em Vedações Hidráulicas
                  </h2>
                  <p
                    className="font-body-md text-body-md text-on-surface-variant leading-relaxed"
                  >
                    A Empresa foi fundada por engenheiros e especialistas com mais de uma década de vivência prática em chão de fábrica. Nascemos com um propósito claro: entregar alternativas ágeis, confiáveis e de padrão internacional para vedações de cilindros hidráulicos, pneumáticos e toda a cadeia de suprimentos pesados.
                  </p>
                  <div
                    className="grid grid-cols-1 sm:grid-cols-2 gap-space-md pt-space-xs"
                  >
                    <div
                      className="p-space-md bg-surface-card rounded-lg border border-border-subtle space-y-1"
                    >
                      <div
                        className="flex items-center gap-2 text-primary font-headline-sm text-headline-sm font-bold"
                      >
                        <span
                          className="material-symbols-outlined text-secondary text-[22px]"
                        >
                          flag
                        </span>
                        Missão
                      </div>
                      <p
                        className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed"
                      >
                        Fornecer componentes de manutenção com tolerância zero a falhas, garantindo a continuidade operacional e a total satisfação técnica dos clientes.
                      </p>
                    </div>
                    <div
                      className="p-space-md bg-surface-card rounded-lg border border-border-subtle space-y-1"
                    >
                      <div
                        className="flex items-center gap-2 text-primary font-headline-sm text-headline-sm font-bold"
                      >
                        <span
                          className="material-symbols-outlined text-secondary text-[22px]"
                        >
                          visibility
                        </span>
                        Visão
                      </div>
                      <p
                        className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed"
                      >
                        Consolidar-se como o centro referencial de usinagem rápida e fornecimento especializado de vedações industriais no Sul e em todo o Brasil.
                      </p>
                    </div>
                  </div>
                  {/* Métricas de Credibilidade */}
                  <div
                    className="grid grid-cols-3 gap-space-sm pt-space-sm border-t border-border-subtle"
                  >
                    <div className="min-w-0 text-center px-0 py-space-xs sm:p-space-xs break-words">
                      <div
                        className="font-headline-xl text-headline-md sm:text-headline-xl font-bold text-primary"
                      >
                        890+
                      </div>
                      <div
                        className="font-label-code text-[11px] sm:text-body-sm text-on-surface-variant"
                      >
                        Indústrias Atendidas
                      </div>
                    </div>
                    <div className="min-w-0 text-center px-0 py-space-xs sm:p-space-xs break-words">
                      <div
                        className="font-headline-xl text-headline-md sm:text-headline-xl font-bold text-secondary"
                      >
                        30M+
                      </div>
                      <div
                        className="font-label-code text-[11px] sm:text-body-sm text-on-surface-variant"
                      >
                        Produtos Comercializados
                      </div>
                    </div>
                    <div className="min-w-0 text-center px-0 py-space-xs sm:p-space-xs break-words">
                      <div
                        className="font-headline-xl text-headline-md sm:text-headline-xl font-bold text-primary"
                      >
                        15+
                      </div>
                      <div
                        className="font-label-code text-[11px] sm:text-body-sm text-on-surface-variant"
                      >
                        Anos de Engenharia
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* SEÇÃO DE ATENDIMENTO, LOCALIZAÇÃO & SUPORTE TÉCNICO */}
          <section
            className="py-space-2xl bg-surface border-t border-border-subtle"
          >
            <div className="max-w-7xl mx-auto px-margin">
              <div
                className="bg-surface-card rounded-xl border border-border-subtle overflow-hidden shadow-lg"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Dados de Contato e Canais Diretos */}
                  <div className="lg:col-span-7 p-space-xl space-y-space-lg">
                    <div className="space-y-space-xs">
                      <div
                        className="font-label-caps text-label-caps text-secondary font-bold"
                      >
                        CONTATO DIRETO COM A ENGENHARIA
                      </div>
                      <h2
                        className="font-headline-xl text-headline-xl text-primary font-bold"
                      >
                        Fale com a Equipe Comercial e Técnica da Empresa
                      </h2>
                      <p
                        className="font-body-md text-body-md text-on-surface-variant"
                      >
                        Precisa de auxílio para especificar a matéria-prima correta do seu anel raspador ou retentor? Nossos técnicos estão disponíveis para atendimento consultivo.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                      <div
                        className="p-space-md bg-surface-slate rounded-lg border border-border-subtle flex items-start gap-3"
                      >
                        <span
                          className="material-symbols-outlined text-secondary text-[24px]"
                        >
                          call
                        </span>
                        <div>
                          <div
                            className="font-headline-sm text-body-md font-semibold text-primary"
                          >
                            Central Telefônica
                          </div>
                          <div
                            className="font-headline-sm text-headline-sm text-on-surface font-bold mt-1"
                          >
                            (00) 0000-0000
                          </div>
                          <div
                            className="font-body-sm text-body-sm text-on-surface-variant"
                          >
                            Segunda a Sexta: 08h às 18h
                          </div>
                        </div>
                      </div>
                      <div
                        className="p-space-md bg-surface-slate rounded-lg border border-border-subtle flex items-start gap-3"
                      >
                        <span
                          className="material-symbols-outlined text-secondary text-[24px]"
                        >
                          chat
                        </span>
                        <div>
                          <div
                            className="font-headline-sm text-body-md font-semibold text-primary"
                          >
                            Plantão WhatsApp
                          </div>
                          <div
                            className="font-headline-sm text-headline-sm text-on-surface font-bold mt-1"
                          >
                            (00) 00000-0000
                          </div>
                          <div
                            className="font-body-sm text-body-sm text-on-surface-variant"
                          >
                            Envio ágil de fotos e desenhos
                          </div>
                        </div>
                      </div>
                      <div
                        className="p-space-md bg-surface-slate rounded-lg border border-border-subtle flex items-start gap-3"
                      >
                        <span
                          className="material-symbols-outlined text-secondary text-[24px]"
                        >
                          mail
                        </span>
                        <div>
                          <div
                            className="font-headline-sm text-body-md font-semibold text-primary"
                          >
                            E-mail Comercial
                          </div>
                          <div
                            className="font-body-md text-body-md text-on-surface font-bold mt-1"
                          >
                            contato@empresa.com.br
                          </div>
                          <div
                            className="font-body-sm text-body-sm text-on-surface-variant"
                          >
                            Cotações corporativas e RFQs
                          </div>
                        </div>
                      </div>
                      <div
                        className="p-space-md bg-surface-slate rounded-lg border border-border-subtle flex items-start gap-3"
                      >
                        <span
                          className="material-symbols-outlined text-secondary text-[24px]"
                        >
                          storefront
                        </span>
                        <div>
                          <div
                            className="font-headline-sm text-body-md font-semibold text-primary"
                          >
                            Balcão de Atendimento
                          </div>
                          <div
                            className="font-body-sm text-body-sm text-on-surface font-medium mt-1"
                          >
                            Rua Exemplo, 000
                          </div>
                          <div
                            className="font-body-sm text-body-sm text-on-surface-variant"
                          >
                            Bairro - Cidade/UF - CEP 00000-000
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* Botões de Ação Imediata */}
                    <div
                      className="flex flex-wrap items-center gap-space-sm pt-space-xs"
                    >
                      <a
                        className="px-space-lg py-space-sm rounded bg-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed text-white font-headline-sm text-body-md font-semibold inline-flex items-center gap-2 transition-colors"
                        href="https://wa.me/5541996141352"
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          chat
                        </span>
                        Iniciar Conversa no WhatsApp
                      </a>
                      <a
                        className="px-space-lg py-space-sm rounded bg-surface-container hover:bg-surface-container-high text-primary font-headline-sm text-body-md font-semibold inline-flex items-center gap-2 transition-colors"
                        href="tel:0000000000"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          call
                        </span>
                        Ligar para Fábrica
                      </a>
                    </div>
                  </div>
                  {/* Mapa Integrado do Localizador da Unidade Industrial */}
                  <div
                    className="lg:col-span-5 bg-surface-slate border-l border-border-subtle p-space-md flex flex-col justify-between"
                  >
                    <div className="space-y-space-xs mb-space-sm">
                      <div className="flex items-center justify-between">
                        <span
                          className="font-label-caps text-label-caps text-primary font-bold"
                        >
                          MAPA DE ACESSO INDUSTRIAL
                        </span>
                        <span
                          className="font-label-code text-body-sm text-secondary font-semibold"
                        >
                          Fácil Acesso
                        </span>
                      </div>
                      <p
                        className="font-body-sm text-body-sm text-on-surface-variant"
                      >
                        Localizada no polo fabril da cidade, com estacionamento privativo para retirada de materiais expressos.
                      </p>
                    </div>
                    {/* Data Location Map Container */}
                    <div
                      className="w-full h-80 rounded-lg overflow-hidden shadow-inner border border-border-subtle relative"
                      data-location="Rua Exemplo, 000, Bairro, Cidade, UF, Brasil"
                    >
                      <iframe
                        className="w-full h-full border-0"
                        src="https://www.google.com/maps?q=Brasil&output=embed"
                        title="Localização da Empresa no Google Maps"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                      ></iframe>
                      <div
                        className="absolute bottom-3 left-3 bg-surface-card/95 backdrop-blur-md p-2 rounded shadow border border-border-subtle text-body-sm"
                      >
                        <span className="font-bold text-primary block">
                          Empresa
                        </span>
                        {" "}
                        <span className="text-on-surface-variant text-[0.75rem]">
                          Bairro, Cidade - UF
                        </span>
                      </div>
                    </div>
                    <div className="pt-space-sm">
                      <a
                        className="w-full py-2 bg-surface-container-high hover:bg-surface-container text-primary font-headline-sm text-body-sm font-semibold rounded text-center block transition-colors"
                        href="https://maps.google.com/?q=Brasil"
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        Abrir Rota no Google Maps →
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      <FooterHome />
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
