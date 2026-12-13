import { after } from "next/server";
import { db } from "@little-us/db";
import type { InteractionView } from "@little-us/shared";
import { addMoment, requireActiveCouple } from "@/server/couple";
import { body, ok, route } from "@/server/http";
import { INTERACTION_TEXT } from "@/server/labels";
import { rateLimit } from "@/server/rate-limit";
import { emit } from "@/server/realtime";
import { interactionSchema } from "@/server/schemas";
import { momentView } from "@/server/views";
import { sendPush } from "@/server/push";

const PUSH = {
  hug: { en: "{n} sent you a hug 🤗", ru: "{n} обнимает тебя 🤗" },
  kiss: { en: "{n} sent you a kiss 💋", ru: "{n} целует тебя 💋" },
  heart: { en: "{n} sent you a heart 💗", ru: "{n} шлёт тебе сердечко 💗" },
  wave: { en: "{n} waved at you 👋", ru: "{n} машет тебе 👋" },
} as const;

export const POST = route(async (req: Request) => {
  const { user, couple, partner } = await requireActiveCouple();
  rateLimit(`interaction:${user.id}`, 30);
  const { type } = await body(req, interactionSchema);
  const i = await db.interaction.create({ data: { coupleId: couple.id, fromUserId: user.id, toUserId: partner.id, type } });
  const view: InteractionView = { id: i.id, fromUserId: user.id, type, createdAt: i.createdAt.toISOString() };
  void emit({ coupleId: couple.id }, "interaction:new", view);
  const ev = await addMoment(couple.id, "interaction", `${user.displayName} ${INTERACTION_TEXT[type]}`, user.id, { type });
  void emit({ coupleId: couple.id }, "moment:new", momentView(ev));
  const p = PUSH[type];
  after(() => sendPush(partner.id, {
    en: { title: "Little Us", body: p.en.replace("{n}", user.displayName) },
    ru: { title: "Little Us", body: p.ru.replace("{n}", user.displayName) },
    url: "/world", tag: `interaction-${user.id}`,
  }));
  return ok(view, 201);
});
