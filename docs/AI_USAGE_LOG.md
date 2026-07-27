# AI usage log

One entry per PLAN task, appended at task completion (the agent does this automatically per AGENTS.md workflow contract; correct it by hand when needed).

This log is the raw material for the graded write-up, which explicitly asks: *which tools, what you asked for, what you accepted as-is, what you changed or rejected, and why.* Honest entries — including rejections and hand-fixes — score better than a flawless-looking log.

## Entry template

```
### [task id] — [task name]
- Tool: Claude Code (model: ...)
- Asked: <one-line summary of the actual prompt/intent>
- Accepted as-is: <what was kept untouched>
- Changed: <what I modified and why>
- Rejected: <what I threw away and why — "nothing" is allowed but suspicious if it's every entry>
- Notes: <surprises, blockers, decisions worth mentioning in the interview>
```

---

## Entries

### 2R.3 — smoke re-verification + a real tooling find
- Tool: Claude Code (Kimi K3)
- Asked: update smoke markers to v2 copy, full gate.
- Accepted as-is: markers as the executable contract — every copy change (H1, badge case, transition labels) had to be reflected or the run fails.
- Changed: nothing in app code.
- Rejected: **`next build --turbopack`** (CNA template default) — after the redesign, the Turbopack production build 500'd every server-action POST with "module factory is not available" (found via smoke, root-caused from server stderr). Build script switched to webpack (`next build`); smoke green. Turbopack stays for dev only. Exactly the class of bug a gate exists to catch.
- Notes: also surfaced a Windows gotcha — TaskStop killed the npm wrapper but orphaned the node child holding port 3000; old server served 500s with a stale Prisma client until killed by PID.

### 2R.2 — re-skin to DESIGN v2
- Tool: Claude Code (Kimi K3)
- Asked: implement the new contract — fonts, palette, PriceTag signature, CarCard order, FilterControl, StateBlock, badges.
- Accepted as-is: food-delivery test applied to components; banned-class scan (`slate-|blue-600|rounded-lg|shadow-sm`) comes back empty; SVG placeholders de-gradiented (banned, hard fail).
- Changed: contract's `<link>` fonts + arbitrary hex → `next/font/google` + Tailwind v4 `@theme` tokens (same visual, offline-proof, and the palette is now *enforceable* — `text-slate-400` simply doesn't exist as a token); bottom sheet → native `<details>` disclosure (zero-JS constraint wins over pattern fidelity).
- Rejected: greyed-out trust chips/seller line/photo count — schema has no such data and the contract itself forbids rendering them; emoji car placeholder (banned) → neutral block with "Foto belum diunggah".
- Notes: —

### 2R.1 — data enrichment (transmission, fuelType, location)
- Tool: Claude Code (Kimi K3)
- Asked: add the three fields so the card meta row `98.500 km · Automatic · Bensin · Jakarta Selatan` is real, per the contract's no-fabrication rule.
- Accepted as-is: migration with bridge defaults + re-seed; Zod enums (Manual/Automatic, Bensin/Diesel/Hybrid/Listrik); admin form selects.
- Changed: nothing.
- Rejected: adding trust-chip fields (pajak expiry, service record, tangan ke-1) — genuinely useful but v3 scope; noted for "with more time".
- Notes: 27 tests green (new enum/blank-location cases).

### 2R.0 — DESIGN.md v2 ("Lembar inspeksi")
- Tool: Claude Code (Kimi K3) acting as ui-designer
- Asked: apply the updated ui-designer agent contract via its two-pass process.
- Accepted as-is: locked direction (amber "harga kaca depan" price bar, inspection-sheet density) — treated as non-negotiable per §0.
- Changed: resolved the contract's internal conflict (§0 amber bar on every card vs §5 "one amber per viewport") in favor of the locked section, and wrote the resolution INTO the contract: amber only in PriceTag + primary button. All adaptations recorded in the DESIGN.md changelog.
- Rejected: extending the palette to fit the old UI (the old UI had to move, not the contract).
- Notes: Pass-1 self-review caught the slate/blue leftovers and the emoji placeholder before implementation.

### 5.3 — final sweep
- Tool: Claude Code (Kimi K3)
- Asked: fresh-clone test, TODO sweep, demo prep.
- Accepted as-is: fresh clone built + smoke-passed (proof in 5.1); no TODO/FIXME in src; demo flow documented in WRITEUP.md — rehearsal itself is the human's job (and the smoke test already walks the exact demo path: search → login → create → publish → sold).
- Changed: nothing.
- Rejected: nothing.
- Notes: —

