import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { ChipGroup } from '@/components/ui/chip-group';
import { SectionHeader } from '@/components/ui/grouped-list';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import { formatDay, startOfDay } from '@/lib/format';
import { useAppSelector } from '@/store/hooks';

import { HistoryEmpty } from '../components/HistoryEmpty';
import { HistoryRow } from '../components/HistoryRow';
import { FILTER_LABELS, HISTORY_FILTERS, matchesFilter, type HistoryFilter } from '../historyFilter';
import type { HistoryItem } from '../historySlice';

const DAY = 86_400_000;

type Section = { key: number; data: HistoryItem[] };

/** History: tool filter chips and checks grouped by day. Search is still to come (HUM-13). */
export default function HistoryScreen() {
  const { t, locale } = useTranslation();
  const insets = useSafeAreaInsets();
  const items = useAppSelector((s) => s.history.items);
  const [filter, setFilter] = useState<HistoryFilter>('all');

  // Fixed when the screen opens, so day titles don't change between renders
  const [today] = useState(() => startOfDay(Date.now()));
  const weekCount = items.filter((i) => i.createdAt >= today - 6 * DAY).length;

  const options = useMemo(
    () =>
      HISTORY_FILTERS.map((f) => ({
        value: f,
        label: t(FILTER_LABELS[f]),
        count: items.filter((i) => matchesFilter(i, f)).length,
      })),
    [items, t],
  );

  // Newest first, one section per day
  const sections = useMemo(() => {
    const result: Section[] = [];
    const sorted = items.filter((i) => matchesFilter(i, filter)).sort((a, b) => b.createdAt - a.createdAt);
    for (const item of sorted) {
      const key = startOfDay(item.createdAt);
      const section = result[result.length - 1];
      if (section?.key === key) section.data.push(item);
      else result.push({ key, data: [item] });
    }
    return result;
  }, [items, filter]);

  const dayTitle = (key: number) =>
    key === today ? t('history.today') : key === today - DAY ? t('history.yesterday') : formatDay(key, locale);

  const empty =
    items.length === 0
      ? { title: t('history.emptyTitle'), note: t('history.empty') }
      : {
          title: t('history.emptyFilter', { tool: t(FILTER_LABELS[filter]) }),
          note: t('history.emptyFilterNote', { tool: t(FILTER_LABELS[filter]) }),
        };

  return (
    <SectionList
      style={styles.screen}
      sections={sections}
      keyExtractor={(item) => item.id}
      contentInsetAdjustmentBehavior="automatic"
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        <View>
          <AppText color={Colors.textSecondary} style={styles.summary}>
            {t('history.weekCount', { count: weekCount })}
          </AppText>
          <ChipGroup options={options} value={filter} onChange={setFilter} accessibilityLabel={t('history.filterLabel')} />
        </View>
      }
      renderSectionHeader={({ section }) => <SectionHeader title={dayTitle(section.key)} />}
      // Each day is one grouped block: rounded corners on its first and last row only
      renderItem={({ item, index, section }) => {
        const last = index === section.data.length - 1;
        const opensReport = item.detection || item.imageDetection || item.plagiarism;
        return (
          <View style={[styles.cell, index === 0 && styles.first, last && styles.lastCell]}>
            <HistoryRow
              item={item}
              last={last}
              clockTime
              onPress={opensReport ? () => router.push(`/report/${item.id}`) : undefined}
            />
          </View>
        );
      }}
      ListEmptyComponent={<HistoryEmpty title={empty.title} note={empty.note} />}
      contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xl }}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  summary: { fontSize: 13, lineHeight: 18, marginHorizontal: 20, marginBottom: 14 },
  cell: { backgroundColor: Colors.surface, overflow: 'hidden', marginHorizontal: Spacing.lg },
  first: { borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  lastCell: { borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
});
