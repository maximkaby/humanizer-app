import type { TextRange } from '@/lib/ai';

export type TextPart = { text: string; matched: boolean };

/** Split the text into plain and matched parts, in order. Overlapping or broken ranges are skipped. */
export function toParts(text: string, matches: TextRange[]): TextPart[] {
  const walked = [...matches]
    .sort((first, second) => first.start - second.start)
    .reduce(
      (state, { start, end }) => {
        const isBroken = start < state.cursor || end <= start || end > text.length;
        if (isBroken) return state;
        const plain = { text: text.slice(state.cursor, start), matched: false };
        return { parts: [...state.parts, plain, { text: text.slice(start, end), matched: true }], cursor: end };
      },
      { parts: [] as TextPart[], cursor: 0 },
    );
  const rest = { text: text.slice(walked.cursor), matched: false };
  return [...walked.parts, rest].filter((part) => part.text.length > 0);
}
