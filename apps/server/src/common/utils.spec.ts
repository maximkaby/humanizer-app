import { describe, expect, it } from 'vitest';

import { countWords, decodeEntities, findSentenceRanges, isUrlOnDomains, splitSentences, toNumber } from './utils';

describe('decodeEntities', () => {
  it('decodes named, decimal and hex entities and leaves unknown ones', () => {
    expect(decodeEntities('Tom &amp; Jerry &#39;s &#x27;x&#x27; &unknown;')).toBe("Tom & Jerry 's 'x' &unknown;");
  });
});

describe('toNumber', () => {
  it('reads numbers and numeric strings, anything else is 0', () => {
    expect(toNumber(12)).toBe(12);
    expect(toNumber('52')).toBe(52);
    expect(toNumber('n/a')).toBe(0);
    expect(toNumber(undefined)).toBe(0);
  });
});

describe('isUrlOnDomains', () => {
  it('matches the domain and its subdomains, not lookalikes', () => {
    expect(isUrlOnDomains('https://copycat.test/a', ['copycat.test'])).toBe(true);
    expect(isUrlOnDomains('https://spam.Copycat.test/a', ['copycat.test'])).toBe(true);
    expect(isUrlOnDomains('https://notcopycat.test/a', ['copycat.test'])).toBe(false);
  });

  it('treats an unparsable URL as a match, so it is never shown', () => {
    expect(isUrlOnDomains('not a url', [])).toBe(true);
  });
});

describe('countWords and splitSentences', () => {
  it('counts words across any whitespace', () => {
    expect(countWords('  one two\nthree ')).toBe(3);
  });

  it('splits at . ! ? followed by whitespace, keeping closing quotes', () => {
    expect(splitSentences('One. "Two!" Three?  Four')).toEqual(['One.', '"Two!"', 'Three?', 'Four']);
  });
});

describe('findSentenceRanges', () => {
  it('returns sorted, merged ranges and skips sentences not in the text', () => {
    expect(findSentenceRanges(['E f.', 'Missing.', 'A b.', 'A b. C d.'], 'A b. C d. E f.')).toEqual([
      { start: 0, end: 9 },
      { start: 10, end: 14 },
    ]);
  });

  it('matches across different whitespace and HTML entities', () => {
    expect(findSentenceRanges(['Tom &amp; Jerry ran.', 'Then they stopped.'], 'Tom &  Jerry ran.\nThen   they stopped.')).toEqual([
      { start: 0, end: 17 },
      { start: 18, end: 38 },
    ]);
  });
});
