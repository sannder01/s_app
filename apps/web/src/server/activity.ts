import "server-only";
import { db, type User } from "@little-us/db";
import type { ActivityView } from "@little-us/shared";
import { activityView } from "./views";

/**
 * What a person is doing, as shown to `viewer`.
 * Priority: non-expired manual status > auto activity (if the owner shares it) > null.
 */
export async function currentActivity(owner: User, viewerIsOwner: boolean): Promise<ActivityView | null> {
  const now = new Date();
  const manual = await db.activity.findFirst({
    where: { userId: owner.id, source: "manual", endedAt: null, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
    orderBy: { startedAt: "desc" },
  });
  if (manual) return activityView(manual);
  if (!owner.shareAutoActivity && !viewerIsOwner) return null;
  const auto = await db.activity.findFirst({
    where: { userId: owner.id, source: "auto", endedAt: null, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
    orderBy: { startedAt: "desc" },
  });
  return auto ? activityView(auto) : null;
}

/** End any open manual statuses for a user. */
export async function endManual(userId: string) {
  await db.activity.updateMany({ where: { userId, source: "manual", endedAt: null }, data: { endedAt: new Date() } });
}
