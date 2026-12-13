import { db } from "@little-us/db";
import { requireUser } from "@/server/auth";
import { errors, noContent, route } from "@/server/http";

/** Disconnect a computer: its token stops working and its auto activity ends. */
export const DELETE = route(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  const { count } = await db.device.updateMany({ where: { id, userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } });
  if (!count) throw errors.notFound();
  await db.activity.updateMany({ where: { userId: user.id, source: "auto", endedAt: null }, data: { endedAt: new Date() } });
  return noContent();
});
