import "server-only";
import { db, type RoomItem } from "@little-us/db";
import { ROOM_CATALOG, WALL_LINE, wallMinY, WALLPAPERS, FLOORS, type RoomItemKey, type RoomView, type RoomItemView } from "@little-us/shared";

export const MAX_ITEMS = 60;

export async function roomFor(coupleId: string) {
  return db.room.upsert({ where: { coupleId }, create: { coupleId }, update: {} });
}

/** Keep an item inside the part of the room it belongs to. */
export function clampPos(key: RoomItemKey, x: number, y: number) {
  const place = ROOM_CATALOG[key].place;
  const cx = Math.min(96, Math.max(4, x));
  const cy = place === "wall" ? Math.min(WALL_LINE - 2, Math.max(wallMinY(key), y)) : Math.min(100, Math.max(WALL_LINE + 4, y));
  return { x: Math.round(cx * 100) / 100, y: Math.round(cy * 100) / 100 };
}

export function roomItemView(i: RoomItem): RoomItemView {
  return { id: i.id, itemKey: i.itemKey as RoomItemKey, x: i.x, y: i.y, z: i.z, flipped: i.variant === "flip", placedById: i.placedById, updatedAt: i.updatedAt.toISOString() };
}

/** A first arrangement, so a new room never opens empty. Only when the room has never had anything in it. */
const STARTER: { itemKey: RoomItemKey; x: number; y: number }[] = [
  { itemKey: "window", x: 50, y: 40 }, { itemKey: "string_lights", x: 50, y: 27 }, { itemKey: "heart_frame", x: 20, y: 40 },
  { itemKey: "rug", x: 50, y: 97 }, { itemKey: "bed", x: 20, y: 82 }, { itemKey: "floor_lamp", x: 6, y: 76 },
  { itemKey: "monstera", x: 88, y: 80 }, { itemKey: "beanbag", x: 78, y: 94 },
];

export async function roomView(coupleId: string, seedAs?: string): Promise<RoomView> {
  const room = await roomFor(coupleId);
  if (seedAs && (await db.roomItem.count({ where: { roomId: room.id } })) === 0) {
    await db.roomItem.createMany({ data: STARTER.map((s, i) => ({ roomId: room.id, ...s, z: i, placedById: seedAs })) });
  }
  const items = await db.roomItem.findMany({ where: { roomId: room.id, deletedAt: null }, orderBy: { createdAt: "asc" } });
  // deletions also count as changes, so look at the newest updatedAt including deleted rows
  const newest = await db.roomItem.findFirst({ where: { roomId: room.id }, orderBy: { updatedAt: "desc" }, select: { updatedAt: true } });
  const updatedAt = new Date(Math.max(room.updatedAt.getTime(), newest?.updatedAt.getTime() ?? 0));
  return {
    wallpaper: (WALLPAPERS as readonly string[]).includes(room.wallpaper) ? (room.wallpaper as RoomView["wallpaper"]) : "cream",
    floor: (FLOORS as readonly string[]).includes(room.floor) ? (room.floor as RoomView["floor"]) : "oak",
    items: items.filter((i) => i.itemKey in ROOM_CATALOG).map(roomItemView),
    updatedAt: updatedAt.toISOString(),
  };
}
