import { db } from "@little-us/db";
import { createSession } from "@/server/auth";
import { sessionView } from "@/server/couple";
import { fakeVerify, verifyPassword } from "@/server/crypto";
import { body, clientIp, HttpError, ok, route } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { loginSchema } from "@/server/schemas";

export const POST = route(async (req: Request) => {
  rateLimit(`auth:${clientIp(req)}`, 10);
  const { email, password } = await body(req, loginSchema);
  const user = await db.user.findUnique({ where: { email } });
  const valid = user && !user.deletedAt ? await verifyPassword(password, user.passwordHash) : await fakeVerify(password);
  if (!user || !valid) throw new HttpError(401, "invalid_credentials", "Email or password is wrong");
  await createSession(user.id, req);
  return ok(await sessionView(user));
});
