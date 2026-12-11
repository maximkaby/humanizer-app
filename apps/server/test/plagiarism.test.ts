import { describe, expect, it, vi } from 'vitest';

import { createApp } from '../src/app';
import { loadConfig } from '../src/config';
import { mapPlagiarism, sentencesToRanges, type ZeroGptPlagiarismData } from '../src/providers/zerogpt/plagiarism';
import type { Provider } from '../src/providers/types';
import fixture from './fixtures/zerogpt/plagiarism.handmade.json';

const data = fixture.data as unknown as ZeroGptPlagiarismData;
const text =
  'Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal. ' +
  'Now we are engaged in a great civil war. We are met on a great battle-field of that war.';
const now = new Date('2026-12-11T10:00:00Z');

describe('mapPlagiarism', () => {
  const result = mapPlagiarism(data, text, now, ['copycat.test']);

  it('takes the totals from ZeroGPT', () => {
    expect(result).toMatchObject({ score: 71, totalWords: 58, matchedWords: 41, checkedAt: '2026-12-11T10:00:00.000Z' });
  });

  it('sorts sources by percent, drops spam domains and decodes titles', () => {
    expect(result.sources).toEqual([
      { title: 'Gettysburg Address & its drafts', url: 'https://www.loc.gov/gettysburg-address', matchedWords: 41, percent: 71 },
      { title: 'Gettysburg Address essay', url: 'https://example-essays.test/gettysburg', matchedWords: 11, percent: 19 },
    ]);
  });

  it('marks the matched sentences in the checked text', () => {
    expect(result.matches.map((r) => text.slice(r.start, r.end))).toEqual(data.globalsentences);
  });
});

describe('sentencesToRanges', () => {
  it('returns sorted, merged ranges and skips sentences not in the text', () => {
    const t = 'A b. C d. E f.';
    expect(sentencesToRanges(['E f.', 'Missing.', 'A b.', 'A b. C d.'], t)).toEqual([
      { start: 0, end: 9 },
      { start: 10, end: 14 },
    ]);
  });

  it('matches across different whitespace and HTML entities', () => {
    const t = 'Tom &  Jerry ran.\nThen   they stopped.';
    expect(sentencesToRanges(['Tom &amp; Jerry ran.', 'Then they stopped.'], t)).toEqual([
      { start: 0, end: 17 },
      { start: 18, end: 38 },
    ]);
  });
});

describe('POST /v1/plagiarism', () => {
  const setup = async () => {
    const checkPlagiarism = vi.fn(async () => mapPlagiarism(data, text, now, []));
    const app = await createApp({ config: loadConfig({ ZEROGPT_API_KEY: 'k' }), provider: { checkPlagiarism } as unknown as Provider });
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
