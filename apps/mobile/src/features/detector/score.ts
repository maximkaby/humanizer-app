import type { ColorValue } from 'react-native';

import { Colors } from '@/constants/theme';
import { verdictFromScore, type DetectionLabel } from '@/lib/ai';
import type { TranslationKey } from '@/lib/i18n';

export type ScoreZone = DetectionLabel;

/** Zones: < 30% human, 30–70% shows signs of AI, ≥ 70% AI. */
export const getScoreZone = verdictFromScore;

export const ZONE_COLORS: Record<ScoreZone, ColorValue> = {
  ai: Colors.red,
  mixed: Colors.orange,
  human: Colors.green,
};

/** Translucent background for highlights (e.g. AI sentences in the text). */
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

export const SENTENCE_LABELS: Record<ScoreZone, TranslationKey> = {
  ai: 'report.sentenceLabel.ai',
  mixed: 'report.sentenceLabel.mixed',
  human: 'report.sentenceLabel.human',
};
