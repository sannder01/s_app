import "server-only";
import { db, type Presence } from "@little-us/db";
import type { DeviceKind } from "@little-us/shared";
import { emit } from "./realtime";
import { momentView } from "./views";

/** A heartbeat younger than this counts as online (client beats every 25 s while the tab is open). */
export const HEARTBEAT_FRESH_MS = 70_000;
/** Gap after which "together" time starts a new session instead of extending the last one. */
const TOGETHER_GAP_MS = 90_000;

export function isOnline(p: Presence | null, now = Date.now()): boolean {
  if (!p) return false;
  return p.online || (!!p.heartbeatAt && now - p.heartbeatAt.getTime() < HEARTBEAT_FRESH_MS);
}

/**
 * HTTP presence for hosts without WebSockets (Vercel). Updates the user's heartbeat and,
 * when the partner is online too, extends the couple's together-time.
 */
export async function heartbeat(userId: string, device: DeviceKind, couple: { id: string; partnerId: string } | null) {
  const now = new Date();
  const before = await db.presence.findUnique({ where: { userId } });
  await db.presence.upsert({
    where: { userId },
    create: { userId, heartbeatAt: now, lastSeenAt: now, device, connectedAt: now },
    update: { heartbeatAt: now, lastSeenAt: now, device, ...(isOnline(before, now.getTime()) ? {} : { connectedAt: now }) },
  });
  if (!couple) return;
  const partner = await db.presence.findUnique({ where: { userId: couple.partnerId } });
  if (!isOnline(partner, now.getTime())) return;

  const last = await db.togetherSession.findFirst({ where: { coupleId: couple.id }, orderBy: { startedAt: "desc" } });
  if (last && (last.endedAt === null || now.getTime() - last.endedAt.getTime() < TOGETHER_GAP_MS)) {
    if (last.endedAt !== null) await db.togetherSession.update({ where: { id: last.id }, data: { endedAt: now } });
    return;
  }
  await db.togetherSession.create({ data: { coupleId: couple.id, startedAt: now, endedAt: now } });
  const recent = await db.sharedEvent.findFirst({ where: { coupleId: couple.id, kind: "both_online", createdAt: { gt: new Date(now.getTime() - 3 * 3600_000) } } });
  if (!recent) {
    const ev = await db.sharedEvent.create({ data: { coupleId: couple.id, kind: "both_online", text: "You were both here at the same time" } });
    void emit({ coupleId: couple.id }, "moment:new", momentView(ev));
  }
}
