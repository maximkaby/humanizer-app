# @humanizer/server

The app's API (`/v1/*`): a NestJS app (on the Fastify adapter) that proxies the ZeroGPT Business API. The app knows only
this contract (`packages/contract`), so the provider can change here without a store release.

| Route | Body | Answer |
|---|---|---|
| `GET /health` | — | `{ ok: true }` |
| `POST /v1/detect` | `{ text }` | `DetectionResult` |
| `POST /v1/humanize` | `{ text, readability }` | `{ text }` |
| `POST /v1/paraphrase` | `{ text, readability }` | `{ text }` |
| `POST /v1/plagiarism` | `{ text }` (21+ words) | `PlagiarismResult` |
| `POST /v1/detect-image` | multipart `file` (JPEG/PNG/WebP/HEIC, ≤ 10 MB) | `ImageDetectionResult` |
| `POST /v1/analysis`, `/v1/analysis-image` | — | `501` until an LLM is chosen |

Errors: `{ error: { code, message } }` with 400 `bad_request`, 404 `not_found`, 413 `too_large`,
429 `rate_limited` (60 requests a minute per IP), 501 `not_implemented`, 502 `provider_error`.
ZeroGPT's own error messages are logged, never sent to the client.

## Environment

| Variable | Default | |
|---|---|---|
| `ZEROGPT_API_KEY` | — | required |
| `PORT` | `3000` | |
| `ZEROGPT_BASE_URL` | `https://api.zerogpt.com` | |
| `MAX_TEXT_CHARS` | `10000` | longer text gets 413 |
| `CORS_ORIGIN` | off | only for a web client |
| `TRUST_PROXY` | `false` | behind Caddy: the proxy's address or range (`loopback`, `172.17.0.0/16`), so the rate limit counts each client, not the proxy. Not a hop count |

Locally: copy `.env.example` to `.env` and put the key there (gitignored).

## Layout

```
src/main.ts            start the server
src/app.ts             createApp(): Nest on Fastify, multipart, CORS, error filter (tests use it too)
src/app.module.ts      controllers, rate limit (@nestjs/throttler), the AI provider
src/v1/*.controller.ts one controller per route group
src/common/            error filter ({ error: { code, message } }) and the zod body pipe
src/providers/zerogpt/ ZeroGPT client and response mappers (framework-free)
```

Dependencies are injected with explicit tokens (`@Inject(AI_PROVIDER)`): the build (tsup/esbuild) and
the tests (vitest) don't emit decorator metadata.

## Develop

```bash
pnpm install                              # from the repo root
pnpm --filter @humanizer/server dev       # http://localhost:3000, reloads on change
pnpm --filter @humanizer/server test
```

To point the app at it, set `EXPO_PUBLIC_API_URL=http://<your Mac's LAN IP>:3000` in
`apps/mobile/.env.local` and restart Expo. On a phone, `localhost` is the phone itself.

`scripts/record-fixtures.ts` re-records real ZeroGPT answers into `test/fixtures/zerogpt/`
(costs a few cents; see the file header).

## Run on a VPS

ZeroGPT only accepts calls from whitelisted IPs: add the VPS's static IP in the ZeroGPT dashboard.

```bash
# on the VPS, from a checkout of this repo
docker build -f apps/server/Dockerfile -t humanizer-server .
docker run -d --name humanizer-server --restart unless-stopped \
  -p 127.0.0.1:3000:3000 -e ZEROGPT_API_KEY=... -e TRUST_PROXY=172.17.0.0/16 humanizer-server
curl localhost:3000/health   # {"ok":true}
```

HTTPS: put Caddy in front. `/etc/caddy/Caddyfile`:

```
api.example.com {
  reverse_proxy localhost:3000
}
```

Caddy gets the certificate itself. Then build the app with `EXPO_PUBLIC_API_URL=https://api.example.com`.
