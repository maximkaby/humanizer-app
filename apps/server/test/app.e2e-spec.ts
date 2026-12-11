import { describe, expect, it } from 'vitest';

import type { AiProvider } from '../src/ai/ai-provider';
import { createApp } from '../src/app';
import { loadConfig } from '../src/config/app-config';

const config = loadConfig({ ZEROGPT_API_KEY: 'k' });

const notCalled = () => {
  throw new Error('provider must not be called');
};
const stubProvider: AiProvider = {
  detect: notCalled,
  rewrite: notCalled,
  checkPlagiarism: notCalled,
  detectImage: notCalled,
};

describe('app', () => {
  it('answers the health check', async () => {
    const app = await createApp({ config, provider: stubProvider });
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ ok: true });
  });

  it.each(['/v1/analysis', '/v1/analysis-image'])('answers 501 on %s until an LLM is chosen', async (url) => {
    const app = await createApp({ config, provider: stubProvider });
    const response = await app.inject({ method: 'POST', url, payload: {} });
    expect(response.statusCode).toBe(501);
    expect(response.json().error.code).toBe('not_implemented');
  });

  it('answers unknown routes with the error body', async () => {
    const app = await createApp({ config, provider: stubProvider });
    const response = await app.inject({ method: 'GET', url: '/nope' });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({ error: { code: 'not_found', message: expect.any(String) } });
  });
});

describe('rate limit', () => {
  it('answers 429 with the error body after 60 requests a minute', async () => {
    const app = await createApp({ config, provider: stubProvider });
    for (let requestNumber = 0; requestNumber < 60; requestNumber++) await app.inject({ method: 'GET', url: '/health' });
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(429);
    expect(response.json().error.code).toBe('rate_limited');
  });

  it('counts each client separately behind a proxy when TRUST_PROXY is on', async () => {
    const app = await createApp({ config: loadConfig({ ZEROGPT_API_KEY: 'k', TRUST_PROXY: 'true' }), provider: stubProvider });
    const from = (ip: string) => ({ method: 'GET' as const, url: '/health', headers: { 'x-forwarded-for': ip } });
    for (let requestNumber = 0; requestNumber < 60; requestNumber++) await app.inject(from('203.0.113.1'));
    expect((await app.inject(from('203.0.113.1'))).statusCode).toBe(429);
    expect((await app.inject(from('203.0.113.2'))).statusCode).toBe(200);
  });

  it('ignores X-Forwarded-For by default, so clients cannot dodge the limit', async () => {
    const app = await createApp({ config, provider: stubProvider });
    for (let requestNumber = 0; requestNumber < 60; requestNumber++) await app.inject({ method: 'GET', url: '/health', headers: { 'x-forwarded-for': `203.0.113.${requestNumber}` } });
    const response = await app.inject({ method: 'GET', url: '/health', headers: { 'x-forwarded-for': '203.0.113.99' } });
    expect(response.statusCode).toBe(429);
  });
});
