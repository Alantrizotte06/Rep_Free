// CSS próprio de cada página HTML original (blocos <style>), aplicado sem passar pelo Tailwind
// para manter exatamente o mesmo comportamento de cascata (inclusive o @layer nativo).
// O CSS do tema claro/escuro (variáveis de cor) vem antes, nas duas versões.
import { temaCss, temaCssAdmin } from "./theme";

export const mainExtraCss = `${temaCss}
      @layer base {
        html,
        body {
          margin: 0;
          padding: 0;
        }
        body {
          overscroll-behavior: none;
        }
        main > :first-child {
          margin-top: 0 !important;
        }
        main > :last-child {
          margin-bottom: 0 !important;
        }
      }
      ::-webkit-scrollbar {
        display: none;
      }
`;

export const orcamentoExtraCss = `${temaCss}
      @layer base {
        html,
        body {
          margin: 0;
          padding: 0;
          min-height: 100%;
          /* "clip" (e não "hidden"): corta o excesso horizontal sem transformar html/body em
             contêiner de rolagem, senão o sticky do cabeçalho e do resumo deixa de funcionar. */
          overflow-x: clip;
        }
        body {
          overscroll-behavior-y: auto;
        }
      }
      .sheet-shadow {
        box-shadow:
          0 10px 25px -5px rgba(0, 50, 30, 0.08),
          0 8px 10px -6px rgba(0, 0, 0, 0.04);
      }
      .profile-card.active-profile {
        border-color: #154a32 !important;
        background-color: #f0fdf4 !important;
        box-shadow: 0 0 0 2px #154a32 !important;
      }
      .filter-btn.active {
        background-color: #154a32;
        color: #ffffff;
      }
      /* Igual às demais páginas: sem barra de rolagem visível, para a largura útil
         (e portanto a posição do cabeçalho) não mudar ao trocar de página. */
      ::-webkit-scrollbar {
        display: none;
      }

      @media print {
        @page {
          size: A4 portrait;
          margin: 8mm;
        }
        html,
        body {
          background: #ffffff !important;
          color: #111827 !important;
          margin: 0 !important;
          padding: 0 !important;
          width: 100% !important;
          height: auto !important;
          min-height: auto !important;
          overflow: visible !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        header,
        footer,
        nav,
        aside,
        section,
        form,
        #faq-accordion,
        .interactive-controls,
        .floating-actions,
        .screen-only,
        #rfq-success-card {
          display: none !important;
        }
        #print-modal-clone,
        #proforma-a4-sheet {
          display: block !important;
          visibility: visible !important;
          opacity: 1 !important;
          position: relative !important;
          width: 100% !important;
          max-width: 190mm !important;
          margin: 0 auto !important;
          padding: 10mm !important;
          border: 1px solid #cbd5e1 !important;
          box-shadow: none !important;
          background: #ffffff !important;
          color: #111827 !important;
          page-break-inside: avoid !important;
        }
        #proforma-a4-sheet * {
          visibility: visible !important;
        }
      }
`;

// Painel /admin: mesmo CSS do Orçamento, com a paleta clara antiga (o painel ficou fora da repaginação).
export const adminExtraCss = orcamentoExtraCss.replace(temaCss, temaCssAdmin);
