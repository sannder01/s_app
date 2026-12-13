import { db } from "@little-us/db";
import { requireUser } from "@/server/auth";
import { membershipOf } from "@/server/couple";
import { body, ok, route } from "@/server/http";
import { emit } from "@/server/realtime";
import { privacySchema } from "@/server/schemas";
import { meView } from "@/server/views";

export const PATCH = route(async (req: Request) => {
  const user = await requireUser();
  const input = await body(req, privacySchema);
  const updated = await db.user.update({ where: { id: user.id }, data: input });
  const m = await membershipOf(user.id);
  // partner's view of presence/activity changes — tell their client to refetch
  if (m) void emit({ coupleId: m.couple.id }, "couple:update", { coupleId: m.couple.id });
  return ok(meView(updated));
});
