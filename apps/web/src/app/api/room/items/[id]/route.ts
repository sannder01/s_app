import { z } from "zod";
import { db } from "@little-us/db";
import type { RoomItemKey } from "@little-us/shared";
import { requireActiveCouple } from "@/server/couple";
import { body, errors, noContent, ok, route } from "@/server/http";
import { clampPos, roomFor, roomItemView } from "@/server/room";
import { rateLimit } from "@/server/rate-limit";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({
  x: z.number().finite().optional(),
  y: z.number().finite().optional(),
  flipped: z.boolean().optional(),
  layer: z.enum(["front", "back"]).optional(),
});

async function find(ctx: Ctx) {
  const { user, couple } = await requireActiveCouple();
  rateLimit(`room:${user.id}`, 120);
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw errors.notFound();
  const room = await roomFor(couple.id);
  const item = await db.roomItem.findFirst({ where: { id, roomId: room.id, deletedAt: null } });
  if (!item) throw errors.notFound("That item is gone. Maybe your person moved it");
  return { item, room };
}

/** Move, flip or re-layer an item. */
export const PATCH = route(async (req: Request, ctx: Ctx) => {
  const { item, room } = await find(ctx);
  const input = await body(req, schema);
  const pos = input.x !== undefined || input.y !== undefined ? clampPos(item.itemKey as RoomItemKey, input.x ?? item.x, input.y ?? item.y) : {};
  let z: number | undefined;
  if (input.layer) {
    const agg = await db.roomItem.aggregate({ where: { roomId: room.id, deletedAt: null }, _max: { z: true }, _min: { z: true } });
    z = input.layer === "front" ? (agg._max.z ?? 0) + 1 : (agg._min.z ?? 0) - 1;
  }
  const updated = await db.roomItem.update({
    where: { id: item.id },
    data: { ...pos, ...(z !== undefined ? { z } : {}), ...(input.flipped !== undefined ? { variant: input.flipped ? "flip" : null } : {}) },
  });
  return ok(roomItemView(updated));
});

/** Take an item out of the room. */
export const DELETE = route(async (_req: Request, ctx: Ctx) => {
  const { item } = await find(ctx);
  await db.roomItem.update({ where: { id: item.id }, data: { deletedAt: new Date() } });
  return noContent();
});
