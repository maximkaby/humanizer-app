# Agent harness

Our process for coding agents. Taken from parser-project on 2026-12-13 and adapted to this monorepo
(Expo app, NestJS server, shared contract). Each stage is filled in when we get to it.

## How it works

```
Human: task (usually a Linear issue, HUM-N)
   │
   ▼
ORCHESTRATOR (main Claude Code session, reads AGENTS.md → this harness)
   │
   ├─ 1 Plan ─────────── writes .harness/plan.md          ─► stop: go on?
   ├─ 2 Implementation ─ one plan step at a time          ─► stop after each step
   │      └─ last step: skill `deslop` cleans AI slop     ─► stop
   ├─ 3 Tests ────────── postponed, skip
   ├─ 4 Checks ───────── pnpm lint, pnpm typecheck, pnpm test (repo root)
   │                     fail → fix (3 tries, then ask)   ─► stop
   ├─ 5 Review ───────── calls subagent `reviewer` (harness/agents/reviewer.md)
   │      └─ reviewer: fresh context, read-only, writes .harness/review.md
   │         CHANGES_REQUESTED → back to 2 (2 rounds, then ask)   ─► stop
   ├─ 6 E2E ──────────── postponed (Maestro, HUM-28), skip
   └─ 7 Done ─────────── writes .harness/report.md, no commit
   │
   ▼
Human: reviews the diff and commits

Always loaded: harness/rules/ (code style for all code, frontend rules for apps/mobile)
On demand:     Expo docs (see AGENTS.md), docs/DESIGN.md for UI
```

## Principle

- `.md` files tell the agent how to work. The agent may forget them.
- Code checks (eslint, tsc, tests) verify the result. The agent cannot skip them.
- If a rule can be checked by code, move it to code.
- What eslint or tsc check, the agent does not check by itself: it runs them and fixes what they report. The reviewer does not report it either.

## Roles

- **Orchestrator**: the main Claude Code session. Leads the task through the stages, calls subagents, reports to the human.
- **Subagents** live in `harness/agents/` (`.claude/agents` is a symlink to it): reviewer, later tester. Each starts with a fresh context.

## Control mode: step by step (current)

The human controls every step while the project is still changing.

- After each stage: show the result and stop. Ask in the chat's language whether to go on, naming what comes next
  (e.g. «Дальше шаг 3: LaunchOverlay. Делаю?»). No fixed "next or change?" phrase.
- During Implementation: do one step from the plan's Steps, show the diff, stop and ask the same way.
- The human sends notes → apply them, show again, ask again.
- Never go to the next step or stage without the human's go-ahead ("да", "дальше", "давай" or similar).

Later, when the harness is trusted, this mode can be relaxed.

## Rules

Project rules live in [rules/](rules/index.md), only what the linter does not check.
AGENTS.md at the repo root connects them.

## Where the agent works

Each task runs on its own git branch (the Linear branch name of the issue).
Two folders:
- `harness/` (this folder): instructions and templates, in git, same for every task.
- `.harness/` (with a dot): one task's filled files (`plan.md`, `review.md`, `report.md`), created by the agent,
  gitignored.

## Stages

The task from the human is the input, not a stage. Stage numbers match the file names.

| # | Stage | File | Status |
|---|-------|------|--------|
| 1 | Plan | [stages/01-plan.md](stages/01-plan.md) | ready |
| 2 | Implementation | [stages/02-implement.md](stages/02-implement.md) | ready |
| 3 | Tests | [stages/03-tests.md](stages/03-tests.md) | postponed, skip |
| 4 | Checks | [stages/04-checks.md](stages/04-checks.md) | ready (lint + types + tests) |
| 5 | Review | [stages/05-review.md](stages/05-review.md) | ready |
| 6 | E2E tests | [stages/06-e2e.md](stages/06-e2e.md) | postponed, skip |
| 7 | Done | [stages/07-done.md](stages/07-done.md) | ready |

If a stage fails, go back: checks or review fail → implementation. The plan is wrong → plan, ask again.

## Backlog

- Backend rules for `apps/server` (the human writes them later). Until then only the general code style applies there.
- React component rules (removed for now: parser-project's style differs from this codebase). Decide which ones we want.
- App tests: Jest + React Native Testing Library (HUM-27), then fill the app part of the Tests stage.
- E2E: Maestro through EAS Workflows (HUM-28), then fill stage 6.
- Move rules from `rules/` to eslint where possible: `no-restricted-syntax` for `for` / `while` loops.
- `PostToolUse` hook in `.claude/settings.json`: after each Edit/Write, run eslint on the changed file.
- Static anti-slop checks: `knip` (unused files and exports), `jscpd` (copy-paste).

## Iteration log

What failed in practice and which rule or check fixed it.

- (empty)
