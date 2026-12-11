import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  ZEROGPT_API_KEY: z.string().min(1),
  ZEROGPT_BASE_URL: z.url().default('https://api.zerogpt.com'),
  MAX_TEXT_CHARS: z.coerce.number().int().positive().default(10000),
  CORS_ORIGIN: z.string().min(1).optional(),
  TRUST_PROXY: z.string().default('false'),
});

export type AppConfig = {
  port: number;
  zerogptApiKey: string;
  zerogptBaseUrl: string;
  maxTextChars: number;
  corsOrigin?: string;
  /**
   * Behind Caddy/nginx: which proxy to trust for X-Forwarded-For, so the rate limit
   * counts clients, not the proxy. `false` (default), `true`, or an address/range
   * such as `loopback` or `172.17.0.0/16`. A hop count does not work in Fastify 5.12+.
   */
  trustProxy: boolean | string;
};

/** Reads and checks the environment. Throws when something required is missing. */
export function loadConfig(env: NodeJS.ProcessEnv): AppConfig {
  const e = envSchema.parse(env);
  return {
    port: e.PORT,
    zerogptApiKey: e.ZEROGPT_API_KEY,
    zerogptBaseUrl: e.ZEROGPT_BASE_URL.replace(/\/+$/, ''),
    maxTextChars: e.MAX_TEXT_CHARS,
    corsOrigin: e.CORS_ORIGIN,
    trustProxy: e.TRUST_PROXY === 'true' ? true : e.TRUST_PROXY === 'false' ? false : e.TRUST_PROXY,
  };
}
