import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { ZONE_COLORS, getScoreZone } from '@/features/detector/score';
import { useTranslation } from '@/hooks/use-translation';
import { formatTimeAgo } from '@/lib/format';
import type { TranslationKey } from '@/lib/i18n';

import type { HistoryItem, HistoryTool } from '../historySlice';

const TOOL_LABELS: Record<HistoryTool, TranslationKey> = {
  detector: 'tools.detector.scanSource',
  humanizer: 'tools.humanizer.title',
  paraphraser: 'tools.paraphraser.title',
};

type Props = { item: HistoryItem; onPress?: () => void };

/** Строка истории: цветная полоска по оценке, начало текста, «3 ч назад · Текст», процент. */
export function HistoryRow({ item, onPress }: Props) {
  const { t } = useTranslation();
  const color = item.aiScore != null ? ZONE_COLORS[getScoreZone(item.aiScore)] : Colors.accent;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}>
      <View style={[styles.bar, { backgroundColor: color }]} />

      <View style={styles.body}>
        <AppText numberOfLines={1} style={styles.title}>
          {item.input}
        </AppText>
        <AppText variant="caption" color={Colors.textMuted}>
          {formatTimeAgo(item.createdAt, t)} · {t(TOOL_LABELS[item.tool])}
        </AppText>
      </View>

      {item.aiScore != null && (
        <AppText variant="headline" color={color}>
          {item.aiScore}%
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingRight: Spacing.lg,
    paddingLeft: Spacing.md,
  },
  bar: { width: 3, alignSelf: 'stretch', borderRadius: 2 },
  body: { flex: 1, gap: 2 },
  title: { fontWeight: '600' },
});
