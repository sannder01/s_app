import { db } from "@little-us/db";
import { requireUser } from "@/server/auth";
import { ok, route } from "@/server/http";

/** The person's connected computers. */
export const GET = route(async () => {
  const user = await requireUser();
  const list = await db.device.findMany({ where: { userId: user.id, kind: "desktop", revokedAt: null }, orderBy: { createdAt: "desc" } });
  return ok(list.map((d) => ({ id: d.id, name: d.name, platform: d.platform, lastSeenAt: d.lastSeenAt?.toISOString() ?? null, createdAt: d.createdAt.toISOString() })));
});
