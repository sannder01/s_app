"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { InteractionType } from "@little-us/shared";
import { useSession } from "@/lib/session";
import { Character } from "@/components/character/character";
import { INTERACTION_META } from "./interactions";
import { useWorld } from "./use-world";
import { useT } from "@/lib/i18n";

/** Full-screen, gentle animation when the partner sends a hug/kiss/heart/wave. */
export function InteractionOverlay() {
  const { session } = useSession();
  const t = useT();
  const [current, setCurrent] = useState<{ id: string; type: InteractionType } | null>(null);
  const me = session?.user?.id;
  const partner = session?.partner;

  const { incoming } = useWorld();
  useEffect(() => {
    const i = incoming;
    if (!i || i.fromUserId === me) return;
    setCurrent({ id: i.id, type: i.type });
    if ("vibrate" in navigator) navigator.vibrate?.(40);
    const to = setTimeout(() => setCurrent((c) => (c?.id === i.id ? null : c)), 3200);
    return () => clearTimeout(to);
  }, [incoming, me]);

  const meta = current ? INTERACTION_META[current.type] : null;
  return (
    <AnimatePresence>
      {current && meta && (
        <motion.div key={current.id} className="pointer-events-none fixed inset-0 z-[70] grid place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-bg/60 backdrop-blur-[3px]" />
          {Array.from({ length: 10 }).map((_, i) => (
            <motion.div key={i} className="absolute text-rose" style={{ left: `${10 + i * 8.5}%`, bottom: -40 }}
              initial={{ y: 0, opacity: 0, scale: 0.6 }} animate={{ y: -(320 + (i % 3) * 120), opacity: [0, 1, 0], scale: 1, rotate: (i % 2 ? 1 : -1) * 15 }}
              transition={{ duration: 2.4, delay: i * 0.08, ease: "easeOut" }}>
              <meta.icon className="size-7" fill="currentColor" />
            </motion.div>
          ))}
          <motion.div className="relative flex flex-col items-center" initial={{ scale: 0.8, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
            {partner?.character && <Character kind={partner.character} size={220} state="happy" reacting />}
            <p className="mt-2 rounded-full bg-surface px-6 py-3 text-[15px] font-semibold shadow-float">
              {t(meta.received, { name: partner?.displayName ?? t("Your person") })}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
