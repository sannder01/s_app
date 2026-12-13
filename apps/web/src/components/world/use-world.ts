"use client";
import { useCallback, useEffect, useState } from "react";
import type { MemberState, WorldView } from "@little-us/shared";
import { api, ApiRequestError } from "@/lib/api";
import { useRealtimeEvent } from "@/lib/realtime";

/** Loads /api/world and keeps it live with realtime events (with a slow polling fallback). */
export function useWorld() {
  const [world, setWorld] = useState<WorldView | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { setWorld(await api.get<WorldView>("/api/world")); setError(null); }
    catch (e) { setError(e instanceof ApiRequestError ? e.message : "Couldn't load your world"); }
  }, []);

  useEffect(() => {
    void load();
    const t = setInterval(load, 60_000);
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    return () => { clearInterval(t); window.removeEventListener("focus", onFocus); };
  }, [load]);

  const patchMember = useCallback((userId: string, fn: (m: MemberState) => MemberState) => {
    setWorld((w) => {
      if (!w) return w;
      if (w.me.user.id === userId) return { ...w, me: fn(w.me) };
      if (w.partner.user.id === userId) return { ...w, partner: fn(w.partner) };
      return w;
    });
  }, []);

  useRealtimeEvent("presence:update", ({ userId, presence }) => patchMember(userId, (m) => ({ ...m, presence })));
  useRealtimeEvent("status:update", ({ userId, activity }) => patchMember(userId, (m) => ({ ...m, activity })));
  useRealtimeEvent("mood:update", ({ userId, mood, at }) => patchMember(userId, (m) => ({ ...m, mood, moodUpdatedAt: at })));
  useRealtimeEvent("moment:new", (moment) => setWorld((w) => w && !w.moments.some((x) => x.id === moment.id) ? { ...w, moments: [moment, ...w.moments].slice(0, 8) } : w));
  useRealtimeEvent("couple:update", () => { void load(); });
  useRealtimeEvent("interaction:new", () => setWorld((w) => w && { ...w, stats: { ...w.stats, interactionsToday: w.stats.interactionsToday + 1 } }));

  return { world, error, reload: load, setWorld, patchMember };
}
