"use client";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { ROOM_CATALOG, WALL_LINE, type MemberState, type RoomItemView, type RoomView } from "@little-us/shared";
import { Character } from "@/components/character/character";
import { stateForActivity } from "@/lib/characters";
import { FLOOR_CSS, WALLPAPER_CSS, clampPos, depthScale, roomItemSrc, zFor, ROOM_ITEM_NAMES } from "@/lib/room";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/cn";

interface Props {
  room: RoomView;
  me: MemberState;
  partner: MemberState;
  editing: boolean;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** live position while dragging (local only) and the final drop */
  onMove: (id: string, pos: { x: number; y: number }, done: boolean) => void;
  onDragState?: (dragging: boolean) => void;
}

export function RoomScene({ room, me, partner, editing, selectedId, onSelect, onMove, onDragState }: Props) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const drag = useRef<{ id: string; dx: number; dy: number; moved: boolean; start: { x: number; y: number } } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rank = useMemo(() => {
    const m = new Map<string, number>();
    [...room.items].sort((a, b) => a.z - b.z).forEach((i, n) => m.set(i.id, n));
    return m;
  }, [room.items]);

  function toPct(e: React.PointerEvent) {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  }

  function down(e: React.PointerEvent, item: RoomItemView) {
    if (!editing) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const p = toPct(e);
    drag.current = { id: item.id, dx: item.x - p.x, dy: item.y - p.y, moved: false, start: { x: item.x, y: item.y } };
    onSelect(item.id);
    onDragState?.(true);
  }
  function move(e: React.PointerEvent, item: RoomItemView) {
    const d = drag.current;
    if (!d || d.id !== item.id) return;
    const p = toPct(e);
    const pos = clampPos(item.itemKey, p.x + d.dx, p.y + d.dy);
    if (Math.abs(pos.x - d.start.x) + Math.abs(pos.y - d.start.y) > 0.4) d.moved = true;
    if (d.moved) onMove(item.id, pos, false);
  }
  function up(e: React.PointerEvent, item: RoomItemView) {
    const d = drag.current;
    if (!d || d.id !== item.id) return;
    drag.current = null;
    onDragState?.(false);
    if (d.moved) {
      const p = toPct(e);
      onMove(item.id, clampPos(item.itemKey, p.x + d.dx, p.y + d.dy), true);
    }
  }

  const charW = width * 0.17;
  const people = [
    { m: me, x: 40, y: 93, mirrored: false },
    { m: partner, x: 60, y: 93, mirrored: true },
  ];

  return (
    <div
      ref={ref}
      onPointerDown={() => editing && onSelect(null)}
      className={cn("relative isolate aspect-[4/3] w-full touch-none select-none overflow-hidden rounded-[36px] sm:aspect-[16/10]", editing && "ring-2 ring-rose/60")}
    >
      <div className="absolute inset-x-0 top-0" style={{ height: `${WALL_LINE}%`, background: WALLPAPER_CSS[room.wallpaper].bg }} />
      <div className="absolute inset-x-0 bottom-0" style={{ top: `${WALL_LINE}%`, background: FLOOR_CSS[room.floor].bg }} />
      <div className="absolute inset-x-0 h-[1.6%] bg-[#fffaf3] shadow-[0_2px_6px_#0000001a]" style={{ top: `${WALL_LINE - 1.2}%` }} aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-black/10 to-transparent" style={{ zIndex: 50 }} aria-hidden />

      {room.items.map((item) => {
        const cat = ROOM_CATALOG[item.itemKey];
        const { x, y } = clampPos(item.itemKey, item.x, item.y); // older rows may sit outside today's limits
        const w = cat.w * depthScale(item.itemKey, y);
        const selected = selectedId === item.id;
        return (
          <div
            key={item.id}
            role={editing ? "button" : undefined}
            aria-label={t(ROOM_ITEM_NAMES[item.itemKey])}
            onPointerDown={(e) => down(e, item)}
            onPointerMove={(e) => move(e, item)}
            onPointerUp={(e) => up(e, item)}
            onPointerCancel={(e) => up(e, item)}
            className={cn("absolute touch-none", editing && "cursor-grab active:cursor-grabbing")}
            style={{ left: `${x}%`, bottom: `${100 - y}%`, width: `${w}%`, zIndex: editing && selected ? 1_000_000 : zFor(item.itemKey, y, rank.get(item.id) ?? 0), transform: "translateX(-50%)" }}
          >
            <Image
              src={roomItemSrc(item.itemKey)} alt="" width={512} height={512} draggable={false}
              className={cn("pointer-events-none h-auto w-full drop-shadow-[0_6px_8px_rgba(70,50,35,0.18)] transition-[filter]", selected && "drop-shadow-[0_0_6px_var(--rose)]")}
              style={{ transform: item.flipped ? "scaleX(-1)" : undefined }}
            />
            {selected && <div className="pointer-events-none absolute -inset-1.5 rounded-2xl border-2 border-dashed border-rose" />}
          </div>
        );
      })}

      {width > 0 && people.map(({ m, x, y, mirrored }) => m.user.character && (
        <motion.div key={m.user.id} className="pointer-events-none absolute" layout
          style={{ left: `${x}%`, bottom: `${100 - y}%`, zIndex: zFor("beanbag", y, 99), transform: "translateX(-50%)" }}>
          <Character kind={m.user.character} accessory={m.user.accessory} size={charW} mirrored={mirrored}
            state={stateForActivity(m.activity?.kind, m.presence.online || m === me)} />
        </motion.div>
      ))}
    </div>
  );
}
