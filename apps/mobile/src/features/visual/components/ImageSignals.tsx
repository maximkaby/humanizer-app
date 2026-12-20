import { StyleSheet, type ColorValue } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { GroupedList, ListRow } from '@/components/ui/grouped-list';
import { IconTile } from '@/components/ui/icon-tile';
import { Colors } from '@/constants/theme';
import { ZONE_COLORS, ZONE_SOFT_COLORS } from '@/features/detector/score';
import { useTranslation } from '@/hooks/use-translation';
import type { ImageDetectionResult } from '@/lib/ai';

import { getImageSignals, type ImageSignalRow } from '../imageSignals';

/**
 * "Signals" list: one row per check of the image detector, as ZeroGPT answered it.
 * Checks missing from the result are not shown.
 */
export function ImageSignals({ result }: { result: ImageDetectionResult }) {
  const { t } = useTranslation();
  const signals = getImageSignals(result, t);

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

function toneColors(tone: ImageSignalRow['tone']): { color: ColorValue; background: ColorValue } {
  if (tone === 'neutral') return { color: Colors.textSecondary, background: Colors.surfaceRaised };
  return { color: ZONE_COLORS[tone], background: ZONE_SOFT_COLORS[tone] };
}

const styles = StyleSheet.create({
  title: { fontSize: 16, fontWeight: '500' },
  detail: { fontSize: 13 },
  value: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
