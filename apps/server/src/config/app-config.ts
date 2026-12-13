import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  ZEROGPT_API_KEY: z.string().min(1),
  ZEROGPT_BASE_URL: z.url().default('https://api.zerogpt.com'),
  MAX_TEXT_CHARS: z.coerce.number().int().positive().default(10000),
  CORS_ORIGIN: z.string().min(1).optional(),
  TRUST_PROXY: z.string().default('false'),
  SPAM_DOMAINS: z.string().default(''),
  LOG_ZEROGPT_RESPONSES: z.string().default('false'),
});

export type AppConfig = {
  port: number;
  zerogptApiKey: string;
  zerogptBaseUrl: string;
  maxTextCharacters: number;
  corsOrigin?: string;
  /**
   * Behind Caddy/nginx: which proxy to trust for X-Forwarded-For, so the rate limit
   * counts clients, not the proxy. `false` (default), `true`, or an address/range
   * such as `loopback` or `172.17.0.0/16`. A hop count does not work in Fastify 5.12+.
   */
  trustProxy: boolean | string;
  /** Plagiarism sources on these hosts (and their subdomains) are dropped. Comma-separated in env. */
  spamDomains: string[];
  /**
   * Logs every ZeroGPT answer in full, to see what their API really sends. Local debugging only:
   * text answers hold the user's text, image answers a link to the uploaded file.
   */
  logZeroGptResponses: boolean;
};

/** Reads and checks the environment. Throws when something required is missing. */
export function loadConfig(env: NodeJS.ProcessEnv): AppConfig {
  const parsed = envSchema.parse(env);
  return {
    port: parsed.PORT,
    zerogptApiKey: parsed.ZEROGPT_API_KEY,
    zerogptBaseUrl: parsed.ZEROGPT_BASE_URL.replace(/\/+$/, ''),
    maxTextCharacters: parsed.MAX_TEXT_CHARS,
    corsOrigin: parsed.CORS_ORIGIN,
    trustProxy: parsed.TRUST_PROXY === 'true' ? true : parsed.TRUST_PROXY === 'false' ? false : parsed.TRUST_PROXY,
    spamDomains: parsed.SPAM_DOMAINS.split(',').map((domain) => domain.trim().toLowerCase()).filter(Boolean),
    logZeroGptResponses: parsed.LOG_ZEROGPT_RESPONSES === 'true',
  };
}
