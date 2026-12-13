import { db } from "@little-us/db";
import type { InvitationView } from "@little-us/shared";
import { requireUser } from "@/server/auth";
import { membershipOf } from "@/server/couple";
import { inviteCode } from "@/server/crypto";
import { env } from "@/server/env";
import { errors, ok, route } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";

const TTL_MS = 48 * 3600_000;

export const POST = route(async () => {
  const user = await requireUser();
  rateLimit(`invite:create:${user.id}`, 10);
  if (await membershipOf(user.id)) throw errors.conflict("You're already connected with someone");
  const now = new Date();
  await db.coupleInvitation.updateMany({ where: { inviterId: user.id, usedAt: null, revokedAt: null }, data: { revokedAt: now } });
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = inviteCode();
    try {
      const inv = await db.coupleInvitation.create({ data: { code, inviterId: user.id, expiresAt: new Date(now.getTime() + TTL_MS) } });
      const view: InvitationView = { code: inv.code, url: `${env.appUrl()}/invite/${inv.code}`, expiresAt: inv.expiresAt.toISOString() };
      return ok(view, 201);
    } catch { /* code collision, try again */ }
  }
  throw new Error("Could not allocate an invite code");
});
