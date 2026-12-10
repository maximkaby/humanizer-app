import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { ListRow } from '@/components/ui/grouped-list';
import { Icon } from '@/components/ui/icon';
import { ScoreRing } from '@/components/ui/score-ring';
import { Colors } from '@/constants/theme';
import { ZONE_COLORS, getScoreZone } from '@/features/detector/score';
import { useTranslation } from '@/hooks/use-translation';
import { formatTimeAgo } from '@/lib/format';
import type { TranslationKey } from '@/lib/i18n';

import type { HistoryItem, HistoryTool } from '../historySlice';

const TOOL_LABELS: Record<HistoryTool, TranslationKey> = {
  detector: 'tools.detector.scanSource',
  image: 'tools.visual.scanSource',
  humanizer: 'tools.humanizer.title',
  paraphraser: 'tools.paraphraser.title',
};

type Props = { item: HistoryItem; onPress?: () => void; last?: boolean };

/** History row for a grouped list: score ring, text preview, "3 hr ago · Text", chevron. */
export function HistoryRow({ item, onPress, last }: Props) {
  const { t } = useTranslation();

  const leading =
    item.aiScore != null ? (
      <ScoreRing value={item.aiScore} size={40} strokeWidth={4} color={ZONE_COLORS[getScoreZone(item.aiScore)]}>
        <AppText color={ZONE_COLORS[getScoreZone(item.aiScore)]} style={styles.score}>
          {item.aiScore}
        </AppText>
      </ScoreRing>
    ) : (
      <View style={styles.iconCircle}>
        <Icon name="text" size={18} color={Colors.accent} />
      </View>
    );

  return (
    <ListRow
      leading={leading}
      onPress={onPress}
      last={last}
      trailing={onPress ? <Icon name="chevronRight" size={14} color={Colors.textMuted} /> : undefined}>
      <AppText numberOfLines={1} style={styles.title}>
        {item.input.replace(/\s+/g, ' ')}
      </AppText>
      <AppText color={Colors.textSecondary} style={styles.meta}>
        {formatTimeAgo(item.createdAt, t)} · {t(TOOL_LABELS[item.tool])}
      </AppText>
    </ListRow>
  );
}

const styles = StyleSheet.create({
  score: { fontSize: 11, fontWeight: '700', fontVariant: ['tabular-nums'] },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 16, fontWeight: '600' },
  meta: { fontSize: 13 },
});
