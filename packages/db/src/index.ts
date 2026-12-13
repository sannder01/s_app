import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/client";

export * from "./generated/client";

const globalForDb = globalThis as unknown as { __luDb?: PrismaClient };

function create() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
}

/** Shared Prisma client (one per process; reused across hot reloads in dev). */
export const db: PrismaClient = globalForDb.__luDb ?? create();
if (process.env.NODE_ENV !== "production") globalForDb.__luDb = db;
