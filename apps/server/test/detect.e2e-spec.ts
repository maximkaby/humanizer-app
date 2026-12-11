import type { DetectionResult } from '@humanizer/contract';
import { describe, expect, it, vi } from 'vitest';

import type { AiProvider } from '../src/ai/ai-provider';
import { createApp } from '../src/app';
import { loadConfig } from '../src/config/app-config';
import { mapDetect, type ZeroGptDetectData } from '../src/zerogpt/mappers/detect.mapper';
import fixture from './fixtures/zerogpt/detect.json';

const data = fixture.body.data as ZeroGptDetectData;
const now = new Date('2026-12-11T10:00:00Z');

describe('POST /v1/detect', () => {
  const result: DetectionResult = mapDetect(data, data.input_text!, now);
  const setup = async (maxChars = '10000') => {
    const detect = vi.fn(async () => result);
    const provider = { detect } as unknown as AiProvider;
    const app = await createApp({ config: loadConfig({ ZEROGPT_API_KEY: 'k', MAX_TEXT_CHARS: maxChars }), provider });
    return { app, detect };
  };

  it('returns the provider result for the trimmed text', async () => {
    const { app, detect } = await setup();
    const res = await app.inject({ method: 'POST', url: '/v1/detect', payload: { text: '  Hello there.  ' } });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual(result);
    expect(detect).toHaveBeenCalledWith('Hello there.');
  });

  it('rejects a body without text', async () => {
    const { app } = await setup();
    const res = await app.inject({ method: 'POST', url: '/v1/detect', payload: {} });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe('bad_request');
  });

  it('rejects a body that is not JSON', async () => {
    const { app } = await setup();
    const res = await app.inject({
      method: 'POST',
      url: '/v1/detect',
      headers: { 'content-type': 'application/json' },
      payload: '{text:',
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe('bad_request');
  });

  it('rejects text over the limit with 413 before calling ZeroGPT', async () => {
    const { app, detect } = await setup('5');
    const res = await app.inject({ method: 'POST', url: '/v1/detect', payload: { text: 'abcdef' } });
    expect(res.statusCode).toBe(413);
    expect(res.json().error.code).toBe('too_large');
    expect(detect).not.toHaveBeenCalled();
  });
});
