# PROMPTS — Claude Code playbook

Copy-paste prompts for each situation. English keeps them precise, but Bahasa works too — Claude Code follows either. Rule of thumb: one task per session, `/clear` between tasks, always paste errors verbatim instead of describing them.

## 1. Kickoff — very first session (after scaffold + copying prep files in)

```
Read CLAUDE.md, docs/SPEC.md, and docs/PLAN.md.

Then, without writing any code:
1. Summarize the project in 5 bullets so I can confirm you understood it.
2. Tell me which PLAN task is next.
3. Flag anything in the docs that is ambiguous, contradictory, or that you'd
   push back on — with a one-line reason each.

Wait for my go before touching anything.
```

## 2. Standard loop — 90% of your sessions

```
/next-task
```

If the command isn't loaded for some reason, the manual equivalent:

```
Execute the first unchecked task in docs/PLAN.md, exactly per the workflow
contract in AGENTS.md: restate it first, implement only that task, run its
Verify line plus typecheck/lint/test, then tick the checkbox, append an honest
AI_USAGE_LOG entry, and propose a commit message. Do not start the next task.
```

## 3. Plan-first — for tasks touching 3+ files or that feel fuzzy

```
Plan task <X.Y> before coding: list every file you'll create or modify with a
one-line description each, and call out any decision point where two designs
are viable (one-line trade-off each). Check docs/SPEC.md first — most
decisions are already pinned there. Do not write code yet — wait for my
approval, then implement exactly the approved plan.
```

## 4. A check failed — debugging

```
The verify step failed. Error output:

<paste the FULL error verbatim>

Diagnose the root cause first and explain it to me in 2 sentences before
changing anything. Then apply the minimal fix for that root cause only —
no refactoring, no touching unrelated files. Re-run the failing check after.
```

## 5. Stuck 3x on the same problem — circuit breaker

```
Stop attempting fixes. Instead:
1. State what we're trying to achieve in one sentence.
2. List what has been tried and why each attempt failed.
3. State your current best hypothesis for the root cause.
4. Propose 2 genuinely different approaches with one trade-off each.
Do not write code. I'll pick the direction.
```

(If this doesn't unstick it: `/clear`, then re-approach with prompt 3, or read the code yourself first — that's usually the real fix.)

## 6. Diff review — before committing anything you didn't fully follow

```
Run `git diff` and review the uncommitted changes against the anti-slop rules
in AGENTS.md. Report specifically:
- any new dependency and whether I approved it
- dead code, unused exports, commented-out blocks
- silent error handling (empty/generic catches)
- comments that restate code
- admin server actions missing requireAdmin()
- anything outside the scope of task <X.Y>
List violations with file:line, or state "clean". Do not fix anything yet.
```

## 7. De-slop sweep — Phase 4.2

```
Sweep src/ for violations of the anti-slop rules in AGENTS.md. Output a
deletion/simplification list grouped by file, each item with a one-line
justification. Wait for my approval, then apply only the approved items and
run the full check suite.
```

## 8. Write-up draft — Phase 5.2

```
Read docs/AI_USAGE_LOG.md and the skeleton in docs/WRITEUP.md. Draft the
write-up, max 1 page, plain language a non-technical reader can follow.
Use only real entries from the log — do not invent or embellish anything.
Keep at least one honest "rejected/changed" example per the skeleton; those
carry the most weight. Flag any section where the log is too thin, so I can
fill it from memory instead of you guessing.
```

## 9. Resuming after a break

```
We're resuming work. Run `git status` and `git log --oneline -5`, read
docs/PLAN.md, then report: last completed task, next task, and whether the
working tree is clean. Don't start the task until I say go.
```

## Anti-patterns — never prompt these

- "fix it" / "masih error, benerin dong" with no error pasted → always use prompt 4.
- "make it better/cleaner" with no criteria → use prompt 6 or 7 which anchor to AGENTS.md.
- "build the whole admin panel" → that's a phase, not a task. The loop only eats PLAN-sized tasks.
- Re-prompting the same failing request with reworded phrasing → that's the circuit breaker's job (prompt 5).
