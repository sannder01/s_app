import { z } from "zod";
import { db } from "@little-us/db";
import { body, noContent, route } from "@/server/http";
import { AUTO_KINDS, autoLabel, requireDevice } from "@/server/device";
import { membershipOf } from "@/server/couple";
import { heartbeat } from "@/server/presence";
import { currentActivity } from "@/server/activity";
import { emit } from "@/server/realtime";
import { rateLimit } from "@/server/rate-limit";

const schema = z.object({
  kind: z.enum(AUTO_KINDS).nullable(),            // null = nothing worth sharing right now
  app: z.string().trim().max(60).nullable().optional(),
});
/** An auto activity stays visible this long after the last report (the app reports every 30 s). */
const TTL_MS = 2.5 * 60_000;

/** Desktop companion report: what is in front of the person right now. Also counts as a presence heartbeat. */
export const POST = route(async (req: Request) => {
  const device = await requireDevice(req);
  rateLimit(`desktop:${device.id}`, 20);
  const { kind, app = null } = await body(req, schema);
  const user = device.user;
  const now = new Date();

  await db.device.update({ where: { id: device.id }, data: { lastSeenAt: now } });
  const m = await membershipOf(user.id);
  const partnerId = m?.couple.status === "active" ? m.partner?.id : undefined;
  await heartbeat(user.id, "desktop", m && partnerId ? { id: m.couple.id, partnerId } : null);

  const open = await db.activity.findFirst({ where: { userId: user.id, source: "auto", endedAt: null }, orderBy: { startedAt: "desc" } });
  const same = open && kind && open.kind === kind && (open.app ?? null) === app && (!open.expiresAt || open.expiresAt > now);
  let changed = false;
  if (same) {
    await db.activity.update({ where: { id: open.id }, data: { expiresAt: new Date(now.getTime() + TTL_MS) } });
  } else {
    if (open) await db.activity.updateMany({ where: { userId: user.id, source: "auto", endedAt: null }, data: { endedAt: now } });
    if (kind) await db.activity.create({ data: { userId: user.id, source: "auto", kind, app, label: autoLabel(kind, app), expiresAt: new Date(now.getTime() + TTL_MS) } });
    changed = !!open || !!kind;
  }
  if (changed && m?.couple.status === "active") {
    void emit({ coupleId: m.couple.id }, "status:update", { userId: user.id, activity: await currentActivity(user, false) });
  }
  return noContent();
});
