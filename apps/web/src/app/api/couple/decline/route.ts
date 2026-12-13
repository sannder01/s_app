import { db } from "@little-us/db";
import { requireUser } from "@/server/auth";
import { membershipOf } from "@/server/couple";
import { errors, noContent, route } from "@/server/http";
import { emit } from "@/server/realtime";

/** Either side can cancel a pending connection. */
export const POST = route(async () => {
  const user = await requireUser();
  const m = await membershipOf(user.id);
  if (!m || m.couple.status !== "pending") throw errors.notFound("There's nothing to decline");
  const ids = m.couple.members.map((x) => x.userId);
  await db.couple.delete({ where: { id: m.couple.id } });
  void emit({ userIds: ids }, "couple:update", { coupleId: m.couple.id });
  return noContent();
});
