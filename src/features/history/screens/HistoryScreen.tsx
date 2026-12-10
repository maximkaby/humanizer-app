import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { ProButton } from '@/components/ui/pro-button';
import { Colors, Spacing, TabBarHeight } from '@/constants/theme';
import { useComingSoon } from '@/hooks/use-coming-soon';
import { useTranslation } from '@/hooks/use-translation';
import { useAppSelector } from '@/store/hooks';

import { HistoryRow } from '../components/HistoryRow';

// Этап 1: простой список. Поиск, фильтры и группировка по дням — на этапе 2.
export default function HistoryScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const soon = useComingSoon();
  const items = useAppSelector((s) => s.history.items);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <AppText variant="largeTitle">{t('history.title')}</AppText>
        <ProButton onPress={soon} />
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <HistoryRow item={item} />}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + TabBarHeight + Spacing.xl },
        ]}
        ListEmptyComponent={
          <AppText color={Colors.textSecondary} style={styles.empty}>
            {t('history.empty')}
          </AppText>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  list: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  empty: { textAlign: 'center', marginTop: Spacing.xxl },
});
