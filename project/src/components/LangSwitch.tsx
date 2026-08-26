import { useI18n } from "../context/I18nContext";

export function LangSwitch() {
  const { lang, toggle } = useI18n();
  return (
    <button
      onClick={toggle}
      className="glass flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-slate-200 transition active:scale-95"
      aria-label="switch language"
    >
      <span className={lang === "zh" ? "neon-text-cyan" : "text-slate-400"}>华语</span>
      <span className="text-slate-500">/</span>
      <span className={lang === "en" ? "neon-text-cyan" : "text-slate-400"}>English</span>
    </button>
  );
}
