# SPEC — Used-Car Listing App

Source: Logique Technical Consultant assessment ("Technical Consultant - Technical Test (AI Native)"). Target: production-grade within a deliberately small scope. Working > ambitious; every ambiguity is pinned here so no agent ever improvises it.

## 1. Goals

- Public site: browse, search, filter used-car listings.
- Admin panel: CRUD listings + lifecycle `DRAFT → PUBLISHED → SOLD`.
- Runs locally with a <5-minute setup; clean env handling.
- ~~One AI feature~~ — **PARKED** (decision 2026-07-27): deferred to ship the core app production-grade first. See §7.

**Non-goals (explicitly out of scope):** user registration, image upload (URL string only), payments, deployment, i18n, multi-admin roles, real-time features, login rate limiting (recorded as a known limitation, not silently omitted).

## 2. Data model & invariants

```prisma
model Listing {
  id          String   @id @default(cuid())
  make        String            // "Toyota"
  model       String            // "Avanza"
  year        Int               // 2019
  mileageKm   Int               // 45000
  priceIdr    Int               // 155000000 (integer, no decimals)
  description String            // freeform seller notes
  imageUrl    String?           // optional; placeholder if null
  transmission String  @default("Manual")   // "Manual" | "Automatic"
  fuelType    String   @default("Bensin")   // "Bensin" | "Diesel" | "Hybrid" | "Listrik"
  location    String   @default("")         // "Jakarta Selatan"
  status      ListingStatus @default(DRAFT)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

enum ListingStatus { DRAFT PUBLISHED SOLD }
```

Invariants — enforced by one Zod schema (`listingFormSchema`) at **every** write boundary (create + edit):

