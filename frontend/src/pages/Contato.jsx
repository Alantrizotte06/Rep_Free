import Header from "../components/Header";
import FooterDefault from "../components/FooterDefault";
import { useRef, useState } from "react";
import usePageMeta from "../hooks/usePageMeta";
import { api } from "../lib/api";

export default function Contato() {
  usePageMeta("Vedações e Gaxetas Industriais", "bg-surface font-body-md text-on-surface antialiased");

  const formRef = useRef(null);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [faqAbertos, setFaqAbertos] = useState(() => new Set());

  const toggleFaq = (i) =>
    setFaqAbertos((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });

  async function handleSubmit(event) {
    event.preventDefault();
    const f = formRef.current.elements;
    setEnviando(true);
    try {
      await api.enviarContato({
        nome: f["input-nome"].value,
        empresa: f["input-empresa"].value,
        email: f["input-email"].value,
        telefone: f["input-telefone"].value,
        assunto: f["select-assunto"].value,
        mensagem: f["input-mensagem"].value,
      });
      setEnviado(true);
      formRef.current.reset();
    } catch (err) {
      alert(`Não foi possível enviar sua mensagem: ${err.message}`);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <Header />
      <main
        className="w-full bg-surface min-h-[calc(100vh-20rem)] pt-20"
      >
        <div className="flex flex-col w-full">
          {/* Top Technical Banner / Operational Status Bar */}
          <section
            className="w-full bg-industrial-dark text-on-primary py-space-xs px-margin"
          >
            <div
              className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-space-sm font-label-code text-body-sm"
            >
              <div className="flex items-center gap-space-sm">
                <span
                  className="inline-flex items-center gap-1.5 px-space-xs py-0.5 rounded-lg bg-emerald-glow/20 text-emerald-glow font-bold"
                >
                  <span
                    className="w-2 h-2 rounded-full bg-emerald-glow animate-pulse"
                  ></span>
                  CENTRAL TÉCNICA OPERACIONAL
                </span>
                <span className="text-on-primary/60 hidden sm:inline">
                  |
                </span>
                <span className="text-on-primary/80 hidden sm:inline">
                  Atendimento Industrial: Seg a Sex 08:00 – 18:00
                </span>
              </div>
              <div className="flex items-center gap-space-md">
                <span className="text-on-primary/80 hidden md:inline">
                  Cidade/UF • Polo Industrial
                </span>
                <a
                  className="inline-flex items-center gap-1 text-emerald-glow hover:text-white transition-colors"
                  href="https://wa.me/5541996141352"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    bolt
                  </span>
                  <span>
                    Plantão Especializado Ativo
                  </span>
                </a>
              </div>
            </div>
          </section>
          {/* Hero Section */}
          <section
            className="w-full bg-gradient-to-b from-primary-container via-primary-container/95 to-primary text-on-primary py-space-2xl px-margin relative overflow-hidden"
          >
            <div className="max-w-7xl mx-auto relative z-10">
              <div
                className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-xl"
              >
                <div className="max-w-3xl space-y-space-md">
                  <div
                    className="inline-flex items-center gap-2 px-space-sm py-1 rounded-lg bg-white/10 text-emerald-glow font-label-caps"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      contact_support
                    </span>
                    <span>
                      EQUIPE TÉCNICA • FORNECIMENTO • LOGÍSTICA
                    </span>
                  </div>
                  <h1
                    className="font-display-hero text-headline-xl md:text-display-hero text-white tracking-tight leading-tight"
                  >
                    Fale com a Equipe Técnica e Comercial da Empresa
                  </h1>
                  <p
                    className="font-body-lg text-body-lg text-white/85 max-w-2xl leading-relaxed"
                  >
                    Canais imediatos para engenheiros mecânicos, gestores de suprimentos e equipes de manutenção preditiva. Apoio técnico para gaxetas usinadas SKF Seal Jet, anéis O-Ring de bancada, retentores e projetos especiais sob amostra.
                  </p>
                </div>
                {/* Quick Access Metric Card */}
                <div
                  className="bg-industrial-dark/80 backdrop-blur-md rounded-xl p-space-md shadow-xl lg:min-w-[340px] space-y-space-sm"
                >
                  <div
                    className="flex items-center justify-between text-on-primary/70 font-label-caps text-label-caps"
                  >
                    <span>
                      TEMPO MÉDIO DE RESPOSTA
                    </span>
                    <span className="text-emerald-glow font-label-code">
                      {"<"} 15 MINUTOS
                    </span>
                  </div>
                  <div className="space-y-space-xs text-white">
                    <a
                      className="flex items-center justify-between p-space-xs rounded-lg hover:bg-white/10 transition-colors"
                      href="tel:0000000000"
                    >
                      <span
                        className="font-headline-sm text-body-md flex items-center gap-2"
                      >
                        <span
                          className="material-symbols-outlined text-emerald-glow text-[20px]"
                        >
                          call
                        </span>
                        (00) 0000-0000
                      </span>
                      <span
                        className="font-label-caps text-[0.7rem] bg-white/10 px-2 py-0.5 rounded text-white/90"
                      >
                        TELEFONE FIXO
                      </span>
                    </a>
                    {" "}
                    <a
                      className="flex items-center justify-between p-space-xs rounded-lg bg-secondary/80 hover:bg-secondary transition-colors text-white"
                      href="https://wa.me/5541996141352"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <span
                        className="font-headline-sm text-body-md flex items-center gap-2"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          chat
                        </span>
                        (00) 00000-0000
                      </span>
                      <span
                        className="font-label-caps text-[0.7rem] bg-black/20 px-2 py-0.5 rounded text-white font-bold"
                      >
                        WHATSAPP
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* Channels Bento Grid */}
          <section className="w-full bg-surface-slate py-space-2xl px-margin">
            <div className="max-w-7xl mx-auto space-y-space-xl">
              <div
                className="flex flex-col md:flex-row md:items-end justify-between gap-space-sm"
              >
                <div>
                  <span
                    className="font-label-caps text-label-caps text-secondary font-bold"
                  >
                    INFRAESTRUTURA DE COMUNICAÇÃO
                  </span>
                  <h2
                    className="font-headline-xl text-headline-xl text-on-surface"
                  >
                    Canais Oficiais de Atendimento
                  </h2>
                </div>
                <p
                  className="font-body-md text-body-md text-on-surface-variant max-w-md"
                >
                  Conexão direta com balcão de retirada fabril, mesa de orçamentos e especialistas técnicos de materiais.
                </p>
              </div>
              <div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md"
              >
                {/* Balcao & Retirada */}
                <div
                  className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-space-md">
                    <div
                      className="w-12 h-12 rounded-lg bg-primary-container text-white flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-[24px]">
                        warehouse
                      </span>
                    </div>
                    <div>
                      <span
                        className="font-label-caps text-label-caps text-on-surface-variant font-semibold"
                      >
                        LOGÍSTICA • RETIRADA EXPRESSA
                      </span>
                      <h3
                        className="font-headline-md text-headline-md text-on-surface mt-1"
                      >
                        Balcão Fabril
                      </h3>
                    </div>
                    <p
                      className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                    >
                      Rua Exemplo, 000
                      <br />
                      {" "}Bairro • Cidade - UF
                      <br />
                      {" "}CEP: 00000-000
                    </p>
                    <div
                      className="bg-surface-container-low p-space-xs rounded-lg space-y-1"
                    >
                      <p
                        className="font-label-code text-body-sm text-primary font-bold flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          schedule
                        </span>
                        Seg a Sex: 08:00 às 18:00
                      </p>
                      <p
                        className="font-body-sm text-[0.75rem] text-on-surface-variant"
                      >
                        Estacionamento frontal para utilitários e caminhões de carga fracionada.
                      </p>
                    </div>
                  </div>
                  <div className="pt-space-md">
                    <a
                      className="inline-flex items-center gap-1 font-headline-sm text-body-sm text-secondary hover:text-primary transition-colors"
                      href="#mapa-industrial"
                    >
                      <span>
                        Como chegar
                      </span>
                      <span className="material-symbols-outlined text-[16px]">
                        south
                      </span>
                    </a>
                  </div>
                </div>
                {/* Central Telefonica */}
                <div
                  className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-space-md">
                    <div
                      className="w-12 h-12 rounded-lg bg-surface-container text-primary flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-[24px]">
                        phone_in_talk
                      </span>
                    </div>
                    <div>
                      <span
                        className="font-label-caps text-label-caps text-on-surface-variant font-semibold"
                      >
                        TELEFONE INDUSTRIAL DEDICADO
                      </span>
                      <h3
                        className="font-headline-md text-headline-md text-on-surface mt-1"
                      >
                        Central Telefônica
                      </h3>
                    </div>
                    <p
                      className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                    >
                      Triagem de ramais direta para cotações urgentes, conferência de estoques SKF e suporte a pedidos corporativos.
                    </p>
                    <div className="bg-surface-container-low p-space-sm rounded-lg">
                      <a
                        className="font-headline-lg text-headline-md font-bold text-primary block hover:text-secondary transition-colors"
                        href="tel:0000000000"
                      >
                        (00) 0000-0000
                      </a>
                    </div>
                  </div>
                  <div className="pt-space-md">
                    <a
                      className="inline-flex items-center gap-1 font-headline-sm text-body-sm text-primary hover:text-secondary transition-colors"
                      href="tel:0000000000"
                    >
                      <span>
                        Discar agora
                      </span>
                      <span className="material-symbols-outlined text-[16px]">
                        call_made
                      </span>
                    </a>
                  </div>
                </div>
                {/* WhatsApp */}
                <div
                  className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-space-md">
                    <div
                      className="w-12 h-12 rounded-lg bg-secondary text-white flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-[24px]">
                        forum
                      </span>
                    </div>
                    <div>
                      <span
                        className="font-label-caps text-label-caps text-secondary font-bold"
                      >
                        AGILIDADE EM MANUTENÇÃO
                      </span>
                      <h3
                        className="font-headline-md text-headline-md text-on-surface mt-1"
                      >
                        WhatsApp Técnico
                      </h3>
                    </div>
                    <p
                      className="font-body-md text-body-sm text-on-surface-variant leading-relaxed"
                    >
                      Envio instantâneo de fotos de gaxetas rompidas, esquemas em PDF, cotas de paquímetro e especificações para urgências.
                    </p>
                    <div className="bg-surface-container-low p-space-sm rounded-lg">
                      <a
                        className="font-headline-lg text-headline-md font-bold text-secondary block hover:text-primary transition-colors"
                        href="https://wa.me/5541996141352"
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        (00) 00000-0000
                      </a>
                      {" "}
                      <span
                        className="font-label-code text-[0.75rem] text-emerald-glow block mt-1 font-semibold flex items-center gap-1"
                      >
                        <span className="w-2 h-2 rounded-full bg-emerald-glow"></span>
                        Especialistas Online
                      </span>
                    </div>
                  </div>
                  <div className="pt-space-md">
                    <a
                      className="inline-flex items-center gap-1 font-headline-sm text-body-sm text-secondary hover:text-primary transition-colors font-bold"
                      href="https://wa.me/5541996141352"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <span>
                        Abrir Conversa WhatsApp
                      </span>
                      <span className="material-symbols-outlined text-[16px]">
                        arrow_forward
                      </span>
                    </a>
                  </div>
                </div>
                {/* Emails Setoriais */}
                <div
                  className="bg-surface-card rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-space-md">
                    <div
                      className="w-12 h-12 rounded-lg bg-tertiary-container text-white flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-[24px]">
                        mark_email_read
                      </span>
                    </div>
                    <div>
                      <span
                        className="font-label-caps text-label-caps text-on-surface-variant font-semibold"
                      >
                        CAIXAS CORPORATIVAS
                      </span>
                      <h3
                        className="font-headline-md text-headline-md text-on-surface mt-1"
                      >
                        E-mails Diretos
                      </h3>
                    </div>
                    <div className="space-y-space-xs font-label-code text-body-sm">
                      <div className="p-space-xs rounded bg-surface-slate">
                        <span
                          className="text-on-surface-variant text-[0.7rem] block font-bold"
                        >
                          GERAL • DIRETORIA
                        </span>
                        {" "}
                        <a
                          className="text-primary hover:text-secondary font-medium"
                          href="mailto:contato@empresa.com.br"
                        >
                          contato@empresa.com.br
                        </a>
                      </div>
                      <div className="p-space-xs rounded bg-surface-slate">
                        <span
                          className="text-on-surface-variant text-[0.7rem] block font-bold"
                        >
                          COTAÇÕES • PEDIDOS
                        </span>
                        {" "}
                        <a
                          className="text-primary hover:text-secondary font-medium"
                          href="mailto:vendas@empresa.com.br"
                        >
                          vendas@empresa.com.br
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="pt-space-md">
                    <a
                      className="inline-flex items-center gap-1 font-headline-sm text-body-sm text-tertiary hover:text-secondary transition-colors"
                      href="mailto:vendas@empresa.com.br"
                    >
                      <span>
                        Escrever para Vendas
                      </span>
                      <span className="material-symbols-outlined text-[16px]">
                        send
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* Interactive Industrial Logistics & Route Guide */}
          <section
            className="w-full bg-surface py-space-2xl px-margin"
            id="mapa-industrial"
          >
            <div className="max-w-7xl mx-auto space-y-space-xl">
              <div
                className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md"
              >
                <div className="space-y-space-xs max-w-2xl">
                  <span
                    className="font-label-caps text-label-caps text-secondary font-bold"
                  >
                    GEOLOCALIZAÇÃO INDUSTRIAL
                  </span>
                  <h2
                    className="font-headline-xl text-headline-xl text-on-surface"
                  >
                    Base Operacional
                  </h2>
                  <p
                    className="font-body-md text-body-md text-on-surface-variant"
                  >
                    Localização estratégica com acesso rápido às principais rodovias, facilitando fretes rápidos para todo o país.
                  </p>
                </div>
                <div
                  className="flex items-center gap-space-sm font-label-code text-body-sm"
                >
                  <span
                    className="px-space-sm py-1 rounded-lg bg-surface-container font-semibold text-primary flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      local_shipping
                    </span>
                    Acesso Livre a Veículos Pesados
                  </span>
                  <span
                    className="px-space-sm py-1 rounded-lg bg-surface-container-high font-semibold text-on-surface flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      local_parking
                    </span>
                    4 Vagas para Clientes
                  </span>
                </div>
              </div>
              {/* Map & Access Details Container */}
              <div
                className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-stretch"
              >
                {/* Interactive Map Visual Element */}
                <div
                  className="lg:col-span-8 bg-surface-card rounded-xl shadow-md overflow-hidden flex flex-col"
                >
                  <div
                    className="relative w-full h-[440px] bg-surface-container-highest"
                  >
                    <iframe
                      className="w-full h-full border-0"
                      src="https://www.google.com/maps?q=Brasil&output=embed"
                      title="Localização da Empresa no Google Maps"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    ></iframe>
                    {/* Pin Overlay Tag */}
                    <div
                      className="absolute top-6 left-6 bg-industrial-dark/95 text-white p-space-md rounded-xl shadow-2xl max-w-xs backdrop-blur-sm"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-3 h-3 rounded-full bg-emerald-glow"></span>
                        <span className="font-headline-sm text-body-sm font-bold">
                          EMPRESA
                        </span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-primary/80">
                        Rua Exemplo, 000 • Bairro, Cidade
                      </p>
                      <div
                        className="mt-3 pt-2 flex items-center justify-between text-[0.75rem] font-label-code text-emerald-glow"
                      >
                        <span>
                          COORD: 25.5019° S, 49.3242° W
                        </span>
                        <a
                          className="text-white underline hover:text-emerald-glow"
                          href="https://maps.google.com/?q=Brasil"
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          Abrir no Maps
                        </a>
                      </div>
                    </div>
                  </div>
                  {/* Logistics Amenities Bar */}
                  <div
                    className="bg-surface-slate p-space-md grid grid-cols-1 sm:grid-cols-3 gap-space-md text-on-surface"
                  >
                    <div className="flex items-start gap-space-xs">
                      <span
                        className="material-symbols-outlined text-secondary text-[20px] mt-0.5"
                      >
                        verified_user
                      </span>
                      <div>
                        <span className="font-headline-sm text-body-sm block font-bold">
                          Expedição
                        </span>
                        {" "}
                        <span
                          className="font-body-sm text-body-sm text-on-surface-variant"
                        >
                          Conferência de NFe e expedição rápida sem burocracia.
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-space-xs">
                      <span
                        className="material-symbols-outlined text-secondary text-[20px] mt-0.5"
                      >
                        precision_manufacturing
                      </span>
                      <div>
                        <span className="font-headline-sm text-body-sm block font-bold">
                          Laboratório de Medição
                        </span>
                        {" "}
                        <span
                          className="font-body-sm text-body-sm text-on-surface-variant"
                        >
                          Traga sua amostra gasta para leitura em projetor de perfil.
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-space-xs">
                      <span
                        className="material-symbols-outlined text-secondary text-[20px] mt-0.5"
                      >
                        speed
                      </span>
                      <div>
                        <span className="font-headline-sm text-body-sm block font-bold">
                          Despacho Mesmo Dia
                        </span>
                        {" "}
                        <span
                          className="font-body-sm text-body-sm text-on-surface-variant"
                        >
                          Pedidos de linha padrão expedidos até as 16:30h.
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Route Guidance Cards */}
                <div
                  className="lg:col-span-4 flex flex-col justify-between gap-space-md"
                >
                  <div
                    className="bg-surface-card rounded-xl p-space-lg shadow-sm space-y-space-md"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-primary text-[24px]"
                      >
                        alt_route
                      </span>
                      <h3
                        className="font-headline-sm text-headline-sm text-on-surface"
                      >
                        Diretrizes de Rota Terrestre
                      </h3>
                    </div>
                    <div
                      className="space-y-space-sm text-on-surface-variant font-body-sm"
                    >
                      <div className="bg-surface-slate p-space-sm rounded-lg space-y-1">
                        <span
                          className="font-label-caps text-label-caps text-primary font-bold block"
                        >
                          1. VIA CONTORNO SUL (BR-376 / BR-277)
                        </span>
                        <p>
                          Siga pela via principal de acesso ao bairro até o nosso endereço.
                        </p>
                      </div>
                      <div className="bg-surface-slate p-space-sm rounded-lg space-y-1">
                        <span
                          className="font-label-caps text-label-caps text-primary font-bold block"
                        >
                          2. VIA LINHA VERDE / BR-116
                        </span>
                        <p>
                          Utilize a rota indicada pelo seu aplicativo de navegação até o nosso endereço.
                        </p>
                      </div>
                      <div className="bg-surface-slate p-space-sm rounded-lg space-y-1">
                        <span
                          className="font-label-caps text-label-caps text-secondary font-bold block"
                        >
                          3. ÁREA DE ESTACIONAMENTO & CARGA
                        </span>
                        <p>
                          Estacionamento exclusivo frontal para clientes e vaga nivelada para vans e caminhões toco de transportadoras parceiras.
                        </p>
                      </div>
                    </div>
                  </div>
                  {/* Quick Actions Button Group */}
                  <div
                    className="bg-primary-container text-white p-space-md rounded-xl space-y-space-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="font-label-caps text-label-caps text-emerald-glow"
                      >
                        COTAÇÃO PRESENCIAL
                      </span>
                      <span className="material-symbols-outlined text-emerald-glow">
                        pin_drop
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-white/90">
                      Precisa que nossos engenheiros meçam um alojamento ou amostra na hora? Visite nosso balcão técnico sem necessidade de agendamento prévio.
                    </p>
                    <a
                      className="inline-flex w-full items-center justify-center gap-2 px-space-md py-space-xs rounded-lg bg-emerald-glow text-industrial-dark font-headline-sm text-body-sm font-bold hover:bg-white transition-colors"
                      href="https://maps.google.com/?q=Brasil"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        directions
                      </span>
                      <span>
                        Navegar via Google Maps
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* Technical Inquiry Form & Direct Dispatch */}
          <section
            className="w-full bg-surface-slate py-space-3xl px-margin relative"
          >
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-2xl">
                {/* Form Context & SLA Commitment */}
                <div className="lg:col-span-5 space-y-space-lg">
                  <div className="space-y-space-xs">
                    <span
                      className="font-label-caps text-label-caps text-secondary font-bold"
                    >
                      PROTOCOLO DE ATENDIMENTO B2B
                    </span>
                    <h2
                      className="font-headline-xl text-headline-xl text-on-surface"
                    >
                      Envie sua Mensagem ou Desenho Técnico
                    </h2>
                    <p
                      className="font-body-md text-body-md text-on-surface-variant leading-relaxed"
                    >
                      Preencha os campos ao lado com as especificações da sua demanda. Nossa equipe de aplicação analisará fluidos de trabalho, pressões e temperaturas para retornar com a melhor proposta comercial.
                    </p>
                  </div>
                  {/* Trust Badges & Metrics */}
                  <div className="space-y-space-md">
                    <div
                      className="flex items-center gap-space-md p-space-md rounded-xl bg-surface-card shadow-sm"
                    >
                      <div
                        className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0"
                      >
                        <span className="material-symbols-outlined text-[24px]">
                          verified
                        </span>
                      </div>
                      <div>
                        <h4
                          className="font-headline-sm text-body-md font-bold text-on-surface"
                        >
                          Qualidade e Certificação
                        </h4>
                        <p
                          className="font-body-sm text-body-sm text-on-surface-variant"
                        >
                          Matérias-primas virgens com certificado de análise técnica de lote e rastreabilidade total.
                        </p>
                      </div>
                    </div>
                    <div
                      className="flex items-center gap-space-md p-space-md rounded-xl bg-surface-card shadow-sm"
                    >
                      <div
                        className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0"
                      >
                        <span className="material-symbols-outlined text-[24px]">
                          timer
                        </span>
                      </div>
                      <div>
                        <h4
                          className="font-headline-sm text-body-md font-bold text-on-surface"
                        >
                          Plantão Pára-Máquina
                        </h4>
                        <p
                          className="font-body-sm text-body-sm text-on-surface-variant"
                        >
                          Usinagem expressa de gaxetas e retentores SKF em minutos para indústrias em parada emergencial.
                        </p>
                      </div>
                    </div>
                    <div
                      className="flex items-center gap-space-md p-space-md rounded-xl bg-surface-card shadow-sm"
                    >
                      <div
                        className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0"
                      >
                        <span className="material-symbols-outlined text-[24px]">
                          shield
                        </span>
                      </div>
                      <div>
                        <h4
                          className="font-headline-sm text-body-md font-bold text-on-surface"
                        >
                          Sigilo e Termo de Confidencialidade
                        </h4>
                        <p
                          className="font-body-sm text-body-sm text-on-surface-variant"
                        >
                          Garantia total de sigilo para projetos mecânicos e desenhos industriais confidenciais sob NDA.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Contact Form Card */}
                <div className="lg:col-span-7">
                  <div className="bg-surface-card rounded-xl p-space-xl shadow-lg">
                    <form
                      className="space-y-space-md"
                      id="contact-form"
                      ref={formRef}
                      onSubmit={handleSubmit}
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                        <div className="space-y-1">
                          <label
                            className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                            htmlFor="input-nome"
                          >
                            Nome Completo{" "}
                            <span className="text-urgent-red">
                              *
                            </span>
                          </label>
                          {" "}
                          <input
                            className="w-full h-11 px-3 bg-surface-card rounded-lg font-body-md text-body-md text-on-surface focus:outline-none focus:bg-surface-container-low transition-colors shadow-sm"
                            id="input-nome"
                            placeholder="Ex: Alan Trizotte"
                            required
                            type="text"
                           />
                        </div>
                        <div className="space-y-1">
                          <label
                            className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                            htmlFor="input-empresa"
                          >
                            Razão Social / Empresa{" "}
                            <span className="text-urgent-red">
                              *
                            </span>
                          </label>
                          {" "}
                          <input
                            className="w-full h-11 px-3 bg-surface-card rounded-lg font-body-md text-body-md text-on-surface focus:outline-none focus:bg-surface-container-low transition-colors shadow-sm"
                            id="input-empresa"
                            placeholder="Ex: Trizottech tecnologia LTDA"
                            required
                            type="text"
                           />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                        <div className="space-y-1">
                          <label
                            className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                            htmlFor="input-email"
                          >
                            E-mail Corporativo{" "}
                            <span className="text-urgent-red">
                              *
                            </span>
                          </label>
                          {" "}
                          <input
                            className="w-full h-11 px-3 bg-surface-card rounded-lg font-body-md text-body-md text-on-surface focus:outline-none focus:bg-surface-container-low transition-colors shadow-sm"
                            id="input-email"
                            placeholder="alan.trizotte@trizottech.com.br"
                            required
                            type="email"
                           />
                        </div>
                        <div className="space-y-1">
                          <label
                            className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                            htmlFor="input-telefone"
                          >
                            Telefone / Celular com DDD{" "}
                            <span className="text-urgent-red">
                              *
                            </span>
                          </label>
                          {" "}
                          <input
                            className="w-full h-11 px-3 bg-surface-card rounded-lg font-body-md text-body-md text-on-surface focus:outline-none focus:bg-surface-container-low transition-colors shadow-sm"
                            id="input-telefone"
                            placeholder="(00) 00000-0000"
                            required
                            type="tel"
                           />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label
                          className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                          htmlFor="select-assunto"
                        >
                          Departamento ou Assunto{" "}
                          <span className="text-urgent-red">
                            *
                          </span>
                        </label>
                        <div className="relative">
                          <select
                            className="w-full h-11 px-3 appearance-none bg-surface-card rounded-lg font-body-md text-body-md text-on-surface focus:outline-none focus:bg-surface-container-low transition-colors shadow-sm"
                            id="select-assunto"
                            required
                            defaultValue=""
                          >
                            <option disabled value="">
                              Selecione a finalidade do contato
                            </option>
                            <option value="comercial">
                              Cotação Comercial & Venda de Vedações
                            </option>
                            <option value="suporte-tecnico">
                              Suporte Técnico & Medição
                            </option>
                            <option value="parcerias">
                              Parcerias de Fornecimento & Revenda Autorizada
                            </option>
                            <option value="trabalhe-conosco">
                              Trabalhe Conosco
                            </option>
                          </select>
                          <span
                            className="material-symbols-outlined absolute right-3 top-3 text-on-surface-variant pointer-events-none text-[20px]"
                          >
                            expand_more
                          </span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label
                            className="block font-headline-sm text-body-sm font-semibold text-on-surface"
                            htmlFor="input-mensagem"
                          >
                            Mensagem • Detalhes da Solicitação{" "}
                            <span className="text-urgent-red">
                              *
                            </span>
                          </label>
                          <span
                            className="font-label-code text-[0.75rem] text-on-surface-variant"
                          >
                            Especificar: Fluido, Pressão, Ø Interno x Externo
                          </span>
                        </div>
                        <textarea
                          className="w-full p-3 bg-surface-card rounded-lg font-body-md text-body-md text-on-surface focus:outline-none focus:bg-surface-container-low transition-colors shadow-sm resize-y"
                          id="input-mensagem"
                          placeholder="Descreva os itens necessários, modelos, quantidades ou informe se possui amostra física para bancada..."
                          required
                          rows="4"
                        ></textarea>
                      </div>
                      <div
                        className="flex flex-col sm:flex-row items-center justify-between gap-space-md pt-space-xs"
                      >
                        <span
                          className="font-body-sm text-[0.75rem] text-on-surface-variant"
                        >
                          <strong>
                            Ao enviar, você autoriza o tratamento dos dados corporativos conforme a LGPD para retorno do contato.
                          </strong>
                        </span>
                        <button
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-space-xl py-space-sm bg-secondary text-white font-headline-sm text-body-md font-bold rounded-lg hover:bg-primary transition-all shadow-md shrink-0"
                          type="submit"
                          disabled={enviando}
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            send
                          </span>
                          <span>
                            Enviar Solicitação
                          </span>
                        </button>
                      </div>
                      {/* Interactive Feedback Simulation */}
                      <div
                        className={`${enviado ? "" : "hidden "}p-space-md bg-secondary/10 rounded-lg text-secondary flex items-start gap-2`}
                        id="form-feedback"
                      >
                        <span className="material-symbols-outlined text-[20px] mt-0.5">
                          check_circle
                        </span>
                        <div className="text-body-sm font-body-md">
                          <strong>
                            Solicitação enviada com sucesso!
                          </strong>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* Technical FAQ Accordion Section */}
          <section className="w-full bg-surface py-space-2xl px-margin">
            <div className="max-w-4xl mx-auto space-y-space-xl">
              <div className="text-center space-y-space-xs">
                <span
                  className="font-label-caps text-label-caps text-secondary font-bold"
                >
                  DÚVIDAS FREQUENTES • POLÍTICAS INDUSTRIAIS
                </span>
                <h2
                  className="font-headline-xl text-headline-xl text-on-surface"
                >
                  Perguntas Frequentes (FAQ)
                </h2>
                <p
                  className="font-body-md text-body-md text-on-surface-variant max-w-xl mx-auto"
                >
                  Condições de faturamento mercantil PJ, despacho logístico nacional e processos de análise de peças em bancada.
                </p>
              </div>
              <div className="space-y-space-sm" id="faq-accordion">
                {/* FAQ 1 */}
                <div
                  className="bg-surface-card rounded-xl p-space-md shadow-sm transition-all"
                >
                  <button
                    className="w-full flex items-center justify-between text-left focus:outline-none group"
                    onClick={() => toggleFaq(0)}
                    type="button"
                  >
                    <span
                      className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors flex items-center gap-2"
                    >
                      <span className="w-2 h-2 rounded-full bg-secondary"></span>
                      Como funcionam os envios para outras cidades e estados do Brasil?
                    </span>
                    <span
                      className={`material-symbols-outlined faq-icon text-on-surface-variant transition-transform duration-200${faqAbertos.has(0) ? " rotate-180" : ""}`}
                    >
                      expand_more
                    </span>
                  </button>
                  <div
                    className={`${faqAbertos.has(0) ? "" : "hidden "}pt-space-md text-body-md text-on-surface-variant leading-relaxed`}
                  >
                    <p>
                      A Empresa atende a nível nacional com embarques diários saindo da nossa sede. Trabalhamos com:
                    </p>
                    <ul className="list-disc pl-5 mt-2 space-y-1 font-body-sm">
                      <li>
                        <strong>
                          Transportadora do cliente (FOB):
                        </strong>
                        {" "}Coleta em nosso balcão ou despacho pela sua transportadora homologada de preferência.
                      </li>
                      <li>
                        <strong>
                          Despacho expresso urgente:
                        </strong>
                        {" "}Modal aéreo (Gollog, Latam Cargo, Azul Cargo) para componentes de parada crítica.
                      </li>
                      <li>
                        <strong>
                          Frete fracionado padrão (CIF ou FOB):
                        </strong>
                        {" "}Parcerias com as principais operadoras rodoviárias (Jadlog, Braspress, TNT, Rodonaves).
                      </li>
                    </ul>
                  </div>
                </div>
                {/* FAQ 2 */}
                <div
                  className="bg-surface-card rounded-xl p-space-md shadow-sm transition-all"
                >
                  <button
                    className="w-full flex items-center justify-between text-left focus:outline-none group"
                    onClick={() => toggleFaq(1)}
                    type="button"
                  >
                    <span
                      className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors flex items-center gap-2"
                    >
                      <span className="w-2 h-2 rounded-full bg-secondary"></span>
                      A Empresa realiza faturamento via boleto bancário para Pessoa Jurídica (PJ)?
                    </span>
                    <span
                      className={`material-symbols-outlined faq-icon text-on-surface-variant transition-transform duration-200${faqAbertos.has(1) ? " rotate-180" : ""}`}
                    >
                      expand_more
                    </span>
                  </button>
                  <div
                    className={`${faqAbertos.has(1) ? "" : "hidden "}pt-space-md text-body-md text-on-surface-variant leading-relaxed`}
                  >
                    <p>
                      Sim. Dispomos de condições de crédito corporativo para clientes industriais após rápida análise cadastral de CNPJ:
                    </p>
                    <ul className="list-disc pl-5 mt-2 space-y-1 font-body-sm">
                      <li>
                        <strong>
                          Prazos habituais:
                        </strong>
                        {" "}14, 21, 28, 30 ou 30/60 dias conforme volume mensal e histórico comercial.
                      </li>
                      <li>
                        <strong>
                          Primeira compra:
                        </strong>
                        {" "}Pode ser faturada via boleto mediante envio prévio do Sintegra, referências comerciais e aprovação pelo setor financeiro em até 2 horas.
                      </li>
                      <li>
                        <strong>
                          Outras formas aceitas:
                        </strong>
                        {" "}Cartão BNDES, Pix Corporativo e transferência bancária direta com NFe inclusa.
                      </li>
                    </ul>
                  </div>
                </div>
                {/* FAQ 3 */}
                <div
                  className="bg-surface-card rounded-xl p-space-md shadow-sm transition-all"
                >
                  <button
                    className="w-full flex items-center justify-between text-left focus:outline-none group"
                    onClick={() => toggleFaq(2)}
                    type="button"
                  >
                    <span
                      className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors flex items-center gap-2"
                    >
                      <span className="w-2 h-2 rounded-full bg-secondary"></span>
                      Qual é a política para envio de amostras físicas para análise de bancada?
                    </span>
                    <span
                      className={`material-symbols-outlined faq-icon text-on-surface-variant transition-transform duration-200${faqAbertos.has(2) ? " rotate-180" : ""}`}
                    >
                      expand_more
                    </span>
                  </button>
                  <div
                    className={`${faqAbertos.has(2) ? "" : "hidden "}pt-space-md text-body-md text-on-surface-variant leading-relaxed`}
                  >
                    <p>
                      Muitas vedações industriais sofrem deformação, desgaste químico ou perda da gravação de código original. Por isso, oferecemos engenharia reversa completa:
                    </p>
                    <ul className="list-disc pl-5 mt-2 space-y-1 font-body-sm">
                      <li>
                        <strong>
                          Recebimento de amostra:
                        </strong>
                        {" "}Você pode enviar a peça danificada via Correios/transportadora ou entregá-la no nosso balcão.
                      </li>
                      <li>
                        <strong>
                          Metrologia técnica:
                        </strong>
                        {" "}Nossos técnicos utilizam paquímetros digitais, micrômetros e projetores ópticos de perfil para reconstruir o alojamento nominal e a dureza Shore original (durômetro calibrado).
                      </li>
                      <li>
                        <strong>
                          Sem custo de análise:
                        </strong>
                        {" "}O estudo de compatibilidade geométrica e recomendação de composto (Poliuretano, Viton, NBR, PTFE) é isento de cobrança para orçamentos industriais.
                      </li>
                    </ul>
                  </div>
                </div>
                {/* FAQ 4 */}
                <div
                  className="bg-surface-card rounded-xl p-space-md shadow-sm transition-all"
                >
                  <button
                    className="w-full flex items-center justify-between text-left focus:outline-none group"
                    onClick={() => toggleFaq(3)}
                    type="button"
                  >
                    <span
                      className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors flex items-center gap-2"
                    >
                      <span className="w-2 h-2 rounded-full bg-secondary"></span>
                      É possível retirar peças diretamente no balcão da empresa?
                    </span>
                    <span
                      className={`material-symbols-outlined faq-icon text-on-surface-variant transition-transform duration-200${faqAbertos.has(3) ? " rotate-180" : ""}`}
                    >
                      expand_more
                    </span>
                  </button>
                  <div
                    className={`${faqAbertos.has(3) ? "" : "hidden "}pt-space-md text-body-md text-on-surface-variant leading-relaxed`}
                  >
                    <p>
                      Sim! Nosso balcão na Rua Exemplo, 000 está estruturado para atendimento ao cliente e faturamento imediato. Peças sob medida usinadas no sistema SKF Seal Jet podem ser produzidas enquanto você aguarda no local.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* Industrial Direct CTA Banner */}
          <section
            className="w-full bg-primary-container text-white py-space-xl px-margin"
          >
            <div
              className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-space-lg"
            >
              <div className="space-y-space-xs text-center md:text-left">
                <span
                  className="font-label-caps text-label-caps text-emerald-glow font-bold"
                >
                  PARADA EMERGENCIAL DE EQUIPAMENTO?
                </span>
                <h3 className="font-headline-lg text-headline-lg text-white">
                  Consulte nosso estoque ou solicite usinagem imediata
                </h3>
                <p className="font-body-md text-body-md text-white/80 max-w-xl">
                  Atendemos técnicos e gestores que precisam restabelecer a operação de prensas, escavadeiras e cilindros com tolerância dimensional precisa.
                </p>
              </div>
              <div
                className="flex flex-wrap items-center justify-center gap-space-sm shrink-0"
              >
                <a
                  className="inline-flex items-center gap-2 px-space-lg py-space-sm bg-secondary text-white font-headline-sm text-body-md rounded-lg hover:bg-emerald-glow hover:text-industrial-dark transition-colors shadow-md font-semibold"
                  href="https://wa.me/5541996141352"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    chat
                  </span>
                  <span>
                    WhatsApp
                  </span>
                </a>
                <a
                  className="inline-flex items-center gap-2 px-space-lg py-space-sm bg-white/10 text-white font-headline-sm text-body-md rounded-lg hover:bg-white/20 transition-colors"
                  href="tel:0000000000"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    call
                  </span>
                  <span>
                    (00) 0000-0000
                  </span>
                </a>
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
