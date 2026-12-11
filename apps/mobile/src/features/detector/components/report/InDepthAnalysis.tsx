import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

type Props = {
  analysis?: string;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  /** Shown next to the spinner; defaults to "Analyzing the text…" */
  loadingLabel?: string;
};

/** "In-Depth Analysis" paragraph in a grouped block. Arrives after the detection. */
export function InDepthAnalysis({ analysis, loading, failed, onRetry, loadingLabel }: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.card}>
      <View style={styles.body}>
        {analysis ? (
          <AppText style={styles.text}>
            {analysis}
          </AppText>
        ) : loading ? (
          <View style={styles.status}>
            <ActivityIndicator color={Colors.accent} />
            <AppText color={Colors.textSecondary}>{loadingLabel ?? t('report.analyzing')}</AppText>
          </View>
        ) : failed ? (
          <View style={styles.status}>
            <AppText color={Colors.textMuted}>{t('report.analysisFailed')}</AppText>
            <Pressable accessibilityRole="button" onPress={onRetry} hitSlop={8}>
              <AppText variant="headline" color={Colors.accent}>
                {t('report.retry')}
              </AppText>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: 20, marginHorizontal: Spacing.lg },
  body: { padding: Spacing.lg },
  text: { fontSize: 16, lineHeight: 23, fontWeight: '400' },
  status: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
});
