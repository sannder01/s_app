# Task for Codex: Little Us — Phase 1 backend

You are the backend engineer of "Little Us", a private app for couples (two partners share a little world: animal characters, live activity status, mood, small interactions). Frontend (pages, components, styles) is built by someone else in parallel — DO NOT touch frontend files.

Repo: `C:\Users\msama\little-us` (npm workspaces monorepo, already installed — do not run npm install unless a package is truly missing; if you need one, list it in your final report instead).

READ FIRST:
1. `docs/CONTRACT.md` — the REST + realtime contract you must implement exactly.
2. `packages/shared/src/index.ts` — shared TS types (`@little-us/shared`). Do not change existing types; you may only ADD if strictly needed and must mention it.
3. Next.js here is **16.5** (App Router) — APIs differ from your training. Before writing route handlers / proxy, read the relevant guides in `node_modules/next/dist/docs/` (route handlers, cookies, `proxy.ts` which replaced middleware, cacheComponents — `next.config.ts` has `cacheComponents: true`, so route handlers that read cookies/DB must be dynamic; check the docs for how).
4. Prisma is **7.10.1** (`prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg` installed in `packages/db`). Prisma 7 uses `prisma.config.ts`, the `prisma-client` generator with an explicit `output`, and a driver adapter at runtime. Check `node_modules/prisma` / `@prisma/client` README or docs for the correct v7 setup.

