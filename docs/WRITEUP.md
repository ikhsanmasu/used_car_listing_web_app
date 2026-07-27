# Write-up — Used-Car Listing App (Logique Technical Consultant assessment)

## 1. What I built and why these choices

A small full-stack used-car marketplace: a public site to browse, search, and filter listings, and an admin panel to manage them through a Draft → Published → Sold lifecycle — plus a production smoke test that drives the whole app over real HTTP.

One framework (Next.js App Router) covers both the website and its backend, and the database is a single SQLite file — so the whole thing runs on any laptop with five commands and zero services to install.

Deliberate decisions worth defending:

- **Lifecycle rules live in one tested function** (`canTransition`) and are applied with a conditional `updateMany` (the row must still be in the expected state). One source of truth, and no read-then-write race — a concurrent change loses instead of corrupting the lifecycle.
- **Filters live in the URL.** Searches are shareable links, survive refresh, and the back button works — for free, with no client state library.
- **Price is integer rupiah, capped at Rp 2 Mrd.** No decimal rounding bugs, and the cap stays deliberately below SQLite's 32-bit Int ceiling — a limit we found and documented instead of hitting in production.
- **Unpublish (Published → Draft) is allowed; Sold is terminal.** Admins make mistakes; a sale doesn't get un-made.
- **Validation at every boundary, including environment variables.** The app fails at boot naming the missing variable instead of 500-ing later. Invalid query params degrade to defaults — a hand-edited URL never crashes the page.

## 2. How I used AI tools — be specific

**Setup.** Claude Code CLI driven by a rulebook (`AGENTS.md`/`CLAUDE.md`: conventions, pinned decisions, anti-slop rules), a staged task plan (`docs/PLAN.md`) executed one task at a time, and a per-task log (`docs/AI_USAGE_LOG.md`). The first working session was spent *not writing app code*: I asked the agent to audit the prepared plan for vibe-coding traps before any scaffold existed.

**What I asked for (representative):** a data layer with exhaustive lifecycle tests; the public grid with URL-state filters; the admin auth design (HMAC session, timing-safe, guards in layout *and* every action); a smoke script that boots the production build and drives even server actions over HTTP.

**Accepted as-is:** the multi-agent protocol with separation of duties (builder never grades its own work); the plain-GET-form filter bar (zero client JS, and it naturally resets pagination on any change); the exhaustive 3×3 transition matrix test (the matrix *is* the test).

**Changed:** the seed grew from 15 to 20 listings with ≥13 published — page size 12 needs a real page 2 to verify pagination at all. Blank query params (`?mileageMax=`) get preprocessed to "absent" — otherwise an empty filter coerces to 0 and silently hides every car; caught by a test, not by luck.

**Rejected (the interesting part):**

- **Prisma 7**, which npm installs by default today — its new toolchain (ESM generator, driver adapters) is churn we didn't need; pinned Prisma 6 for the boring, documented path.
- **Middleware-based auth** — Edge-runtime crypto constraints; layout + action guards cover everything with node:crypto.
- **The AI feature in the critical path** — parked deliberately (SPEC §7) so the core app ships production-grade first; the architecture reserves `src/lib/ai/` for it.
- My own QA markers, twice: first they hit React's `<!-- -->` text-node comments, then they collided with my own SEO meta description. The fix was a real smoke script with single-text-node markers — now the project's executable definition of "works".

**Verification discipline:** nothing was committed without typecheck + lint + unit tests + production build green, and every user-facing flow was proven over real HTTP by `scripts/smoke.mjs` (login, forged cookie, wrong password, invalid form input, create/edit, publish/unpublish roundtrip) — not by reading the code and nodding.

## 3. What I'd do differently / add with more time

1. **Unpark the AI feature** (ad-copy generator behind `src/lib/ai/`) — the brief asks for one; the slot and the decision framework are ready.
2. **Login rate limiting** — the known gap I documented rather than faked away.
3. **E2E tests with a real browser** (Playwright) — the one interaction curl can't reach is the delete confirmation dialog; everything else is already covered by the smoke script.
4. Image upload with real storage; Postgres + caching when concurrency arrives.

## Demo flow (15–20 min)

1. Public: multi-term search ("toyota avanza"), combined filters, share the URL, open it fresh (3 min)
2. Admin: login → create draft → show a *failing* validation on purpose → publish → it appears on the public site → mark sold → badge (6 min)
3. One decision deep-dive from §1 — the conditional update race is the most technical (4 min)
4. Process: `docs/PLAN.md`, `docs/AI_USAGE_LOG.md`, `git log` — the AI-native workflow itself (3 min) + Q&A
