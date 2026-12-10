import type { DetectionResult } from '@/lib/ai';
import type { TranslationKey } from '@/lib/i18n';

export type MetricKey = 'writingStyle' | 'vocabulary' | 'sentenceStructure' | 'perplexity' | 'burstiness';
export type DetailedScore = { key: MetricKey; label: TranslationKey; score: number };
/** Ready values, e.g. saved with a history item. */
export type DetailedScoreValues = Record<MetricKey, number>;

const METRICS: { key: MetricKey; label: TranslationKey }[] = [
  { key: 'writingStyle', label: 'report.scores.writingStyle' },
  { key: 'vocabulary', label: 'report.scores.vocabulary' },
  { key: 'sentenceStructure', label: 'report.scores.sentenceStructure' },
  { key: 'perplexity', label: 'report.scores.perplexity' },
  { key: 'burstiness', label: 'report.scores.burstiness' },
];

/** Small stable offset per metric and text, so the bars are not all equal. */
function offset(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return (Math.abs(h) % 17) - 8; // -8…+8
}

/**
 * STUB until HUM-8 (local score analyzer): the values are derived from the overall
 * score. ZeroGPT does not return these metrics, so the real ones will be computed
 * on the device from the text itself. Keep the signature when replacing it.
 * `values` wins when given (mock data from the reference screenshots).
 */
export function getDetailedScores(result: DetectionResult, values?: DetailedScoreValues): DetailedScore[] {
  const seed = result.sentences.map((s) => s.text).join(' ').slice(0, 200);
  return METRICS.map(({ key, label }) => ({
    key,
    label,
    score: values?.[key] ?? Math.max(0, Math.min(100, result.aiScore + offset(key + seed))),
  }));
}
