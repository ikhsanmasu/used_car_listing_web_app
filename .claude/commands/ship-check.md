Run the full quality gate and report honestly.

1. Run in order: npm run typecheck ; npm run lint ; npm run test ; npm run build. If scripts/smoke.mjs exists, also run: node scripts/smoke.mjs.
2. Report each result as pass/fail with the first relevant error if failing. Do not summarize failures away.
3. Then scan and report: git grep -n "console.log" src ; git grep -n "TODO\|FIXME" src ; any dependency in package.json not actually imported anywhere ; any process.env read outside src/lib/env.ts ; any /admin server action missing requireAdmin().
4. End with a verdict: SHIP or list of blockers ordered by severity. Do not fix anything in this command — report only.
