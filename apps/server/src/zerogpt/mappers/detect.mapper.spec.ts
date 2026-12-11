import { describe, expect, it } from 'vitest';

import fixture from '../../../test/fixtures/zerogpt/detect.json';
import { mapDetect, type ZeroGptDetectData } from './detect.mapper';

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
    expect(result.sentences.map((sentence) => sentence.label)).toEqual(['ai', 'ai', 'ai', 'human', 'ai']);
    expect(result.sentences[3]!.text).toMatch(/^My grandmother/);
    expect(result.sentences.map((sentence) => sentence.text).join(' ')).toBe(data.input_text);
  });

  it('does not invent per-sentence scores', () => {
    expect(result.sentences.every((sentence) => sentence.score === undefined)).toBe(true);
  });

  it('keeps an h sentence whole even when it has an inner period', () => {
    const text = 'I met Dr. Smith at noon today. It rained.';
    const mapped = mapDetect({ ...data, h: ['I met Dr. Smith at noon today.'], textWords: 9, aiWords: 6 }, text, now);
    expect(mapped.sentences).toEqual([
      { text: 'I met Dr. Smith at noon today.', label: 'ai' },
      { text: 'It rained.', label: 'human' },
    ]);
  });

  it('ignores h sentences that are not in the text', () => {
    const mapped = mapDetect({ ...data, h: ['Not here.'] }, 'One. Two.', now);
    expect(mapped.sentences).toEqual([
      { text: 'One.', label: 'human' },
      { text: 'Two.', label: 'human' },
    ]);
  });

  it('counts words itself when ZeroGPT leaves them out', () => {
    const mapped = mapDetect({ ...data, h: ['One two.'], textWords: undefined, aiWords: undefined }, 'One two. Three four five.', now);
    expect(mapped.totalWords).toBe(5);
    expect(mapped.aiWords).toBe(2);
  });
});
