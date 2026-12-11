export const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Splits plain text into sentences at . ! ? followed by whitespace. */
export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?]["'”’)\]]?)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
