import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Pill } from '@/components/ui/pill';
import { ScoreRing } from '@/components/ui/score-ring';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import type { DetectionResult } from '@/lib/ai';
import { formatDateTime } from '@/lib/format';

import { ZONE_COLORS, ZONE_SOFT_COLORS, ZONE_VERDICTS } from '../../score';

/** Report top: score ring, verdict pill, date and word count. */
export function ReportHero({ result }: { result: DetectionResult }) {
  const { t, locale } = useTranslation();
  const zone = result.verdict;

  return (
    <View style={styles.hero}>
      <ScoreRing value={result.aiScore} size={196} strokeWidth={14} color={ZONE_COLORS[zone]}>
        <AppText style={styles.score}>
          {result.aiScore}
          <AppText style={styles.percent}>%</AppText>
        </AppText>
        <AppText color={Colors.textSecondary} style={styles.caption}>
          {t('report.aiProbability')}
        </AppText>
      </ScoreRing>
      <View style={styles.pill}>
        <Pill label={t(ZONE_VERDICTS[zone])} color={ZONE_COLORS[zone]} softColor={ZONE_SOFT_COLORS[zone]} />
      </View>
      <AppText color={Colors.textSecondary} style={styles.caption}>
        {formatDateTime(new Date(result.checkedAt), locale)} · {t('report.wordsCount', { count: result.totalWords })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: Spacing.sm, paddingTop: Spacing.lg, paddingHorizontal: 20 },
  score: { fontSize: 56, lineHeight: 62, fontWeight: '800', letterSpacing: -1.5, fontVariant: ['tabular-nums'] },
  percent: { fontSize: 28, fontWeight: '800' },
  caption: { fontSize: 13, fontWeight: '500' },
  pill: { marginTop: Spacing.sm },
});
