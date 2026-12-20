const UNPRINTABLE = /\p{Co}|(?!\s)\p{Cc}/gu;

/** Removes icon-font and control characters, common in text from a PDF: they show as black boxes. */
export function removeUnprintable(text: string): string {
  return text.replace(UNPRINTABLE, '');
}
