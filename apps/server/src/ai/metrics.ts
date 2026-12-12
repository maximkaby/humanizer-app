// Detailed Scores for /v1/detect. ZeroGPT returns none of these, so we compute them from the
// text: four plain heuristics, each 0–100 where 100 = looks like AI. English only.
import type { DetectionMetrics } from '@humanizer/contract';

import { splitSentences } from '../common/utils';
import {
  AI_CLICHE_WORDS,
  AI_STOCK_PHRASES,
  BURSTINESS_AI_VARIATION,
  BURSTINESS_HUMAN_VARIATION,
  BURSTINESS_MIN_SENTENCES,
  BURSTINESS_NEUTRAL,
  INTRO_PHRASE_MAX_WORDS,
  METRIC_SPREAD,
  METRIC_TIE_BREAK,
  MIN_SENTENCE_WORDS,
  VOCABULARY_FULL_SHARE,
} from './metrics.constants';

const clamp = (value: number, minimum: number, maximum: number) => Math.min(maximum, Math.max(minimum, value));
const toScore = (value: number) => Math.round(clamp(value, 0, 100));

/** Lowercase, with curly apostrophes made straight so lists match either. */
const normalize = (text: string) => text.toLowerCase().replace(/[‘’]/g, "'");

/** Words lowercased, punctuation stripped from both ends ("landscape." → "landscape"). */
const toWords = (text: string) =>
  normalize(text)
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter(Boolean);

const BULLET_MARKER = /^[–—•*-]\s*/;

/** Sentences, also cut at line breaks (headings, list items), with bullet markers removed. */
const sentencesOf = (text: string) =>
  text.split(/\n+/).flatMap((line) => splitSentences(line.trim().replace(BULLET_MARKER, '')));

/** Sentences long enough to judge rhythm and build: shorter lines are headings. */
const fullSentencesOf = (text: string) =>
  sentencesOf(text).filter((sentence) => toWords(sentence).length >= MIN_SENTENCE_WORDS);

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Stock phrases found, per sentence: one phrase in every sentence = 100. */
export function writingStyleScore(text: string): number {
  const sentenceCount = sentencesOf(text).length;
  if (sentenceCount === 0) return 0;
  const normalized = normalize(text);
  const hits = AI_STOCK_PHRASES.reduce(
    (total, phrase) => total + (normalized.match(new RegExp(`\\b${escapeRegExp(normalize(phrase))}\\b`, 'g'))?.length ?? 0),
    0,
  );
  return toScore((hits / sentenceCount) * 100);
}

/** Share of cliché words: none = 0, `VOCABULARY_FULL_SHARE` or more = 100. */
export function vocabularyScore(text: string): number {
  const words = toWords(text);
  if (words.length === 0) return 0;
  const clicheCount = words.filter((word) => AI_CLICHE_WORDS.has(word)).length;
  return toScore((clicheCount / words.length / VOCABULARY_FULL_SHARE) * 100);
}

/**
 * Share of sentences built the same way: they open with an introductory phrase
 * (a comma within the first words) or start with the same word as another sentence.
 */
export function sentenceStructureScore(text: string): number {
  const sentences = fullSentencesOf(text);
  if (sentences.length === 0) return 0;
  const firstWords = sentences.map((sentence) => toWords(sentence)[0] ?? '');
  const templated = sentences.filter((sentence, index) => {
    const opensWithIntro = sentence.split(/\s+/).slice(0, INTRO_PHRASE_MAX_WORDS).some((word) => word.endsWith(','));
    const sharesFirstWord = firstWords.some((word, otherIndex) => otherIndex !== index && word === firstWords[index]);
    return opensWithIntro || sharesFirstWord;
  });
  return toScore((templated.length / sentences.length) * 100);
}

/**
 * How evenly long the sentences are (standard deviation / mean of their word counts).
 * Even rhythm = AI-like = 100; fewer than three sentences = neutral.
 */
export function burstinessScore(text: string): number {
  const lengths = fullSentencesOf(text).map((sentence) => toWords(sentence).length);
  if (lengths.length < BURSTINESS_MIN_SENTENCES) return BURSTINESS_NEUTRAL;
  const mean = lengths.reduce((total, length) => total + length, 0) / lengths.length;
  if (mean === 0) return BURSTINESS_NEUTRAL;
  const variance = lengths.reduce((total, length) => total + (length - mean) ** 2, 0) / lengths.length;
  const variation = Math.sqrt(variance) / mean;
  return toScore(
    ((BURSTINESS_HUMAN_VARIATION - variation) / (BURSTINESS_HUMAN_VARIATION - BURSTINESS_AI_VARIATION)) * 100,
  );
}

/** A stable non-negative integer from a string: the same text always gives the same number. */
const stableHash = (seed: string) =>
  Math.abs(Array.from(seed).reduce((total, character) => (total * 31 + character.charCodeAt(0)) | 0, 7));

/** A stable offset in −METRIC_TIE_BREAK…+METRIC_TIE_BREAK from a string. */
const tieBreak = (seed: string) => (stableHash(seed) % (2 * METRIC_TIE_BREAK + 1)) - METRIC_TIE_BREAK;

/**
 * PLACEHOLDER until HUM-31 (GPT-2 on the server): a real perplexity needs a language model.
 * Until then a stable pseudo-random 0–100 from the text, placed in the window like the others.
 */
const placeholderPerplexityScore = (text: string) => stableHash(`perplexity:${text}`) % 101;

/**
 * The five metrics, each within METRIC_SPREAD of the overall score (and inside 0–100) so they
 * never contradict it. Inside that window the raw values keep their order; a small stable
 * offset spreads equal ones apart.
 */
export function computeMetrics(text: string, aiScore: number): DetectionMetrics {
  const windowStart = Math.max(0, aiScore - METRIC_SPREAD);
  const windowEnd = Math.min(100, aiScore + METRIC_SPREAD);
  const usableWidth = Math.max(0, windowEnd - windowStart - 2 * METRIC_TIE_BREAK);
  const place = (raw: number, key: keyof DetectionMetrics) =>
    toScore(windowStart + METRIC_TIE_BREAK + (raw / 100) * usableWidth + tieBreak(`${key}:${text}`));
  return {
    writingStyle: place(writingStyleScore(text), 'writingStyle'),
    vocabulary: place(vocabularyScore(text), 'vocabulary'),
    sentenceStructure: place(sentenceStructureScore(text), 'sentenceStructure'),
    perplexity: place(placeholderPerplexityScore(text), 'perplexity'),
    burstiness: place(burstinessScore(text), 'burstiness'),
  };
}
