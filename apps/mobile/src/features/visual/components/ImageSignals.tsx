import { StyleSheet, type ColorValue } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { GroupedList, ListRow } from '@/components/ui/grouped-list';
import type { IconName } from '@/components/ui/icon';
import { IconTile } from '@/components/ui/icon-tile';
import { Colors } from '@/constants/theme';
import { ZONE_COLORS, ZONE_SOFT_COLORS } from '@/features/detector/score';
import { useTranslation } from '@/hooks/use-translation';
import type { ImageDetectionResult } from '@/lib/ai';

type Signal = {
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

/**
 * "Signals" list: one row per check of the image detector, as ZeroGPT answered it.
 * A check missing from the result did not run, and says so instead of "No".
 */
export function ImageSignals({ result }: { result: ImageDetectionResult }) {
  const { t } = useTranslation();
  const { watermark, c2pa, classifier, sourceModel, textCheck, screenRecapture, metadata } = result;

  /** The row of a check ZeroGPT did not run (or sent broken). */
  const notChecked = (key: string, icon: IconName, title: string): Signal => ({
    key,
    icon,
    title,
    detail: t('report.image.notChecked'),
    value: t('report.image.notCheckedValue'),
    tone: 'neutral',
  });
  /** The row of a check that ran and found nothing. */
  const nothingFound = (key: string, icon: IconName, title: string, detail: string): Signal => ({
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

  const signals: Signal[] = [
    !watermark
      ? notChecked('watermark', 'watermark', watermarkTitle)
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
      ? notChecked('c2pa', 'seal', c2paTitle)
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
      ? notChecked('classifier', 'cpu', classifierTitle)
      : {
          key: 'classifier',
          icon: 'cpu',
          title: classifierTitle,
          detail: t(classifier.aiGenerated ? 'report.image.classifierAi' : 'report.image.classifierHuman'),
          value: percent(classifier.confidence),
          tone: classifier.aiGenerated ? 'ai' : 'human',
        },
    !sourceModel
      ? notChecked('source', 'sparkles', sourceTitle)
      : {
          key: 'source',
          icon: 'sparkles',
          title: sourceTitle,
          detail: sourceModel.label,
          value: percent(sourceModel.confidence),
          tone: 'ai',
        },
    !textCheck
      ? notChecked('text', 'lettering', textTitle)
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
      ? notChecked('screen', 'display', screenTitle)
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
      ? notChecked('metadata', 'camera', metadataTitle)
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
  ];

  return (
    <GroupedList>
      {signals.map((signal, index) => {
        const { color, background } = toneColors(signal.tone);
        return (
          <ListRow
            key={signal.key}
            last={index === signals.length - 1}
            leading={<IconTile icon={signal.icon} color={color} background={background} />}
            trailing={
              <AppText color={signal.tone === 'neutral' ? Colors.textSecondary : color} style={styles.value}>
                {signal.value}
              </AppText>
            }>
            <AppText style={styles.title}>{signal.title}</AppText>
            <AppText color={Colors.textSecondary} style={styles.detail}>
              {signal.detail}
            </AppText>
          </ListRow>
        );
      })}
    </GroupedList>
  );
}

function toneColors(tone: Signal['tone']): { color: ColorValue; background: ColorValue } {
  if (tone === 'neutral') return { color: Colors.textSecondary, background: Colors.surfaceRaised };
  return { color: ZONE_COLORS[tone], background: ZONE_SOFT_COLORS[tone] };
}

const styles = StyleSheet.create({
  title: { fontSize: 16, fontWeight: '500' },
  detail: { fontSize: 13 },
  value: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
