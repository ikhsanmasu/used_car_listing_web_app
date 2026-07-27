Run the autonomous team pipeline over the scope in $ARGUMENTS: "task <id>", "phase <n>", or "all". If empty, default to the next unchecked task. The protocol contract is docs/TEAM.md — read it first, then docs/PLAN.md.

BEFORE anything: if the next unchecked task is tagged [HUMAN] (Phase 0 bootstrap: scaffold, installs, .env), do NOT delegate or attempt it. Print the exact commands for the human, explain that installs are human-run by design, and stop.

For EACH task in scope, in order:

1. ARCHITECT: delegate to the architect subagent with: task id + full text + Verify line, and the relevant SPEC.md section pasted in. Receive the plan. If it says SPLIT or HALT, stop and surface it.
2. ROUTE: schema/migrations/lib/schemas/auth/server-logic → backend-dev. Pages/components/styling → frontend-dev. Tasks with both → backend-dev first, then frontend-dev with backend's report included in its prompt. Any Phase 2+ UI task requires docs/design/DESIGN.md to be filled — if not, run ui-designer (task 2.0) first.
3. BUILD: delegate to the chosen builder with the architect's plan verbatim + task Verify line + (for UI) the DESIGN.md sections that apply. If the builder reports HALT or a design gap, handle it (gap → ui-designer amends DESIGN.md, then retry builder once) or surface it.
4. QA: delegate to qa with task id + Verify line. FAIL → send the full QA failure report back to the SAME builder to fix, then QA again. Maximum 3 QA cycles per task; a 3rd FAIL halts the run with a blocker summary.
5. REVIEW: after QA PASS, delegate to code-reviewer. VIOLATIONS → one fix round by the builder → re-review once. Still dirty → halt with the findings.
6. STATE (orchestrator only — never delegate this): tick the checkbox in docs/PLAN.md; append an AI_USAGE_LOG entry that names which agent built it, what QA failed and got fixed (be specific — cycles used, what was rejected), what the reviewer flagged; then `git add -A && git commit` with a conventional message.
7. Continue to the next task in scope. In "all" mode, print a phase summary at each phase boundary: tasks completed, QA cycles used, decisions made, anything the human should re-check. Then STOP at the phase gate — the human reviews before the next phase launches (docs/TEAM.md §Phase gate).

Hard halts (stop the run and report; never work around):
- Any need for `npm install` / new dependency (deny-listed by design)
- SPEC ambiguity or contradiction (fix SPEC first, with the human)
- Any destructive command (migrate reset, rm, force push), any .env access

Final output of every run: tasks completed (ids), commits made, halts/blockers, and the exact next command to continue.
