import { File } from 'expo-file-system';

import { joinWrappedLines } from './joinWrappedLines';
import { removeUnprintable } from './removeUnprintable';

/** Keys of `pdf.errors` in the translations. */
export type PdfErrorCode = 'noText' | 'password' | 'tooLarge' | 'unreadable';

export class PdfError extends Error {
  constructor(readonly code: PdfErrorCode) {
    super(code);
    this.name = 'PdfError';
  }
}

const MAX_PDF_BYTES = 10_000_000;

const cloneWithOptions = globalThis.structuredClone;

/** The PDF parser passes `null` options, and Expo's structuredClone throws on them: the reading would hang. */
function allowNullCloneOptions() {
  globalThis.structuredClone = (value, options) => cloneWithOptions(value, options ?? undefined);
}

async function readPages(uri: string): Promise<string[]> {
  try {
    allowNullCloneOptions();
    // Loaded on the first import only: the PDF parser is large.
    const { extractText } = await import('unpdf');
    const data = await new File(uri).bytes();
    const { text } = await extractText({ data, verbosity: 0 }, { mergePages: false });
    return text;
  } catch (error) {
    if ((error as Error).name === 'PasswordException') throw new PdfError('password');
    console.warn('The PDF was not read', error);
    throw new PdfError('unreadable');
  }
}

/** Reads the text of a PDF on the phone: the file is not sent anywhere. */
export async function readPdf({ uri, size }: { uri: string; size?: number }): Promise<string> {
  if (size != null && size > MAX_PDF_BYTES) throw new PdfError('tooLarge');
  const pages = await readPages(uri);
  const text = pages.map(removeUnprintable).map(joinWrappedLines).filter(Boolean).join('\n');
  if (!text) throw new PdfError('noText');
  return text;
}
