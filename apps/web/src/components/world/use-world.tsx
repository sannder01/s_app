"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { DeviceKind, InteractionView, MemberState, WorldView } from "@little-us/shared";
import { api, ApiRequestError } from "@/lib/api";
import { useRealtime, useRealtimeEvent } from "@/lib/realtime";

/**
 * World state for the signed-in app. Two transports:
 *  - Socket.IO when a realtime server is configured (instant pushes, slow safety refresh)
 *  - otherwise polling every few seconds while the tab is visible + an HTTP heartbeat for presence
 */
const POLL_MS = 6_000;
const SAFETY_MS = 60_000;
const HEARTBEAT_MS = 25_000;

interface WorldCtx {
  world: WorldView | null;
  error: string | null;
  reload: () => Promise<void>;
  patchMember: (userId: string, fn: (m: MemberState) => MemberState) => void;
  /** The latest interaction that arrived while the app was open (from either side). */
  incoming: InteractionView | null;
}
const Ctx = createContext<WorldCtx | null>(null);

function detectDevice(): DeviceKind {
  return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "mobile" : "web";
}

export function WorldProvider({ children }: { children: React.ReactNode }) {
  const { connected } = useRealtime();
  const [world, setWorld] = useState<WorldView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [incoming, setIncoming] = useState<InteractionView | null>(null);
  const seen = useRef<Set<string> | null>(null); // null until the first load: old ones never animate

  const noteInteractions = useCallback((list: InteractionView[]) => {
    if (!seen.current) { seen.current = new Set(list.map((i) => i.id)); return; }
    const fresh = list.filter((i) => !seen.current!.has(i.id)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    for (const i of fresh) seen.current.add(i.id);
    if (fresh.length) setIncoming(fresh[fresh.length - 1]);
  }, []);

  const load = useCallback(async () => {
    try {
      const w = await api.get<WorldView>("/api/world");
      setWorld(w); setError(null);
      noteInteractions(w.recentInteractions);
    } catch (e) { setError(e instanceof ApiRequestError ? e.message : document.documentElement.lang === "ru" ? "Не удалось загрузить ваш мир" : "Couldn't load your world"); }
  }, [noteInteractions]);

  // refresh loop: fast polling without a socket, slow safety refresh with one; paused in background tabs
  useEffect(() => {
    void load();
    const every = connected ? SAFETY_MS : POLL_MS;
    const t = setInterval(() => { if (document.visibilityState === "visible") void load(); }, every);
    const onVisible = () => { if (document.visibilityState === "visible") void load(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", onVisible); };
  }, [load, connected]);

  // HTTP heartbeat (presence + together time); harmless alongside a socket
  useEffect(() => {
    const device = detectDevice();
    const beat = () => { if (document.visibilityState === "visible") api.post("/api/presence", { device }).catch(() => {}); };
    beat();
    const t = setInterval(beat, HEARTBEAT_MS);
    document.addEventListener("visibilitychange", beat);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", beat); };
  }, []);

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
  useRealtimeEvent("interaction:new", (i) => {
    noteInteractions([i]);
    setWorld((w) => w && { ...w, stats: { ...w.stats, interactionsToday: w.stats.interactionsToday + 1 } });
  });

  return <Ctx.Provider value={{ world, error, reload: load, patchMember, incoming }}>{children}</Ctx.Provider>;
}

export function useWorld() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useWorld outside WorldProvider");
  return c;
}
