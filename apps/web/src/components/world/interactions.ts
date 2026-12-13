import { Heart, HandHeart, Hand, Sparkles, type LucideIcon } from "lucide-react";
import type { InteractionType } from "@little-us/shared";

// English source strings; translated at render time with useT()
export const INTERACTION_META: Record<InteractionType, { label: string; icon: LucideIcon; received: string; mine: string; sent: string }> = {
  hug: { label: "Hug", icon: HandHeart, received: "{name} sent you a hug", mine: "You sent a hug", sent: "Hug sent" },
  kiss: { label: "Kiss", icon: Sparkles, received: "{name} sent you a kiss", mine: "You sent a kiss", sent: "Kiss sent" },
  heart: { label: "Heart", icon: Heart, received: "{name} sent you a heart", mine: "You sent a heart", sent: "Heart sent" },
  wave: { label: "Wave", icon: Hand, received: "{name} waved at you", mine: "You waved", sent: "Wave sent" },
};
