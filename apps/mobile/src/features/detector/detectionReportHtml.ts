import type { DetectionResult, DetectionSentence } from '@/lib/ai';
import { formatDateTime } from '@/lib/format';
import type { TranslationKey } from '@/lib/i18n';
import { PDF_COLORS, buildReportHtml, escapeHtml, pdfBar, pdfHeading, pdfHero, pdfText } from '@/lib/pdf/reportPdf';

import { getDetailedScores } from './detailedScores';
import { getDetectionAnalysis } from './detectionAnalysis';
import { SENTENCE_LABELS, ZONE_VERDICTS, getScoreZone } from './score';

type Translate = (key: TranslationKey, options?: Record<string, string | number>) => string;

/** A block cannot be split between pages, so a text without sentence ends is cut into parts that fit one. */
const LONG_SENTENCE_PARTS = /[\s\S]{1,500}(?:\s|$)|[\s\S]{1,500}/g;

/** The text report as HTML for the PDF. */
export function buildDetectionReportHtml(result: DetectionResult, t: Translate, locale: string): string {
  const colors = PDF_COLORS[result.verdict];
  const aiSentences = result.sentences.filter(({ label }) => label === 'ai').length;

  const overall = `<div><div class="overall"><span>${escapeHtml(t('report.overall'))}</span><span style="color:${colors.text}">${result.aiScore}%</span></div>${pdfBar(result.aiScore, colors.main, 8)}</div>`;

  const scores = getDetailedScores(result).map(({ label, score }) => {
    const { main, text } = PDF_COLORS[getScoreZone(score)];
    return `<div><div class="row"><span>${escapeHtml(t(label))}</span><span style="color:${text}">${score}%</span></div>${pdfBar(score, main, 5)}</div>`;
  });

  const toSentenceBlocks = ({ text, label, score }: DetectionSentence) => {
    const { soft, text: labelColor } = PDF_COLORS[label];
    const caption = t(SENTENCE_LABELS[label]) + (score != null ? ` · ${score}%` : '');
    return (text.match(LONG_SENTENCE_PARTS) ?? []).map(
      (part) =>
        `<div class="sentence" style="background:${soft}"><span>${escapeHtml(part.trim())}</span><b style="color:${labelColor}">${escapeHtml(caption)}</b></div>`,
    );
  };

  return buildReportHtml({
    locale,
    appName: t('app.name'),
    title: t('report.title'),
    date: formatDateTime(new Date(result.checkedAt), locale),
    kind: t('report.pdfKind.text'),
    footer: t('report.generatedBy', { app: t('app.name') }),
    blocks: [
      pdfHero({
        percent: result.aiScore,
        verdict: t(ZONE_VERDICTS[result.verdict]),
        caption: t('report.aiProbability'),
        note: t('report.wordsCount', { count: result.totalWords }),
        colors,
      }),
      overall,
      pdfHeading(t('report.detailedScores')),
      `<div class="block rows">${scores.join('')}</div>`,
      pdfHeading(t('report.sentencesSummary', { ai: aiSentences, total: result.sentences.length })),
      ...result.sentences.flatMap(toSentenceBlocks),
      pdfHeading(t('report.inDepthAnalysis')),
      pdfText([{ text: getDetectionAnalysis(result, t), matched: false }], ''),
    ],
  });
}
