import type { T } from "./i18n";

export function timeAgo(t: T, iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return "";
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 45) return t("just now");
  const m = Math.round(s / 60);
  if (m < 60) return t("{n} min ago", { n: m });
  const h = Math.round(m / 60);
  if (h < 24) return t("{n} h ago", { n: h });
  const d = Math.round(h / 24);
  return d === 1 ? t("yesterday") : t("{n} {days} ago", { n: d, days: t.n(d, "day") });
}

export function durationSince(t: T, iso: string, now = Date.now()): string {
  const m = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (m < 1) return t("just started");
  return t("for {d}", { d: formatMinutes(t, m) });
}

export function formatMinutes(t: T, min: number): string {
  if (min < 60) return t("{n} min", { n: min });
  const h = Math.floor(min / 60);
  const r = min % 60;
  return r ? t("{h} h {m} min", { h, m: r }) : t("{n} h", { n: h });
}
