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
