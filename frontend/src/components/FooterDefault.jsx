import { Link } from "react-router-dom";
export default function FooterDefault() {
  return (
    <footer
      className="w-full bg-industrial-dark text-on-primary border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-margin py-space-2xl">
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-xl"
        >
          <div className="space-y-space-md">
            <div className="flex items-center gap-space-sm">
              <img
                alt="RepSeal"
                className="h-11 w-11 object-contain rounded-lg"
                src="/img/logo_icon.png"
               />
              <div className="flex flex-col">
                <span
                  className="font-headline-sm text-headline-sm text-white font-bold leading-tight"
                >
                  RepSeal
                </span>
                <span
                  className="font-label-caps text-label-caps text-emerald-glow tracking-widest"
                >
                  VEDAÇÕES INDUSTRIAIS
                </span>
              </div>
            </div>
            <p
              className="font-body-sm text-body-sm text-on-primary/70 leading-relaxed"
            >
              Engenharia de precisão em vedações industriais, gaxetas e componentes usinados sob medida. Parceiro técnico para indústrias pesadas, hidráulica e pneumática de alta performance.
            </p>
            <div className="flex items-center gap-space-xs pt-space-xs">
              <span
                className="inline-block px-space-xs py-0.5 rounded-lg bg-white/5 border border-white/15 text-white/90 font-label-code text-body-sm"
              >
                ISO 9001:2015
              </span>
              <span
                className="inline-block px-space-xs py-0.5 rounded-lg bg-white/5 border border-white/15 text-white/90 font-label-code text-body-sm"
              >
                SKF Seal Jet
              </span>
            </div>
          </div>
          <div className="space-y-space-md">
            <h4
              className="font-headline-sm text-headline-sm text-white border-b border-white/10 pb-space-xs flex items-center gap-space-xs"
            >
              <span
                className="material-symbols-outlined text-emerald-glow text-[18px]"
              >
                route
              </span>
              Navegação Principal
            </h4>
            <ul
              className="space-y-space-xs font-body-sm text-body-sm text-on-primary/75"
            >
              <li className="">
                <Link
                  className="hover:text-emerald-glow transition-colors flex items-center gap-space-xs"
                  data-path="home"
                  to="/"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    chevron_right
                  </span>
                  Home
                </Link>
              </li>
              <li className="">
                <Link
                  className="hover:text-emerald-glow transition-colors flex items-center gap-space-xs"
                  data-path="sobre-a-empresa"
                  to="/sobre"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    chevron_right
                  </span>
                  Sobre a Empresa
                </Link>
              </li>
              <li className="">
                <Link
                  className="hover:text-emerald-glow transition-colors flex items-center gap-space-xs"
                  data-path="produtos"
                  to="/produtos"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    chevron_right
                  </span>
                  Produtos
                </Link>
              </li>
              <li className="">
                <Link
                  className="hover:text-emerald-glow transition-colors flex items-center gap-space-xs"
                  data-path="usinagem-sob-medida"
                  to="/usinagem"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    chevron_right
                  </span>
                  Usinagem sob Medida
                </Link>
              </li>
              <li className="">
                <Link
                  className="hover:text-emerald-glow transition-colors flex items-center gap-space-xs"
                  data-path="solicitar-orcamento"
                  to="/orcamento"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    chevron_right
                  </span>
                  Solicitação de Orçamento
                </Link>
              </li>
              <li className="">
                <Link
                  className="hover:text-emerald-glow transition-colors flex items-center gap-space-xs"
                  data-path="contato"
                  to="/contato"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    chevron_right
                  </span>
                  Contato
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-space-md">
            <h4
              className="font-headline-sm text-headline-sm text-white border-b border-white/10 pb-space-xs flex items-center gap-space-xs"
            >
              <span
                className="material-symbols-outlined text-emerald-glow text-[18px]"
              >
                precision_manufacturing
              </span>
              Linha Técnica
            </h4>
            <ul
              className="space-y-space-xs font-body-sm text-body-sm text-on-primary/75"
            >
              <li className="">
                <Link
                  className="hover:text-emerald-glow transition-colors flex items-center gap-space-xs"
                  data-path="produtos"
                  to="/produtos"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    chevron_right
                  </span>
                  Gaxetas Hidráulicas & Pneumáticas
                </Link>
              </li>
              <li className="">
                <Link
                  className="hover:text-emerald-glow transition-colors flex items-center gap-space-xs"
                  data-path="produtos"
                  to="/produtos"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    chevron_right
                  </span>
                  Retentores e Raspadores Industriais
                </Link>
              </li>
              <li className="">
                <Link
                  className="hover:text-emerald-glow transition-colors flex items-center gap-space-xs"
                  data-path="produtos"
                  to="/produtos"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    chevron_right
                  </span>
                  Anéis O-Ring & Back-up Rings
                </Link>
              </li>
              <li className="">
                <Link
                  className="hover:text-emerald-glow transition-colors flex items-center gap-space-xs"
                  data-path="usinagem-sob-medida"
                  to="/usinagem"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    chevron_right
                  </span>
                  Usinagem CNC Especial (Seal Jet)
                </Link>
              </li>
              <li className="">
                <Link
                  className="hover:text-emerald-glow transition-colors flex items-center gap-space-xs"
                  data-path="solicitar-orcamento"
                  to="/orcamento"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    chevron_right
                  </span>
                  Desenvolvimento sob Desenho ou Amostra
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-space-md">
            <h4
              className="font-headline-sm text-headline-sm text-white border-b border-white/10 pb-space-xs flex items-center gap-space-xs"
            >
              <span
                className="material-symbols-outlined text-emerald-glow text-[18px]"
              >
                pin_drop
              </span>
              Unidade Industrial
            </h4>
            <address
              className="not-italic font-body-sm text-body-sm text-on-primary/75 space-y-space-xs"
            >
              <p className="text-white font-medium">
                Empresa Ltda.
              </p>
              <p className="">
                Bairro Industrial
              </p>
              <p className="">
                Cidade - UF | CEP 00000-000
              </p>
              <p
                className="pt-space-xs flex items-center gap-space-xs text-white"
              >
                <span
                  className="material-symbols-outlined text-emerald-glow text-[16px]"
                >
                  phone_in_talk
                </span>
                (00) 0000-0000
              </p>
              <p className="flex items-center gap-space-xs text-white">
                <span
                  className="material-symbols-outlined text-emerald-glow text-[16px]"
                >
                  mail
                </span>
                contato@empresa.com.br
              </p>
              <p className="flex items-center gap-space-xs text-emerald-glow">
                <span className="material-symbols-outlined text-[16px]">
                  schedule
                </span>
                Seg - Sex: 08:00 às 18:00
              </p>
            </address>
          </div>
        </div>
        <div
          className="mt-space-2xl pt-space-md border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-space-md text-body-sm text-on-primary/60"
        >
          <p className="">
            © 2026 Empresa. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-space-md font-body-sm">
            <Link
              className="hover:text-white transition-colors"
              data-path="contato"
              to="/contato"
            >
              Políticas Técnicas
            </Link>
            <span className="">
              •
            </span>
            <Link
              className="hover:text-white transition-colors"
              data-path="contato"
              to="/contato"
            >
              Termos de Fornecimento
            </Link>
            <span className="">
              •
            </span>
            <Link
              className="hover:text-white transition-colors"
              data-path="solicitar-orcamento"
              to="/orcamento"
            >
              Portal de Orçamentos
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
