import { router } from 'expo-router';
import { useMemo } from 'react';

import { GroupedList, SectionHeader } from '@/components/ui/grouped-list';
import { useTranslation } from '@/hooks/use-translation';
import { useAppSelector } from '@/store/hooks';

import type { HistoryTool } from '../historySlice';
import { HistoryRow } from './HistoryRow';

type Props = { tool: HistoryTool; limit?: number };

/** "Recent" section on a tab: the latest checks of one tool, "See all" opens History. */
export function RecentChecks({ tool, limit = 5 }: Props) {
  const { t } = useTranslation();
  const history = useAppSelector((s) => s.history.items);
  const recent = useMemo(() => history.filter((i) => i.tool === tool).slice(0, limit), [history, tool, limit]);

  if (recent.length === 0) return null;

  return (
    <>
      <SectionHeader
        title={t('tools.detector.recentScans')}
        action={{ label: t('common.seeAll'), onPress: () => router.push('/history') }}
      />
      <GroupedList>
        {recent.map((item, i) => (
          <HistoryRow
            key={item.id}
            item={item}
            last={i === recent.length - 1}
            onPress={() => router.push(`/report/${item.id}`)}
          />
        ))}
      </GroupedList>
    </>
  );
}
