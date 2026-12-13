"use client";
import { motion } from "motion/react";
import { Heart } from "lucide-react";
import type { MemberState } from "@little-us/shared";
import { Character } from "@/components/character/character";
import { stateForActivity } from "@/lib/characters";
import { ACTIVITY_META, MOOD_META } from "@/lib/activities";
import { cn } from "@/lib/cn";

function Bubble({ m, side }: { m: MemberState; side: "left" | "right" }) {
  const a = m.activity;
  const Icon = a ? ACTIVITY_META[a.kind].icon : null;
  return (
    <motion.div layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
      className={cn("absolute top-0 z-10 flex max-w-[78%] items-center gap-2 rounded-full bg-surface py-1.5 pl-1.5 pr-3.5 text-[13px] font-semibold shadow-float", side === "left" ? "left-1" : "right-1")}>
      <span className="grid size-7 shrink-0 place-items-center rounded-full" style={{ background: a ? ACTIVITY_META[a.kind].tone : "var(--bg-2)" }}>
        {Icon ? <Icon className="size-3.5 text-ink" /> : <span className={cn("size-2 rounded-full", m.presence.online ? "bg-[#7fb07a]" : "bg-ink-3")} />}
      </span>
      <span className="truncate">{a ? a.label : m.presence.online ? "Just around" : "Away"}</span>
    </motion.div>
  );
}

export function Stage({ me, partner, reacting }: { me: MemberState; partner: MemberState; reacting?: string | null }) {
  const together = me.presence.online && partner.presence.online;
  return (
    <div className="relative overflow-hidden rounded-[36px] bg-bg-2">
      {/* soft room backdrop */}
      <div className="absolute inset-x-0 bottom-0 h-[34%] bg-[color-mix(in_oklab,var(--brown)_16%,var(--bg-2))]" aria-hidden />
      <div className="absolute inset-x-10 bottom-[22%] h-10 rounded-[50%] bg-[color-mix(in_oklab,var(--rose)_22%,transparent)] blur-2xl" aria-hidden />
      <div className="absolute right-8 top-8 hidden size-24 rounded-full bg-[color-mix(in_oklab,var(--lavender)_45%,transparent)] blur-2xl sm:block" aria-hidden />

      <div className="relative grid grid-cols-2 items-end gap-2 px-3 pb-6 pt-6 sm:px-10 sm:pb-10 sm:pt-8">
        {[{ m: me, side: "left" as const }, { m: partner, side: "right" as const }].map(({ m, side }) => (
          <div key={m.user.id} className="relative flex flex-col items-center pt-12">
            <Bubble m={m} side={side} />
            {m.user.character && (
              <Character kind={m.user.character} accessory={m.user.accessory} mirrored={side === "right"}
                state={stateForActivity(m.activity?.kind, m.presence.online || side === "left")}
                reacting={reacting === m.user.id}
                size={260} className="max-w-full !h-auto aspect-square" priority />
            )}
            <div className="mt-1 flex items-center gap-2">
              <span className="text-[15px] font-bold tracking-tight">{side === "left" ? "You" : m.user.displayName}</span>
              {m.mood && (
                <span className="rounded-full px-2 py-0.5 text-[11.5px] font-semibold text-ink" style={{ background: MOOD_META[m.mood].tone }}>
                  {MOOD_META[m.mood].label}
                </span>
              )}
            </div>
          </div>
        ))}
        {together && (
          <motion.div className="absolute bottom-[34%] left-1/2 -translate-x-1/2 text-rose" animate={{ scale: [1, 1.18, 1] }} transition={{ duration: 1.6, repeat: Infinity }} aria-label="You're both here">
            <Heart className="size-6" fill="currentColor" />
          </motion.div>
        )}
      </div>
    </div>
  );
}
