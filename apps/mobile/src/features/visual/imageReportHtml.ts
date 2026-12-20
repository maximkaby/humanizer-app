import { File } from 'expo-file-system';

import { ZONE_VERDICTS } from '@/features/detector/score';
import type { ImageDetectionResult, ImageInput } from '@/lib/ai';
import { formatDateTime } from '@/lib/format';
import type { TranslationKey } from '@/lib/i18n';
import { PDF_COLORS, buildReportHtml, escapeHtml, pdfHeading, pdfHero, pdfText } from '@/lib/pdf/reportPdf';

import { getImageAnalysis } from './imageAnalysis';
import { getImageSignals } from './imageSignals';

type Translate = (key: TranslationKey, options?: Record<string, string | number>) => string;

/** With every signal in the list a lower photo keeps them on the first page. */
const PHOTO_HEIGHT = { full: 176, low: 130 };
const MAX_SIGNALS_WITH_FULL_PHOTO = 5;

/** The print web view cannot open local files, so the photo goes into the HTML. Without the file there is no photo. */
async function photoBlock(image: ImageInput, height: number): Promise<string> {
  const file = new File(image.uri);
  if (!file.exists) return '';
  const type = escapeHtml(image.mimeType ?? (file.type || 'image/jpeg'));
  return `<img class="photo" style="height:${height}px" src="data:${type};base64,${await file.base64()}">`;
}

/** The image report as HTML for the PDF. */
export async function buildImageReportHtml(
  image: ImageInput,
  result: ImageDetectionResult,
  t: Translate,
  locale: string,
): Promise<string> {
  const signals = getImageSignals(result, t);
  const photoHeight = signals.length > MAX_SIGNALS_WITH_FULL_PHOTO ? PHOTO_HEIGHT.low : PHOTO_HEIGHT.full;

  const rows = signals.map(({ title, detail, value, tone }) => {
    const color = tone === 'neutral' ? '#5A6577' : PDF_COLORS[tone].text;
    return `<div class="signal"><div><b>${escapeHtml(title)}</b><br>${escapeHtml(detail)}</div><span style="color:${color}">${escapeHtml(value)}</span></div>`;
  });

  return buildReportHtml({
    locale,
    appName: t('app.name'),
    title: t('report.title'),
    date: formatDateTime(new Date(result.checkedAt), locale),
    kind: t('report.pdfKind.image'),
    footer: t('report.generatedBy', { app: t('app.name') }),
    blocks: [
      await photoBlock(image, photoHeight),
      pdfHero({
        percent: result.aiScore,
        verdict: t(ZONE_VERDICTS[result.verdict]),
        caption: t('report.aiProbability'),
        note: image.width && image.height ? `${image.width}×${image.height}` : '',
        colors: PDF_COLORS[result.verdict],
      }),
      ...(rows.length > 0 ? [pdfHeading(t('report.image.signals')), `<div class="block rows">${rows.join('')}</div>`] : []),
      pdfHeading(t('report.inDepthAnalysis')),
      pdfText([{ text: getImageAnalysis(result, t), matched: false }], ''),
    ],
  });
}
