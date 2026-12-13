import { db, Prisma } from "@little-us/db";
import { createSession } from "@/server/auth";
import { sessionView } from "@/server/couple";
import { hashPassword } from "@/server/crypto";
import { body, clientIp, errors, ok, route } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { signupSchema } from "@/server/schemas";

export const POST = route(async (req: Request) => {
  rateLimit(`auth:${clientIp(req)}`, 10);
  const input = await body(req, signupSchema);
  try {
    const user = await db.user.create({
      data: { email: input.email, username: input.username, displayName: input.displayName, passwordHash: await hashPassword(input.password) },
    });
    await createSession(user.id, req);
    return ok(await sessionView(user), 201);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const taken = await db.user.findUnique({ where: { username: input.username }, select: { id: true } });
      if (taken) throw errors.validation("That username is taken", { username: "That username is taken" });
      throw errors.validation("An account with this email already exists", { email: "An account with this email already exists" });
    }
    throw e;
  }
});
