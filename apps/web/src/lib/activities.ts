import type { ActivityKind, ActivityView, Mood } from "@little-us/shared";
import type { T } from "./i18n";
import {
  BookOpen, Briefcase, Gamepad2, Tv, Headphones, Moon, Footprints, Utensils, Sofa, CircleSlash,
  Heart, Code2, Globe, Coffee, PenLine, type LucideIcon,
} from "lucide-react";

export const ACTIVITY_META: Record<ActivityKind, { label: string; verb: string; icon: LucideIcon; tone: string }> = {
  studying: { label: "Studying", verb: "Studying", icon: BookOpen, tone: "var(--lavender)" },
  working: { label: "Working", verb: "Working", icon: Briefcase, tone: "var(--sage)" },
  gaming: { label: "Gaming", verb: "Playing", icon: Gamepad2, tone: "var(--lavender)" },
  watching: { label: "Watching something", verb: "Watching something", icon: Tv, tone: "var(--rose)" },
  music: { label: "Listening to music", verb: "Listening to music", icon: Headphones, tone: "var(--rose)" },
  sleeping: { label: "Sleeping", verb: "Sleeping", icon: Moon, tone: "var(--lavender)" },
  walking: { label: "Walking", verb: "Out for a walk", icon: Footprints, tone: "var(--sage)" },
  eating: { label: "Eating", verb: "Having a bite", icon: Utensils, tone: "var(--brown)" },
  relaxing: { label: "Relaxing", verb: "Relaxing", icon: Sofa, tone: "var(--sage)" },
  busy: { label: "Busy", verb: "Busy for a bit", icon: CircleSlash, tone: "var(--brown)" },
  missing_you: { label: "Missing you", verb: "Missing you", icon: Heart, tone: "var(--rose)" },
  coding: { label: "Coding", verb: "Coding", icon: Code2, tone: "var(--lavender)" },
  browsing: { label: "Browsing", verb: "Browsing the internet", icon: Globe, tone: "var(--sage)" },
  away: { label: "Away", verb: "Away from keyboard", icon: Coffee, tone: "var(--ink-3)" },
  custom: { label: "Custom", verb: "", icon: PenLine, tone: "var(--rose)" },
};

/** Manual statuses offered in the picker, in display order. */
export const MANUAL_KINDS: ActivityKind[] = [
  "studying", "working", "gaming", "watching", "music", "sleeping", "walking", "eating", "relaxing", "busy", "missing_you",
];

export const MOOD_META: Record<Mood, { label: string; face: string; tone: string }> = {
  happy: { label: "Happy", face: "◡", tone: "#f2d58c" },
  tired: { label: "Tired", face: "–", tone: "#c9c2de" },
  sad: { label: "Sad", face: "︵", tone: "#a9bcd6" },
  excited: { label: "Excited", face: "▽", tone: "#f2b48c" },
  relaxed: { label: "Relaxed", face: "‿", tone: "#b9cbb8" },
  stressed: { label: "Stressed", face: "~", tone: "#d6b0a0" },
  romantic: { label: "Romantic", face: "♡", tone: "#d9a6b2" },
  missing_you: { label: "Missing you", face: "ᵕ", tone: "#e3bfd0" },
};

export const DURATIONS = [
  { label: "30 min", minutes: 30 },
  { label: "1 hour", minutes: 60 },
  { label: "3 hours", minutes: 180 },
  { label: "Until tomorrow", minutes: 720 },
  { label: "No end", minutes: undefined },
] as const;

/** What to show for someone's activity: our own wording for manual statuses, the raw label for custom/auto ones. */
export function activityText(t: T, a: ActivityView): string {
  if (a.source === "manual") return a.kind === "custom" ? a.label : t(ACTIVITY_META[a.kind].verb);
  const app = a.app ?? "";
  switch (a.kind) {
    case "gaming": return app ? t("Playing {app}", { app }) : t(ACTIVITY_META.gaming.verb);
    case "coding": return app ? t("Coding in {app}", { app }) : t(ACTIVITY_META.coding.verb);
    case "working": return app ? t("Working in {app}", { app }) : t(ACTIVITY_META.working.verb);
    case "watching": return app ? t("Watching {app}", { app }) : t(ACTIVITY_META.watching.verb);
    case "music": case "browsing": case "away": return t(ACTIVITY_META[a.kind].verb);
    default: return a.label;
  }
}
