import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { GroupedList, ListRow } from '@/components/ui/grouped-list';
import { Icon } from '@/components/ui/icon';
import { IconTile } from '@/components/ui/icon-tile';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import type { PlagiarismSource } from '@/lib/ai';

const COLLAPSED_COUNT = 5;

/**
 * Matched sources, compact: title (up to 2 lines), the link cut in the middle, share and chevron.
 * Tap opens the page in-app.
 * First 5 rows; "Show all" expands the rest in place.
 */
export function SourceList({ sources }: { sources: PlagiarismSource[] }) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const canExpand = !expanded && sources.length > COLLAPSED_COUNT;
  const visible = canExpand ? sources.slice(0, COLLAPSED_COUNT) : sources;

  return (
    <GroupedList>
      {visible.map((s, i) => (
        <ListRow
          key={s.url}
          last={!canExpand && i === visible.length - 1}
          onPress={() => WebBrowser.openBrowserAsync(s.url).catch(() => {})}
          leading={<IconTile icon="link" color={Colors.blue} background={Colors.blueSoft} />}
          trailing={
            <View style={styles.trailing}>
              <AppText style={styles.percent}>{s.percent}%</AppText>
              <Icon name="chevronRight" size={14} color={Colors.textMuted} />
            </View>
          }>
          <AppText numberOfLines={2} style={styles.title}>
            {s.title}
          </AppText>
          <AppText color={Colors.textSecondary} numberOfLines={1} ellipsizeMode="middle" style={styles.meta}>
            {s.url}
          </AppText>
        </ListRow>
      ))}
      {canExpand && (
        <ListRow last onPress={() => setExpanded(true)} trailing={<Icon name="chevronRight" size={14} color={Colors.textMuted} />}>
          <AppText color={Colors.accent} style={styles.more}>
            {t('report.plagiarism.showAll', { count: sources.length })}
          </AppText>
        </ListRow>
      )}
    </GroupedList>
  );
}

const styles = StyleSheet.create({
  trailing: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  percent: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  title: { fontSize: 14, lineHeight: 19, fontWeight: '600' },
  meta: { fontSize: 13, marginTop: 2 },
  more: { fontSize: 16 },
});
