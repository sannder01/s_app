import { db } from "@little-us/db";
import type { CharacterKind, InvitationPreview } from "@little-us/shared";
import { clientIp, errors, ok, route } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { codeSchema } from "@/server/schemas";

export const GET = route(async (req: Request, ctx: { params: Promise<{ code: string }> }) => {
  rateLimit(`invite:preview:${clientIp(req)}`, 20);
  const parsed = codeSchema.safeParse((await ctx.params).code);
  if (!parsed.success) throw errors.notFound("Invite not found");
  const inv = await db.coupleInvitation.findUnique({ where: { code: parsed.data }, include: { inviter: true } });
  if (!inv || inv.inviter.deletedAt) throw errors.notFound("Invite not found");
  const status: InvitationPreview["status"] = inv.usedAt || inv.revokedAt ? "used" : inv.expiresAt < new Date() ? "expired" : "valid";
  const view: InvitationPreview = {
    code: inv.code,
    inviter: { displayName: inv.inviter.displayName, character: inv.inviter.character as CharacterKind | null, characterColor: inv.inviter.characterColor },
    expiresAt: inv.expiresAt.toISOString(),
    status,
  };
  return ok(view);
});
