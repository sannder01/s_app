"use client";
import { useState } from "react";
import type { ActivityKind, ActivityView, Mood } from "@little-us/shared";
import { MOODS } from "@little-us/shared";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ACTIVITY_META, DURATIONS, MANUAL_KINDS, MOOD_META } from "@/lib/activities";
import { api, ApiRequestError } from "@/lib/api";
import { useToast } from "@/lib/toast";
import { cn } from "@/lib/cn";

export function StatusPicker({ current, onSaved }: { current: ActivityView | null; onSaved: (a: ActivityView | null) => void }) {
  const toast = useToast();
  const [kind, setKind] = useState<ActivityKind | null>(current?.source === "manual" ? current.kind : null);
  const [custom, setCustom] = useState(current?.kind === "custom" ? current.label : "");
  const [duration, setDuration] = useState<number | undefined>(180);
  const [busy, setBusy] = useState<"save" | "clear" | null>(null);

  async function save() {
    if (!kind) return;
    setBusy("save");
    try {
      const a = await api.put<ActivityView>("/api/status", { kind, label: kind === "custom" ? custom.trim() : undefined, durationMinutes: duration });
      onSaved(a); toast("Status updated");
    } catch (e) { toast(e instanceof ApiRequestError ? e.message : "Couldn't update status", "error"); }
    finally { setBusy(null); }
  }
  async function clear() {
    setBusy("clear");
    try { await api.del("/api/status"); onSaved(null); toast("Back to automatic"); }
    catch (e) { toast(e instanceof ApiRequestError ? e.message : "Couldn't clear status", "error"); }
    finally { setBusy(null); }
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {[...MANUAL_KINDS, "custom" as const].map((k) => {
          const m = ACTIVITY_META[k];
          return (
            <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k}
              className={cn("flex flex-col items-center gap-1.5 rounded-2xl p-3 text-[12px] font-semibold transition-all", kind === k ? "bg-ink text-bg shadow-float" : "bg-surface text-ink-2 shadow-soft hover:text-ink")}>
              <m.icon className="size-5" />
              <span className="text-center leading-tight">{k === "custom" ? "Something else" : m.label}</span>
            </button>
          );
        })}
      </div>
      {kind === "custom" && (
        <input autoFocus value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={60} placeholder="Baking cookies"
          aria-label="Custom status" className="mt-3 h-12 w-full rounded-2xl bg-surface px-4 shadow-soft outline-none focus:shadow-[0_0_0_3px_var(--rose)]" />
      )}
      <p className="mb-2 mt-5 px-1 text-[13px] font-semibold text-ink-2">For how long</p>
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {DURATIONS.map((d) => (
          <button key={d.label} onClick={() => setDuration(d.minutes)}
            className={cn("h-9 shrink-0 rounded-full px-4 text-[13px] font-semibold", duration === d.minutes ? "bg-ink text-bg" : "bg-surface text-ink-2 shadow-soft")}>
            {d.label}
          </button>
        ))}
      </div>
      <div className="mt-6 flex gap-2">
        {current?.source === "manual" && <Button variant="soft" onClick={clear} loading={busy === "clear"}>Clear</Button>}
        <Button className="flex-1" onClick={save} loading={busy === "save"} disabled={!kind || (kind === "custom" && !custom.trim())}>Share status</Button>
      </div>
    </div>
  );
}

export function StatusSheet({ open, onClose, current, onSaved }: { open: boolean; onClose: () => void; current: ActivityView | null; onSaved: (a: ActivityView | null) => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="What are you up to?">
      <StatusPicker current={current} onSaved={(a) => { onSaved(a); onClose(); }} />
    </Sheet>
  );
}

export function MoodPicker({ value, onSaved }: { value: Mood | null; onSaved: (m: Mood | null) => void }) {
  const toast = useToast();
  const [pending, setPending] = useState<Mood | null>(null);
  async function pick(m: Mood) {
    const next = value === m ? null : m;
    setPending(m);
    try { await api.put("/api/mood", { mood: next }); onSaved(next); }
    catch (e) { toast(e instanceof ApiRequestError ? e.message : "Couldn't save mood", "error"); }
    finally { setPending(null); }
  }
  return (
    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="radiogroup" aria-label="Mood">
      {MOODS.map((m) => (
        <button key={m} role="radio" aria-checked={value === m} onClick={() => pick(m)} disabled={pending !== null}
          className={cn("flex h-10 shrink-0 items-center gap-2 rounded-full pl-1.5 pr-4 text-[13px] font-semibold transition-all", value === m ? "bg-ink text-bg shadow-float" : "bg-surface text-ink-2 shadow-soft hover:text-ink")}>
          <span className="grid size-7 place-items-center rounded-full text-[13px] text-ink" style={{ background: MOOD_META[m].tone }}>{MOOD_META[m].face}</span>
          {MOOD_META[m].label}
        </button>
      ))}
    </div>
  );
}
