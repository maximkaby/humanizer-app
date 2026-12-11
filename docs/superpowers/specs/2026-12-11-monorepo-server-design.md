# Turborepo monorepo and the API server

Date: 2026-12-11. Status: approved.

Linear: HUM-19 (server skeleton), HUM-20 (`/v1/detect`, `/v1/humanize`), HUM-21 (`/v1/paraphrase`; `/v1/analysis` stays a stub), HUM-24 (`httpAiClient`).

## Intent

The app needs a real backend. It is a thin proxy to the ZeroGPT Business API (docs/PLAN.md, part 1), for two reasons: the API key must not ship inside the app, and ZeroGPT accepts calls only from whitelisted IPs. The app only knows our `/v1/*` contract, so the provider can change on the server without a store release.

The server lives in this repository. The user chose a Turborepo monorepo and accepts that every app file moves into `apps/mobile`. The user deploys the server to their own VPS.

## Goals

- One repository: `apps/mobile` (the Expo app), `apps/server` (the API), `packages/contract` (shared types).
- The app still runs, lints, typechecks and builds with EAS from its new place.
- The server serves the endpoints that the finished screens already call through `AiClient`.
- The app talks to the server when `EXPO_PUBLIC_API_URL` is set and falls back to the mock when it is not.
- A Dockerfile and a short run guide so the user can start the server on the VPS.

## Non-goals (this round)

- Accounts, auth, word quotas, rate limits per user, payments (HUM-22, HUM-23, HUM-11).
- `/v1/analysis` and `/v1/analysis-image`: they need an LLM that is not chosen yet. The server answers `501 not_implemented`, and `httpAiClient` keeps calling the mock for `analyze` and `analyzeImage`.
- HTTPS termination, VPS provisioning and the IP whitelist (HUM-18). The guide mentions Caddy in one line; setting it up is the user's step.
- Error UI in the app (HUM-25). `httpAiClient` throws a typed error; screens keep their current error handling.

## Anti-goals

- The app must not depend on ZeroGPT field names. All renaming happens in the server adapter.
- The move must not break the existing app: same routes, same bundle ID, same EAS project.
- No second copy of the contract types. Server and app import the same package.

## Approaches

Layout:
- **A. Full Turborepo: app moved to `apps/mobile`, server in `apps/server`, types in `packages/contract`.** Chosen by the user. It is the standard layout and scales when more apps or packages appear. Cost: a one-time move of every file and a re-check of the Expo and EAS config.
- B. App stays at the root, `server/` added as a second pnpm workspace package. Cheaper, but the user wants the standard architecture.

Server framework:
- **NestJS on the Fastify adapter** — chosen by the user on 2026-12-11, after the first version was built on plain Fastify: the whole backend (accounts, payments, database later) is to be built on Nest. The ZeroGPT client and mappers did not change; routes became controllers, the error handler a Nest exception filter, the rate limit `@nestjs/throttler`.
- Plain **Fastify** — the first version. Mature, fast, built-in JSON schema validation and a plugin system for multipart, CORS and rate limiting.
- Hono was not chosen.

## Design

### Repository

```
apps/
  mobile/            the current app: src/, assets/, scripts/, app.json, eas.json (if any),
                     tsconfig.json, eslint.config.js, expo-env.d.ts, package.json
  server/            Fastify API
packages/
  contract/          types + constants from src/lib/ai/types.ts
docs/                stays at the root (PLAN.md, DESIGN.md, superpowers/)
AGENTS.md, README.md, LICENSE   stay at the root; AGENTS.md is updated for the new paths
package.json         root: private, scripts that call turbo, devDependency turbo
pnpm-workspace.yaml  packages: apps/*, packages/*
turbo.json           tasks: dev, build, lint, typecheck, test
```

- The move uses `git mv` so file history follows.
- Dependencies install from the root only (`pnpm install`). One lockfile at the root.
- `.env.local` with `ZEROGPT_API_KEY` moves to `apps/server/.env` (gitignored). The app gets its own `apps/mobile/.env.local` with `EXPO_PUBLIC_API_URL`.

### Expo in the monorepo (SDK 58, checked against docs.expo.dev/guides/monorepos on 2026-12-11)

- Metro is configured automatically for monorepos since SDK 52. No `metro.config.js`.
- pnpm's default isolated linker is supported since SDK 54. Use it. Fall back to `nodeLinker: hoisted` in `pnpm-workspace.yaml` only if a native module fails to resolve.
- Autolinking module resolution is on by default for monorepos since SDK 55.
- `eas.json` and `app.json` live in `apps/mobile`; EAS commands run from there.
- Exactly one `react` and one `react-native` in the tree. Check with `pnpm why react-native`. The server must not pull in React.
- The `@/*` path alias stays, relative to `apps/mobile`.

### `packages/contract`

- Name `@humanizer/contract`. Source TypeScript, no build step: `"main"`/`"exports"` point at `src/index.ts`. Metro and `tsx` both read TS directly.
- Content: everything in `src/lib/ai/types.ts` except the `AiClient` interface and `ImageInput` (app-side concepts: a picked file URI). Also `verdictFromScore` and its thresholds, so the server computes `verdict` the same way.
- `apps/mobile/src/lib/ai/types.ts` re-exports from the package and keeps `AiClient` and `ImageInput`. Screens keep importing from `@/lib/ai`.
- The package also exports the request types and the error shape `ApiError = { error: { code: string; message: string } }`.

### `apps/server`

