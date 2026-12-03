import useTema from "../hooks/useTema";

/** Botão de alternar tema claro/escuro. `comRotulo` mostra o texto ao lado (menu mobile). */
export default function ThemeToggle({ className = "", comRotulo = false, onAlternar }) {
  const { escuro, alternar } = useTema();
  const rotulo = escuro ? "Ativar tema claro" : "Ativar tema escuro";
  return (
    <button
      type="button"
      onClick={() => {
        alternar();
        onAlternar?.();
      }}
      aria-label={rotulo}
      title={rotulo}
      className={`inline-flex items-center gap-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors ${
        comRotulo ? "w-full justify-start px-3 py-3" : "justify-center w-10 h-10"
      } ${className}`}
    >
      <span key={String(escuro)} className="rh-tema-icone material-symbols-outlined text-[22px]">{escuro ? "light_mode" : "dark_mode"}</span>
      {comRotulo && <span className="font-headline-sm text-body-md">{escuro ? "Tema claro" : "Tema escuro"}</span>}
    </button>
  );
}
