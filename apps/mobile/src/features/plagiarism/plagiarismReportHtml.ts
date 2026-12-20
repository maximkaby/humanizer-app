import type { PlagiarismResult } from '@/lib/ai';
import { formatDateTime } from '@/lib/format';
import type { TranslationKey } from '@/lib/i18n';
import { PDF_COLORS, buildReportHtml, escapeHtml, pdfHeading, pdfHero, pdfText } from '@/lib/pdf/reportPdf';

import { PLAGIARISM_VERDICTS, getPlagiarismZone, type PlagiarismZone } from './score';
import { toParts } from './textParts';

type Translate = (key: TranslationKey, options?: Record<string, string | number>) => string;

const ZONE_COLORS: Record<PlagiarismZone, (typeof PDF_COLORS)[keyof typeof PDF_COLORS]> = {
  original: PDF_COLORS.human,
  partial: PDF_COLORS.mixed,
  high: PDF_COLORS.ai,
};

/** Stronger than the soft zone colors: the highlight lies on white. */
const HIGHLIGHTS: Record<PlagiarismZone, string> = { original: '#CDE9DB', partial: '#F6DFBD', high: '#F6CCD1' };

/** The plagiarism report as HTML for the PDF. */
export function buildPlagiarismReportHtml(text: string, result: PlagiarismResult, t: Translate, locale: string): string {
  const zone = getPlagiarismZone(result.score);
  const matchedCaption = t('report.plagiarism.matchedCaption', {
    matched: result.matchedWords,
    total: result.totalWords,
  });

  const stats = [
    { label: t('report.plagiarism.words'), value: result.totalWords },
    { label: t('report.plagiarism.matched'), value: result.matchedWords },
    { label: t('report.plagiarism.sources'), value: result.sources.length },
  ].map(({ label, value }) => `<div><b>${value}</b>${escapeHtml(label)}</div>`);

  const sources = result.sources.map(
    ({ title, url, percent }, index) =>
      `<div class="signal"><div><b>${index + 1}. ${escapeHtml(title)}</b><br><a href="${escapeHtml(url)}">${escapeHtml(url)}</a></div><span style="color:#0F1B2D">${percent}%</span></div>`,
  );
  const noSources = `<div class="signal"><div><b>${escapeHtml(t('report.plagiarism.noSources'))}</b><br>${escapeHtml(t('report.plagiarism.noSourcesNote'))}</div></div>`;

  return buildReportHtml({
    locale,
    appName: t('app.name'),
    title: t('report.plagiarism.title'),
    date: formatDateTime(new Date(result.checkedAt), locale),
    kind: t('report.pdfKind.plagiarism'),
    footer: t('report.generatedBy', { app: t('app.name') }),
    blocks: [
      pdfHero({
        percent: result.score,
        verdict: t(PLAGIARISM_VERDICTS[zone]),
        caption: t('report.plagiarism.matchedText'),
        note: matchedCaption,
        colors: ZONE_COLORS[zone],
      }),
      `<div class="block stats">${stats.join('')}</div>`,
      ...(result.matches.length > 0
        ? [pdfHeading(t('report.plagiarism.matchedTextHeader')), pdfText(toParts(text, result.matches), HIGHLIGHTS[zone])]
        : []),
      pdfHeading(t('report.plagiarism.sourcesHeader', { count: result.sources.length })),
      `<div class="block rows split">${sources.join('') || noSources}</div>`,
    ],
  });
}
