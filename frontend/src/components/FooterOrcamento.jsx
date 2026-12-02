import { Link } from "react-router-dom";

export default function FooterOrcamento() {
  return (
    <footer
      className="w-full bg-industrial-dark text-white border-t border-white/10 shrink-0"
    >
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16"
      >
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <img
                alt="RepSeal"
                className="h-11 w-11 object-contain rounded-lg"
                src="/img/logo_icon.png"
               />
              <div className="flex flex-col">
                <span
                  className="font-headline-sm text-base text-white font-bold leading-tight"
                >
                  RepSeal
                </span>
                <span
                  className="font-label-caps text-xs text-emerald-glow tracking-widest"
                >
                  VEDAÇÕES INDUSTRIAIS
                </span>
              </div>
            </div>
            <p
              className="font-body-sm text-sm text-white/70 leading-relaxed"
            >
              Engenharia de precisão em vedações industriais, gaxetas e componentes usinados sob medida. Parceiro técnico para indústrias pesadas, hidráulica e pneumática de alta performance.
            </p>
          </div>
          <div className="space-y-3">
            <h4
              className="font-headline-sm text-base text-white border-b border-white/10 pb-2 flex items-center gap-2"
            >
              <span
                className="material-symbols-outlined text-emerald-glow text-[18px]"
              >
                route
              </span>
              Navegação Principal
            </h4>
            <ul className="space-y-2 font-body-sm text-sm text-white/75">
              <li>
                <Link className="hover:text-emerald-glow transition-colors" to="/">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-emerald-glow transition-colors"
                  to="/sobre"
                >
                  Sobre a Empresa
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-emerald-glow transition-colors"
                  to="/produtos"
                >
                  Produtos
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-emerald-glow transition-colors"
                  to="/usinagem"
                >
                  Usinagem sob Medida
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-emerald-glow transition-colors"
                  to="/orcamento"
                >
                  Solicitação de Orçamento
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-emerald-glow transition-colors"
                  to="/contato"
                >
                  Contato
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4
              className="font-headline-sm text-base text-white border-b border-white/10 pb-2 flex items-center gap-2"
            >
              <span
                className="material-symbols-outlined text-emerald-glow text-[18px]"
              >
                precision_manufacturing
              </span>
              Linha Técnica
            </h4>
            <ul className="space-y-2 font-body-sm text-sm text-white/75">
              <li>
                <Link
                  className="hover:text-emerald-glow transition-colors"
                  to="/produtos"
                >
                  Gaxetas Hidráulicas & Pneumáticas
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-emerald-glow transition-colors"
                  to="/produtos"
                >
                  Retentores e Raspadores Industriais
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-emerald-glow transition-colors"
                  to="/produtos"
                >
                  Anéis O-Ring & Back-up Rings
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-emerald-glow transition-colors"
                  to="/usinagem"
                >
                  Usinagem CNC Especial (Seal Jet)
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4
              className="font-headline-sm text-base text-white border-b border-white/10 pb-2 flex items-center gap-2"
            >
              <span
                className="material-symbols-outlined text-emerald-glow text-[18px]"
              >
                pin_drop
              </span>
              Unidade Industrial
            </h4>
            <address
              className="not-italic font-body-sm text-sm text-white/75 space-y-2"
            >
              <p className="text-white font-medium">
                Empresa Ltda.
              </p>
              <p>
                Rua Exemplo, 000 - Bairro
              </p>
              <p>
                Cidade - UF | CEP 00000-000
              </p>
              <p className="pt-1 flex items-center gap-2 text-white">
                <span
                  className="material-symbols-outlined text-emerald-glow text-[16px]"
                >
                  phone_in_talk
                </span>
                (00) 0000-0000
              </p>
            </address>
          </div>
        </div>
        <div
          className="mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/60"
        >
          <p>
            © 2026 Empresa. Todos os direitos reservados. Desenvolvido por Trizottech tecnologia LTDA
          </p>
        </div>
      </div>
    </footer>
  );
}
