import { db } from "@little-us/db";
import type { InteractionView } from "@little-us/shared";
import { addMoment, requireActiveCouple } from "@/server/couple";
import { body, ok, route } from "@/server/http";
import { INTERACTION_TEXT } from "@/server/labels";
import { rateLimit } from "@/server/rate-limit";
import { emit } from "@/server/realtime";
import { interactionSchema } from "@/server/schemas";
import { momentView } from "@/server/views";

export const POST = route(async (req: Request) => {
  const { user, couple, partner } = await requireActiveCouple();
  rateLimit(`interaction:${user.id}`, 30);
  const { type } = await body(req, interactionSchema);
  const i = await db.interaction.create({ data: { coupleId: couple.id, fromUserId: user.id, toUserId: partner.id, type } });
  const view: InteractionView = { id: i.id, fromUserId: user.id, type, createdAt: i.createdAt.toISOString() };
  void emit({ coupleId: couple.id }, "interaction:new", view);
  const ev = await addMoment(couple.id, "interaction", `${user.displayName} ${INTERACTION_TEXT[type]}`, user.id, { type });
  void emit({ coupleId: couple.id }, "moment:new", momentView(ev));
  return ok(view, 201);
});
