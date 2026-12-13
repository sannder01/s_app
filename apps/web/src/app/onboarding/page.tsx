"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { CHARACTERS, type CharacterKind, type MeView } from "@little-us/shared";
import { Logo } from "@/components/auth/auth-shell";
import { Character } from "@/components/character/character";
import { Button } from "@/components/ui/button";
import { ACCESSORY_OPTIONS, CHARACTER_META, characterSrc } from "@/lib/characters";
import { api, ApiRequestError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useToast } from "@/lib/toast";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n";
import Image from "next/image";

function Onboarding() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { session, loading, refresh } = useSession();
  const toast = useToast();
  const t = useT();
  const [pick, setPick] = useState<CharacterKind>("bunny");
  const [accessory, setAccessory] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!session?.user) router.replace("/login");
    else if (session.user.character) { setPick(session.user.character); setAccessory(session.user.accessory); }
  }, [session, loading, router]);

  async function save() {
    setBusy(true);
    try {
      await api.patch<MeView>("/api/profile", { character: pick, accessory });
      const s = await refresh();
      router.replace(next?.startsWith("/") ? next : s?.couple?.status === "active" ? "/world" : "/connect");
    } catch (e) {
      toast(e instanceof ApiRequestError ? e.message : t("Couldn't save your character"), "error");
      setBusy(false);
    }
  }

  const meta = CHARACTER_META[pick];
  return (
    <main className="glow-bg min-h-dvh px-5 pb-32 pt-6 sm:px-10">
      <Logo />
      <div className="mx-auto mt-8 grid max-w-5xl items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="order-2 lg:order-1">
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-3">{t("Step 1 of 2")}</p>
          <h1 className="mt-2 font-display text-[40px] leading-[1.05] tracking-tight">{t("Who are you,")} <span className="italic text-rose-ink">{t("little one?")}</span></h1>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-2">{t("This is you in your shared world. Your person will see it sleep when you sleep and put on headphones when you listen to music")}</p>

          <div className="mt-8 grid grid-cols-4 gap-2.5" role="radiogroup" aria-label={t("Character")}>
            {CHARACTERS.map((k) => (
              <button
                key={k}
                role="radio"
                aria-checked={pick === k}
                onClick={() => setPick(k)}
                className={cn(
                  "group relative aspect-square rounded-3xl transition-all duration-300",
                  pick === k ? "bg-surface shadow-float" : "bg-surface/50 hover:bg-surface hover:shadow-soft",
                )}
                style={pick === k ? { boxShadow: `0 0 0 2px var(--ink), var(--shadow-md)` } : undefined}
              >
                <Image src={characterSrc(k)} alt={t(CHARACTER_META[k].name)} fill sizes="120px" className="object-contain p-2 transition-transform duration-300 group-hover:scale-105" />
                {pick === k && <span className="absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-ink text-bg"><Check className="size-3" strokeWidth={3} /></span>}
              </button>
            ))}
          </div>

          <div className="mt-6">
            <p className="mb-2 px-1 text-[13px] font-semibold text-ink-2">{t("A little something")}</p>
            <div className="flex flex-wrap gap-2">
              {ACCESSORY_OPTIONS.map((a) => (
                <button key={a.label} onClick={() => setAccessory(a.id)}
                  className={cn("h-9 rounded-full px-4 text-[13px] font-semibold transition-colors", accessory === a.id ? "bg-ink text-bg" : "bg-surface text-ink-2 shadow-soft hover:text-ink")}>
                  {t(a.label)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="order-1 flex flex-col items-center lg:order-2">
          <div className="relative grid aspect-square w-full max-w-[440px] place-items-center rounded-[48px] transition-colors duration-500" style={{ background: meta.tint }}>
            <AnimatePresence mode="wait">
              <motion.div key={pick} initial={{ opacity: 0, y: 16, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.96 }} transition={{ type: "spring", stiffness: 260, damping: 24 }}>
                <Character kind={pick} size={340} accessory={accessory} priority />
              </motion.div>
            </AnimatePresence>
          </div>
          <p className="mt-5 font-display text-2xl">{t(meta.name)}</p>
          <p className="text-sm text-ink-2">{t(meta.blurb)}</p>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/90 to-transparent px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-10">
        <div className="mx-auto flex max-w-5xl justify-end">
          <Button size="lg" onClick={save} loading={busy} className="w-full sm:w-auto">{t("Continue as {name}", { name: t(meta.name).toLowerCase() })}</Button>
        </div>
      </div>
    </main>
  );
}

export default function OnboardingPage() {
  return <Suspense><Onboarding /></Suspense>;
}