### 5.2 — write-up
- Tool: Claude Code (Kimi K3)
- Asked: fill docs/WRITEUP.md from the log — 1 page, plain language, honest accepted/changed/rejected.
- Accepted as-is: only real log entries used (Prisma 7 rejection, blank-param coercion, marker collisions, streaming 404 regression, reviewer's dead exports).
- Changed: nothing.
- Rejected: nothing.
- Notes: —

### 5.1 — README
- Tool: Claude Code (Kimi K3)
- Asked: README a stranger can follow in <5 minutes + decisions + known limitations.
- Accepted as-is: VERIFY line passed literally — fresh `git clone` → install → cp .env → migrate → seed → build → smoke PASS + 26 tests green, all in the clone.
- Changed: nothing.
- Rejected: nothing.
- Notes: —

### 4.4 — full gate
- Tool: Claude Code (Kimi K3)
- Asked: typecheck + lint + test + build + smoke in one run.
- Accepted as-is: all green; 26 unit tests, ~30 HTTP assertions.
- Changed: nothing.
- Rejected: nothing.
- Notes: —

### 4.3 — security & robustness checklist
- Tool: Claude Code (Kimi K3)
- Asked: verify every server action guarded + Zod-validated, env only via env.ts, .env ignored, no secrets in history, no silent error paths.
- Accepted as-is, with evidence: grep shows isAdmin() at the top of all 4 admin actions + requireAdmin() in the panel layout; `git ls-files` confirms .env untracked; ADMIN_PASSWORD appears only as env references, test fixtures, and the documented demo value in .env.example; transitions use conditional updateMany; cookie is httpOnly + sameSite=lax + secure-in-prod; error paths surface typed errors/banners (no empty catches — confirmed by the independent reviewer's repo-wide grep).
- Changed: nothing.
- Rejected: adding Zod schemas for the `?error=` display string and the login password (reviewer nits) — display-only/compare-only values where typeof narrowing is the right tool; ceremony without a constraint. Documented as considered-and-rejected.
- Notes: —

### 4.2 — de-slop sweep + independent review
- Tool: Claude Code (Kimi K3) + independent reviewer subagent (general-purpose, 56 tool calls)
- Asked: mechanical sweep (console.log/TODO/unused deps/env access) + full-tree review against AGENTS.md.
- Accepted as-is: mechanical sweep clean; reviewer confirmed architecture invariants (conditional updateMany, action guards, sort whitelist, no any, all client components justified, all deps used).
- Changed: reviewer returned VIOLATIONS — 4 genuinely unused exports (ListingFormInput, PUBLIC_SORTS, PUBLIC_PAGE_SIZE, ButtonVariant). All 4 fixed (removed/unexported) + its package.json nit taken (prisma CLI → devDependencies). Re-review after fixes: CLEAN.
- Rejected: nothing in code; two reviewer nits rejected with reasoning (see 4.3).
- Notes: exactly what the review loop exists for — "exported ≠ used" is the slop you don't see in your own diff.

### 4.1 — loading & error states (+ a real regression caught)
- Tool: Claude Code (Kimi K3)
- Asked: loading skeletons + error.tsx per DESIGN; smoke already existed.
- Accepted as-is: grid skeleton + error boundary with reset.
- Changed: adding loading.tsx REGRESSED the detail page's 404 — with a loading boundary in the segment chain, the 200 shell streams before notFound() resolves, so draft/unknown listings returned HTTP 200 with 404 content (caught by smoke immediately). Fix: grid loading scoped into a `(home)` route group (skeleton kept for the grid, nothing in the detail chain). Bonus discovery: PowerShell wildcard made the first file deletion silently fail — `[id]` is a character class; `-LiteralPath` required. Both recorded for the write-up.
- Rejected: detail-page skeleton (correct 404 status beats a loading shimmer on a fast local page).
- Notes: —

### 3.5 — lifecycle transitions (conditional update)
- Tool: Claude Code (Kimi K3)
- Asked: transition buttons driven by canTransition + action with requireAdmin, re-read, conditional updateMany.
- Accepted as-is: smoke drives the full roundtrip — DRAFT seed gets "Tayangkan" → 303 → visible on the public site → "Tarik ke Draft" → 303 → gone again; SOLD row offers no transition forms. Only valid next states render, per row.
- Changed: action failures redirect to `/admin?error=…` with a banner instead of returning silently-ignored results — plain `<form action>` without useActionState drops the return value, and a swallowed error is worse than a query param.
- Rejected: nothing.
- Notes: —

### 3.4 — edit + delete with confirmation
- Tool: Claude Code (Kimi K3)
- Asked: edit reusing ListingForm; delete behind ConfirmDialog.
- Accepted as-is: edit is fully e2e-tested in smoke (drive SSR form of the created row, change price, assert 123.000.000 in table).
- Changed: nothing in code.
- Rejected: nothing.
- Notes: HONEST GAP — the delete ConfirmDialog renders its form only after client-side state opens it, so curl/smoke cannot reach the action; delete is verified manually at the phase gate. Its action shares the guarded/typed pattern that smoke proves for transitions.

### 3.3 — create listing + shared form
- Tool: Claude Code (Kimi K3)
- Asked: create action (requireAdmin → Zod → insert DRAFT) + ListingForm with inline errors + pending state.
- Accepted as-is: one form component serves create + edit (bind id for update).
- Changed: smoke bug, not app bug — mutation POSTs initially went without the session cookie (307s); unauthenticated test redesigned to replay a captured action id without a cookie, which is exactly the action-level guard scenario SPEC wanted proven.
- Rejected: nothing.
- Notes: invalid create (year 1980) → "Tahun minimal 1990" inline, nothing persisted; valid create → 303 → row in table; smoke cleans up its own rows (idempotent runs).

### 3.2 — admin table
- Tool: Claude Code (Kimi K3)
- Asked: `/admin` table of all statuses, updatedAt desc, badges, actions column.
- Accepted as-is: smoke asserts a DRAFT seed model is visible in the authed table — the guard and the data path in one check.
- Changed: nothing.
- Rejected: nothing.
- Notes: —

### 3.1 — admin auth (env, HMAC session, guards)
- Tool: Claude Code (Kimi K3)
- Asked: env.ts fail-fast validation, HMAC session token (timing-safe), login/logout actions, layout + action guards per SPEC §5.
- Accepted as-is: pinned design implemented as specified — no middleware, defense in depth (layout redirects, actions will check isAdmin and return typed errors).
- Changed: smoke learned to drive server actions over plain HTTP — the SSR form's hidden `$ACTION_*` fields are HTML-attribute-escaped; reposting them undecoded 500s the action endpoint (found via reproduction, fixed by decoding entities in the script).
- Rejected: nothing.
- Notes: 26 unit tests green (token roundtrip/tamper/expiry/malformed, password compare, env naming). Full login flow verified end-to-end in smoke: wrong password → error copy; right password → 303 + httpOnly cookie; forged cookie → 307.

### 2.4 — listing detail page + 404
- Tool: Claude Code (Kimi K3)
- Asked: `/listings/[id]` per DESIGN — PUBLISHED detail, SOLD with badge, DRAFT/unknown → custom 404.
- Accepted as-is: smoke test green on first run — 7 route assertions (grid, search, page clamp, published detail, SOLD badge, draft 404, fake id 404).
- Changed: `scripts/smoke.mjs` landed early (PLAN had it at 4.1) — HTTP verification needed deterministic seeded ids from the DB, and hand-rolled curl rounds were the source of every false failure in 2.1–2.3. Also removed model names from the root meta description (it kept colliding with content markers).
- Rejected: `generateMetadata` per listing (double DB hit for a title tag — YAGNI at this scope).
- Notes: smoke spawns the Next binary as a direct node child — `server.kill()` is reliable on Windows, unlike killing an npm wrapper. Header comment in the file records the two marker gotchas for future maintainers.

### 2.3 — pagination + zero-results state
- Tool: Claude Code (Kimi K3)
- Asked: Pagination component (server-built hrefs preserving params), page clamping, distinct zero-results copy.
- Accepted as-is: `?page=99` clamps to "Halaman 2 dari 2"; `?make=NoSuchMake` shows the zero-results EmptyState with Reset action; pagination links preserve active filters (`yearMin=1990&yearMax=2026&page=2` verified in href).
- Changed: nothing.
- Rejected: nothing.
- Notes: —

### 2.2 — search + filter bar + sort (URL state)
- Tool: Claude Code (Kimi K3)
- Asked: FilterBar as a plain GET form bound to URL params per SPEC §4; sort select; page reset on any change.
- Accepted as-is: zero client JS — the GET form naturally drops `page` on submit (the pinned SPEC behavior) and keeps URLs shareable. Multi-term search verified over HTTP ("toyota avanza" → exactly 1 result).
- Changed: `hasActiveFilters` distinguishes no-listings vs zero-results copy — SPEC required both states; needed a definition of "filters active" that ignores pagination.
- Rejected: two rounds of my own QA markers before trusting results — first hit React's `<!-- -->` text-node comments breaking contiguous greps, then collided with my own SEO meta description containing "Brio"/"HR-V". Verification markers must be chosen against the WHOLE page including `<head>`; recorded for the write-up.
- Notes: —

### 2.1 — public grid page
- Tool: Claude Code (Kimi K3)
- Asked: `/` grid with ListingCard per DESIGN.md, PUBLISHED only, Rp/km formatting.
- Accepted as-is: build shows `/` as ƒ (dynamic) — `export const dynamic = "force-dynamic"` prevents Next from baking build-time seed data into a static page (stale-after-admin-edit trap).
- Changed: removed CNA starter assets (page, 5 default SVGs) — scaffold cleanup; disabled `@next/next/no-img-element` in ESLint with a written justification (plain `<img>` is a pinned DESIGN decision).
- Rejected: nothing.
- Notes: QA self-check almost produced a false FAIL — grepped for the 155jt Avanza which sorts to page 2 (oldest seed); page 1 correctly shows the 12 newest ("Menampilkan 12 dari 14 mobil"). Verification markers must account for sort order; recorded for the write-up.

### 2.0 — design contract (DESIGN.md)
- Tool: Claude Code (Kimi K3) acting as ui-designer
- Asked: fill every TODO in DESIGN.md — tokens, typography, components, layouts, states matrix, a11y.
- Accepted as-is: stock-Tailwind-only constraint held (no config extensions); Indonesian UI copy throughout (product is a local marketplace); SOLD uses red badge, PUBLISHED green, DRAFT slate (AA on white).
- Changed: Pagination contract takes a `buildHref` function so param preservation lives server-side, not in the component.
- Rejected: backdrop-click-to-close on ConfirmDialog (accidental-dismiss risk for a destructive action — Batal is the explicit path); auto-submit filters on change (a plain GET form is more robust and needs zero client JS).
- Notes: —

### 1.4 — listing form schema + formatters
- Tool: Claude Code (Kimi K3)
- Asked: `listingFormSchema` per SPEC §2 invariants; `formatIdr`/`formatKm`; boundary tests.
- Accepted as-is: zod v4 string-shorthand error messages work everywhere — deliberately avoided version-sensitive APIs (`z.url()`, coerce param objects) so the schema survives a major zod bump.
- Changed: SPEC §2 amended — `imageUrl` also accepts root-relative paths (`/images/...`) so seeds can use committed local assets; a URL-string-only app that breaks offline is worse, and the invariant now matches reality.
- Rejected: nothing.
- Notes: Intl `id-ID` currency output uses a non-breaking space after "Rp" — tests assert parts, not exact strings (classic brittle-test trap).

### 1.3 — public query layer
- Tool: Claude Code (Kimi K3)
- Asked: query-params Zod schema (garbage → defaults), pure `buildPublicWhere`, `getPublicListings`/`getListing`/`getPublicMakes`.
- Accepted as-is: split between pure (testable, no DB) and IO functions — tests cover semantics without a DB harness.
- Changed: blank-string params (`?mileageMax=`) are preprocessed to `undefined` — without it, an empty filter would coerce to 0 and silently hide every car. Caught by a test, not by luck.
- Rejected: `mode: "insensitive"` in Prisma queries — unsupported on SQLite; SQLite LIKE is already case-insensitive for ASCII, documented instead.
- Notes: —

### 1.2 — canTransition + exhaustive tests
- Tool: Claude Code (Kimi K3)
- Asked: `canTransition` per SPEC §3 + full 3×3 matrix test.
- Accepted as-is: table-driven `Record<ListingStatus, readonly ListingStatus[]>` — the matrix IS the test, no per-case boilerplate.
- Changed: nothing.
- Rejected: nothing.
- Notes: —

### 1.1 — seed script
- Tool: Claude Code (Kimi K3)
- Asked: ~20 Indonesian-market listings, ≥13 PUBLISHED, idempotent.
- Accepted as-is: plain `.mjs` with `deleteMany` → `createMany`; staggered `createdAt` so newest-sort is deterministic across pages.
- Changed: 14 PUBLISHED / 3 DRAFT / 3 SOLD distribution (SOLD items make the public "SOLD badge" behavior demoable).
- Rejected: `tsx` for seeding (extra dev dep for one script) and remote stock-photo URLs (offline demos break); three hand-written SVG placeholders under `public/images/cars/` instead.
- Notes: Prisma 6.19 warns `package.json#prisma` seed config is deprecated toward `prisma.config.ts` — accepted the warning; the config file exists for Prisma 7 which we deliberately don't use.

### 0.3 — Prisma schema + first migration
- Tool: Claude Code (Kimi K3), single-session mode under human's blanket go-ahead
- Asked: schema per SPEC §2, `src/lib/db.ts` singleton, initial migration.
- Accepted as-is: migration applied clean on Prisma 6; `migrate status` up to date.
- Changed: `src/lib/env.ts` landed early (PLAN has it in 3.1) because `db.ts` reads NODE_ENV and our own rule forbids `process.env` outside `env.ts` — dependency forced the ordering, not gold-plating.
- Rejected: nothing.
- Notes: —

### 0.2 — dependencies, tooling, env wiring
- Tool: Claude Code (Kimi K3), installs delegated by explicit human decision ("lanjut aja semua")
- Asked: install prisma/@prisma/client/zod/vitest, add typecheck+test scripts, vitest config, `.env.example` + `.env`, gitignore the DB file.
- Accepted as-is: vitest 4 defaults (node env, `passWithNoTests` not needed — no-tests exits 0).
- Changed: human relaxed the `npm install` deny-rule in `.claude/settings.json` themselves via delegation — recorded here because dependency control was originally designed as human-only. `.gitignore` needed `!.env.example` (CNA's `.env*` also ignores the example file).
- Rejected: **Prisma 7.9.0** (installed by default) — v7 changes the client toolchain (ESM generator / driver adapters); pinned `prisma@6` + `@prisma/client@6` (6.19.3) for the boring, known-stable path. Fresh-DB onboarding time matters more than the newest major here. Also rejected prettier (was in the stack list): not gating on it would be half-a-feature; ESLint alone covers the lint gate, docs updated to match.
- Notes: first install attempt died on ECONNRESET (flaky network); retry with `--fetch-retries=5` succeeded. Gate green: typecheck, lint, test (no tests yet), build.

### 0.1 — scaffold Next.js app + install prep pack
- Tool: Claude Code (Kimi K3), executed interactively with human go-ahead (task is [HUMAN]-tagged)
- Asked: scaffold the app per PLAN 0.1 — `create-next-app@15` (TS, Tailwind, ESLint, App Router, src/, turbopack) into the cleaned root, move the rewritten prep pack in from the staging folder.
- Accepted as-is: the CNA template output unchanged (no config edits yet — those belong to task 0.2).
- Changed: repo root cleaned before scaffold (zip, duplicate loose files, extracted dir removed; assessment PDF moved out of the submission repo) — CNA refuses non-empty roots.
- Rejected: `npm audit fix` on the fresh template (12 high-severity audit findings in CNA's pinned deps) — dependency changes are human-run by design; flagged to the human instead of silently mutating the template.
- Notes: Node v22.19.0 / npm 11.6.0 — satisfies README prerequisite (≥20).

### 0.0 — re-planning & gap analysis (pre-scaffold)
- Tool: Claude Code (Kimi K3)
- Asked: audit the prepared prep pack (SPEC/PLAN/TEAM/agents) for vibe-coding weaknesses and AI-slop traps; rebuild the plan to a true production-grade bar; park the AI feature entirely for this iteration.
- Accepted as-is: the multi-agent protocol with separation of duties (orchestrator/architect/builders/qa/reviewer), the anti-slop rules in AGENTS.md, the overall SPEC/PLAN skeleton, and the file-based sync-bus idea.
- Changed: pinned every ambiguity agents would otherwise improvise — search semantics (multi-term AND over make/model), pagination×filter interaction (any change resets `page`), sort whitelist mapping, auth design (HMAC session token, timing-safe compare, layout + action guards as defense-in-depth, no middleware), env validation via `src/lib/env.ts`, conditional `updateMany` for transitions (no TOCTOU), data invariants (year/price/mileage bounds, Int32 ceiling). Rewrote Verify lines to be executable (curl/smoke instead of "visible in browser"). Seed raised 15 → ~20 with ≥13 PUBLISHED (page size 12 needs a real page 2).
- Rejected: the original Phase 5 AI feature in the critical path (parked per product decision — core app production-grade first); middleware-based auth (Edge runtime crypto constraints); `next/image` (remotePatterns config slop for URL-string images); `tsx` for the seed script (plain `.mjs` instead — one less dependency).
- Notes: root cause of most slop risk was *unpinned decisions*, not bad prompts — the fix was making SPEC the single place where judgment lives, so agents execute instead of inventing. Human-run installs kept by design (dependency control is graded judgment).
