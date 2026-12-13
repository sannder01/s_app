import { db } from "@little-us/db";
import { requireUser } from "@/server/auth";
import { errors, ok, route } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";

/** What the signed-in person sees before approving: which computer is asking. */
export const GET = route(async (_req: Request, ctx: { params: Promise<{ code: string }> }) => {
  const user = await requireUser();
  rateLimit(`pair-view:${user.id}`, 30);
  const { code } = await ctx.params;
  const p = await db.devicePairing.findUnique({ where: { code: code.toUpperCase() } });
  if (!p || p.expiresAt < new Date()) throw errors.notFound("This code has expired. Start again from the app");
  return ok({ name: p.name, platform: p.platform, approved: !!p.approvedUserId });
});
