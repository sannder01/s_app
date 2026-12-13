import { z } from "zod";
import { db } from "@little-us/db";
import { ROOM_ITEM_KEYS } from "@little-us/shared";
import { requireActiveCouple } from "@/server/couple";
import { body, errors, ok, route } from "@/server/http";
import { clampPos, MAX_ITEMS, roomFor, roomItemView } from "@/server/room";
import { rateLimit } from "@/server/rate-limit";

const schema = z.object({ itemKey: z.enum(ROOM_ITEM_KEYS as [string, ...string[]]), x: z.number().finite(), y: z.number().finite() });

/** Put a new piece of furniture in the room. */
export const POST = route(async (req: Request) => {
  const { user, couple } = await requireActiveCouple();
  rateLimit(`room:${user.id}`, 60);
  const input = await body(req, schema);
  const key = input.itemKey as (typeof ROOM_ITEM_KEYS)[number];
  const room = await roomFor(couple.id);
  const count = await db.roomItem.count({ where: { roomId: room.id, deletedAt: null } });
  if (count >= MAX_ITEMS) throw errors.conflict("The room is full. Take something out first");
  const top = await db.roomItem.aggregate({ where: { roomId: room.id, deletedAt: null }, _max: { z: true } });
  const item = await db.roomItem.create({
    data: { roomId: room.id, itemKey: key, ...clampPos(key, input.x, input.y), z: (top._max.z ?? 0) + 1, placedById: user.id },
  });
  return ok(roomItemView(item), 201);
});
