"use client";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";

export function Toggle({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string; disabled?: boolean }) {
  return (
    <label className={cn("flex cursor-pointer items-center justify-between gap-4 py-3", disabled && "opacity-50")}>
      <span>
        <span className="block text-[14.5px] font-semibold">{label}</span>
        {description && <span className="mt-0.5 block text-[12.5px] text-ink-2">{description}</span>}
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
        className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300", checked ? "bg-ink" : "bg-ink/15")}>
        <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 36 }}
          className={cn("absolute top-1 size-5 rounded-full bg-bg shadow-soft", checked ? "right-1" : "left-1")} />
      </button>
    </label>
  );
}
