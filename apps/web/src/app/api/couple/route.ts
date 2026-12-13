import { db } from "@little-us/db";
import { requireUser } from "@/server/auth";
import { membershipOf } from "@/server/couple";
import { errors, noContent, route } from "@/server/http";
import { emit } from "@/server/realtime";

/** Disconnect: soft-delete the couple (shared content is kept, not reachable) and free both users. */
export const DELETE = route(async () => {
  const user = await requireUser();
  const m = await membershipOf(user.id);
  if (!m) throw errors.notFound("You're not connected with anyone");
  const now = new Date();
  const ids = m.couple.members.map((x) => x.userId);
  await db.$transaction([
    db.coupleMember.updateMany({ where: { coupleId: m.couple.id, leftAt: null }, data: { leftAt: now } }),
    db.couple.update({ where: { id: m.couple.id }, data: { deletedAt: now } }),
    db.togetherSession.updateMany({ where: { coupleId: m.couple.id, endedAt: null }, data: { endedAt: now } }),
  ]);
  void emit({ userIds: ids }, "couple:update", { coupleId: m.couple.id });
  return noContent();
});
