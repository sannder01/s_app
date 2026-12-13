import { z } from "zod";
import { db } from "@little-us/db";
import { FLOORS, WALLPAPERS } from "@little-us/shared";
import { requireActiveCouple } from "@/server/couple";
import { body, ok, route } from "@/server/http";
import { roomFor, roomView } from "@/server/room";
import { rateLimit } from "@/server/rate-limit";

export const GET = route(async () => {
  const { user, couple } = await requireActiveCouple();
  return ok(await roomView(couple.id, user.id));
});

const patch = z.object({ wallpaper: z.enum(WALLPAPERS).optional(), floor: z.enum(FLOORS).optional() });

export const PATCH = route(async (req: Request) => {
  const { user, couple } = await requireActiveCouple();
  rateLimit(`room:${user.id}`, 60);
  const data = await body(req, patch);
  const room = await roomFor(couple.id);
  await db.room.update({ where: { id: room.id }, data });
  return ok(await roomView(couple.id));
});
