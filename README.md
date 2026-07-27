# MobilBekas.id — Used-Car Listing Web App

A small full-stack used-car marketplace: a **public site** to browse, search, and filter listings, and an **admin panel** to manage them through a `DRAFT → PUBLISHED → SOLD` lifecycle. Built with Next.js (App Router), TypeScript strict, Prisma + SQLite, Tailwind CSS, Zod, and Vitest.

## Prerequisites

- **Node.js ≥ 20** (developed on v22)
- npm (comes with Node)

## Setup (±3 minutes)

```bash
npm install                 # install dependencies
cp .env.example .env        # then edit .env if you want a different admin password
npx prisma migrate dev      # create the SQLite database (prisma/dev.db)
npx prisma db seed          # insert 20 sample Indonesian-market listings
npm run dev                 # http://localhost:3000
```

The `.env.example` works as-is for local use:

| Variable | Purpose | Default |
|---|---|---|
| `DATABASE_URL` | SQLite file location | `file:./dev.db` |
| `ADMIN_PASSWORD` | Admin panel login password | `admin123` |

Both are validated at boot (`src/lib/env.ts`) — the app fails fast with a named variable if either is missing.

## Using the app

- **Public site** — `/`: grid of published cars. Search is free text over make+model (multi-term AND), filters combine (make, year/price range, max mileage), sort options, 12-per-page pagination. State lives in the URL, so filtered views are shareable links.
- **Admin panel** — `/admin`: login with `ADMIN_PASSWORD` (default `admin123`). Full CRUD, plus lifecycle actions per status: Draft → *Tayangkan*; Published → *Tandai Terjual* / *Tarik ke Draft*; Sold → terminal.
- **Sold listings stay public** with a *Terjual* badge; drafts return 404.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm run start` | Production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run test` | Vitest unit tests (26) |
| `node scripts/smoke.mjs` | Boots the production build and asserts route behaviors over real HTTP: public routes, auth flow (login, forged cookie, wrong password), and full CRUD/transition mutations |
| `npx prisma migrate dev` | Apply schema changes |
| `npx prisma db seed` | Re-seed (idempotent) |

## Key design decisions

1. **Lifecycle rules in one tested function** — `canTransition(from, to)` in `src/lib/listings.ts` drives both the UI (which buttons render) and the server action, which re-validates and applies the change via a **conditional `updateMany`** (`where: { id, status: expectedFrom }`) so a concurrent change loses instead of corrupting state. No read-then-write race.
2. **Validation at every boundary** — forms, query params, and env vars are all Zod-parsed at the edge; invalid query params degrade to defaults instead of crashing hand-edited URLs. `priceIdr` is an integer rupiah capped at Rp 2 Mrd — deliberately below the 32-bit `Int` ceiling of SQLite/Prisma.
3. **Auth is boring on purpose** — stateless HMAC session token (node:crypto, timing-safe compare, 8h expiry) in an httpOnly cookie; guarded twice (admin layout redirects *and* every server action checks `isAdmin()`), so forged action POSTs can't bypass the page guard.
4. **`PUBLISHED → DRAFT` is allowed** — admins make mistakes; unpublish is reversible. `SOLD` stays terminal.

## Known limitations (deliberate scope cuts)

- **No login rate limiting** — acceptable for a local single-admin demo; first thing to add before real exposure.
- **Single admin, no audit trail** — one shared password, no per-user attribution.
- **Images are URL strings** — no upload/storage pipeline; broken external URLs degrade to alt text, `null` gets a placeholder.
- **SQLite** — perfect for one process; not for concurrent multi-writer production.
- **Delete confirmation dialog needs JS** — the rest of the app (including all mutations) works with JavaScript disabled via progressive enhancement; the dialog is the one client-only interaction.

## AI feature — parked

The original brief asks for one AI feature. It was **deliberately deferred** (decision logged in `docs/AI_USAGE_LOG.md`) to ship the core app production-grade first; the architecture reserves `src/lib/ai/` for it (single entry function, key via env, graceful degradation). See `docs/SPEC.md` §7.

## Project docs (AI-native workflow)

This repo was built with Claude Code under a staged, file-driven process — see `docs/SPEC.md` (pinned requirements), `docs/PLAN.md` (task log), `docs/TEAM.md` (multi-agent protocol), and `docs/AI_USAGE_LOG.md` (honest per-task history of what AI produced, what was rejected, and why).

```
src/
  app/            # routes: (public) site, admin/ panel (guarded)
  components/     # shared UI (Button, FormField, ListingCard, ...)
  lib/            # db, env, listings (canTransition), auth, format
  schemas/        # Zod: listing-form, listing-query
prisma/           # schema, migrations, seed.mjs
scripts/smoke.mjs # production smoke test
```
