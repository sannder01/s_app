"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { INTERACTION_TYPES, type InteractionType } from "@little-us/shared";
import { api, ApiRequestError } from "@/lib/api";
import { useToast } from "@/lib/toast";
import { INTERACTION_META } from "./interactions";

export function InteractionBar({ partnerName, onSent }: { partnerName: string; onSent?: (t: InteractionType) => void }) {
  const toast = useToast();
  const [sending, setSending] = useState<InteractionType | null>(null);
  async function send(t: InteractionType) {
    setSending(t);
    try { await api.post("/api/interactions", { type: t }); toast(`${INTERACTION_META[t].sent} to ${partnerName}`); onSent?.(t); }
    catch (e) { toast(e instanceof ApiRequestError ? e.message : "Couldn't send", "error"); }
    finally { setSending(null); }
  }
  return (
    <div className="grid grid-cols-4 gap-2">
      {INTERACTION_TYPES.map((t) => {
        const m = INTERACTION_META[t];
        return (
          <motion.button key={t} whileTap={{ scale: 0.9 }} onClick={() => send(t)} disabled={sending !== null}
            className="group flex flex-col items-center gap-1.5 rounded-3xl bg-surface py-3.5 text-[12.5px] font-semibold text-ink-2 shadow-soft transition-shadow hover:text-ink hover:shadow-float disabled:opacity-60"
            aria-label={`Send ${m.label.toLowerCase()} to ${partnerName}`}>
            <m.icon className="size-5 text-rose-ink transition-transform group-hover:scale-110" />
            {m.label}
          </motion.button>
        );
      })}
    </div>
  );
}
