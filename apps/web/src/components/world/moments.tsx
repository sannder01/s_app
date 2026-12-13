"use client";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Sparkles, Smile, Users, Clock, Flag, type LucideIcon } from "lucide-react";
import type { MomentView } from "@little-us/shared";
import { timeAgo } from "@/lib/time";

const ICON: Record<MomentView["kind"], LucideIcon> = { both_online: Users, together_time: Clock, interaction: Heart, mood: Smile, joined: Flag, status: Sparkles };

export function Moments({ items }: { items: MomentView[] }) {
  if (!items.length) {
    return (
      <div className="rounded-3xl bg-surface/60 p-6 text-center">
        <p className="font-display text-xl">Quiet for now</p>
        <p className="mt-1 text-[13.5px] text-ink-2">Send a wave, set a mood. Little moments will gather here</p>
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
              <p className="min-w-0 flex-1 text-[14px] leading-snug">{m.text}</p>
              <span className="shrink-0 text-[12px] text-ink-3">{timeAgo(m.createdAt)}</span>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
