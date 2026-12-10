import { router } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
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
      // Rows form one grouped block: rounded corners on the first and last cell only.
      // Full History redesign (search, day groups) is HUM-13.
      renderItem={({ item, index }) => (
        <View
          style={[
            styles.cell,
            index === 0 && styles.first,
            index === items.length - 1 && styles.lastCell,
          ]}>
          <HistoryRow
            item={item}
            last={index === items.length - 1}
            onPress={item.detection || item.imageDetection || item.plagiarism ? () => router.push(`/report/${item.id}`) : undefined}
          />
        </View>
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
  list: { padding: Spacing.lg },
  cell: { backgroundColor: Colors.surface, overflow: 'hidden' },
  first: { borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  lastCell: { borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  empty: { textAlign: 'center', marginTop: Spacing.xxl },
});
