import type { DetectionLabel } from './types';

/** Zones: < 30% human, 30–70% shows signs of AI, ≥ 70% AI. */
export function verdictFromScore(score: number): DetectionLabel {
  if (score >= 70) return 'ai';
  if (score >= 30) return 'mixed';
  return 'human';
}
