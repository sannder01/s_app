import { ROOM_CATALOG, WALL_LINE, wallMinY, type Floor, type RoomItemKey, type Wallpaper } from "@little-us/shared";

export const roomItemSrc = (k: RoomItemKey) => `/room/${k}.webp`;

/** English names (translated with useT). */
export const ROOM_ITEM_NAMES: Record<RoomItemKey, string> = {
  bed: "Bed", sofa: "Sofa", armchair: "Armchair", desk: "Desk", floor_lamp: "Floor lamp", monstera: "Monstera", cactus: "Cactus",
  bookshelf: "Bookshelf", rug: "Rug", beanbag: "Bean bag", coffee_table: "Coffee table", tv: "TV", window: "Window",
  heart_frame: "Heart frame", poster: "Moon poster", wall_shelf: "Wall shelf", string_lights: "String lights", clock: "Clock",
  mirror: "Mirror", hanging_plant: "Hanging plant", corkboard: "Cork board", landscape: "Painting", neon_heart: "Neon heart", calendar: "Calendar",
};

export const WALLPAPER_CSS: Record<Wallpaper, { bg: string; name: string }> = {
  cream: { name: "Cream", bg: "linear-gradient(180deg,#f6ede1,#efe2d2)" },
  blush: { name: "Blush", bg: "linear-gradient(180deg,#f6e3e3,#eed3d4)" },
  sage: { name: "Sage", bg: "linear-gradient(180deg,#e5ecdf,#d8e2d1)" },
  lavender: { name: "Lavender", bg: "linear-gradient(180deg,#ebe5f4,#ddd5ec)" },
  night: { name: "Night", bg: "radial-gradient(circle at 20% 30%,#fff8 1px,transparent 1.5px) 0 0/48px 48px, radial-gradient(circle at 70% 60%,#fff6 1px,transparent 1.5px) 0 0/64px 64px, linear-gradient(180deg,#3c3757,#4a4468)" },
  stripes: { name: "Stripes", bg: "repeating-linear-gradient(90deg,#f6ede1 0 28px,#f1dcdc 28px 56px)" },
};

export const FLOOR_CSS: Record<Floor, { bg: string; name: string }> = {
  oak: { name: "Oak", bg: "repeating-linear-gradient(180deg,#0000 0 22px,#0000000d 22px 24px), linear-gradient(180deg,#d8b48b,#c89c70)" },
  walnut: { name: "Walnut", bg: "repeating-linear-gradient(180deg,#0000 0 22px,#00000014 22px 24px), linear-gradient(180deg,#9a7052,#7f5a40)" },
  tiles: { name: "Tiles", bg: "repeating-conic-gradient(#ece5db 0 25%,#ddd3c6 0 50%) 0 0/48px 48px" },
  carpet: { name: "Carpet", bg: "radial-gradient(#0000000a 1px,transparent 1.5px) 0 0/6px 6px, linear-gradient(180deg,#ecd2d6,#e2c1c7)" },
};

/** Same limits as the server: wall things stay on the wall, furniture on the floor. */
export function clampPos(key: RoomItemKey, x: number, y: number) {
  const place = ROOM_CATALOG[key].place;
  return {
    x: Math.min(96, Math.max(4, x)),
    y: place === "wall" ? Math.min(WALL_LINE - 2, Math.max(wallMinY(key), y)) : Math.min(100, Math.max(WALL_LINE + 4, y)),
  };
}

export const defaultPos = (key: RoomItemKey) =>
  ROOM_CATALOG[key].place === "wall" ? { x: 50, y: 38 } : ROOM_CATALOG[key].place === "rug" ? { x: 50, y: 94 } : { x: 50, y: 84 };

/** Things further back on the floor look a bit smaller. */
export const depthScale = (key: RoomItemKey, y: number) => (ROOM_CATALOG[key].place === "wall" ? 1 : 0.72 + 0.28 * ((y - WALL_LINE) / (100 - WALL_LINE)));

/** Stacking: wall < rugs < furniture (nearer = in front). `rank` = position of the item's z among all items, breaks ties. */
export function zFor(key: RoomItemKey, y: number, rank: number) {
  const place = ROOM_CATALOG[key].place;
  if (place === "wall") return 100 + rank;
  if (place === "rug") return 200 + rank;
  return 1000 + Math.round(y * 10) * 100 + rank;
}
