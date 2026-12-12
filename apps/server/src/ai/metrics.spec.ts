import { describe, expect, it } from 'vitest';

import detectFixture from '../../test/fixtures/zerogpt/detect.json';
import { burstinessScore, computeMetrics, sentenceStructureScore, vocabularyScore, writingStyleScore } from './metrics';

const AI_TEXT = detectFixture.body.data.input_text;

const HUMAN_TEXT =
  'My bike chain snapped halfway up the hill on Tuesday. ' +
  'I had no tools. ' +
  'A guy walking his dog stopped, looked at the mess, and said his brother runs a repair shop two streets over, which turned out to be true. ' +
  'The shop smelled like oil and old coffee. ' +
  'He fixed it in ten minutes and refused to take money, so I bought a pack of inner tubes I will probably never use just to feel less guilty about it.';

// Phrases from blader/humanizer's lists: the fixture above uses older stock phrases they leave out.
const STAGED_AI_TEXT =
  "Here's the thing: at its core, remote work is a question of trust. " +
  "Let's be honest, the office was never the point. " +
  'The future looks bright for teams that adapt. ' +
  'Let that sink in.';

// A structured post: headings and "–" bullet points on their own lines, no final periods.
const STRUCTURED_TEXT = [
  'Two Things to Know',
  'First: the state initialization function is synchronous.',
  'Use a function when the initial state needs:',
  '– Initializing complex configuration objects for the app',
  '– Reading and parsing data from local storage',
  '– Creating initial data structures for the forms',
  'Key Takeaway',
  'A small difference in syntax, but an important difference in performance!',
].join('\n');

const SCORES = [writingStyleScore, vocabularyScore, sentenceStructureScore, burstinessScore];

describe('metric functions', () => {
  it('score the AI fixture high on vocabulary, structure and burstiness', () => {
    expect(vocabularyScore(AI_TEXT)).toBeGreaterThanOrEqual(80);
    expect(sentenceStructureScore(AI_TEXT)).toBeGreaterThanOrEqual(60);
    expect(burstinessScore(AI_TEXT)).toBeGreaterThanOrEqual(60);
  });

  it('score stock phrases high on writing style', () => {
    expect(writingStyleScore(STAGED_AI_TEXT)).toBeGreaterThanOrEqual(60);
  });

  it('score a human paragraph low on every metric', () => {
    SCORES.forEach((score) => expect(score(HUMAN_TEXT)).toBeLessThanOrEqual(40));
  });

  it('never return NaN, always an integer in 0–100', () => {
    ['', 'Hello', 'one two three'].forEach((text) =>
      SCORES.forEach((score) => {
        const value = score(text);
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(100);
      }),
    );
  });

  it('give burstiness 50 when there are fewer than three sentences', () => {
    expect(burstinessScore('Line one\nLine two without periods')).toBe(50);
  });

  it('treat every line as a sentence and skip short heading lines', () => {
    const evenLines = ['Overview', 'The first line has six words.', 'The second line has six words', 'The third line has six words'];
    expect(burstinessScore(evenLines.join('\n'))).toBe(100);
    expect(sentenceStructureScore(evenLines.join('\n'))).toBe(100);
  });

  it('strip bullet markers so list items count as sentences', () => {
    expect(burstinessScore(STRUCTURED_TEXT)).toBeGreaterThanOrEqual(60);
  });

  it('match stock phrases and cliché words regardless of case and trailing punctuation', () => {
    expect(writingStyleScore('AT ITS CORE, it works.')).toBe(100);
    expect(vocabularyScore('The landscape.')).toBe(100);
  });
});

describe('computeMetrics', () => {
  it('returns the five metrics', () => {
    expect(Object.keys(computeMetrics(AI_TEXT, 79)).sort()).toEqual([
      'burstiness',
      'perplexity',
      'sentenceStructure',
      'vocabulary',
      'writingStyle',
    ]);
  });

  it('gives a placeholder perplexity that differs between texts but not between calls', () => {
    const perplexities = [AI_TEXT, HUMAN_TEXT, STRUCTURED_TEXT, STAGED_AI_TEXT].map(
      (text) => computeMetrics(text, 50).perplexity,
    );
    expect(new Set(perplexities).size).toBeGreaterThan(1);
    expect(computeMetrics(AI_TEXT, 50).perplexity).toBe(perplexities[0]);
  });

  it('keeps every metric within 8 points of the overall score and inside 0–100', () => {
    const inWindow = (aiScore: number, low: number, high: number) =>
      [AI_TEXT, HUMAN_TEXT, STRUCTURED_TEXT].forEach((text) =>
        Object.values(computeMetrics(text, aiScore)).forEach((value) => {
          expect(value).toBeGreaterThanOrEqual(low);
          expect(value).toBeLessThanOrEqual(high);
        }),
      );
    inWindow(50, 42, 58);
    inWindow(100, 92, 100);
    inWindow(0, 0, 8);
  });

  it('keeps a clearly higher raw metric higher', () => {
    const metrics = computeMetrics(AI_TEXT, 50); // raw vocabulary 100, raw writing style 0
    expect(metrics.vocabulary).toBeGreaterThan(metrics.writingStyle);
  });

  it('spreads metrics whose raw values are equal, the same way every time', () => {
    const metrics = computeMetrics(HUMAN_TEXT, 100); // raw values are all 0 or close
    expect(new Set(Object.values(metrics)).size).toBeGreaterThan(1);
    expect(computeMetrics(HUMAN_TEXT, 100)).toEqual(metrics);
  });
});
