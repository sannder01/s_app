"use client";
import Image from "next/image";
import { motion, useReducedMotion, type TargetAndTransition } from "motion/react";
import { Headphones, Moon, Gamepad2, Laptop, BookOpen, Coffee, Heart, Flower2, Star } from "lucide-react";
import type { CharacterKind } from "@little-us/shared";
import { CHARACTER_META, characterSrc, type CharacterState } from "@/lib/characters";
import { cn } from "@/lib/cn";

/**
 * Character renderer. Today it shows a clay-style 2D render (public/characters/*.webp)
 * and expresses its state through motion + small props. The props interface is the
 * contract a future GLB/R3F renderer must keep (see docs/ASSETS.md).
 */
export interface CharacterProps {
  kind: CharacterKind;
  state?: CharacterState;
  size?: number;
  accessory?: string | null;
  mirrored?: boolean;
  reacting?: boolean; // one-shot bounce, e.g. when receiving a hug
  className?: string;
  priority?: boolean;
}

const motionFor = (s: CharacterState): TargetAndTransition => {
  switch (s) {
    case "sleeping":
      return { scaleY: [1, 0.975, 1], rotate: -4, y: 4, transition: { duration: 4.2, repeat: Infinity, ease: "easeInOut" } };
    case "happy":
      return { y: [0, -10, 0], transition: { duration: 1.1, repeat: Infinity, ease: "easeOut", repeatDelay: 0.6 } };
    case "playing":
      return { rotate: [-1.5, 1.5, -1.5], transition: { duration: 0.9, repeat: Infinity, ease: "easeInOut" } };
    case "music":
      return { rotate: [-3, 3, -3], y: [0, -2, 0], transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" } };
    case "working":
    case "reading":
      return { y: [0, -1.5, 0], rotate: 2, transition: { duration: 3, repeat: Infinity, ease: "easeInOut" } };
    case "eating":
      return { y: [0, -3, 0], transition: { duration: 0.7, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.8 } };
    case "away":
      return { opacity: 0.55, filter: "saturate(0.6)", y: 0 };
    default:
      return { scaleY: [1, 1.018, 1], transition: { duration: 3.4, repeat: Infinity, ease: "easeInOut" } };
  }
};

function Prop({ state, size }: { state: CharacterState; size: number }) {
  const icon = Math.max(14, size * 0.11);
  const wrap = "absolute grid place-items-center rounded-full bg-surface text-ink-2 shadow-float";
  const pad = { width: icon * 2.1, height: icon * 2.1 };
  switch (state) {
    case "music":
      return <motion.div className={cn(wrap, "right-[8%] top-[14%]")} style={pad} animate={{ y: [0, -4, 0] }} transition={{ duration: 1.6, repeat: Infinity }}><Headphones style={{ width: icon, height: icon }} /></motion.div>;
    case "sleeping":
      return (
        <div className="absolute right-[10%] top-[6%] font-display italic text-ink-3" style={{ fontSize: icon * 1.3 }} aria-hidden>
          {["z", "z", "Z"].map((z, i) => (
            <motion.span key={i} className="absolute" style={{ left: i * icon * 0.7, top: -i * icon * 0.8 }}
              animate={{ opacity: [0, 1, 0], y: [6, -6] }} transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.7 }}>{z}</motion.span>
          ))}
          <Moon className="absolute -left-6 top-6 opacity-40" style={{ width: icon, height: icon }} />
        </div>
      );
    case "playing":
      return <div className={cn(wrap, "bottom-[10%] right-[6%]")} style={pad}><Gamepad2 style={{ width: icon, height: icon }} /></div>;
    case "working":
      return <div className={cn(wrap, "bottom-[10%] right-[6%]")} style={pad}><Laptop style={{ width: icon, height: icon }} /></div>;
    case "reading":
      return <div className={cn(wrap, "bottom-[10%] right-[6%]")} style={pad}><BookOpen style={{ width: icon, height: icon }} /></div>;
    case "eating":
      return <div className={cn(wrap, "bottom-[10%] right-[6%]")} style={pad}><Coffee style={{ width: icon, height: icon }} /></div>;
    case "happy":
      return <motion.div className="absolute right-[12%] top-[10%] text-rose" animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 0.6 }}><Heart fill="currentColor" style={{ width: icon * 1.2, height: icon * 1.2 }} /></motion.div>;
    default:
      return null;
  }
}

function Accessory({ id, size }: { id: string | null | undefined; size: number }) {
  if (!id) return null;
  const s = Math.max(12, size * 0.09);
  const Icon = id === "flower" ? Flower2 : id === "heart" ? Heart : id === "star" ? Star : null;
  if (!Icon) return null;
  return (
    <div className="absolute left-[14%] top-[18%] grid place-items-center rounded-full bg-surface/90 text-rose-ink shadow-soft" style={{ width: s * 1.9, height: s * 1.9 }}>
      <Icon fill="currentColor" style={{ width: s, height: s }} />
    </div>
  );
}

export function Character({ kind, state = "idle", size = 220, accessory, mirrored, reacting, className, priority }: CharacterProps) {
  const reduce = useReducedMotion();
  const meta = CHARACTER_META[kind];
  return (
    <div className={cn("relative shrink-0", className)} style={{ width: size, height: size }}>
      {/* soft floor shadow */}
      <div className="absolute bottom-[3%] left-1/2 h-[7%] w-[58%] -translate-x-1/2 rounded-[50%] bg-[#5a4636]/15 blur-[6px] dark:bg-black/40" aria-hidden />
      <motion.div
        className="relative size-full origin-bottom"
        animate={reduce ? undefined : reacting ? { y: [0, -18, 0], scale: [1, 1.06, 1], transition: { duration: 0.6 } } : motionFor(state)}
        style={{ scaleX: mirrored ? -1 : 1 }}
      >
        <Image src={characterSrc(kind)} alt={`${meta.name} character`} fill sizes={`${size}px`} priority={priority} className="pointer-events-none select-none object-contain" draggable={false} />
      </motion.div>
      <Accessory id={accessory} size={size} />
      {!reduce && <Prop state={state} size={size} />}
    </div>
  );
}
