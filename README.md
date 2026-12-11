# Humanizer

AI text and image checker for iPhone: AI detector, humanizer, paraphraser, plagiarism check.

## Repository layout

pnpm workspaces + Turborepo.

```
apps/mobile   Expo app (Expo Router, Redux Toolkit)
docs/         plan, design system, specs and implementation plans
```

The API server (`apps/server`) and shared contract types (`packages/contract`) come next; see `docs/superpowers/specs/2026-12-11-monorepo-server-design.md`.

## Get started

```bash
pnpm install                          # from the repo root
cd apps/mobile && npx expo start      # start the app
```

From the root, `pnpm lint` and `pnpm typecheck` run across all packages.

Read `AGENTS.md` for project rules and `docs/DESIGN.md` before touching UI.
