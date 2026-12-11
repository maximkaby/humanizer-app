import { describe, expect, it } from 'vitest';

import fixture from '../../../test/fixtures/zerogpt/plagiarism.handmade.json';
import { mapPlagiarism, sentencesToRanges, type ZeroGptPlagiarismData } from './plagiarism.mapper';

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
    expect(result.matches.map((range) => text.slice(range.start, range.end))).toEqual(data.globalsentences);
  });
});

describe('sentencesToRanges', () => {
  it('returns sorted, merged ranges and skips sentences not in the text', () => {
    const sample = 'A b. C d. E f.';
    expect(sentencesToRanges(['E f.', 'Missing.', 'A b.', 'A b. C d.'], sample)).toEqual([
      { start: 0, end: 9 },
      { start: 10, end: 14 },
    ]);
  });

  it('matches across different whitespace and HTML entities', () => {
    const sample = 'Tom &  Jerry ran.\nThen   they stopped.';
    expect(sentencesToRanges(['Tom &amp; Jerry ran.', 'Then they stopped.'], sample)).toEqual([
      { start: 0, end: 17 },
      { start: 18, end: 38 },
    ]);
  });
});
