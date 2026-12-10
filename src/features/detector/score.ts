import type { ColorValue } from 'react-native';

import { Colors } from '@/constants/theme';
import type { TranslationKey } from '@/lib/i18n';

export type ScoreZone = 'ai' | 'mixed' | 'human';

/** Зоны: < 30% — человек, 30–70% — есть признаки ИИ, ≥ 70% — ИИ. */
export function getScoreZone(score: number): ScoreZone {
  if (score >= 70) return 'ai';
  if (score >= 30) return 'mixed';
  return 'human';
}

export const ZONE_COLORS: Record<ScoreZone, ColorValue> = {
  ai: Colors.red,
  mixed: Colors.orange,
  human: Colors.green,
};

/** Полупрозрачный фон для подсветки (например, ИИ-предложений в тексте). */
export const ZONE_SOFT_COLORS: Record<ScoreZone, ColorValue> = {
  ai: Colors.redSoft,
  mixed: Colors.orangeSoft,
  human: Colors.greenSoft,
};

export const ZONE_VERDICTS: Record<ScoreZone, TranslationKey> = {
  ai: 'tools.detector.verdictAi',
  mixed: 'tools.detector.verdictMixed',
  human: 'tools.detector.verdictHuman',
};
