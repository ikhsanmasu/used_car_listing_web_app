# AGENTS.md — Used-Car Listing App

Canonical instructions for all AI coding agents working in this repo.
Claude Code loads this via `@AGENTS.md` import in CLAUDE.md. Other tools (Codex, Cursor, etc.) read this file directly.

## Project

A small full-stack used-car listing app for a technical assessment:

1. **Public site** — browse, search, and filter car listings (make, model, year, mileage, price). Only `PUBLISHED` listings are visible.
2. **Admin panel** — create, edit, delete listings; move them through the lifecycle `DRAFT → PUBLISHED → SOLD`.
3. **AI feature** — PARKED for this iteration; see `docs/SPEC.md` §7. Do not create `src/lib/ai/`.

Full requirements (with every ambiguity pinned): `docs/SPEC.md`. Task list: `docs/PLAN.md`. Work is done **one PLAN task at a time**. Tasks tagged [HUMAN] (installs, scaffold, `.env`) are never run by agents — hand the human exact commands and stop.

## Stack (fixed — do not substitute)

- Next.js 15 (App Router) + TypeScript **strict**
- Prisma + SQLite (file DB at `prisma/dev.db`)
- Tailwind CSS
- Zod for all input validation (incl. env)
- Vitest for unit tests
- ESLint + Prettier

## Commands

```bash
npm run dev          # start dev server (http://localhost:3000)
npm run build        # production build — must pass before any task is "done"
npm run start        # serve the production build (used by curl checks)
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run test         # Vitest
node scripts/smoke.mjs   # Phase 4+: boot prod build + assert key routes over HTTP
npx prisma migrate dev   # apply schema changes
npx prisma db seed       # seed sample listings
```

## Structure

```
src/
  app/                 # routes (App Router)
    (public)/          # public listing pages
    admin/             # admin panel (auth-guarded)
  components/          # shared UI components
  lib/
    db.ts              # Prisma client singleton
    env.ts             # Zod-validated env access — the ONLY place process.env is read
    listings.ts        # queries + lifecycle transition logic (single source of truth)
    auth.ts            # admin session helpers (HMAC token, requireAdmin)
    format.ts          # formatIdr, formatKm (render-time only)
  schemas/             # Zod schemas (listing-form, listing-query)
prisma/
  schema.prisma
  seed.mjs             # plain JS seed, no extra deps
scripts/
  smoke.mjs            # production smoke test (Phase 4)
docs/                  # SPEC, PLAN, TEAM, AI_USAGE_LOG, WRITEUP, design/DESIGN
```

## Code conventions

- TypeScript strict. **Never use `any`** — use `unknown` + narrowing or proper types.
- Server Components by default. Add `"use client"` only when the component needs state, effects, or event handlers — kept to leaf components.
- All external input (forms, query params, action args) is parsed with Zod **at the boundary**. Never trust raw `FormData` or `searchParams` deeper in the code. Sort/filter inputs map to Prisma through fixed whitelists — raw input never reaches Prisma.
- Status lifecycle transitions live in **one function** in `src/lib/listings.ts` (`canTransition(from, to)`), used by both UI and mutations. Mutations apply them via the conditional `updateMany` pattern in SPEC §3 — never read-then-write.
- **Every admin server action calls `requireAdmin()` before anything else.** Page/layout guards alone are not enough.
- `process.env` is read only in `src/lib/env.ts`.
- Mutations use Server Actions with validation + typed `{ ok, error }` returns. No silent failures, no raw throws at the UI.
- Errors: handle them or surface them. Never `catch {}` / swallow errors. User-facing errors get a friendly message; the original error is logged with `console.error`.
- Money: store price as integer (IDR, no decimals). Mileage as integer km. Format only at render time.
- Naming: `camelCase` functions/vars, `PascalCase` components/types, route folders `kebab-case`.

## Anti-slop rules (hard constraints)

- **No unrequested abstractions.** No factories, wrappers, generic helpers, or "utils" for a single call site. Three similar usages before extracting anything.
- **No unrequested dependencies.** Installing any new package requires stating the package and reason first, and waiting for the human (installs are human-run).
- **No dead code.** No commented-out blocks, unused exports, or "just in case" props.
- **No comments that restate code.** Comment only *why*, never *what*.
- **No placeholder/mock data pretending to be a feature.** If something isn't implemented, it fails loudly or is absent — never faked.
- **No `console.log` left in committed code** (`console.error` in error paths is fine).
- **No scope creep.** If a task tempts you to add something not in SPEC/PLAN, stop and propose it instead of building it.

## Workflow contract

1. Pick the **first unchecked task** in `docs/PLAN.md`. Restate it in one sentence before coding. If it's tagged [HUMAN], stop and hand the human the exact commands.
2. Keep the change small and verifiable. If a task feels bigger than ~30 minutes of work, propose splitting it first.
3. Before declaring any task done, run: `npm run typecheck && npm run lint && npm run test`. For UI tasks, also verify the route via its Verify line (build + curl). **A task with failing checks is not done.**
4. When done: tick the checkbox in `docs/PLAN.md` and append one entry to `docs/AI_USAGE_LOG.md` (template inside).
5. Commit per task: `feat: ...`, `fix: ...`, `chore: ...`, `docs: ...`. Small commits, imperative mood.
6. Never modify `.env`, never commit secrets, never touch `prisma/dev.db` manually.
7. If blocked or uncertain between two designs, present both options with a one-line trade-off each and ask — don't pick silently. (Check SPEC first — most decisions are already pinned there.)

## Definition of done (whole project)

- `npm run build` passes clean; typecheck, lint, tests, and `node scripts/smoke.mjs` green.
- Public site: search + all filters work against seeded data; only PUBLISHED visible.
- Admin: full CRUD + lifecycle transitions enforced by `canTransition` (conditional updates); every action guarded by `requireAdmin`.
- README with setup instructions a stranger can follow in <5 minutes, including known limitations.
- `docs/AI_USAGE_LOG.md` has an entry per task (this feeds the required write-up).
