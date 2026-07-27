# Write-up skeleton (target: 1 page)

Fill in Phase 5.2. Audience includes non-technical readers — plain language, no jargon without a gloss. The three sections map 1:1 to what the brief requires.

## 1. What I built and why these choices

- Two sentences on the app itself (public listing site + admin with Draft→Published→Sold).
- Stack in one sentence + the *why* in plain terms (e.g. "one framework covers both the website and its backend, and the database is a single file — so it runs on any laptop with two commands").
- 2–3 deliberate decisions worth defending, e.g.:
  - Lifecycle rules centralized in one tested function + applied via conditional update (why: one source of truth, no read-then-write race).
  - Filters stored in the URL (why: shareable searches, survives refresh).
  - Price as integer rupiah with an explicit cap (why: avoids decimal rounding bugs and the 32-bit int ceiling — both documented).
  - Allowing Published→Draft unpublish (why: admins make mistakes; Sold stays terminal).
  - Env validated at boot with Zod (why: missing config fails fast with a named variable, not a 500 at runtime).

## 2. How I used AI tools — be specific

Source: distill docs/AI_USAGE_LOG.md. Structure suggestion:

- **Setup:** Claude Code CLI + a rules file (AGENTS.md/CLAUDE.md) encoding conventions, pinned decisions, and quality gates, + a staged task plan the agent executes one task at a time, + a multi-agent pipeline (architect → builder → QA → reviewer) with separation of duties.
- **What I asked for:** 2–3 representative examples (a data-layer task, a UI task, the auth design).
- **Accepted as-is:** honest examples.
- **Changed:** honest examples + the reason (naming, simplification, edge case it missed).
- **Rejected:** at least one real example (unrequested abstraction, wrong approach, hallucinated API) — this is where judgment shows, which is the top evaluation criterion. (Entry 0.0 — the re-planning audit — is already one.)
- One sentence on verification discipline: nothing merged without typecheck + lint + tests + build + smoke, plus a human read of the diff at each phase gate.

## 3. What I'd do differently / add with more time

Pick 3–4, be concrete, order by value:

- **Unpark the AI feature** (SPEC §7 — deliberately deferred): ad-copy generator behind `src/lib/ai/`, key via env, graceful degradation.
- Image upload with real storage instead of URL strings.
- E2E tests (Playwright) over the admin flow; login rate limiting.
- Proper auth (sessions in DB) and multi-admin audit trail.
- Caching / ISR for the public pages; Postgres for concurrent writes.

## Demo flow reminder (15–20 min)

1. Public site: search + combined filters + shareable URL (3 min)
2. Admin: login → create draft → validation failing on purpose → publish → appears on public site → mark sold → badge (6 min)
3. One decision deep-dive using §1 (4 min)
4. Process: show `docs/PLAN.md`, `docs/AI_USAGE_LOG.md`, `git log` — the AI-native workflow is the differentiator for this assessment (3 min) + Q&A buffer
