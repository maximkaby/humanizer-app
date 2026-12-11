# Humanizer

AI text and image checker for iPhone: AI detector, humanizer, paraphraser, plagiarism check.

## Repository layout

pnpm workspaces + Turborepo.

```
apps/mobile        Expo app (Expo Router, Redux Toolkit)
apps/server        API server: NestJS (Fastify adapter), proxy to ZeroGPT (see apps/server/README.md)
packages/contract  request and response types shared by the app and the server
docs/              plan, design system, specs and implementation plans
```

## Get started

```bash
pnpm install                              # from the repo root
cd apps/mobile && npx expo start          # the app (uses the mock without EXPO_PUBLIC_API_URL)
pnpm --filter @humanizer/server dev       # the server (needs apps/server/.env)
```

From the root, `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` run across all packages.

Read `AGENTS.md` for project rules and `docs/DESIGN.md` before touching UI.
