import "server-only";
import { z } from "zod";
import { ACTIVITY_KINDS, CHARACTERS, INTERACTION_TYPES, MOODS } from "@little-us/shared";

const email = z.string().trim().toLowerCase().email("That doesn't look like an email").max(200);
const password = z.string().min(8, "At least 8 characters").max(200);
const username = z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,20}$/, "3–20 letters, numbers or _");
const displayName = z.string().trim().min(1, "Tell us your name").max(40);

export const signupSchema = z.object({ email, password, username, displayName });
export const loginSchema = z.object({ email, password: z.string().min(1).max(200) });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ token: z.string().min(10).max(200), password });

export const ACCESSORIES = ["flower", "heart", "star", "scarf", "bow", "glasses"] as const;
export const profileSchema = z.object({
  displayName: displayName.optional(),
  username: username.optional(),
  character: z.enum(CHARACTERS).optional(),
  characterColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
  accessory: z.enum(ACCESSORIES).nullable().optional(),
  bio: z.string().trim().max(120).nullable().optional(),
});
export const privacySchema = z.object({
  hideOnlineStatus: z.boolean().optional(),
  hideLastSeen: z.boolean().optional(),
  shareAutoActivity: z.boolean().optional(),
});

export const statusSchema = z
  .object({
    kind: z.enum(ACTIVITY_KINDS),
    label: z.string().trim().max(60).optional(),
    durationMinutes: z.number().int().min(15).max(1440).optional(),
  })
  .refine((v) => v.kind !== "custom" || !!v.label, { message: "Write your status", path: ["label"] });

export const moodSchema = z.object({ mood: z.enum(MOODS).nullable() });
export const interactionSchema = z.object({ type: z.enum(INTERACTION_TYPES) });
export const codeSchema = z.string().trim().toUpperCase().regex(/^[A-Z0-9]{4,12}$/);
