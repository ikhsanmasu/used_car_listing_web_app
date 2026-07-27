# PLAN — staged build (v2, production-grade, AI feature parked)

Rules: one task at a time, top to bottom. Tick `[x]` only after its **Verify** line passes. Commit after every task. If a task balloons, split it here first.

Tasks tagged **[HUMAN]** are executed by the human — installs, scaffolding, and `.env` are deny-listed for agents by design (dependency control is the human's job). Agents must hand over exact commands and stop.

## Phase 0 — Bootstrap

- [x] 0.1 **[HUMAN]** Scaffold with root containing ONLY `.git`:
      `npx create-next-app@15 . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --turbopack`
      Then move prep files in from the staging folder (`CLAUDE.md`, `AGENTS.md`, `docs/`, `.claude/`). Commit.
      Verify: `npm run dev` serves the starter page.
- [x] 0.2 **[HUMAN]** deps + env, then agent-owned config:
      `npm i prisma @prisma/client zod` and `npm i -D vitest`; `cp .env.example .env` with `DATABASE_URL="file:./dev.db"` + a real `ADMIN_PASSWORD`.
      Agent part: `typecheck` (`tsc --noEmit`) + `test` (`vitest run`) scripts; `vitest.config.ts` (node env, `@` → `./src` alias, no extra deps); confirm TS `strict`; `.gitignore` += `.env`, `prisma/dev.db`; write `.env.example`.
      Verify: `npm run typecheck && npm run lint && npm run test && npm run build` all exit 0 ("no tests found" acceptable until 1.2).
- [x] 0.3 `prisma/schema.prisma` per SPEC §2 + `src/lib/db.ts` (client singleton) + first migration.
      Verify: `npx prisma migrate dev` applies; `npx prisma migrate status` reports up to date.

## Phase 1 — Data layer

- [x] 1.1 `prisma/seed.mjs` (plain JS, no extra deps): ~20 Indonesian-market listings, ≥13 PUBLISHED, rest DRAFT/SOLD per SPEC §6; idempotent (deleteMany → createMany). Wire `"prisma": { "seed": "node prisma/seed.mjs" }`.
      Verify: run `npx prisma db seed` twice; `SELECT COUNT(*)` identical both runs (`npx prisma db execute --stdin`).
- [x] 1.2 `canTransition(from, to)` per SPEC §3 in `src/lib/listings.ts` + exhaustive 3×3 Vitest matrix.
      Verify: `npm run test` green.
- [x] 1.3 `src/schemas/listing-query.ts` (Zod: search, make, yearMin/yearMax, priceMin/priceMax, mileageMax, sort enum, page; invalid → defaults) + pure `buildPublicWhere(parsed)` + `getPublicListings(...)` / `getListing(id)` in `src/lib/listings.ts`. Unit tests for schema + where-builder (incl. multi-term search semantics from SPEC §4).
      Verify: tests green — defaults applied, garbage params dropped, combined filters produce the expected where shape.
- [x] 1.4 `src/schemas/listing-form.ts` per SPEC §2 invariants + `src/lib/format.ts` (`formatIdr`, `formatKm`) + boundary tests (year bounds, price cap incl. Int32 ceiling, URL check, trimming).
      Verify: tests green.

## Phase 2 — Public site

- [x] 2.0 **[ui-designer]** Fill every TODO in `docs/design/DESIGN.md` — tokens, typography, component inventory, page layouts, UX states matrix with real copy. No application code.
      Verify: no TODO markers remain; badge colors defined for all 3 statuses (AA contrast); every page has loading/empty/error copy.
- [x] 2.1 `/` grid + `ListingCard` + placeholder block + Rp/km formatting; PUBLISHED only (via 1.3 helpers).
      Verify: `npm run build` passes; against the prod server: a seeded PUBLISHED make appears in `/`'s HTML; a seeded DRAFT's model does not.
- [x] 2.2 Search + `FilterBar` + `SortSelect` bound to URL params per SPEC §4 (any control change drops `page`).
      Verify: curl combos (`?search=…`, `?make=…&priceMax=…`, `?sort=price-asc`) narrow/order results as expected (grep presence/absence markers); `/?page=abc&sort=haxx` still returns 200.
- [x] 2.3 Pagination + zero-results `EmptyState`; page clamping.
      Verify: `?page=2` renders remaining cards (≥13 PUBLISHED seeds); hand-edited `?make=NoSuchMake` shows the zero-results copy; `?page=99` clamps to the last page.
- [x] 2.4 `/listings/[id]`: PUBLISHED full detail; SOLD with badge; DRAFT/unknown → `not-found.tsx` 404.
      Verify: curl one of each — 200, 200 containing the badge marker, 404.

## Phase 3 — Admin panel

- [x] 3.1 Auth: `src/lib/env.ts` (Zod, fail-fast, names the missing var), `src/lib/auth.ts` (HMAC token create/verify timing-safe, `requireAdmin()`), `/admin/login` + login/logout server actions, admin layout guard. Vitest: token roundtrip/tampered/expired; env validation throws naming the var.
      Verify: tests green; curl: `GET /admin` → redirect to `/admin/login`; wrong password → generic error copy; right password → `Set-Cookie`; authed `GET /admin` → 200.
- [x] 3.2 `/admin` table: all statuses, `updatedAt` desc, status badges, actions column.
      Verify: authed curl shows a seeded DRAFT row.
- [x] 3.3 Create: server action (`requireAdmin` → parse `listingFormSchema` → insert as DRAFT, typed `{ ok, error }`) + shared `ListingForm` + inline field errors + pending state.
      Verify: invalid payload → inline errors, DB row count unchanged; valid → new DRAFT appears in the table.
- [x] 3.4 Edit (reuses `ListingForm`) + delete behind `ConfirmDialog`.
      Verify: edit persists across reload; delete removes; an unauthenticated action call returns the typed auth error.
- [x] 3.5 Transition buttons driven by `canTransition` + `transitionListing` action (`requireAdmin`, re-read status, `canTransition` check, conditional `updateMany` per SPEC §3).
      Verify: UI shows only valid buttons per status (DRAFT→Publish; PUBLISHED→Mark sold + Unpublish; SOLD→none); a forged invalid transition → typed error and status unchanged.

## Phase 4 — Hardening & polish

- [x] 4.1 `loading.tsx` (grid + detail), `error.tsx`, mutation pending/error surfaces; `scripts/smoke.mjs` — spawns the built app (`node_modules/next/dist/bin/next start` on a test port, direct node child so kill is reliable), polls readiness, asserts over HTTP: `/` 200 + marker, a filter combo 200, `/listings/<published>` 200, `/listings/<draft>` 404, `/admin` → login redirect; kills the child; exit non-zero on any failure.
      Verify: `node scripts/smoke.mjs` exits 0.
- [x] 4.2 De-slop sweep per AGENTS.md: dead code, restating comments, stray logs, unused exports/deps.
      Verify: `git grep "console.log" src` empty; `git grep "TODO\|FIXME" src` empty; lint clean.
- [x] 4.3 Security/robustness checklist: every server action guarded + Zod-validated, env only via `env.ts`, `.env` ignored, no secrets in git history, error paths surfaced (no silent catches).
      Verify: checklist results appended to AI_USAGE_LOG; `/ship-check` clean.
- [x] 4.4 Full gate in one run: `npm run typecheck && npm run lint && npm run test && npm run build && node scripts/smoke.mjs`.
      Verify: all green.

## Phase 5 — Docs & submission

- [x] 5.1 README: prerequisites (Node ≥ 20), install, `cp .env.example .env` + fill, migrate, seed, dev, admin login, scripts table, stack summary + 3 key decisions (Int32 price cap, unpublish rationale, URL-state filters), known limitations (no rate limiting, single admin, URL-string images), AI feature parked note (SPEC §7).
      Verify: follow it verbatim in a fresh clone — it works.
- [x] 5.2 Write-up: fill `docs/WRITEUP.md` from `docs/AI_USAGE_LOG.md` (honest accepted/changed/rejected — use only real entries).
- [x] 5.3 Final sweep: fresh-clone test, no leftover TODOs, demo rehearsed per WRITEUP's flow (public → admin → lifecycle → decision deep-dive → process).

## Phase 2R — design system v2 ("Lembar inspeksi")

Triggered by the updated ui-designer contract (`.claude/agents/ui-designer.md`, 2026-07-27). Re-runs the design pipeline against the new locked direction; supersedes DESIGN v1 visuals, not SPEC behavior.

- [x] 2R.0 Rewrite `docs/design/DESIGN.md` per the new contract (two-pass process). Verify: no TODO remains; changelog records every adaptation (next/font, @theme tokens, amber-rule interpretation, absent-data rules).
- [x] 2R.1 Data enrichment so the contract's meta row carries real data: +`transmission`, +`fuelType`, +`location` (schema, migration, seed, Zod, admin form, tests). Verify: gate green; fields render in card meta row + detail spec table.
- [x] 2R.2 Re-skin frontend to DESIGN v2: fonts, @theme palette, `PriceTag` signature, `CarCard` info order, `FilterControl` sidebar/disclosure, StateBlock copy, uppercase badges. Verify: banned classes absent (`git grep -E "slate|blue-600|shadow-sm|rounded-lg" src` empty except docs), gate green.
- [x] 2R.3 Smoke markers updated to v2 copy; full gate + smoke. Verify: all green.
