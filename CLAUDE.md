@AGENTS.md

# Claude Code — session notes

Everything above (imported from AGENTS.md) is the canonical rulebook. This file adds Claude Code-specific workflow only.

## Session ritual

- **Start of session:** read `docs/PLAN.md`, report which phase we're in and the next unchecked task. Wait for a go signal before writing code.
- **One task per conversation thread.** After a task is committed, prefer starting fresh context (`/clear`) rather than dragging a long session — long context degrades quality.
- **Plan before code** for any task touching more than 2 files: outline the file changes first in a few bullets, get a nod, then implement.

## Custom commands

- `/next-task` — execute the next unchecked task in docs/PLAN.md end-to-end (implement → verify → tick → log). Single-agent mode.
- `/auto-run [task <id> | phase <n> | all]` — autonomous team pipeline (architect → builder → qa → reviewer) per the protocol in `docs/TEAM.md`. Recommended unit: one phase.
- `/ship-check` — run the full quality gate (typecheck, lint, test, build, smoke) and report results honestly.

## Guardrails

- Tasks tagged [HUMAN] in PLAN.md (scaffold, installs, `.env`) are never run by agents — hand the human the exact commands and stop.
- Ask before running anything destructive (`rm`, `prisma migrate reset`, force push).
- If a check fails 3 times in a row on the same problem, stop and summarize the blocker instead of retrying variations.
- When updating `docs/AI_USAGE_LOG.md`, be honest — include what was rejected or fixed by hand. That log is graded material.
