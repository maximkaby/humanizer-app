import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { ListRow } from '@/components/ui/grouped-list';
import { Icon, type IconName } from '@/components/ui/icon';
import { ScoreRing } from '@/components/ui/score-ring';
import { Colors } from '@/constants/theme';
import { ZONE_COLORS, ZONE_VERDICTS, getScoreZone } from '@/features/detector/score';
import { PLAGIARISM_COLORS, getPlagiarismZone } from '@/features/plagiarism/score';
import { useTranslation } from '@/hooks/use-translation';
import { formatTime, formatTimeAgo } from '@/lib/format';
import type { TranslationKey } from '@/lib/i18n';

import type { HistoryItem, HistoryTool } from '../historySlice';

const TOOL_LABELS: Record<HistoryTool, TranslationKey> = {
  detector: 'tools.detector.scanSource',
  image: 'tools.visual.scanSource',
  humanizer: 'tools.humanizer.title',
  paraphraser: 'tools.paraphraser.title',
  plagiarism: 'tools.plagiarism.scanSource',
};

/** Icon for tools without a score */
const TOOL_ICONS: Partial<Record<HistoryTool, IconName>> = {
  humanizer: 'sparkles',
  paraphraser: 'paraphrase',
};

type Props = {
  item: HistoryItem;
  onPress?: () => void;
  last?: boolean;
  /** "17:41" instead of "3 hr ago": the list is already grouped by day */
  clockTime?: boolean;
};

/** History row: score ring (or tool icon), text preview, "17:41 · Plagiarism · 7 sources", chevron. */
export function HistoryRow({ item, onPress, last, clockTime }: Props) {
  const { t, locale } = useTranslation();

  // A plagiarism check shows its match score with its own thresholds, not the AI zones
  const ring = item.plagiarism
    ? { value: item.plagiarism.score, color: PLAGIARISM_COLORS[getPlagiarismZone(item.plagiarism.score)] }
    : item.aiScore != null
      ? { value: item.aiScore, color: ZONE_COLORS[getScoreZone(item.aiScore)] }
      : null;

  const leading = ring ? (
    <ScoreRing value={ring.value} size={40} strokeWidth={4} color={ring.color}>
      <AppText color={ring.color} style={styles.score}>
        {ring.value}
      </AppText>
    </ScoreRing>
  ) : (
    <View style={styles.iconCircle}>
      <Icon name={TOOL_ICONS[item.tool] ?? 'text'} size={18} color={Colors.accent} />
    </View>
  );

  // One short fact from the result, when there is one
  const detail = item.plagiarism
    ? item.plagiarism.sources.length > 0
      ? t('history.sources', { count: item.plagiarism.sources.length })
      : t('history.noMatches')
    : item.imageDetection?.sourceModel
      ? item.imageDetection.sourceModel.label
      : item.detection
        ? t(ZONE_VERDICTS[item.detection.verdict])
        : null;

  const meta = [
    clockTime ? formatTime(item.createdAt, locale) : formatTimeAgo(item.createdAt, t),
    t(TOOL_LABELS[item.tool]),
    detail,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <ListRow
      leading={leading}
      onPress={onPress}
      last={last}
      trailing={onPress ? <Icon name="chevronRight" size={14} color={Colors.textMuted} /> : undefined}>
      <AppText numberOfLines={1} style={styles.title}>
        {item.input.replace(/\s+/g, ' ')}
      </AppText>
      <AppText color={Colors.textSecondary} numberOfLines={1} style={styles.meta}>
        {meta}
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
