# Little Us

*A little world for two.* A private space for couples: each person is a small clay animal, and
you see what the other is doing, how they feel, and send each other little gestures in real time.

## What works today (Phase 1)

| Area | Status |
|---|---|
| Accounts: sign up, sign in, sign out, password reset (dev link, no email provider yet) | ✅ |
| Onboarding: pick one of 8 characters + accessory | ✅ |
| Couple: private invite code/link (48 h, single use), accept, confirm by inviter, decline, disconnect | ✅ |
| Our World dashboard: both characters, live status bubbles, online/last seen, device, mood, days together, together time, little moments | ✅ |
| Manual status (12 kinds + custom, with duration) and mood | ✅ |
| Hug / kiss / heart / wave with a full-screen animation on the partner's screen | ✅ |
| Realtime (Socket.IO): presence, status, mood, interactions, moments, couple changes | ✅ |
| Privacy: hide online status, hide last seen, share/hide auto activity | ✅ |
| Light / dark / system theme, responsive (sidebar on desktop, bottom bar on mobile), PWA manifest | ✅ |
| Database schema for the whole product (letters, drawings, memories, room, pet, calendar, devices, integrations) | ✅ modelled, not used yet |
| Desktop companion (Tauri + Rust auto activity detection) | ⏳ Phase 2 |
| Letters, Canvas, Memories, Room, Pet | ⏳ designed "coming soon" screens |
| Real 3D GLB characters | ⏳ see `docs/ASSETS.md` |

## Stack
- `apps/web` — Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind v4, Motion, Lucide. REST API in `src/app/api`, server logic in `src/server`.
- `apps/realtime` — Node + Socket.IO. JWT handshake, rooms per user and per couple, presence, together-time.
- `packages/db` — Prisma 7 + PostgreSQL (driver adapter `pg`). Schema + migrations + seed.
- `packages/shared` — types shared by web and realtime (the contract, see `docs/CONTRACT.md`).
- `packages/db-dev` — local Postgres without Docker (`embedded-postgres`).

## Run it locally (Windows / macOS / Linux, Node 20+)
```bash
npm install
cp apps/web/.env.example apps/web/.env.local          # fill the two secrets
cp apps/realtime/.env.example apps/realtime/.env      # same two secrets
cp packages/db/.env.example packages/db/.env

npm run db:start        # terminal 1 — Postgres on :5433 (keeps running)
npm run db:migrate      # once
npm run db:seed         # demo couple: mira@littleus.dev / theo@littleus.dev, password littleus123
npm run dev:realtime    # terminal 2 — :4000
npm run dev:web         # terminal 3 — http://localhost:3000
```
To try both partners on one machine, open Mira on `http://localhost:3000` and Theo on
`http://127.0.0.1:3000` (different cookies).

Checks:
```bash
npm run typecheck
npm run smoke           # 37 end-to-end API checks (auth, couple flow, authorization, privacy, reset)
```

## Security notes
- Passwords: bcrypt (12 rounds). Sessions: random 256-bit token in an httpOnly cookie, only its SHA-256 stored.
- Every couple endpoint goes through `requireActiveCouple()`; content is always scoped by `coupleId`.
- One couple per user is enforced in code and by a partial unique index.
- Invites are claimed atomically (no double use). Rate limits on auth, invites, interactions, status, mood (in-memory; swap the store for Redis when running several instances).
- Realtime: short-lived JWT (10 min); the API pushes through a shared-secret internal endpoint; partner presence is filtered by privacy settings on the server.

## Deploy
Live: **https://little-us-nu.vercel.app** — Vercel project `little-us` (root `apps/web`, region fra1),
database Neon free tier (fra1) from the Vercel Marketplace. Every push to `main` deploys.

- Without a Socket.IO server (current production) the app polls `/api/world` every 6 s while the tab is
  visible and sends a presence heartbeat every 25 s. Hugs arrive within a few seconds.
- To get instant updates later, host `apps/realtime` anywhere with WebSockets (Railway, Render, Fly) and set
  `NEXT_PUBLIC_REALTIME_URL`, `REALTIME_INTERNAL_URL`, `REALTIME_JWT_SECRET`, `REALTIME_INTERNAL_SECRET` on Vercel.
  Clients switch to sockets automatically.
- Migrations: `DATABASE_URL=<Neon unpooled url> npm run migrate:deploy -w @little-us/db`
  (get the URL with `vercel env pull --environment=production`).
- `npm run smoke -- https://little-us-nu.vercel.app` runs the API checks against production;
  `scripts/cleanup-test-users.mts` removes the accounts it creates.
- Password reset in production needs an email provider (not set up yet): the link is only shown in development.

## Roadmap
Phase 2 desktop companion (Tauri/Rust: active window, games, idle, privacy controls) → Phase 3 letters, canvas, notifications → Phase 4 room, pet, gifts → Phase 5 memories, calendar, daily question → Phase 6 polish & deploy.
