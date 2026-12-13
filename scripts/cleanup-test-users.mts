// Removes accounts created by scripts/smoke-api.mjs (emails ending in @test.dev) and their couples.
import { db } from "@little-us/db";
const users = await db.user.findMany({ where: { email: { endsWith: "@test.dev" } }, include: { memberships: true } });
const coupleIds = [...new Set(users.flatMap((u) => u.memberships.map((m) => m.coupleId)))];
await db.couple.deleteMany({ where: { id: { in: coupleIds } } });
const { count } = await db.user.deleteMany({ where: { id: { in: users.map((u) => u.id) } } });
console.log(`removed ${count} test users, ${coupleIds.length} couples`);
await db.$disconnect();
