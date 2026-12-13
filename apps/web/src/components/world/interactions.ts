import { Heart, HandHeart, Hand, Sparkles, type LucideIcon } from "lucide-react";
import type { InteractionType } from "@little-us/shared";

export const INTERACTION_META: Record<InteractionType, { label: string; icon: LucideIcon; received: string; sent: string }> = {
  hug: { label: "Hug", icon: HandHeart, received: "sent you a hug", sent: "Hug sent" },
  kiss: { label: "Kiss", icon: Sparkles, received: "sent you a kiss", sent: "Kiss sent" },
  heart: { label: "Heart", icon: Heart, received: "sent you a heart", sent: "Heart sent" },
  wave: { label: "Wave", icon: Hand, received: "waved at you", sent: "Wave sent" },
};
