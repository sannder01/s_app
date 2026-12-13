import { z } from "zod";
import { db } from "@little-us/db";
import { body, clientIp, ok, route } from "@/server/http";
import { inviteCode, randomToken, sha256 } from "@/server/crypto";
import { rateLimit } from "@/server/rate-limit";
import { env } from "@/server/env";

const schema = z.object({ name: z.string().trim().min(1).max(60), platform: z.string().trim().max(40).optional() });

/** Desktop app asks for a pairing code; the person approves it at /link?code=… while signed in. */
export const POST = route(async (req: Request) => {
  rateLimit(`pair-start:${clientIp(req)}`, 10);
  const { name, platform } = await body(req, schema);
  const code = inviteCode(8);
  const pollSecret = randomToken();
  const expiresAt = new Date(Date.now() + 10 * 60_000);
  await db.devicePairing.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db.devicePairing.create({ data: { code, pollSecretHash: sha256(pollSecret), name, platform, expiresAt } });
  return ok({ code, pollSecret, linkUrl: `${env.appUrl()}/link?code=${code}`, expiresAt: expiresAt.toISOString() }, 201);
});
