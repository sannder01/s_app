"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { House, Activity, Mail, Brush, Images, Lamp, PawPrint, Settings, Ellipsis, type LucideIcon } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n";

interface Item { href: string; label: string; icon: LucideIcon }
export const NAV: Item[] = [
  { href: "/world", label: "Our World", icon: House },
  { href: "/activity", label: "Activity", icon: Activity },
  { href: "/letters", label: "Letters", icon: Mail },
  { href: "/canvas", label: "Canvas", icon: Brush },
  { href: "/memories", label: "Memories", icon: Images },
  { href: "/room", label: "Our Room", icon: Lamp },
  { href: "/pet", label: "Our Pet", icon: PawPrint },
  { href: "/settings", label: "Settings", icon: Settings },
];
const MOBILE_MAIN = ["/world", "/activity", "/letters", "/pet"];

export function AppNav() {
  const path = usePathname();
  const [more, setMore] = useState(false);
  const t = useT();
  const active = (h: string) => path === h || path.startsWith(h + "/");

  return (
    <>
      {/* desktop rail */}
      <nav aria-label={t("Main")} className="fixed inset-y-0 left-0 z-40 hidden w-[84px] flex-col items-center py-6 md:flex lg:w-[232px] lg:items-stretch lg:px-4">
        <Link href="/world" className="mb-8 px-3 font-display text-[22px] tracking-tight">
          <span className="hidden lg:inline">Little <span className="italic text-rose-ink">Us</span></span>
          <span className="lg:hidden">L<span className="italic text-rose-ink">u</span></span>
        </Link>
        <ul className="flex flex-1 flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <li key={href} className={href === "/settings" ? "mt-auto" : undefined}>
              <Link href={href} aria-current={active(href) ? "page" : undefined} title={t(label)}
                className={cn("relative flex h-11 items-center gap-3 rounded-2xl px-3 text-[14px] font-semibold transition-colors",
                  active(href) ? "text-ink" : "text-ink-2 hover:bg-ink/[0.04] hover:text-ink")}>
                {active(href) && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-2xl bg-surface shadow-soft" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                <Icon className="relative size-[19px] shrink-0" strokeWidth={active(href) ? 2.2 : 1.8} />
                <span className="relative hidden lg:inline">{t(label)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* mobile bottom bar */}
      <nav aria-label={t("Main")} className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 md:hidden">
        <ul className="flex items-center justify-around rounded-[26px] bg-surface/90 px-2 py-1.5 shadow-lift backdrop-blur-xl">
          {NAV.filter((n) => MOBILE_MAIN.includes(n.href)).map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} aria-current={active(href) ? "page" : undefined} className={cn("flex w-16 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[10.5px] font-semibold", active(href) ? "text-ink" : "text-ink-3")}>
                <Icon className="size-[21px]" strokeWidth={active(href) ? 2.2 : 1.8} />
                {t(label.replace("Our ", ""))}
              </Link>
            </li>
          ))}
          <li>
            <button onClick={() => setMore(true)} className="flex w-16 flex-col items-center gap-0.5 py-1.5 text-[10.5px] font-semibold text-ink-3">
              <Ellipsis className="size-[21px]" />{t("More")}
            </button>
          </li>
        </ul>
      </nav>
      <Sheet open={more} onClose={() => setMore(false)} title={t("More")}>
        <div className="grid grid-cols-2 gap-2.5">
          {NAV.filter((n) => !MOBILE_MAIN.includes(n.href)).map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={() => setMore(false)} className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-[14px] font-semibold shadow-soft">
              <Icon className="size-5 text-ink-2" />{t(label)}
            </Link>
          ))}
        </div>
      </Sheet>
    </>
  );
}
