import { after } from "next/server";
import { db, Prisma } from "@little-us/db";
import { sendPush } from "@/server/push";
import { requireUser } from "@/server/auth";
import { membershipOf, sessionView } from "@/server/couple";
import { errors, ok, route } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { emit } from "@/server/realtime";
import { codeSchema } from "@/server/schemas";

export const POST = route(async (_req: Request, ctx: { params: Promise<{ code: string }> }) => {
  const user = await requireUser();
  rateLimit(`invite:accept:${user.id}`, 10);
  const parsed = codeSchema.safeParse((await ctx.params).code);
  if (!parsed.success) throw errors.notFound("Invite not found");
  if (!user.character) throw errors.validation("Pick your character first");
  if (await membershipOf(user.id)) throw errors.conflict("You're already connected with someone");

  const inv = await db.coupleInvitation.findUnique({ where: { code: parsed.data } });
  if (!inv) throw errors.notFound("Invite not found");
  if (inv.inviterId === user.id) throw errors.validation("That's your own invite. Send it to your person");
  const now = new Date();
  if (inv.usedAt || inv.revokedAt) throw errors.conflict("This invite was already used");
  if (inv.expiresAt < now) throw errors.conflict("This invite has expired");

  let coupleId: string;
  try {
    coupleId = await db.$transaction(async (tx) => {
      // claim the invite atomically: only one accept can win
      const claimed = await tx.coupleInvitation.updateMany({
        where: { id: inv.id, usedAt: null, revokedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now, usedById: user.id },
      });
      if (claimed.count !== 1) throw errors.conflict("This invite was already used");
      const couple = await tx.couple.create({
        data: {
          status: "pending", invitedById: inv.inviterId, awaitingUserId: inv.inviterId,
          members: { create: [{ userId: inv.inviterId }, { userId: user.id }] },
        },
      });
      return couple.id;
    });
  } catch (e) {
    // partial unique index: one of the two already joined another couple meanwhile
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") throw errors.conflict("One of you is already connected with someone");
    throw e;
  }
  void emit({ userIds: [inv.inviterId, user.id] }, "couple:update", { coupleId });
  after(() => sendPush(inv.inviterId, {
    en: { title: "Little Us", body: `${user.displayName} opened your invite. Say yes to connect` },
    ru: { title: "Little Us", body: `${user.displayName} открывает твоё приглашение. Подтверди, чтобы соединиться` },
    url: "/connect",
  }));
  return ok(await sessionView(user));
});
