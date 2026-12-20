import type { DetectionResult } from '@/lib/ai';
import type { TranslationKey } from '@/lib/i18n';

type Translate = (key: TranslationKey, options?: Record<string, string | number>) => string;

/** The In-Depth Analysis of a text, built from the verdict and the sentence labels. */
export function getDetectionAnalysis({ verdict, sentences }: DetectionResult, t: Translate): string {
  const total = sentences.length;
  const ai = sentences.filter(({ label }) => label === 'ai').length;
  const verdictText = t(`report.analysis.text.${verdict}`);

  if (total === 0) return verdictText;
  if (ai === 0) return `${verdictText} ${t('report.analysis.text.noSentences')}`;
  const sentencesKey = verdict === 'human' ? 'report.analysis.text.someSentences' : 'report.analysis.text.patterns';
  return `${verdictText} ${t(sentencesKey, { ai, total })}`;
}
