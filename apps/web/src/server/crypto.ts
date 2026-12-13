import "server-only";
import { createHash, randomBytes, randomInt } from "node:crypto";
import bcrypt from "bcryptjs";

export const hashPassword = (p: string) => bcrypt.hash(p, 12);
export const verifyPassword = (p: string, h: string) => bcrypt.compare(p, h);
export const randomToken = (bytes = 32) => randomBytes(bytes).toString("base64url");
export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

// No 0/O/1/I/L to avoid mix-ups when reading a code aloud
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const inviteCode = (len = 8) => Array.from({ length: len }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

// Burn roughly the same time when the user doesn't exist (no account enumeration by timing)
const DUMMY_HASH = "$2a$12$CwTycUXWue0Thq9StjUM0uJ8.Pz9pE8V2r1Jk0nV2M4dO0yG6xC1a";
export const fakeVerify = (p: string) => bcrypt.compare(p, DUMMY_HASH).then(() => false);
