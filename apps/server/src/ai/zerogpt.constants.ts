import type { Purpose, Strength, Tone } from '@humanizer/contract';

/** ZeroGPT Business API paths (checked against live calls on 2026-12-11). */
export const ZEROGPT_PATHS = {
  detect: '/api/detect/detectText',
  humanize: '/api/transform/humanize',
  paraphrase: '/api/transform/paraphrase',
  plagiarism: '/api/detect/textPlagiarism',
  image: '/api/image/aiImageDetect',
} as const;

export const ZEROGPT_TIMEOUTS = {
  default: 30_000,
  /** Usually ~4 s, but one call on 2026-12-11 took over 30 s. */
  image: 60_000,
  /** Rewriting 10k characters takes much longer than the ~6 s seen for 89 words. */
  rewrite: 60_000,
  /** Copyscape behind ZeroGPT: 37 s with matches; upstream failures arrive after ~58 s. */
  plagiarism: 90_000,
} as const;

/** Undetectable's readability values, which ZeroGPT passes through. */
export const READABILITY_TO_ZEROGPT = {
  highSchool: 'High School',
  university: 'University',
  doctorate: 'Doctorate',
  journalist: 'Journalist',
  marketing: 'Marketing',
} as const;

export const PURPOSE_TO_ZEROGPT = {
  generalWriting: 'General Writing',
  essay: 'Essay',
  article: 'Article',
  marketingMaterial: 'Marketing Material',
} as const satisfies Record<Purpose, string>;

export const STRENGTH_TO_ZEROGPT = {
  quality: 'Quality',
  balanced: 'Balanced',
  moreHuman: 'More Human',
} as const satisfies Record<Strength, string>;

export const TONE_TO_ZEROGPT = {
  standard: 'Standard',
  academic: 'Academic',
  fluent: 'Fluent',
  formal: 'Formal',
  simple: 'Simple',
  creative: 'Creative',
  engineer: 'Engineer',
  doctor: 'Doctor',
  lawyer: 'Lawyer',
  teenager: 'Teenager',
} as const satisfies Record<Tone, string>;
