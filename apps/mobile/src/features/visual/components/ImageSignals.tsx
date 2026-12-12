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
  /** Strong signal: tinted with the AI zone colors; otherwise neutral grey */
  tone: 'ai' | 'human' | 'neutral';
};

const percent = (n: number) => `${Math.round(n)}%`;

/** "Signals" list: the facts the image detector returned, one row each. */
export function ImageSignals({ result }: { result: ImageDetectionResult }) {
  const { t } = useTranslation();
  const { watermark, classifier, sourceModel } = result;

  const signals: Signal[] = [
    watermark
      ? {
          key: 'watermark',
          icon: 'watermark',
          title: t('report.image.watermark'),
          detail: t('report.image.watermarkFound', { label: watermark.label }),
          value: percent(watermark.confidence),
          tone: 'ai',
        }
      : {
          key: 'watermark',
          icon: 'watermark',
          title: t('report.image.watermark'),
          detail: t('report.image.watermarkNone'),
          value: t('report.image.none'),
          tone: 'neutral',
        },
    ...(classifier
      ? [
          {
            key: 'classifier',
            icon: 'cpu',
            title: t('report.image.classifier'),
            detail: t(classifier.aiGenerated ? 'report.image.classifierAi' : 'report.image.classifierHuman'),
            value: percent(classifier.confidence),
            tone: classifier.aiGenerated ? 'ai' : 'human',
          } satisfies Signal,
        ]
      : []),
    ...(sourceModel
      ? [
          {
            key: 'source',
            icon: 'sparkles',
            title: t('report.image.sourceModel'),
            detail: sourceModel.label,
            value: percent(sourceModel.confidence),
            tone: 'ai',
          } satisfies Signal,
        ]
      : []),
    {
      key: 'metadata',
      icon: 'camera',
      title: t('report.image.metadata'),
      detail: t(result.hasCameraMetadata ? 'report.image.metadataFound' : 'report.image.metadataNone'),
      value: t(result.hasCameraMetadata ? 'report.image.found' : 'report.image.none'),
      tone: result.hasCameraMetadata ? 'human' : 'neutral',
    },
    {
      key: 'c2pa',
      icon: 'seal',
      title: t('report.image.c2pa'),
      detail: t('report.image.c2paDetail'),
      value: t(result.c2pa === 'present' ? 'report.image.present' : 'report.image.absent'),
      tone: 'neutral',
    },
  ];

  return (
    <GroupedList>
      {signals.map((s, i) => {
        const { color, background } = toneColors(s.tone);
        return (
          <ListRow
            key={s.key}
            last={i === signals.length - 1}
            leading={<IconTile icon={s.icon} color={color} background={background} />}
            trailing={
              <AppText color={s.tone === 'neutral' ? Colors.textSecondary : color} style={styles.value}>
                {s.value}
              </AppText>
            }>
            <AppText style={styles.title}>{s.title}</AppText>
            <AppText color={Colors.textSecondary} style={styles.detail}>
              {s.detail}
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
