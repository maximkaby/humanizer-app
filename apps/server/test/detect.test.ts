import type { DetectionResult } from '@humanizer/contract';
import { describe, expect, it, vi } from 'vitest';

import { createApp } from '../src/app';
import { loadConfig } from '../src/config';
import { mapDetect, type ZeroGptDetectData } from '../src/providers/zerogpt/detect';
import type { Provider } from '../src/providers/types';
import fixture from './fixtures/zerogpt/detect.json';

const data = fixture.body.data as ZeroGptDetectData;
const now = new Date('2026-12-11T10:00:00Z');

describe('mapDetect', () => {
  const result = mapDetect(data, data.input_text!, now);

  it('takes the overall score, verdict and word counts from ZeroGPT', () => {
    expect(result.aiScore).toBe(79);
    expect(result.verdict).toBe('ai');
    expect(result.aiWords).toBe(70);
    expect(result.totalWords).toBe(89);
    expect(result.checkedAt).toBe('2026-12-11T10:00:00.000Z');
  });

  it('labels the sentences listed in h as ai and the rest as human', () => {
    expect(result.sentences.map((s) => s.label)).toEqual(['ai', 'ai', 'ai', 'human', 'ai']);
    expect(result.sentences[3]!.text).toMatch(/^My grandmother/);
    expect(result.sentences.map((s) => s.text).join(' ')).toBe(data.input_text);
  });

  it('does not invent per-sentence scores', () => {
    expect(result.sentences.every((s) => s.score === undefined)).toBe(true);
  });

  it('keeps an h sentence whole even when it has an inner period', () => {
    const text = 'I met Dr. Smith at noon today. It rained.';
    const r = mapDetect({ ...data, h: ['I met Dr. Smith at noon today.'], textWords: 9, aiWords: 6 }, text, now);
    expect(r.sentences).toEqual([
      { text: 'I met Dr. Smith at noon today.', label: 'ai' },
      { text: 'It rained.', label: 'human' },
    ]);
  });

  it('ignores h sentences that are not in the text', () => {
    const r = mapDetect({ ...data, h: ['Not here.'] }, 'One. Two.', now);
    expect(r.sentences).toEqual([
      { text: 'One.', label: 'human' },
      { text: 'Two.', label: 'human' },
    ]);
  });

  it('counts words itself when ZeroGPT leaves them out', () => {
    const r = mapDetect({ ...data, h: ['One two.'], textWords: undefined, aiWords: undefined }, 'One two. Three four five.', now);
    expect(r.totalWords).toBe(5);
    expect(r.aiWords).toBe(2);
  });
});

describe('POST /v1/detect', () => {
  const result: DetectionResult = mapDetect(data, data.input_text!, now);
  const setup = async (maxChars = '10000') => {
    const detect = vi.fn(async () => result);
    const provider = { detect } as unknown as Provider;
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
