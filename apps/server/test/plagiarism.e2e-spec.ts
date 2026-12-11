import type { PlagiarismResult } from '@humanizer/contract';
import { describe, expect, it, vi } from 'vitest';

import { createTestApp } from './create-test-app';

const result: PlagiarismResult = {
  score: 0,
  totalWords: 21,
  matchedWords: 0,
  matches: [],
  sources: [],
  checkedAt: '2026-12-11T10:00:00.000Z',
};

describe('POST /v1/plagiarism', () => {
  const setup = async () => {
    const checkPlagiarism = vi.fn(async () => result);
    const app = await createTestApp({ checkPlagiarism });
    return { app, checkPlagiarism };
  };
  const words = (count: number) => Array.from({ length: count }, (_, index) => `word${index}`).join(' ');

  it('rejects 20 words without paying for a ZeroGPT call', async () => {
    const { app, checkPlagiarism } = await setup();
    const response = await app.inject({ method: 'POST', url: '/v1/plagiarism', payload: { text: words(20) } });
    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('bad_request');
    expect(checkPlagiarism).not.toHaveBeenCalled();
  });

  it('checks 21 words', async () => {
    const { app, checkPlagiarism } = await setup();
    const response = await app.inject({ method: 'POST', url: '/v1/plagiarism', payload: { text: words(21) } });
    expect(response.statusCode).toBe(200);
    expect(checkPlagiarism).toHaveBeenCalledWith(words(21));
  });
});
