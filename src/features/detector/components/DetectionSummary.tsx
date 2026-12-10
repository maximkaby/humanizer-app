import { StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import type { DetectionResult } from '@/lib/ai';

import { ZONE_COLORS, ZONE_SOFT_COLORS, ZONE_VERDICTS, getScoreZone } from '../score';

// Упрощённый результат. Полноценный экран Analysis Report — HUM-7.
export function DetectionSummary({ result }: { result: DetectionResult }) {
  const { t } = useTranslation();
  const zone = getScoreZone(result.aiScore);
  const verdict = t(ZONE_VERDICTS[zone]);
  const color = ZONE_COLORS[zone];

  return (
    <View style={styles.card}>
      <View style={styles.scoreRow}>
        <AppText style={styles.score} color={color}>
          {result.aiScore}%
        </AppText>
        <AppText variant="headline" color={color}>
          {verdict}
        </AppText>
      </View>

      <Text style={styles.text}>
        {result.sentences.map((s, i) => (
          <Text
            key={i}
            style={{
              color: Colors.text,
              backgroundColor: s.label === 'human' ? undefined : ZONE_SOFT_COLORS[s.label],
            }}>
            {s.text}{' '}
          </Text>
        ))}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  scoreRow: { alignItems: 'center', gap: Spacing.xs },
  score: { fontSize: 48, lineHeight: 56, fontWeight: '800' },
  text: { fontSize: 15, lineHeight: 24 },
});
