"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { Character } from "@/components/character/character";
import { LocaleSwitch, useT } from "@/lib/i18n";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-baseline gap-1.5 font-display text-[22px] tracking-tight text-ink ${className}`}>
      Little <span className="italic text-rose-ink">Us</span>
    </Link>
  );
}

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  const t = useT();
  return (
    <main className="glow-bg grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden lg:block">
        <div className="absolute inset-6 rounded-[40px] bg-bg-2" />
        <div className="absolute left-14 top-14"><Logo /></div>
        <div className="absolute inset-x-0 bottom-0 top-0 flex items-end justify-center gap-0 pb-24">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ type: "spring", stiffness: 120, damping: 20, delay: 0.1 }}>
            <Character kind="bunny" size={300} priority />
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ type: "spring", stiffness: 120, damping: 20, delay: 0.2 }}>
            <Character kind="capybara" size={300} priority mirrored />
          </motion.div>
        </div>
        <p className="absolute bottom-14 left-14 max-w-xs font-display text-[28px] leading-[1.15] text-ink">
          {t("A little world")} <span className="italic text-rose-ink">{t("for two")}</span>
        </p>
      </section>
      <section className="flex flex-col px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between lg:justify-end"><Logo className="lg:hidden" /><LocaleSwitch /></div>
        <div className="mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center py-10">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <h1 className="font-display text-[34px] leading-tight tracking-tight">{title}</h1>
            {subtitle && <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </motion.div>
        </div>
        {footer && <div className="text-center text-sm text-ink-2">{footer}</div>}
      </section>
    </main>
  );
}

export function FormError({ message }: { message?: string | null }) {
  if (!message) return null;
  return <p role="alert" className="rounded-2xl bg-[#f6e4e4] px-4 py-3 text-[13.5px] text-[#9a3d3d] dark:bg-[#4a2f2f] dark:text-[#f0c4c4]">{message}</p>;
}
