/** A line shorter than this share of the page's longest line ends a paragraph or is a heading. */
const FULL_LINE_SHARE = 0.6;

/** PDF text breaks at every visual line: joins wrapped lines back, so a sentence stays in one piece. */
export function joinWrappedLines(page: string): string {
  const lines = page
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const longest = Math.max(0, ...lines.map((line) => line.length));
  return lines
    .map((line, index) => {
      if (index === lines.length - 1) return line;
      const isWrappedWord = /\p{L}-$/u.test(line) && /^\p{Ll}/u.test(lines[index + 1] ?? '');
      if (isWrappedWord) return line.slice(0, -1);
      const isParagraphEnd = line.length < longest * FULL_LINE_SHARE || /[.!?:;]$/.test(line);
      return line + (isParagraphEnd ? '\n' : ' ');
    })
    .join('');
}
