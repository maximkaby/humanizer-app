import { describe, expect, it, vi } from 'vitest';

import type { AiProvider } from '../src/ai/ai-provider';
import { createApp } from '../src/app';
import { loadConfig } from '../src/config/app-config';
import { mapPlagiarism, type ZeroGptPlagiarismData } from '../src/zerogpt/mappers/plagiarism.mapper';
import fixture from './fixtures/zerogpt/plagiarism.handmade.json';

const data = fixture.data as unknown as ZeroGptPlagiarismData;
const text =
  'Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal. ' +
  'Now we are engaged in a great civil war. We are met on a great battle-field of that war.';
const now = new Date('2026-12-11T10:00:00Z');

describe('POST /v1/plagiarism', () => {
  const setup = async () => {
    const checkPlagiarism = vi.fn(async () => mapPlagiarism(data, text, now, []));
    const app = await createApp({ config: loadConfig({ ZEROGPT_API_KEY: 'k' }), provider: { checkPlagiarism } as unknown as AiProvider });
    return { app, checkPlagiarism };
  };
  const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');

  it('rejects 20 words without paying for a ZeroGPT call', async () => {
    const { app, checkPlagiarism } = await setup();
    const res = await app.inject({ method: 'POST', url: '/v1/plagiarism', payload: { text: words(20) } });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe('bad_request');
    expect(checkPlagiarism).not.toHaveBeenCalled();
  });

  it('checks 21 words', async () => {
    const { app, checkPlagiarism } = await setup();
    const res = await app.inject({ method: 'POST', url: '/v1/plagiarism', payload: { text: words(21) } });
    expect(res.statusCode).toBe(200);
    expect(checkPlagiarism).toHaveBeenCalledWith(words(21));
  });
});
