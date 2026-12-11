import { describe, expect, it, vi } from 'vitest';

import type { AiProvider } from '../src/ai/ai-provider';
import { createApp } from '../src/app';
import { loadConfig } from '../src/config/app-config';

describe.each(['humanize', 'paraphrase'] as const)('POST /v1/%s', (kind) => {
  const setup = async () => {
    const rewrite = vi.fn(async () => ({ text: 'done' }));
    const app = await createApp({ config: loadConfig({ ZEROGPT_API_KEY: 'k' }), provider: { rewrite } as unknown as AiProvider });
    return { app, rewrite };
  };

  it('passes the trimmed text and level to the provider', async () => {
    const { app, rewrite } = await setup();
    const response = await app.inject({ method: 'POST', url: `/v1/${kind}`, payload: { text: ' Hi. ', readability: 'marketing' } });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ text: 'done' });
    expect(rewrite).toHaveBeenCalledWith(kind, { text: 'Hi.', readability: 'marketing' });
  });

  it('rejects an unknown writing level', async () => {
    const { app, rewrite } = await setup();
    const response = await app.inject({ method: 'POST', url: `/v1/${kind}`, payload: { text: 'Hi.', readability: 'phd' } });
    expect(response.statusCode).toBe(400);
    expect(rewrite).not.toHaveBeenCalled();
  });
});
