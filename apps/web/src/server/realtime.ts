import "server-only";
import { SignJWT } from "jose";
import type { ServerToClientEvents } from "@little-us/shared";
import { env } from "./env";

type Event = keyof ServerToClientEvents;
type Payload<E extends Event> = Parameters<ServerToClientEvents[E]>[0];

/** Fire-and-forget push through the realtime server. Never throws: the API must work without it. */
export async function emit<E extends Event>(target: { coupleId?: string; userIds?: string[] }, event: E, payload: Payload<E>) {
  if (!env.realtimeEnabled()) return;
  try {
    await fetch(`${env.realtimeInternalUrl()}/internal/emit`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-internal-secret": env.realtimeInternalSecret() },
      body: JSON.stringify({ ...target, event, payload }),
      signal: AbortSignal.timeout(1500),
    });
  } catch (e) {
    if (env.dev) console.warn(`[realtime] emit ${event} failed:`, (e as Error).message);
  }
}

export async function realtimeToken(userId: string, coupleId: string | null) {
  return new SignJWT({ cid: coupleId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(new TextEncoder().encode(env.realtimeJwtSecret()));
}
