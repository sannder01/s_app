import { db } from "@little-us/db";
import { randomToken, sha256 } from "@/server/crypto";
import { env } from "@/server/env";
import { body, clientIp, ok, route } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { forgotSchema } from "@/server/schemas";

export const POST = route(async (req: Request) => {
  rateLimit(`auth:${clientIp(req)}`, 10);
  const { email } = await body(req, forgotSchema);
  const user = await db.user.findUnique({ where: { email } });
  let devResetUrl: string | undefined;
  if (user && !user.deletedAt) {
    const token = randomToken();
    await db.passwordResetToken.create({ data: { userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + 3600_000) } });
    const url = `${env.appUrl()}/reset?token=${token}`;
    // TODO(email): send through an email provider (e.g. Resend) once one is configured
    if (env.dev) { console.info(`[auth] password reset link for ${email}: ${url}`); devResetUrl = url; }
  }
  // Same answer either way, so nobody can probe which emails have accounts
  return ok({ ok: true as const, ...(devResetUrl ? { devResetUrl } : {}) });
});
