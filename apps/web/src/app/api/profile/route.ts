import { db, Prisma } from "@little-us/db";
import { requireUser } from "@/server/auth";
import { membershipOf } from "@/server/couple";
import { body, errors, ok, route } from "@/server/http";
import { emit } from "@/server/realtime";
import { profileSchema } from "@/server/schemas";
import { meView } from "@/server/views";

export const PATCH = route(async (req: Request) => {
  const user = await requireUser();
  const input = await body(req, profileSchema);
  try {
    const updated = await db.user.update({ where: { id: user.id }, data: input });
    const m = await membershipOf(user.id);
    if (m) void emit({ coupleId: m.couple.id }, "couple:update", { coupleId: m.couple.id });
    return ok(meView(updated));
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") throw errors.validation("That username is taken", { username: "That username is taken" });
    throw e;
  }
});
