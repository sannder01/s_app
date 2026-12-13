"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { RU } from "./i18n-ru";

export type Locale = "en" | "ru";
export const LOCALES: { id: Locale; label: string }[] = [{ id: "en", label: "English" }, { id: "ru", label: "Русский" }];
const KEY = "lu-locale";

// ---- store (localStorage + cookie so the API can answer in the same language) ----
const listeners = new Set<() => void>();
function detect(): Locale {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "ru") return saved;
  } catch {}
  return navigator.language?.toLowerCase().startsWith("ru") || navigator.language?.toLowerCase().startsWith("kk") ? "ru" : "en";
}
function writeCookie(l: Locale) { document.cookie = `lu_locale=${l}; path=/; max-age=31536000; samesite=lax`; }
export function setLocale(l: Locale) {
  try { localStorage.setItem(KEY, l); } catch {}
  writeCookie(l);
  document.documentElement.lang = l;
  document.documentElement.dataset.locale = l;
  listeners.forEach((f) => f());
}
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

// ---- translate ----
type Vars = Record<string, string | number>;
const fill = (s: string, v?: Vars) => (v ? s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? "")) : s);

/** Russian plural form index: 1 день, 2 дня, 5 дней. */
function ruForm(n: number) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return 2;
  if (b === 1) return 0;
  if (b >= 2 && b <= 4) return 1;
  return 2;
}
// English singular → [one, other] and Russian [one, few, many]
const PLURALS: Record<string, { en: [string, string]; ru: [string, string, string] }> = {
  day: { en: ["day", "days"], ru: ["день", "дня", "дней"] },
};

export interface T {
  (en: string, vars?: Vars): string;
  locale: Locale;
  /** "5 days" / "5 дней" for a key in PLURALS */
  n: (count: number, key: keyof typeof PLURALS) => string;
}

function makeT(locale: Locale): T {
  const t = ((en: string, vars?: Vars) => fill(locale === "ru" ? RU[en] ?? en : en, vars)) as T;
  t.locale = locale;
  t.n = (count, key) => {
    const p = PLURALS[key];
    return locale === "ru" ? p.ru[ruForm(count)] : p.en[count === 1 ? 0 : 1];
  };
  return t;
}

const Ctx = createContext<T>(makeT("en"));

export function I18nProvider({ children }: { children: React.ReactNode }) {
  // server + hydration render English; the client switches right after (body is hidden until then, see globals.css)
  const locale = useSyncExternalStore(subscribe, detect, () => "en" as Locale);
  const t = useMemo(() => makeT(locale), [locale]);
  useEffect(() => {
    if (locale !== detect()) return;
    writeCookie(locale);
    document.documentElement.lang = locale;
    document.documentElement.dataset.i18n = "ready";
  }, [locale]);
  return <Ctx.Provider value={t}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx);

export function useLocale() {
  const t = useT();
  return { locale: t.locale, setLocale: useCallback((l: Locale) => setLocale(l), []) };
}

/** Small EN / RU pill for public pages. */
export function LocaleSwitch({ className = "" }: { className?: string }) {
  const { locale, setLocale: set } = useLocale();
  return (
    <div className={`inline-flex rounded-full bg-surface/70 p-0.5 text-[12px] font-semibold shadow-soft ${className}`} role="radiogroup" aria-label="Language">
      {(["en", "ru"] as const).map((l) => (
        <button key={l} role="radio" aria-checked={locale === l} onClick={() => set(l)}
          className={`h-7 rounded-full px-2.5 uppercase transition-colors ${locale === l ? "bg-ink text-bg" : "text-ink-2 hover:text-ink"}`}>{l}</button>
      ))}
    </div>
  );
}
