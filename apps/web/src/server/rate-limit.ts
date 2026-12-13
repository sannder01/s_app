import "server-only";
import { errors } from "./http";

/**
 * Fixed-window rate limiter. In-memory = per server instance, which is fine for one
 * Node process in development. For multi-instance production swap the store for Redis
 * (same interface).
 */
export interface RateLimitStore { hit(key: string, windowMs: number): number }

class MemoryStore implements RateLimitStore {
  private m = new Map<string, { n: number; reset: number }>();
  hit(key: string, windowMs: number) {
    const now = Date.now();
    const e = this.m.get(key);
    if (!e || e.reset < now) {
      this.m.set(key, { n: 1, reset: now + windowMs });
      if (this.m.size > 10_000) for (const [k, v] of this.m) if (v.reset < now) this.m.delete(k);
      return 1;
    }
    e.n += 1;
    return e.n;
  }
}

const g = globalThis as unknown as { __luRate?: RateLimitStore };
const store: RateLimitStore = (g.__luRate ??= new MemoryStore());

export function rateLimit(key: string, limit: number, windowMs = 60_000) {
  if (store.hit(key, windowMs) > limit) throw errors.rateLimited();
}
