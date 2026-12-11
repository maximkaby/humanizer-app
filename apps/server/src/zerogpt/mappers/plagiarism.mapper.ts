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

const num = (v: NumberLike | undefined) => (Number.isFinite(Number(v)) ? Number(v) : 0);

function isSpam(url: string, spam: string[]) {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return true; // not a link we can show
  }
  return spam.some((d) => host === d || host.endsWith(`.${d}`));
}

/**
 * Finds each sentence in the text, ignoring whitespace differences and entities.
 * Returns sorted ranges, overlapping ones merged; sentences not found are skipped.
 */
export function sentencesToRanges(sentences: string[], text: string): TextRange[] {
  const ranges: TextRange[] = [];
  for (const raw of sentences) {
    const words = decodeEntities(raw).trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    const pattern = new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+'));
    const m = pattern.exec(text);
    if (m) ranges.push({ start: m.index, end: m.index + m[0].length });
  }
  ranges.sort((a, b) => a.start - b.start);
  const merged: TextRange[] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r.start <= last.end) last.end = Math.max(last.end, r.end);
    else merged.push({ ...r });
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
    .filter((s) => !isSpam(s.url, spamDomains))
    .map((s) => ({
      title: decodeEntities(s.title?.trim() || s.url),
      url: s.url,
      matchedWords: num(s.wordsmatched),
      percent: num(s.percentmatched),
    }))
    .sort((a, b) => b.percent - a.percent);

  return {
    score: num(data.allpercentmatched),
    totalWords: num(data.querywords),
    matchedWords: num(data.allwordsmatched),
    matches: sentencesToRanges(data.globalsentences ?? [], text),
    sources,
    checkedAt: now.toISOString(),
  };
}
