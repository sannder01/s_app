import { db } from "@little-us/db";
import { hashPassword, sha256 } from "@/server/crypto";
import { body, clientIp, errors, ok, route } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { resetSchema } from "@/server/schemas";

export const POST = route(async (req: Request) => {
  rateLimit(`auth:${clientIp(req)}`, 10);
  const { token, password } = await body(req, resetSchema);
  const t = await db.passwordResetToken.findUnique({ where: { tokenHash: sha256(token) } });
  if (!t || t.usedAt || t.expiresAt < new Date()) throw errors.validation("This reset link has expired or was already used. Request a new one");
  const passwordHash = await hashPassword(password);
  await db.$transaction([
    db.user.update({ where: { id: t.userId }, data: { passwordHash } }),
    db.passwordResetToken.update({ where: { id: t.id }, data: { usedAt: new Date() } }),
    db.session.deleteMany({ where: { userId: t.userId } }),
  ]);
  return ok({ ok: true as const });
});
