"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import type { ClientToServerEvents, DeviceKind, ServerToClientEvents } from "@little-us/shared";
import { api } from "./api";
import { useSession } from "./session";

type LUSocket = Socket<ServerToClientEvents, ClientToServerEvents>;
interface RealtimeCtx { socket: LUSocket | null; connected: boolean }
const Ctx = createContext<RealtimeCtx>({ socket: null, connected: false });

function detectDevice(): DeviceKind {
  if (typeof navigator === "undefined") return "web";
  return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "mobile" : "web";
}

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const { session, refresh } = useSession();
  const userId = session?.user?.id;
  const coupleKey = `${session?.couple?.id ?? ""}:${session?.couple?.status ?? ""}`;
  const [socket, setSocket] = useState<LUSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const ping = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    let s: LUSocket | null = null;
    (async () => {
      try {
        const { token, url } = await api.get<{ token: string | null; url: string | null }>("/api/realtime/token");
        if (cancelled || !token || !url) return; // no realtime server: the app polls instead
        s = io(url, {
          auth: async (cb) => {
            // fetch a fresh short-lived token on every (re)connect
            try { cb({ token: (await api.get<{ token: string | null }>("/api/realtime/token")).token ?? token }); }
            catch { cb({ token }); }
          },
          transports: ["websocket", "polling"],
          reconnectionDelayMax: 8000,
        });
        const device = detectDevice();
        s.on("connect", () => { setConnected(true); s?.emit("presence:ping", { device }); });
        s.on("disconnect", (reason) => {
          setConnected(false);
          // the server drops sockets when the couple changes so they re-join the right rooms
          if (reason === "io server disconnect") setTimeout(() => s?.connect(), 300);
        });
        s.on("couple:update", () => { void refresh(); });
        ping.current = setInterval(() => s?.connected && s.emit("presence:ping", { device }), 30_000);
        setSocket(s);
      } catch {
        // realtime is optional — the app keeps working with manual refresh
      }
    })();
    return () => {
      cancelled = true;
      if (ping.current) clearInterval(ping.current);
      s?.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [userId, coupleKey, refresh]);

  return <Ctx.Provider value={{ socket, connected }}>{children}</Ctx.Provider>;
}

export const useRealtime = () => useContext(Ctx);

/** Subscribe to a realtime event for the lifetime of the component. */
export function useRealtimeEvent<E extends keyof ServerToClientEvents>(event: E, handler: ServerToClientEvents[E]) {
  const { socket } = useRealtime();
  const ref = useRef(handler);
  useEffect(() => { ref.current = handler; });
  useEffect(() => {
    if (!socket) return;
    const fn = ((...args: unknown[]) => (ref.current as (...a: unknown[]) => void)(...args)) as never;
    socket.on(event, fn);
    return () => { socket.off(event, fn); };
  }, [socket, event]);
}
