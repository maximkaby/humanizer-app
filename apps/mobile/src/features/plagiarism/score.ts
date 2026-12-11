import type { ColorValue } from 'react-native';

import { Colors } from '@/constants/theme';
import type { TranslationKey } from '@/lib/i18n';

/**
 * Plagiarism zones. Lower than the AI thresholds: a few matched phrases are normal,
 * a fifth of the text found elsewhere already needs a look.
 */
export type PlagiarismZone = 'original' | 'partial' | 'high';

export function getPlagiarismZone(score: number): PlagiarismZone {
  if (score >= 40) return 'high';
  if (score >= 10) return 'partial';
  return 'original';
}

export const PLAGIARISM_COLORS: Record<PlagiarismZone, ColorValue> = {
  original: Colors.green,
  partial: Colors.orange,
  high: Colors.red,
};

export const PLAGIARISM_SOFT_COLORS: Record<PlagiarismZone, ColorValue> = {
  original: Colors.greenSoft,
  partial: Colors.orangeSoft,
  high: Colors.redSoft,
};

export const PLAGIARISM_VERDICTS: Record<PlagiarismZone, TranslationKey> = {
  original: 'report.plagiarism.verdictOriginal',
  partial: 'report.plagiarism.verdictPartial',
  high: 'report.plagiarism.verdictHigh',
};
