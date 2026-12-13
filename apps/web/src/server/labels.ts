import "server-only";
import type { ActivityKind, InteractionType, Mood } from "@little-us/shared";

export const ACTIVITY_LABELS: Record<ActivityKind, string> = {
  studying: "Studying", working: "Working", gaming: "Gaming", watching: "Watching something",
  music: "Listening to music", sleeping: "Sleeping", walking: "Out for a walk", eating: "Having a bite",
  relaxing: "Relaxing", busy: "Busy for a bit", missing_you: "Missing you", coding: "Coding",
  browsing: "Browsing the internet", away: "Away from keyboard", custom: "",
};

export const MOOD_LABELS: Record<Mood, string> = {
  happy: "happy", tired: "tired", sad: "a bit sad", excited: "excited", relaxed: "relaxed",
  stressed: "stressed", romantic: "romantic", missing_you: "like missing you",
};

export const INTERACTION_TEXT: Record<InteractionType, string> = {
  hug: "sent a hug", kiss: "sent a kiss", heart: "sent a heart", wave: "waved hello",
};