- `make`, `model`: trimmed, 1–50 chars.
- `year`: int, 1990 .. currentYear+1.
- `mileageKm`: int, 0 .. 2.000.000.
- `priceIdr`: int, 1.000.000 .. 2.000.000.000. NOTE: Prisma `Int` is 32-bit signed (max 2.147.483.647) — this cap keeps us safely below it. Deliberate decision, documented in README.
- `description`: trimmed, 1–2000 chars.
- `imageUrl`: optional; if present must be an http(s) URL or a root-relative path (`/…`, for local assets under `public/`), ≤500 chars. Rendered with a plain `<img>` (avoids `next/image` remotePatterns config); when null, render a placeholder block.
- `transmission`: enum `Manual | Automatic` (added 2026-07-27 for the design contract's card meta row).
- `fuelType`: enum `Bensin | Diesel | Hybrid | Listrik`.
- `location`: city/area free text, trimmed, 1–50 chars.

## 3. Lifecycle rules

- Allowed: `DRAFT → PUBLISHED`, `PUBLISHED → SOLD`, `PUBLISHED → DRAFT` (unpublish — deliberate: admins make mistakes).
- Forbidden: anything out of `SOLD` (terminal), `DRAFT → SOLD` (must be published first).
- Single source of truth: `canTransition(from, to)` in `src/lib/listings.ts`, exhaustively unit-tested (full 3×3 matrix). Never inline transition rules anywhere else.
- Mutations apply transitions with a **conditional update**, not read-then-write:
  `updateMany({ where: { id, status: expectedFrom }, data: { status: to } })` → `count === 0` means the state changed under us or the transition was invalid; return a typed error. No TOCTOU race.

## 4. Public site

- `/` — listing grid. Shows PUBLISHED only. Card: image (or placeholder), make+model+year, price formatted `Rp 155.000.000` via `Intl.NumberFormat('id-ID')`, mileage formatted `45.000 km`.
- **Search semantics (pinned):** free text over make + model. Split on whitespace; **every** term must match make OR model (case-insensitive `contains`). `"toyota avanza"` matches; `"avanza 2019"` does not (year is not searched).
- **Filters** (combinable, state in URL query params → shareable links): `make` (select; options = distinct makes among PUBLISHED listings only), `yearMin`/`yearMax`, `priceMin`/`priceMax`, `mileageMax`.
- **Sort** (whitelist enum, mapped through a fixed object to Prisma `orderBy` — raw input never reaches Prisma): `newest` (default, createdAt desc), `price-asc`, `price-desc`, `mileage-asc`, `year-desc`.
- **Pagination:** 12 per page. `page` = int ≥ 1, clamped to the last page server-side. **Any search/filter/sort change drops the `page` param** (returns to page 1) — otherwise filter changes land on empty pages.
- **Invalid/unknown query params are dropped to defaults** via Zod; a hand-edited URL never crashes the page.
- `/listings/[id]` — detail page. PUBLISHED shown. SOLD shown **with a "SOLD" badge** (decision: visible — it demonstrates the lifecycle publicly). DRAFT or unknown id → 404 via custom `not-found.tsx`.
- Empty states (distinct copy, owned by DESIGN.md): no listings at all vs. filters produced zero results.

## 5. Admin panel & auth (design pinned — no improvisation)

- **Session:** stateless token `exp.signature` — `exp` = expiry unix-ms; `signature = HMAC-SHA256(exp, key = ADMIN_PASSWORD)`. Verified with `crypto.timingSafeEqual`. Lifetime 8h. No DB sessions, no extra dependencies (node:crypto only).
- **Cookie:** `admin_session`; httpOnly, sameSite=lax, secure in production, path=/, maxAge 8h.
- **Login:** `/admin/login` password form → server action; password compared timing-safe; wrong password → one generic inline error.
- **Guards — defense in depth (both, not either/or):**
  1. `/admin` layout calls `requireAdmin()` → redirects to `/admin/login` when absent/invalid.
  2. **Every admin server action calls `requireAdmin()` first** → returns a typed auth error. (Page guards alone are bypassable by forged action POSTs — a classic hole.)
- **No middleware** (avoids Edge-runtime crypto constraints; layout + action guards cover everything).
- **Env:** `src/lib/env.ts` parses `process.env` with Zod and fails fast naming the offending variable. All env access goes through this module — nowhere else.
- Logout: server action clears the cookie.
- `/admin` — table of ALL listings (every status), sorted `updatedAt` desc; columns: make/model/year, price, status badge, updatedAt, actions.
- Create + edit share one form component; Zod-validated server-side with inline field errors; create always lands as DRAFT. Delete behind a ConfirmDialog.
- Status transition buttons render only valid next states (driven by `canTransition`); the server re-validates on submit — a forged transition is rejected.
- **Known limitation (README + write-up):** no login rate limiting / audit trail — accepted for a local single-admin demo; listed under "with more time".

## 6. Quality bar ("production-grade within scope")

- Gates, all green: `typecheck`, `lint`, `test` (Vitest), `build`, plus `node scripts/smoke.mjs` (Phase 4) which boots the production build and asserts key routes + auth redirects over real HTTP.
- Tests (unit, no DB harness — test pure logic): `canTransition` matrix, `listingFormSchema` boundaries, query-params schema (defaults + garbage dropped), `buildPublicWhere` (pure function), auth token roundtrip/tamper/expiry, env validation.
- Validation at every boundary; friendly error states; loading states on mutations.
- Responsive layout (mobile + desktop). Semantic HTML, labeled inputs.
- Seed: **~20 realistic Indonesian-market listings** (Avanza, Xenia, Brio, Jazz, HR-V, Fortuner, etc.), **≥13 PUBLISHED** (so pagination has a real page 2), the rest split across DRAFT/SOLD. Idempotent (delete-then-insert).
- Secrets only via env; `.env.example` committed, `.env` + `prisma/dev.db` gitignored.

## 7. AI feature — PARKED

Decision (2026-07-27): skipped for this iteration; the goal is a production-grade core app and an honest process trail first. When unparked (the assessment brief expects one eventually): exactly one feature, all AI code behind `src/lib/ai/` with a single entry function, key via env, graceful degradation without it. Standing default candidate: ad-copy generator (raw notes → polished description in the admin form) — lowest effort, obvious demo value. Record the choice + rationale in AI_USAGE_LOG at that time.

## 8. Submission checklist (from the brief)

- [ ] Git repository — clean history of small commits.
- [ ] README: setup/run instructions incl. env vars, seed step, admin password, scripts, known limitations.
- [ ] Write-up (1 page): what/why, AI tool usage specifics, what-with-more-time → built from `docs/AI_USAGE_LOG.md` using `docs/WRITEUP.md`.
- [ ] 15–20 min live demo prepared: public flow → admin flow → lifecycle → one decision deep-dive → process (PLAN/log/git history). (AI feature demo re-enters when §7 is unparked.)
