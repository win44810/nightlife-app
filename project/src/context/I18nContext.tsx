import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Lang } from "../lib/i18n";
import { t as translate, dayKeys } from "../lib/i18n";

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggle: () => void;
  t: (key: Parameters<typeof translate>[0]) => string;
  dayName: (dayIndex: number) => string;
}

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("zh");
  const toggle = useCallback(() => setLang((l) => (l === "zh" ? "en" : "zh")), []);
  const t = useCallback(
    (key: Parameters<typeof translate>[0]) => translate(key, lang),
    [lang]
  );
  const dayName = useCallback(
    (dayIndex: number) => translate(dayKeys[dayIndex], lang),
    [lang]
  );
  return (
    <Ctx.Provider value={{ lang, setLang, toggle, t, dayName }}>
      {children}
    </Ctx.Provider>
  );
}

export function useI18n(): I18nCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
