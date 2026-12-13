"use client";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Sparkles, Smile, Users, Clock, Flag, type LucideIcon } from "lucide-react";
import type { InteractionType, Mood, MomentView } from "@little-us/shared";
import { timeAgo } from "@/lib/time";
import { MOOD_META } from "@/lib/activities";
import { useT, type T } from "@/lib/i18n";
import { INTERACTION_META } from "./interactions";

const ICON: Record<MomentView["kind"], LucideIcon> = { both_online: Users, together_time: Clock, interaction: Heart, mood: Smile, joined: Flag, status: Sparkles };

/** Phrase a moment in the viewer's language; older moments without data fall back to the stored English text. */
function momentText(t: T, m: MomentView, meId: string, partnerName: string): string {
  const mine = m.actorId === meId;
  switch (m.kind) {
    case "both_online": return t("You were both here at the same time");
    case "joined": return t("Your little world was created");
    case "interaction": {
      const meta = INTERACTION_META[m.data?.type as InteractionType];
      if (!meta) break;
      return mine ? t(meta.mine) : t(meta.received, { name: partnerName });
    }
    case "mood": {
      const meta = MOOD_META[m.data?.mood as Mood];
      if (!meta) break;
      const mood = t(meta.label).toLowerCase();
      return mine ? t("You're feeling {mood}", { mood }) : t("{name} is feeling {mood}", { name: partnerName, mood });
    }
  }
  return m.text;
}

export function Moments({ items, meId, partnerName }: { items: MomentView[]; meId: string; partnerName: string }) {
  const t = useT();
  if (!items.length) {
    return (
      <div className="rounded-3xl bg-surface/60 p-6 text-center">
        <p className="font-display text-xl">{t("Quiet for now")}</p>
        <p className="mt-1 text-[13.5px] text-ink-2">{t("Send a wave, set a mood. Little moments will gather here")}</p>
      </div>
    );
  }
  return (
    <ul className="space-y-1">
      <AnimatePresence initial={false}>
        {items.map((m) => {
          const Icon = ICON[m.kind] ?? Sparkles;
          return (
            <motion.li key={m.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 rounded-2xl px-2 py-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-bg-2"><Icon className="size-4 text-ink-2" /></span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                <p className="min-w-0 flex-1 text-[14px] leading-snug">{momentText(t, m, meId, partnerName)}</p>
                <span className="shrink-0 text-[12px] text-ink-3">{timeAgo(t, m.createdAt)}</span>
              </div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
