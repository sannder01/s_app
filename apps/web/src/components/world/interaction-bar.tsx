"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { INTERACTION_TYPES, type InteractionType } from "@little-us/shared";
import { api, ApiRequestError } from "@/lib/api";
import { useToast } from "@/lib/toast";
import { useT } from "@/lib/i18n";
import { INTERACTION_META } from "./interactions";

export function InteractionBar({ partnerName, onSent }: { partnerName: string; onSent?: (t: InteractionType) => void }) {
  const toast = useToast();
  const t = useT();
  const [sending, setSending] = useState<InteractionType | null>(null);
  async function send(type: InteractionType) {
    setSending(type);
    try { await api.post("/api/interactions", { type }); toast(t("{what} to {name}", { what: t(INTERACTION_META[type].sent), name: partnerName })); onSent?.(type); }
    catch (e) { toast(e instanceof ApiRequestError ? e.message : t("Couldn't send"), "error"); }
    finally { setSending(null); }
  }
  return (
    <div className="grid grid-cols-4 gap-2">
      {INTERACTION_TYPES.map((type) => {
        const m = INTERACTION_META[type];
        return (
          <motion.button key={type} whileTap={{ scale: 0.9 }} onClick={() => send(type)} disabled={sending !== null}
            className="group flex flex-col items-center gap-1.5 rounded-3xl bg-surface py-3.5 text-[12.5px] font-semibold text-ink-2 shadow-soft transition-shadow hover:text-ink hover:shadow-float disabled:opacity-60"
            aria-label={t("Send {what} to {name}", { what: t(m.label).toLowerCase(), name: partnerName })}>
            <m.icon className="size-5 text-rose-ink transition-transform group-hover:scale-110" />
            {t(m.label)}
          </motion.button>
        );
      })}
    </div>
  );
}
