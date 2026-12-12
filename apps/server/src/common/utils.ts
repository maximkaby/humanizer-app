// Small pure helpers shared by the server. Split into files once this grows.
import type { TextRange } from '@humanizer/contract';

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** Decodes the HTML entities ZeroGPT leaves in titles and sentences. */
export function decodeEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === '#') {
      const codePoint = code[1]?.toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : match;
    }
    return NAMED[code.toLowerCase()] ?? match;
  });
}

// Readers for another company's JSON (ZeroGPT): any field may be missing, null or of another
// type, so each one returns undefined (or an empty value) instead of throwing.

/** A finite number from a number or a numeric string; undefined for anything else. */
export function readNumber(value: unknown): number | undefined {
  if (typeof value === 'string' && !value.trim()) return undefined;
  if (typeof value !== 'number' && typeof value !== 'string') return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

/** Like `readNumber`, but 0 when there is no number. */
export const toNumber = (value: unknown) => readNumber(value) ?? 0;

export const readString = (value: unknown) => (typeof value === 'string' ? value : undefined);

/** The strings of an array; [] when it is not an array. */
export const readStrings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];

/** A plain object; {} for null, arrays and anything else. */
export const readObject = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

/** The objects of an array; [] when it is not an array. */
export const readObjects = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.filter((item) => readObject(item) === item).map(readObject) : [];

/** ZeroGPT's `[label, score]` signal pairs; undefined unless both parts are there. */
export function readLabelScore(value: unknown): { label: string; confidence: number } | undefined {
  if (!Array.isArray(value)) return undefined;
  const label = readString(value[0]);
  const confidence = readNumber(value[1]);
  return label !== undefined && confidence !== undefined ? { label, confidence } : undefined;
}

/** True when the URL's host is one of the domains or a subdomain of one; an unparsable URL counts as a match. */
export function isUrlOnDomains(url: string, domains: string[]): boolean {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return true;
  }
  return domains.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

export const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Splits plain text into sentences at . ! ? followed by whitespace. */
export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?]["'”’)\]]?)\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

/**
 * Finds each sentence in the text, ignoring whitespace differences and HTML entities.
 * Returns sorted ranges with overlapping ones merged; sentences not found are skipped.
 */
export function findSentenceRanges(sentences: string[], text: string): TextRange[] {
  return sentences
    .map((sentence) => decodeEntities(sentence).trim().split(/\s+/).filter(Boolean))
    .filter((words) => words.length > 0)
    .map((words) => new RegExp(words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+')).exec(text))
    .filter((match): match is RegExpExecArray => match !== null)
    .map((match): TextRange => ({ start: match.index, end: match.index + match[0].length }))
    .sort((first, second) => first.start - second.start)
    .reduce<TextRange[]>((merged, range) => {
      const last = merged.at(-1);
      return last && range.start <= last.end
        ? [...merged.slice(0, -1), { start: last.start, end: Math.max(last.end, range.end) }]
        : [...merged, range];
    }, []);
}
