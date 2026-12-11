import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  ZEROGPT_API_KEY: z.string().min(1),
  ZEROGPT_BASE_URL: z.url().default('https://api.zerogpt.com'),
  MAX_TEXT_CHARS: z.coerce.number().int().positive().default(10000),
  CORS_ORIGIN: z.string().min(1).optional(),
  TRUST_PROXY: z.enum(['true', 'false']).default('false'),
});

export type Config = {
  port: number;
  zerogptApiKey: string;
  zerogptBaseUrl: string;
  maxTextChars: number;
  corsOrigin?: string;
  /** Behind Caddy/nginx: take the client IP from X-Forwarded-For (rate limit per client). */
  trustProxy: boolean;
};

/** Reads and checks the environment. Throws when something required is missing. */
export function loadConfig(env: NodeJS.ProcessEnv): Config {
  const e = envSchema.parse(env);
  return {
    port: e.PORT,
    zerogptApiKey: e.ZEROGPT_API_KEY,
    zerogptBaseUrl: e.ZEROGPT_BASE_URL.replace(/\/+$/, ''),
    maxTextChars: e.MAX_TEXT_CHARS,
    corsOrigin: e.CORS_ORIGIN,
    trustProxy: e.TRUST_PROXY === 'true',
  };
}
