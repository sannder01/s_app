import "server-only";

const dev = process.env.NODE_ENV !== "production";
function need(name: string, devFallback: string): string {
  const v = process.env[name];
  if (v) return v;
  if (dev) return devFallback;
  throw new Error(`Missing required env var ${name}`);
}

export const env = {
  dev,
  appUrl: () =>
    process.env.APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : need("APP_URL", "http://localhost:3000")),
  realtimeJwtSecret: () => need("REALTIME_JWT_SECRET", "dev-realtime-jwt-secret-change-me"),
  /** The Socket.IO server is optional: without it clients fall back to polling + heartbeats. */
  realtimeEnabled: () => !!process.env.NEXT_PUBLIC_REALTIME_URL || dev,
  realtimeInternalUrl: () => need("REALTIME_INTERNAL_URL", "http://localhost:4000"),
  realtimeInternalSecret: () => need("REALTIME_INTERNAL_SECRET", "dev-internal-secret-change-me"),
  realtimePublicUrl: () => need("NEXT_PUBLIC_REALTIME_URL", "http://localhost:4000"),
};
