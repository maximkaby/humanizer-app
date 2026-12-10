import { router } from 'expo-router';
import { FlatList, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import { useAppSelector } from '@/store/hooks';

import { HistoryRow } from '../components/HistoryRow';

// Plain list. Search and filters are HUM-13.
export default function HistoryScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const items = useAppSelector((s) => s.history.items);

  return (
    <FlatList
      style={styles.screen}
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <HistoryRow
          item={item}
          onPress={item.detection ? () => router.push(`/report/${item.id}`) : undefined}
        />
      )}
      contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + Spacing.xl }]}
      ListEmptyComponent={
        <AppText color={Colors.textSecondary} style={styles.empty}>
          {t('history.empty')}
        </AppText>
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.lg, gap: Spacing.sm },
  empty: { textAlign: 'center', marginTop: Spacing.xxl },
});
