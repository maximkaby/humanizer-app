import { describe, expect, it } from 'vitest';

import { createApp } from '../src/app';
import { loadConfig } from '../src/config';
import type { Provider } from '../src/providers/types';
import { textSchema } from '../src/schemas';

const config = loadConfig({ ZEROGPT_API_KEY: 'k' });

const notCalled = () => {
  throw new Error('provider must not be called');
};
const stubProvider: Provider = {
  detect: notCalled,
  rewrite: notCalled,
  checkPlagiarism: notCalled,
  detectImage: notCalled,
};

describe('app', () => {
  it('answers the health check', async () => {
    const app = await createApp({ config, provider: stubProvider });
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
  });

  it.each(['/v1/analysis', '/v1/analysis-image'])('answers 501 on %s until an LLM is chosen', async (url) => {
    const app = await createApp({ config, provider: stubProvider });
    const res = await app.inject({ method: 'POST', url, payload: {} });
    expect(res.statusCode).toBe(501);
    expect(res.json().error.code).toBe('not_implemented');
  });

  it('answers unknown routes with the error body', async () => {
    const app = await createApp({ config, provider: stubProvider });
    const res = await app.inject({ method: 'GET', url: '/nope' });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: { code: 'not_found', message: expect.any(String) } });
  });
});

describe('rate limit', () => {
  it('answers 429 with the error body after 60 requests a minute', async () => {
    const app = await createApp({ config, provider: stubProvider });
    for (let i = 0; i < 60; i++) await app.inject({ method: 'GET', url: '/health' });
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(429);
    expect(res.json().error.code).toBe('rate_limited');
  });

  it('counts each client separately behind a proxy when TRUST_PROXY is on', async () => {
    const app = await createApp({ config: loadConfig({ ZEROGPT_API_KEY: 'k', TRUST_PROXY: 'true' }), provider: stubProvider });
    const from = (ip: string) => ({ method: 'GET' as const, url: '/health', headers: { 'x-forwarded-for': ip } });
    for (let i = 0; i < 60; i++) await app.inject(from('203.0.113.1'));
    expect((await app.inject(from('203.0.113.1'))).statusCode).toBe(429);
    expect((await app.inject(from('203.0.113.2'))).statusCode).toBe(200);
  });

  it('ignores X-Forwarded-For by default, so clients cannot dodge the limit', async () => {
    const app = await createApp({ config, provider: stubProvider });
    for (let i = 0; i < 60; i++) await app.inject({ method: 'GET', url: '/health', headers: { 'x-forwarded-for': `203.0.113.${i}` } });
    const res = await app.inject({ method: 'GET', url: '/health', headers: { 'x-forwarded-for': '203.0.113.99' } });
    expect(res.statusCode).toBe(429);
  });
});

describe('textSchema', () => {
  const schema = textSchema(10);

  it('rejects whitespace-only text with 400', () => {
    expect(() => schema.parse('   ')).toThrowError(expect.objectContaining({ status: 400, code: 'bad_request' }));
  });

  it('rejects text over the limit with 413', () => {
    expect(() => schema.parse('a'.repeat(11))).toThrowError(expect.objectContaining({ status: 413, code: 'too_large' }));
  });

  it('trims the text', () => {
    expect(schema.parse(' hi ')).toBe('hi');
  });
});

describe('loadConfig', () => {
  it('requires the ZeroGPT key', () => {
    expect(() => loadConfig({})).toThrow();
  });

  it('fills defaults', () => {
    expect(config).toMatchObject({ port: 3000, maxTextChars: 10000, zerogptBaseUrl: 'https://api.zerogpt.com' });
  });
});
