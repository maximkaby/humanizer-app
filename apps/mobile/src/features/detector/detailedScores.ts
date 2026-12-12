import type { DetectionMetrics, DetectionResult } from '@/lib/ai';
import type { TranslationKey } from '@/lib/i18n';

export type MetricKey = keyof DetectionMetrics;
export type DetailedScore = { key: MetricKey; label: TranslationKey; score: number };

// Perplexity is a placeholder on the server until HUM-31 (it needs a language model).
const METRICS: { key: MetricKey; label: TranslationKey }[] = [
  { key: 'writingStyle', label: 'report.scores.writingStyle' },
  { key: 'vocabulary', label: 'report.scores.vocabulary' },
  { key: 'sentenceStructure', label: 'report.scores.sentenceStructure' },
  { key: 'perplexity', label: 'report.scores.perplexity' },
  { key: 'burstiness', label: 'report.scores.burstiness' },
];

/** The Detailed Scores rows, from the metrics our server computed (`/v1/detect`). */
export function getDetailedScores(result: DetectionResult): DetailedScore[] {
  return METRICS.map(({ key, label }) => ({ key, label, score: result.metrics[key] }));
}
