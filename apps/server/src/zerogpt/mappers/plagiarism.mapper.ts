import type { PlagiarismResult, PlagiarismSource, TextRange } from '@humanizer/contract';

import { decodeEntities } from '../utils/html';

type NumberLike = number | string;

/** `data` of `POST /api/detect/textPlagiarism` (Copyscape behind ZeroGPT). Numbers may come as strings. */
export type ZeroGptPlagiarismData = {
  querywords: NumberLike;
  allwordsmatched: NumberLike;
  allpercentmatched: NumberLike;
  /** Sentences of the checked text found online */
  globalsentences?: string[];
  result?: {
    url: string;
    title?: string;
    wordsmatched: NumberLike;
    percentmatched: NumberLike;
  }[];
};

/**
 * Hosts never shown as sources. Empty for now: add a domain when real results show
 * scraper or spam pages. Subdomains are matched too.
 */
export const SPAM_DOMAINS: string[] = [];

const toNumber = (value: NumberLike | undefined) => (Number.isFinite(Number(value)) ? Number(value) : 0);

function isSpam(url: string, spamDomains: string[]) {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return true; // not a link we can show
  }
  return spamDomains.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

/**
 * Finds each sentence in the text, ignoring whitespace differences and entities.
 * Returns sorted ranges, overlapping ones merged; sentences not found are skipped.
 */
export function sentencesToRanges(sentences: string[], text: string): TextRange[] {
  const ranges: TextRange[] = [];
  for (const sentence of sentences) {
    const words = decodeEntities(sentence).trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    const pattern = new RegExp(words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+'));
    const match = pattern.exec(text);
    if (match) ranges.push({ start: match.index, end: match.index + match[0].length });
  }
  ranges.sort((first, second) => first.start - second.start);
  const merged: TextRange[] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
  }
  return merged;
}

export function mapPlagiarism(
  data: ZeroGptPlagiarismData,
  text: string,
  now: Date,
  spamDomains: string[] = SPAM_DOMAINS,
): PlagiarismResult {
  const sources: PlagiarismSource[] = (data.result ?? [])
    .filter((source) => !isSpam(source.url, spamDomains))
    .map((source) => ({
      title: decodeEntities(source.title?.trim() || source.url),
      url: source.url,
      matchedWords: toNumber(source.wordsmatched),
      percent: toNumber(source.percentmatched),
    }))
    .sort((first, second) => second.percent - first.percent);

  return {
    score: toNumber(data.allpercentmatched),
    totalWords: toNumber(data.querywords),
    matchedWords: toNumber(data.allwordsmatched),
    matches: sentencesToRanges(data.globalsentences ?? [], text),
    sources,
    checkedAt: now.toISOString(),
  };
}
