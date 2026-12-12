import type { DetectionResult } from '@humanizer/contract';
import { describe, expect, it, vi } from 'vitest';

import { createTestApp, testConfig } from './create-test-app';

describe('POST /v1/detect', () => {
  const result: DetectionResult = {
    aiScore: 79,
    verdict: 'ai',
    aiWords: 2,
    totalWords: 2,
    sentences: [{ text: 'Hello there.', label: 'ai' }],
    checkedAt: '2026-12-11T10:00:00.000Z',
    metrics: { writingStyle: 60, vocabulary: 80, sentenceStructure: 70, perplexity: 85, burstiness: 90 },
  };
  const setup = async (maxCharacters = '10000') => {
    const detect = vi.fn(async () => result);
    const app = await createTestApp({ detect }, testConfig({ MAX_TEXT_CHARS: maxCharacters }));
    return { app, detect };
  };

  it('returns the provider result for the trimmed text', async () => {
    const { app, detect } = await setup();
    const response = await app.inject({ method: 'POST', url: '/v1/detect', payload: { text: '  Hello there.  ' } });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(result);
    expect(detect).toHaveBeenCalledWith('Hello there.');
  });

  it('rejects a body without text', async () => {
    const { app } = await setup();
    const response = await app.inject({ method: 'POST', url: '/v1/detect', payload: {} });
    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('bad_request');
  });

  it('rejects a body that is not JSON', async () => {
    const { app } = await setup();
    const response = await app.inject({
      method: 'POST',
      url: '/v1/detect',
      headers: { 'content-type': 'application/json' },
      payload: '{text:',
    });
    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('bad_request');
  });

  it('rejects text over the limit with 413 before calling ZeroGPT', async () => {
    const { app, detect } = await setup('5');
    const response = await app.inject({ method: 'POST', url: '/v1/detect', payload: { text: 'abcdef' } });
    expect(response.statusCode).toBe(413);
    expect(response.json().error.code).toBe('too_large');
    expect(detect).not.toHaveBeenCalled();
  });
});
