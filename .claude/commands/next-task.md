Execute the next task from the plan, end to end.

Steps:
1. Read docs/PLAN.md. Identify the FIRST unchecked task. If the previous task's checkbox is unticked but its work appears done, stop and ask.
2. Restate the task and its Verify line in one sentence. If the task requires touching more than 2 files, list the intended file changes as bullets and wait for confirmation before coding.
3. Implement it following AGENTS.md conventions and anti-slop rules. Stay strictly inside the task's scope.
4. Run the task's Verify line, plus: npm run typecheck && npm run lint && npm run test.
5. If anything fails, fix and re-run. If the same failure repeats 3 times, stop and summarize the blocker instead.
6. On success: tick the checkbox in docs/PLAN.md, append an honest entry to docs/AI_USAGE_LOG.md (template inside), and propose a conventional commit message. Do not start the next task.
