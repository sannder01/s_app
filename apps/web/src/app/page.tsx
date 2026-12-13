"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Logo } from "@/components/auth/auth-shell";
import { Character } from "@/components/character/character";
import { Button } from "@/components/ui/button";
import { homeFor, useSession } from "@/lib/session";
import { LocaleSwitch, useT } from "@/lib/i18n";

const FEATURES = [
  { t: "See what they're up to", d: "Playing Deadlock, studying, fast asleep. Set by hand or picked up from their computer" },
  { t: "Little gestures", d: "A hug or a wave that pops up on their screen, right when they need it" },
  { t: "A world that's yours", d: "Letters, a shared canvas, a room to decorate and a pet that never guilt-trips you" },
];

export default function Home() {
  const { session, loading } = useSession();
  const router = useRouter();
  const t = useT();
  useEffect(() => { if (!loading && session?.user) router.replace(homeFor(session)); }, [loading, session, router]);

  return (
    <main className="glow-bg min-h-dvh px-5 pb-16 pt-6 sm:px-10">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <Logo />
        <div className="flex items-center gap-4">
          <LocaleSwitch />
          <Link href="/login" className="text-sm font-semibold text-ink-2 hover:text-ink">{t("Sign in")}</Link>
        </div>
      </div>
      <section className="mx-auto mt-10 grid max-w-6xl items-center gap-10 lg:mt-16 lg:grid-cols-[1fr_1.1fr]">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          <h1 className="font-display text-[48px] leading-[1.02] tracking-tight sm:text-[64px]">{t("A little world")} <span className="italic text-rose-ink">{t("for two")}</span></h1>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink-2">{t("Not another messenger. A small shared place where you can see each other, be silly together and feel close from far away")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup"><Button size="lg">{t("Start your world")}</Button></Link>
            <Link href="/login"><Button size="lg" variant="ghost">{t("I have an account")}</Button></Link>
          </div>
        </motion.div>
        <div className="relative rounded-[48px] bg-bg-2 px-4 pb-8 pt-16">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="absolute left-6 top-6 rounded-full bg-surface px-4 py-2 text-[13px] font-semibold shadow-float">{t("Studying until 6")}</motion.div>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
            className="absolute right-6 top-6 rounded-full bg-surface px-4 py-2 text-[13px] font-semibold shadow-float">{t("Playing Deadlock")}</motion.div>
          <div className="flex items-end justify-center">
            <Character kind="bunny" state="reading" size={280} priority className="max-w-[48%] !h-auto aspect-square" />
            <Character kind="capybara" state="playing" size={280} priority mirrored className="max-w-[48%] !h-auto aspect-square" />
          </div>
        </div>
      </section>
      <section className="mx-auto mt-16 grid max-w-6xl gap-4 md:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.t} className="rounded-[28px] bg-surface/70 p-6">
            <h2 className="text-[17px] font-bold tracking-tight">{t(f.t)}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{t(f.d)}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
