"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { SessionView } from "@little-us/shared";
import { api } from "./api";

interface SessionCtx {
  session: SessionView | null; // null while loading
  loading: boolean;
  refresh: () => Promise<SessionView | null>;
  setSession: (s: SessionView) => void;
}

const Ctx = createContext<SessionCtx | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<SessionView | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const s = await api.get<SessionView>("/api/auth/session");
      setSession(s);
      return s;
    } catch {
      const empty = { user: null, couple: null, partner: null };
      setSession(empty);
      return empty;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return <Ctx.Provider value={{ session, loading, refresh, setSession }}>{children}</Ctx.Provider>;
}

export function useSession() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSession outside SessionProvider");
  return c;
}

/** Where a user belongs in the app given their session state. */
export function homeFor(s: SessionView | null): string {
  if (!s?.user) return "/login";
  if (!s.user.character) return "/onboarding";
  if (!s.couple || s.couple.status !== "active") return "/connect";
  return "/world";
}