## Files you own (create/edit only these)
- `packages/db/**` — Prisma schema, `prisma.config.ts`, migrations, generated client output, `src/index.ts` exporting a singleton `db` (PrismaClient with PrismaPg adapter, reads `DATABASE_URL`), `seed.ts`, package.json scripts (`generate`, `migrate`, `seed`), exports so web and realtime can `import { db } from "@little-us/db"`.
- `apps/web/src/app/api/**` — all route handlers from the contract.
- `apps/web/src/server/**` — server-only modules (auth/session, password hashing with `bcryptjs` (installed), validation with `zod` (installed), rate limiting (in-memory token bucket is fine for now, keep it behind an interface), authorization helpers `requireUser()`, `requireActiveCouple()`, mappers DB → shared view types, `emitToCouple()` that POSTs to realtime internal endpoint).
- `apps/web/package.json` — only to add `"@little-us/db": "*"` and `"@little-us/shared": "*"` deps (workspace) — then run `npm install` at the repo root once so the links exist.
- `apps/realtime/**` — Socket.IO server (`socket.io`, `jose` installed), TypeScript, `src/index.ts`, scripts `dev` (`tsx watch src/index.ts`) and `start`. Port `REALTIME_PORT` (4000). CORS origin from `WEB_ORIGIN` (default http://localhost:3000). Implements handshake JWT auth, rooms, presence tracking (multi-socket per user, DB update, emit), `POST /internal/emit` guarded by shared secret, `GET /health`.
- `.env.example` at repo root and `apps/web/.env.example`, `apps/realtime/.env.example`, `packages/db/.env.example`. Also create the real local `.env` files (gitignored) with dev values: `DATABASE_URL=postgresql://littleus:littleus@localhost:5433/littleus`, random dev secrets, `REALTIME_INTERNAL_URL=http://localhost:4000`, `NEXT_PUBLIC_REALTIME_URL=http://localhost:4000`, `APP_URL=http://localhost:3000`.

Do NOT edit: `apps/web/src/app/**` outside `api/`, `apps/web/src/components/**`, `apps/web/src/lib/**`, styles, `packages/shared/**` (except additive), `packages/db-dev/**`.

## Database schema (full product, Phase 1 uses only part of it)
UUID ids (`@default(uuid())` with `@db.Uuid`), `createdAt`/`updatedAt` everywhere, soft delete (`deletedAt`) where sensible (Couple, Letter, Memory, MemoryAlbum, Drawing, RoomItem), indexes on FKs and common lookups, couple-level ownership (content tables carry `coupleId`).
Models: User (email unique lowercase, username unique, passwordHash, displayName, character enum nullable, characterColor, accessory, bio, privacy fields hideOnlineStatus/hideLastSeen/shareAutoActivity default false/false/true), Session (tokenHash unique, userId, expiresAt, userAgent, device), PasswordResetToken (tokenHash, expiresAt, usedAt), Couple (status pending|active, invitedById, awaitingUserId, activatedAt, deletedAt), CoupleMember (coupleId, userId, joinedAt; enforce "one active membership per user" in code and with a partial unique index via raw SQL in the migration if Prisma can't express it), CoupleInvitation (code unique, inviterId, expiresAt, usedAt, usedById, revokedAt), Presence (userId PK, online, device, lastSeenAt, connectedAt), Activity (userId, source manual|auto, kind, label, app, startedAt, expiresAt, endedAt; index userId+source), ActivityPreference (userId, appIdentifier, hidden), MoodEntry (userId, mood, createdAt), Interaction (coupleId, fromUserId, toUserId, type, createdAt), SharedEvent/Moment (coupleId, kind, text, createdAt), TogetherSession (coupleId, startedAt, endedAt — opened when both partners become online, closed when one goes offline; realtime server maintains it), Letter, LetterAttachment, Drawing, DrawingOperation, Memory, MemoryAlbum, Room, RoomItem, InventoryItem, Pet, PetInteraction, Notification, CalendarEvent, Device, ConnectedIntegration (sensible fields for later phases, keep them lean).
Create the migration with `prisma migrate dev --name init` (DB is running locally on port 5433). If the sandbox blocks the DB connection, generate the SQL with `prisma migrate diff --from-empty --to-schema ... --script` into `packages/db/prisma/migrations/<timestamp>_init/migration.sql` + `migration_lock.toml`, and say so in the report.

## Behaviour details
- `/api/world`: build `WorldView`. Presence respects partner's privacy (hideOnlineStatus → online false, device null; hideLastSeen → lastSeenAt null). `togetherMinutesToday` from TogetherSession overlapping today (UTC is fine for now). `moments`: last 8 SharedEvents of the couple. Moments to create: on couple activation ("Your little world was created"), on interaction ("Alex sent you a hug" — phrase from the viewer's perspective is hard to store; store neutral text like "Alex sent a hug" plus kind), on mood change, on together session started ("You are both here right now").
- Every mutating endpoint emits the matching socket event via `emitToCouple` (status:update, mood:update, interaction:new, couple:update, moment:new).
- Couple endpoints emit `couple:update` to BOTH users even when the couple is pending — so the realtime server also needs a per-user room `user:<id>`; `/internal/emit` accepts `{ coupleId?, userIds?, event, payload }`.
- `GET /api/realtime/token` works for any logged in user; `cid` claim may be null when there's no active couple (socket then joins only `user:<id>`).
- Validation via zod, consistent `ApiError` responses, never leak password hashes or internal errors. Rate limit auth endpoints (10/min/IP) and invitation preview.
- Proxy: no auth redirects needed from you (frontend handles routing) — do not create `proxy.ts`.
- Seed script (`npm run seed -w @little-us/db`): two demo users `mira@littleus.dev` / `theo@littleus.dev`, password `littleus123`, characters bunny + capybara, active couple, a few moments, moods, a manual status for one and an auto activity ("Playing Deadlock", source auto) for the other.

## Done when
- `npx tsc --noEmit -p apps/web` passes for your files (ignore errors in files you don't own, but list them), and `apps/realtime` typechecks.
- Migration exists and (if DB reachable) is applied; seed runs.
- If you can, start the web dev server isn't required — but write a small script `scripts/smoke-api.mjs` at repo root that, given a running web server on :3000, signs up two users, creates + accepts + confirms an invitation, sets status/mood, sends an interaction, fetches /api/world for both and asserts the shapes and the authorization (a third user gets 403 on /api/world and cannot accept a used code). I will run it.
- Final report: list of files, any deviations from the contract, anything you could not run.
