import type { ImageDetectionResult } from '@/lib/ai';
import type { TranslationKey } from '@/lib/i18n';

type Translate = (key: TranslationKey, options?: Record<string, string | number>) => string;

/** The In-Depth Analysis of an image: only what the checks found, so it never disagrees with the signals list. */
export function getImageAnalysis(result: ImageDetectionResult, t: Translate): string {
  const { aiScore, verdict, watermark, c2pa, sourceModel, metadata } = result;
  const noMarks = watermark?.found === false && c2pa?.found === false;

  return [
    t(`report.analysis.image.${verdict}`, { score: aiScore }),
    watermark?.found &&
      (watermark.label
        ? t('report.analysis.image.watermark', { label: watermark.label })
        : t('report.analysis.image.watermarkUnknown')),
    c2pa?.found &&
      (c2pa.issuer
        ? t('report.analysis.image.signed', { issuer: c2pa.issuer })
        : t('report.analysis.image.signedUnknown')),
    noMarks && t('report.analysis.image.noMarks'),
    sourceModel && t('report.analysis.image.generator', { model: sourceModel.label }),
    metadata?.found && metadata.label && t('report.analysis.image.camera', { label: metadata.label }),
    metadata?.found === false && t('report.analysis.image.noCamera'),
  ]
    .filter(Boolean)
    .join(' ');
}
