import { StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import type { DetectionResult, DetectionSentence } from '@/lib/ai';

const LABEL_COLORS: Record<DetectionSentence['label'], string> = {
  ai: Colors.orange,
  mixed: Colors.blue,
  human: Colors.green,
};

// Упрощённый результат на этапе 1. Полноценный экран со шкалой — на этапе 2.
export function DetectionSummary({ result }: { result: DetectionResult }) {
  const { t } = useTranslation();
  const verdict =
    result.aiScore >= 70
      ? t('tools.detector.verdictAi')
      : result.aiScore >= 30
        ? t('tools.detector.verdictMixed')
        : t('tools.detector.verdictHuman');
  const color = result.aiScore >= 70 ? Colors.orange : result.aiScore >= 30 ? Colors.blue : Colors.green;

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
              backgroundColor: s.label === 'human' ? undefined : `${LABEL_COLORS[s.label]}33`,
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
