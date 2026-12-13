import type { ActivityKind, CharacterKind } from "@little-us/shared";

export interface CharacterMeta {
  kind: CharacterKind;
  name: string;
  blurb: string;
  tint: string; // soft backdrop colour
}

export const CHARACTER_META: Record<CharacterKind, CharacterMeta> = {
  capybara: { kind: "capybara", name: "Capybara", blurb: "Unbothered. Carries a tiny orange", tint: "#efe3d6" },
  bunny: { kind: "bunny", name: "Bunny", blurb: "Soft ears, softer heart", tint: "#f4e1e5" },
  bear: { kind: "bear", name: "Bear", blurb: "Big hugs, knitted scarf", tint: "#e6ebe2" },
  cat: { kind: "cat", name: "Cat", blurb: "Naps in sunbeams, rings a bell", tint: "#ebe7f3" },
  fox: { kind: "fox", name: "Fox", blurb: "Curious and a little clever", tint: "#f3e3d9" },
  seal: { kind: "seal", name: "Seal", blurb: "Slow mornings, warm beanie", tint: "#e9e8e3" },
  penguin: { kind: "penguin", name: "Penguin", blurb: "Reads everything twice", tint: "#e4e6ea" },
  dog: { kind: "dog", name: "Dog", blurb: "Always happy you're back", tint: "#efe6da" },
};

export const characterSrc = (k: CharacterKind) => `/characters/${k}.webp`;

/** Visual animation state of a character, derived from what its person is doing. */
export type CharacterState = "idle" | "sleeping" | "happy" | "playing" | "working" | "reading" | "eating" | "music" | "away";

export function stateForActivity(kind: ActivityKind | undefined | null, online: boolean): CharacterState {
  if (!kind) return online ? "idle" : "away";
  switch (kind) {
    case "sleeping": return "sleeping";
    case "gaming": return "playing";
    case "working": case "coding": case "busy": return "working";
    case "studying": return "reading";
    case "eating": return "eating";
    case "music": return "music";
    case "missing_you": return "happy";
    case "away": return "away";
    default: return online ? "idle" : "away";
  }
}

export const ACCESSORY_OPTIONS = [
  { id: null, label: "None" },
  { id: "flower", label: "Flower" },
  { id: "heart", label: "Heart pin" },
  { id: "star", label: "Star" },
] as const;
