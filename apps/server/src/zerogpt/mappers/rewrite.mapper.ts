import type { Readability, RewriteInput, TextResult } from '@humanizer/contract';

import { ApiError } from '../../common/api-error';

/** Undetectable's readability values, which ZeroGPT passes through. */
export const READABILITY_TO_ZEROGPT: Record<Readability, string> = {
  highSchool: 'High School',
  college: 'University',
  doctorate: 'Doctorate',
  journalist: 'Journalist',
  marketing: 'Marketing',
};

/** ZeroGPT's paraphraser has tones, not levels; the closest tone for each level. */
export const TONE_FOR_READABILITY: Record<Readability, string> = {
  highSchool: 'Simple',
  college: 'Standard',
  doctorate: 'Academic',
  journalist: 'Formal',
  marketing: 'Creative',
};

/** Body of `POST /api/transform/humanize`. v11sr is the strongest model for English. */
export function humanizeRequest({ text, readability }: RewriteInput) {
  return {
    string: text,
    skipRealtime: 1,
    humanizerModel: 'v11sr',
    humanizerReadability: READABILITY_TO_ZEROGPT[readability],
    humanizerPurpose: 'General Writing',
    humanizerStrength: 'Balanced',
  };
}

/** Body of `POST /api/transform/paraphrase`. */
export function paraphraseRequest({ text, readability }: RewriteInput) {
  return { string: text, skipRealtime: 1, tone: TONE_FOR_READABILITY[readability] };
}

function nonEmpty(value: unknown): TextResult {
  if (typeof value !== 'string' || !value.trim()) {
    throw new ApiError(502, 'provider_error', 'The checking service returned no text. Try again.');
  }
  return { text: value };
}

export const mapHumanize = (data: { output?: unknown }) => nonEmpty(data.output);
export const mapParaphrase = (data: { message?: unknown }) => nonEmpty(data.message);
