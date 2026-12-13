# Stage 5: Review

The orchestrator calls the `reviewer` subagent ([../agents/reviewer.md](../agents/reviewer.md)) after the Checks stage.
The reviewer only reads; the orchestrator fixes.

## What the reviewer checks

Don't report what eslint or tsc catch: the Checks stage covers it.

1. **Plan** (`.harness/plan.md`)
   - every point of Goal is done;
   - only files from Files are changed;
   - nothing extra: no features, refactoring or edits outside the plan.
2. **Logic**
   - empty states, errors shown to the user, loading, double taps;
   - edge cases: long text, empty text, `0`, a missing field in the server's answer.
3. **Our rules** ([../rules/index.md](../rules/index.md)): code style for all code, frontend rules for `apps/mobile`.
4. **Project instructions**: `AGENTS.md` (Expo Router, `expo install`, no edits in `ios/` or `android/`)
   and `docs/DESIGN.md` for UI.
AI slop is cleaned before review by the `deslop` skill (Implementation stage).

## Severity

| blocker (back to implementation) | minor (in the report, does not block) |
|---|---|
| a plan point is not done | a name could be clearer |
| changes outside the plan | a small style deviation |
| a logic bug, no error handling | |
| a rule from `rules/` is broken | |
| hard-coded UI text, a key missing in `en.ts` or `ru.ts` | |

## Output

`.harness/review.md`:

```
## Issues
- [blocker] path/file.tsx:42 — what is wrong
- [minor]   path/file.tsx:10 — what is wrong

VERDICT: APPROVE
```

`VERDICT: APPROVE` only without blockers, otherwise `VERDICT: CHANGES_REQUESTED`.

## Loop

- APPROVE → Done (stage 7; E2E is postponed).
- CHANGES_REQUESTED → the orchestrator fixes blockers → Checks → Review again.
- No APPROVE after 2 rounds → stop and ask the human.
