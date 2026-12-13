import { describe, expect, it, vi } from 'vitest';

import { createTestApp } from './create-test-app';

const cases = [
  {
    kind: 'humanize',
    options: { readability: 'marketing', purpose: 'essay', strength: 'moreHuman' },
    broken: { readability: 'marketing', purpose: 'poem', strength: 'moreHuman' },
  },
  { kind: 'paraphrase', options: { tone: 'lawyer' }, broken: { tone: 'pirate' } },
] as const;

describe.each(cases)('POST /v1/$kind', ({ kind, options, broken }) => {
  const setup = async () => {
    const rewrite = vi.fn(async () => ({ text: 'done' }));
    const app = await createTestApp({ [kind]: rewrite });
    return { app, rewrite };
  };

  it('passes the trimmed text and the options to the service', async () => {
    const { app, rewrite } = await setup();
    const response = await app.inject({ method: 'POST', url: `/v1/${kind}`, payload: { text: ' Hi. ', ...options } });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ text: 'done' });
    expect(rewrite).toHaveBeenCalledWith({ text: 'Hi.', ...options });
  });

  it('rejects an unknown option', async () => {
    const { app, rewrite } = await setup();
    const response = await app.inject({ method: 'POST', url: `/v1/${kind}`, payload: { text: 'Hi.', ...broken } });
    expect(response.statusCode).toBe(400);
    expect(rewrite).not.toHaveBeenCalled();
  });

  it('rejects a missing option', async () => {
    const { app, rewrite } = await setup();
    const response = await app.inject({ method: 'POST', url: `/v1/${kind}`, payload: { text: 'Hi.' } });
    expect(response.statusCode).toBe(400);
    expect(rewrite).not.toHaveBeenCalled();
  });
});
