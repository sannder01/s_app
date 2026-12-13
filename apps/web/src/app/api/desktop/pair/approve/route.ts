import { z } from "zod";
import { db } from "@little-us/db";
import { requireUser } from "@/server/auth";
import { body, errors, noContent, route } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";

const schema = z.object({ code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{4,12}$/) });

export const POST = route(async (req: Request) => {
  const user = await requireUser();
  rateLimit(`pair-approve:${user.id}`, 10);
  const { code } = await body(req, schema);
  const { count } = await db.devicePairing.updateMany({
    where: { code, approvedUserId: null, expiresAt: { gt: new Date() } },
    data: { approvedUserId: user.id },
  });
  if (!count) throw errors.notFound("This code has expired. Start again from the app");
  return noContent();
});
