import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import { useAppSelector } from '@/store/hooks';

import { DetectionSummary } from '../components/DetectionSummary';

// Temporary report; the full Analysis Report screen is HUM-7.
export default function ReportScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useAppSelector((s) => s.history.items.find((i) => i.id === id));

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.xl }]}>
      {item?.detection ? (
        <DetectionSummary result={item.detection} />
      ) : (
        <AppText color={Colors.textSecondary} style={styles.empty}>
          {t('report.notFound')}
        </AppText>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg },
  empty: { textAlign: 'center', marginTop: Spacing.xxl },
});
