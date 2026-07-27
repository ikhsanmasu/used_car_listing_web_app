# TEAM — multi-agent protocol

This repo runs an autonomous "team" of Claude Code subagents. Subagents have isolated context windows, so **all synchronization happens through files** — never assume another agent remembers anything not written down.

## Roles

| Agent | Owns | Writes to | Never does |
|---|---|---|---|
| **orchestrator** (main session, via `/auto-run`) | Pipeline, task state, commits | `docs/PLAN.md` checkboxes, `docs/AI_USAGE_LOG.md`, git commits | Implementation work |
| **architect** | Task breakdown & design decisions | Nothing (returns a plan) | Code |
| **ui-designer** | Design system & UX contract | `docs/design/DESIGN.md` only | Application code |
| **backend-dev** | Schema, migrations, `src/lib`, server actions, auth, tests | `prisma/`, `src/lib`, `src/schemas`, `src/app/**` server code | Ticking PLAN boxes, committing |
| **frontend-dev** | Pages, components, styling per DESIGN.md | `src/app`, `src/components` | Inventing design tokens; ticking; committing |
| **qa** | Verification | Nothing (returns PASS/FAIL report) | Fixing code |
| **code-reviewer** | Anti-slop diff review | Nothing (returns CLEAN/violations) | Fixing code |

## Shared state (the sync bus)

- `docs/SPEC.md` — requirements with every ambiguity pinned. Read-only for everyone during a run.
- `docs/PLAN.md` — task queue + progress. Only the orchestrator ticks boxes.
- `docs/design/DESIGN.md` — the designer→frontend contract. Frontend-dev treats it as law; gaps go back to ui-designer, not improvised.
- `docs/AI_USAGE_LOG.md` — per-task history: which agent produced what, what QA rejected, what the reviewer flagged. Written by the orchestrator after each task.
- The **task delegation prompt** must always contain: task id + text + Verify line, relevant SPEC section, and (for UI work) a pointer to DESIGN.md sections. Never delegate with just "do task 2.1".

## Pipeline per task

```
architect(plan) → builder(implement) → qa(verify) ⟲ fix loop (max 3)
→ code-reviewer(diff) ⟲ fix loop (max 1) → orchestrator(tick + log + commit)
```

Separation of duties is the point: the builder never grades its own work, QA never fixes, the reviewer never fixes, and only the orchestrator touches state. That's what keeps "full auto" from becoming "full slop".

## Bootstrap exception

Tasks 0.1–0.2 in `docs/PLAN.md` are **[HUMAN]**-tagged: scaffolding, npm installs, and `.env` creation are deny-listed for agents by design — dependency control is the human's job. `/auto-run` must never delegate them; it prints the exact commands for the human and stops. The autonomous pipeline starts at task 0.3.

## Hard halt conditions

The run STOPS and reports to the human when:
1. A new npm dependency appears necessary (installs are human-run by design — `npm install` is deny-listed).
2. SPEC is ambiguous/contradictory for the current task (shouldn't happen — SPEC pins decisions; if it does, that itself is a bug to fix in SPEC first).
3. QA fails the same task 3 times, or the reviewer finds violations twice.
4. Anything destructive would be needed (reset, rm, force push).

## Running it

```bash
claude                      # start in repo root
/auto-run phase 1           # autonomous run of one phase   ← recommended unit
/auto-run task 2.3          # single task
/auto-run all               # full project run, phase summaries in between
```

## Phase gate (the human's job)

Recommended rhythm: run per phase, then spend ~5 minutes at the gate before launching the next:
1. Read the phase summary.
2. `git log --oneline` for the phase's commits.
3. Skim one task's diff.
4. Run one smoke check (`node scripts/smoke.mjs` from Phase 4 on; a manual curl before that).

The assessment grades *your* judgment; phase boundaries are where you exercise it.
