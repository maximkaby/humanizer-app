import type { IconName } from '@/components/ui/icon';
import type { ImageDetectionResult } from '@/lib/ai';
import type { TranslationKey } from '@/lib/i18n';

type Translate = (key: TranslationKey, options?: Record<string, string | number>) => string;

export type ImageSignalRow = {
  key: string;
  icon: IconName;
  title: string;
  detail: string;
  value: string;
  /** ai: a sign of AI (red); human: a sign of a real photo (green); neutral: found nothing or not checked */
  tone: 'ai' | 'human' | 'neutral';
};

/** C2PA signers that only sign generated images: their signature is a sign of AI. */
const AI_SIGNERS = /openai|midjourney|stability|black forest|firefly/i;

const percent = (value: number) => `${Math.round(value)}%`;

/** One row per check of the image detector, as ZeroGPT answered it. Checks missing from the result get no row. */
export function getImageSignals(result: ImageDetectionResult, t: Translate): ImageSignalRow[] {
  const { watermark, c2pa, classifier, sourceModel, textCheck, screenRecapture, metadata } = result;

  /** The row of a check that ran and found nothing. */
  const nothingFound = (key: string, icon: IconName, title: string, detail: string): ImageSignalRow => ({
    key,
    icon,
    title,
    detail,
    value: t('report.image.no'),
    tone: 'neutral',
  });

  const watermarkTitle = t('report.image.watermark');
  const c2paTitle = t('report.image.c2pa');
  const classifierTitle = t('report.image.classifier');
  const sourceTitle = t('report.image.sourceModel');
  const textTitle = t('report.image.textCheck');
  const screenTitle = t('report.image.screen');
  const metadataTitle = t('report.image.metadata');

  // A check ZeroGPT sent nothing for (did not run, or sent it broken) gets no row.
  return [
    !watermark
      ? null
      : watermark.found
        ? {
            key: 'watermark',
            icon: 'watermark',
            title: watermarkTitle,
            detail: watermark.label ?? '',
            value: watermark.confidence !== undefined ? percent(watermark.confidence) : t('report.image.yes'),
            tone: 'ai',
          }
        : nothingFound('watermark', 'watermark', watermarkTitle, t('report.image.watermarkNone')),
    !c2pa
      ? null
      : c2pa.found
        ? {
            key: 'c2pa',
            icon: 'seal',
            title: c2paTitle,
            detail: c2pa.issuer
              ? t('report.image.c2paSigned', { issuer: c2pa.issuer })
              : t('report.image.c2paSignedUnknown'),
            value: t('report.image.yes'),
            tone: c2pa.issuer && AI_SIGNERS.test(c2pa.issuer) ? 'ai' : 'neutral',
          }
        : nothingFound('c2pa', 'seal', c2paTitle, t('report.image.c2paNone')),
    !classifier
      ? null
      : {
          key: 'classifier',
          icon: 'cpu',
          title: classifierTitle,
          detail: t(classifier.aiGenerated ? 'report.image.classifierAi' : 'report.image.classifierHuman'),
          value: percent(classifier.confidence),
          tone: classifier.aiGenerated ? 'ai' : 'human',
        },
    !sourceModel
      ? null
      : {
          key: 'source',
          icon: 'sparkles',
          title: sourceTitle,
          detail: sourceModel.label,
          value: percent(sourceModel.confidence),
          tone: 'ai',
        },
    !textCheck
      ? null
      : textCheck.aiDetected
        ? {
            key: 'text',
            icon: 'lettering',
            title: textTitle,
            detail: t('report.image.textCheckAi'),
            value: percent(textCheck.confidence),
            tone: 'ai',
          }
        : nothingFound('text', 'lettering', textTitle, t('report.image.textCheckNone')),
    !screenRecapture
      ? null
      : screenRecapture.detected
        ? {
            key: 'screen',
            icon: 'display',
            title: screenTitle,
            detail: t('report.image.screenDetected'),
            value: t('report.image.yes'),
            tone: 'neutral',
          }
        : nothingFound('screen', 'display', screenTitle, t('report.image.screenNone')),
    // We have not seen what ZeroGPT writes for a real camera yet, so a found label stays neutral.
    !metadata
      ? null
      : metadata.found
        ? {
            key: 'metadata',
            icon: 'camera',
            title: metadataTitle,
            detail: metadata.label ?? '',
            value: t('report.image.yes'),
            tone: 'neutral',
          }
        : nothingFound('metadata', 'camera', metadataTitle, t('report.image.metadataNone')),
  ].filter((signal): signal is ImageSignalRow => signal !== null);
}