- Node 22+ (the user's local Node is 26), TypeScript, ESM. Fastify 5.
- Dev: `tsx watch src/index.ts`. Build: `tsup` bundles the server and `@humanizer/contract` into `dist/` (Node cannot run the contract's `.ts` source from production deps). Start: `node dist/index.js`.
- Plugins: `@fastify/cors`, `@fastify/multipart` (image upload), `@fastify/rate-limit` with one global per-IP limit as basic abuse protection (real quotas are HUM-22).
- Validation: zod schemas for request bodies, mapped to `400 bad_request`.
- Config from env, validated at startup with zod: `PORT` (default 3000), `ZEROGPT_API_KEY` (required), `ZEROGPT_BASE_URL` (default `https://api.zerogpt.com`), `MAX_TEXT_CHARS` (default 10000, matches the app limit), `CORS_ORIGIN` (optional).
- Errors: `{ error: { code, message } }`. Codes from PLAN.md: 400, 401, 402, 413, 429, 500, plus 501 for stubs and 502 when ZeroGPT fails or returns something we cannot parse. ZeroGPT messages are logged but not passed to the client.
- Logging: Fastify's pino logger. Never log the API key or the full user text (log length only).

Routes:

| Route | Body | Response | ZeroGPT call |
|---|---|---|---|
| `GET /health` | — | `{ ok: true }` | none |
| `POST /v1/detect` | `{ text }` | `DetectionResult` | `POST /api/detect/detectText` |
| `POST /v1/humanize` | `{ text, readability }` | `{ text }` | `POST /api/transform/humanize`, `skipRealtime: 1` |
| `POST /v1/paraphrase` | `{ text, readability }` | `{ text }` | paraphrase endpoint (path to confirm, HUM-15) |
| `POST /v1/detect-image` | multipart `file` | `ImageDetectionResult` | `POST /api/image/aiImageDetect` |
| `POST /v1/plagiarism` | `{ text }` | `PlagiarismResult` | `POST /api/detect/textPlagiarism` |
| `POST /v1/analysis`, `/v1/analysis-image` | — | `501` | none |

- Responses are camelCase and match the contract types exactly, so `httpAiClient` does no renaming. This replaces the snake_case idea in PLAN.md; PLAN.md gets a line saying so.
- Mapping rules are the tables in PLAN.md ("How the ZeroGPT response maps to DetectionResult / ImageDetectionResult") and the memory of the plagiarism response. Humanizer model: `v11sr` for English. The app sends no language today, so the server uses `v11sr` always for now.
- Readability mapping: `highSchool → High School`, `college → University`, `doctorate → Doctorate`, `journalist → Journalist`, `marketing → Marketing`.
- Plagiarism: sort sources by percent, drop a small hard-coded list of spam domains, turn `highlighted_text_html` into `TextRange[]` against the original text.
- Timeouts: 60 s for plagiarism (a check with matches took 37 s), 30 s for the rest.

Code layout:

```
apps/server/src/
  index.ts           start the server
  app.ts             build the Fastify instance (used by tests)
  config.ts          env schema
  errors.ts          ApiError class + error handler
  routes/v1/*.ts     one file per route: validate, call provider, reply
  providers/zerogpt/ client.ts (fetch + ApiKey header + timeout + envelope),
                     detect.ts, humanize.ts, image.ts, plagiarism.ts (pure mappers)
```

### App: `httpAiClient`

- `apps/mobile/src/lib/ai/http.ts` implements `AiClient` with `fetch` against `process.env.EXPO_PUBLIC_API_URL`.
- `detectImage` uploads the picked file as multipart (`uri`, `name`, `type`).
- `analyze` and `analyzeImage` delegate to `mockAiClient` until the analysis endpoints exist.
- Non-2xx responses throw `AiHttpError` with `status` and `code` from the body.
- `src/lib/ai/index.ts`: `export const ai = process.env.EXPO_PUBLIC_API_URL ? httpAiClient : mockAiClient`.
- On a device, `localhost` is the phone itself; the README says to use the Mac's LAN IP for local testing.

### Deploy

- `apps/server/Dockerfile`: multi-stage, `pnpm deploy --filter server` (or `turbo prune server --docker`) so the image only holds the server and the contract package.
- `apps/server/README.md`: env vars, `docker build`/`docker run`, health check, a note that the VPS IP goes into the ZeroGPT whitelist and that Caddy in front gives HTTPS.

### Verification

- Root `pnpm turbo lint typecheck test` passes.
- `pnpm --filter mobile start` opens the app from the new place; every tab works on the mock.
- Server unit tests (vitest) on the mappers with recorded ZeroGPT responses (fixtures from real calls, with the key and any personal text removed).
- Route tests with `app.inject()` and a stubbed provider: validation errors, 413, 501, provider failure → 502.
- One live call per ZeroGPT route with the real key, run by hand. It costs a few cents. If ZeroGPT rejects the local IP, that route is verified on the VPS instead.
- The app against a locally running server, with `EXPO_PUBLIC_API_URL` set to the Mac's LAN IP.

## Risks

- HUM-12 and HUM-13 were merged into `main` (PRs #6, #7) before the move, so no open branch carries the old paths.
- Some ZeroGPT response shapes are unconfirmed (humanize 200 body, `h` / `sentences` types, paraphrase path; PLAN.md "What to check"). The first live call settles them; mappers are written against what is documented and adjusted then.

## Left to the builder

- Exact turbo task wiring, tsconfig layout (a shared base in the root or per package), vitest config.
- The spam-domain list.
- Whether the Dockerfile uses `turbo prune` or `pnpm deploy`.
