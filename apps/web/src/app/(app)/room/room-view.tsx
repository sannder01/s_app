"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDownToLine, ArrowUpToLine, Check, FlipHorizontal2, Paintbrush, Plus, Trash2 } from "lucide-react";
import { FLOORS, ROOM_CATALOG, ROOM_ITEM_KEYS, WALLPAPERS, type RoomItemKey, type RoomItemView, type RoomView } from "@little-us/shared";
import { Button } from "@/components/ui/button";
import { Card, Eyebrow, Skeleton } from "@/components/ui/card";
import { Sheet } from "@/components/ui/sheet";
import { RoomScene } from "@/components/room/room-scene";
import { useWorld } from "@/components/world/use-world";
import { api, ApiRequestError } from "@/lib/api";
import { FLOOR_CSS, ROOM_ITEM_NAMES, WALLPAPER_CSS, defaultPos, roomItemSrc } from "@/lib/room";
import { useT } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import { cn } from "@/lib/cn";

const POLL_MS = 3_000;

export function RoomPageView() {
  const t = useT();
  const toast = useToast();
  const { world } = useWorld();
  const [room, setRoom] = useState<RoomView | null>(null);
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<null | "items" | "style">(null);
  const busy = useRef(0);       // requests in flight: don't let a poll overwrite optimistic state
  const dragging = useRef(false);

  const load = useCallback(async () => {
    if (busy.current || dragging.current) return;
    try {
      const r = await api.get<RoomView>("/api/room");
      if (busy.current || dragging.current) return;
      setRoom((cur) => (cur && cur.updatedAt === r.updatedAt ? cur : r));
    } catch { /* keep what we have */ }
  }, []);

  useEffect(() => {
    void load();
    const iv = setInterval(() => { if (document.visibilityState === "visible") void load(); }, POLL_MS);
    return () => clearInterval(iv);
  }, [load]);

  async function mutate<T>(fn: () => Promise<T>, fallback: string): Promise<T | undefined> {
    busy.current++;
    try { return await fn(); }
    catch (e) { toast(e instanceof ApiRequestError ? e.message : t(fallback), "error"); void Promise.resolve().then(() => { busy.current = 0; return load(); }); }
    finally { busy.current = Math.max(0, busy.current - 1); }
  }

  const patchItem = (id: string, fn: (i: RoomItemView) => RoomItemView) =>
    setRoom((r) => r && { ...r, items: r.items.map((i) => (i.id === id ? fn(i) : i)) });

  function onMove(id: string, pos: { x: number; y: number }, done: boolean) {
    patchItem(id, (i) => ({ ...i, ...pos }));
    if (done) void mutate(() => api.patch<RoomItemView>(`/api/room/items/${id}`, pos).then((it) => patchItem(id, () => it)), "Couldn't move it");
  }

  async function add(key: RoomItemKey) {
    setCatalog(null);
    setEditing(true);
    // a little random sideways offset so several new things don't land exactly on top of each other
    const pos = defaultPos(key);
    const it = await mutate(() => api.post<RoomItemView>("/api/room/items", { itemKey: key, ...pos, x: pos.x + (Math.random() - 0.5) * 30 }), "Couldn't add it");
    if (it) { setRoom((r) => r && { ...r, items: [...r.items, it] }); setSelected(it.id); }
  }

  const sel = room?.items.find((i) => i.id === selected) ?? null;

  async function flip() {
    if (!sel) return;
    patchItem(sel.id, (i) => ({ ...i, flipped: !i.flipped }));
    await mutate(() => api.patch(`/api/room/items/${sel.id}`, { flipped: !sel.flipped }), "Couldn't save");
  }
  async function layer(l: "front" | "back") {
    if (!sel) return;
    const it = await mutate(() => api.patch<RoomItemView>(`/api/room/items/${sel.id}`, { layer: l }), "Couldn't save");
    if (it) patchItem(sel.id, () => it);
  }
  async function remove() {
    if (!sel) return;
    const id = sel.id;
    setRoom((r) => r && { ...r, items: r.items.filter((i) => i.id !== id) });
    setSelected(null);
    await mutate(() => api.del(`/api/room/items/${id}`), "Couldn't remove it");
  }
  async function style(patch: { wallpaper?: string; floor?: string }) {
    setRoom((r) => r && ({ ...r, ...patch } as RoomView));
    const r = await mutate(() => api.patch<RoomView>("/api/room", patch), "Couldn't save");
    if (r) setRoom(r);
  }

  if (!room || !world) {
    return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="aspect-[16/10] w-full rounded-[36px]" /></div>;
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Eyebrow>{t("Our Room")}</Eyebrow>
          <h1 className="mt-1 font-display text-[34px] leading-tight tracking-tight sm:text-[40px]">
            {t("A cozy room")} <span className="italic text-rose-ink">{t("you decorate together")}</span>
          </h1>
        </div>
        <div className="flex gap-2">
          {editing && <Button variant="soft" onClick={() => setCatalog("style")}><Paintbrush className="size-4" />{t("Walls & floor")}</Button>}
          {editing && <Button variant="soft" onClick={() => setCatalog("items")}><Plus className="size-4" />{t("Add")}</Button>}
          <Button onClick={() => { setEditing((e) => !e); setSelected(null); }}>
            {editing ? <><Check className="size-4" />{t("Done")}</> : <><Paintbrush className="size-4" />{t("Decorate")}</>}
          </Button>
        </div>
      </header>

      <div className="relative isolate">
        <RoomScene room={room} me={world.me} partner={world.partner} editing={editing} selectedId={selected}
          onSelect={setSelected} onMove={onMove} onDragState={(d) => { dragging.current = d; }} />

        {room.items.length === 0 && !editing && (
          <div className="pointer-events-none absolute inset-x-0 top-[18%] z-10 px-4 text-center">
            <p className="font-display text-2xl text-[#5b4a3d]">{t("An empty room, for now")}</p>
            <p className="mt-1 text-[14px] text-[#7a6758]">{t("Press \"Decorate\" and bring in a bed, a lamp, a plant…")}</p>
          </div>
        )}

        <AnimatePresence>
          {editing && sel && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
              className="absolute inset-x-0 bottom-3 z-10 mx-auto flex w-fit items-center gap-1 rounded-full bg-surface/95 p-1.5 shadow-lift backdrop-blur">
              <span className="px-3 text-[13px] font-semibold">{t(ROOM_ITEM_NAMES[sel.itemKey])}</span>
              <ToolButton label={t("Flip")} onClick={flip}><FlipHorizontal2 className="size-4" /></ToolButton>
              <ToolButton label={t("Bring forward")} onClick={() => layer("front")}><ArrowUpToLine className="size-4" /></ToolButton>
              <ToolButton label={t("Send back")} onClick={() => layer("back")}><ArrowDownToLine className="size-4" /></ToolButton>
              <ToolButton label={t("Remove")} onClick={remove} danger><Trash2 className="size-4" /></ToolButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="text-[13px] text-ink-3">
        {editing ? t("Drag things around. Changes show up for both of you right away") : t("Everything here is free. What one of you changes, the other sees in a few seconds")}
      </p>

      <Sheet open={catalog === "items"} onClose={() => setCatalog(null)} title={t("Add to the room")}>
        {(["floor", "wall"] as const).map((group) => (
          <div key={group} className="mb-5">
            <p className="mb-2 px-1 text-[13px] font-semibold text-ink-2">{group === "floor" ? t("Furniture") : t("On the wall")}</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {ROOM_ITEM_KEYS.filter((k) => (ROOM_CATALOG[k].place === "wall") === (group === "wall")).map((k) => (
                <button key={k} onClick={() => add(k)} className="flex flex-col items-center gap-1 rounded-2xl bg-surface p-2 text-[11.5px] font-semibold text-ink-2 shadow-soft transition-shadow hover:text-ink hover:shadow-float">
                  <span className="relative aspect-square w-full"><Image src={roomItemSrc(k)} alt="" fill sizes="120px" className="object-contain p-1" /></span>
                  {t(ROOM_ITEM_NAMES[k])}
                </button>
              ))}
            </div>
          </div>
        ))}
      </Sheet>

      <Sheet open={catalog === "style"} onClose={() => setCatalog(null)} title={t("Walls & floor")}>
        <p className="mb-2 px-1 text-[13px] font-semibold text-ink-2">{t("Wallpaper")}</p>
        <div className="grid grid-cols-3 gap-2">
          {WALLPAPERS.map((w) => (
            <Swatch key={w} bg={WALLPAPER_CSS[w].bg} label={t(WALLPAPER_CSS[w].name)} active={room.wallpaper === w} onClick={() => style({ wallpaper: w })} />
          ))}
        </div>
        <p className="mb-2 mt-5 px-1 text-[13px] font-semibold text-ink-2">{t("Floor")}</p>
        <div className="grid grid-cols-4 gap-2">
          {FLOORS.map((f) => (
            <Swatch key={f} bg={FLOOR_CSS[f].bg} label={t(FLOOR_CSS[f].name)} active={room.floor === f} onClick={() => style({ floor: f })} />
          ))}
        </div>
      </Sheet>
    </div>
  );
}

function ToolButton({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} title={label} aria-label={label}
      className={cn("grid size-9 place-items-center rounded-full transition-colors", danger ? "text-[#a24b4b] hover:bg-[#f6e4e4]" : "text-ink-2 hover:bg-ink/5 hover:text-ink")}>
      {children}
    </button>
  );
}

function Swatch({ bg, label, active, onClick }: { bg: string; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-pressed={active} className="flex flex-col items-center gap-1.5 text-[12px] font-semibold text-ink-2">
      <span className={cn("h-14 w-full rounded-2xl shadow-soft", active && "ring-2 ring-ink ring-offset-2 ring-offset-bg")} style={{ background: bg }} />
      {label}
    </button>
  );
}
