# Little Us — Frontend / Backend Contract (Phase 1)

Types live in `packages/shared/src/index.ts` (`@little-us/shared`). All JSON. Dates are ISO strings.
Errors: HTTP 4xx/5xx with body `ApiError` → `{ error: { code, message, fields? } }`.
Codes: `unauthorized` 401, `forbidden` 403, `not_found` 404, `validation` 422, `conflict` 409, `rate_limited` 429, `internal` 500.

## Auth (session cookie)
Cookie `lu_session` — httpOnly, SameSite=Lax, Secure in production, 30 days. Opaque random token; only its SHA-256 hash is stored in `Session`.

| Method | Path | Body | Response |
|---|---|---|---|
| POST | /api/auth/signup | `{ email, password (min 8), username (3–20, a-z0-9_), displayName }` | 201 `SessionView` + cookie |
| POST | /api/auth/login | `{ email, password }` | 200 `SessionView` + cookie |
| POST | /api/auth/logout | – | 204, cookie cleared |
| GET | /api/auth/session | – | 200 `SessionView` (user null when logged out — never 401) |
| POST | /api/auth/password/forgot | `{ email }` | 200 `{ ok: true, devResetUrl? }` — always 200; `devResetUrl` only when NODE_ENV !== production (no email provider yet; link is also logged) |
| POST | /api/auth/password/reset | `{ token, password }` | 200 `{ ok: true }`; token single-use, 1h expiry, all sessions revoked |

## Profile
| PATCH | /api/profile | `{ displayName?, username?, character?, characterColor?, accessory?, bio? }` | 200 `MeView` |
| PATCH | /api/profile/privacy | `Partial<PrivacySettings>` | 200 `MeView` |

## Couple
| POST | /api/couple/invitations | – | 201 `InvitationView` (8-char code, 48h, single-use; previous unused codes of this user are revoked). 409 if already in a couple |
| GET | /api/couple/invitations/:code | – (public, rate-limited) | 200 `InvitationPreview` |
| POST | /api/couple/invitations/:code/accept | – | 200 `SessionView` — couple created with status `pending`, `awaitingConfirmationFrom` = inviter |
| POST | /api/couple/confirm | – | 200 `SessionView` — only the awaited user; couple becomes `active`, Room + Pet created |
| POST | /api/couple/decline | – | 204 — pending couple deleted |
| DELETE | /api/couple | – | 204 — disconnect (couple soft-deleted, both users freed) |

Rules: one couple = exactly 2 users; a user can be in at most one non-deleted couple (pending or active); cannot accept own code.

## World (requires active couple, else 403 `no_couple`)
| GET | /api/world | – | 200 `WorldView` |
| PUT | /api/status | `{ kind: ActivityKind, label?: string (≤60, required for custom), durationMinutes?: number (15–1440) }` | 200 `ActivityView` |
| DELETE | /api/status | – | 204 — clears manual status (auto activity shows again if any) |
| PUT | /api/mood | `{ mood: Mood \| null }` | 200 `{ mood, at }` |
| POST | /api/interactions | `{ type: InteractionType }` | 201 `InteractionView` (rate limit 30/min) |
| GET | /api/realtime/token | – | 200 `{ token, url }` — JWT (HS256, `REALTIME_JWT_SECRET`, 10 min, claims `sub`=userId, `cid`=coupleId) |

Activity priority: non-expired manual status > auto activity (only if `shareAutoActivity`) > null.

## Realtime (Socket.IO, `apps/realtime`, default port 4000)
- Client connects to `url` with `auth: { token }`. Server verifies the JWT, joins room `couple:<cid>`.
- Presence: online while ≥1 socket connected. Client emits `presence:ping {device}` on connect and every 30s. On first connect / last disconnect the server updates `Presence` in DB and emits `presence:update` to the couple room.
- Next.js API → realtime: `POST {REALTIME_INTERNAL_URL}/internal/emit` with header `x-internal-secret: REALTIME_INTERNAL_SECRET`, body `{ coupleId, event, payload }`. Fire-and-forget; API must not fail if realtime is down.
- Events: see `ServerToClientEvents` in the shared package.
