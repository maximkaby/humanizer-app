import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { getTool } from '@/features/tools/tools';
import { useTranslation } from '@/hooks/use-translation';

import type { HistoryItem } from '../historySlice';

type Props = { item: HistoryItem; onPress?: () => void };

export function HistoryRow({ item, onPress }: Props) {
  const { t, locale } = useTranslation();
  const tool = getTool(item.tool);
  const time = new Date(item.createdAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}>
      <View style={[styles.icon, { backgroundColor: tool.background }]}>
        {tool.icon.kind === 'symbol' ? (
          <Icon name={tool.icon.name} size={16} color={tool.color} />
        ) : (
          <AppText variant="caption" color={tool.color} style={styles.textIcon}>
            {tool.icon.text}
          </AppText>
        )}
      </View>

      <View style={styles.body}>
        <AppText numberOfLines={1}>{item.input}</AppText>
        <AppText variant="caption" color={Colors.textMuted}>
          {t(tool.title)} · {time}
        </AppText>
      </View>

      {item.aiScore != null && (
        <View style={styles.badge}>
          <AppText variant="caption" color={Colors.orange} style={styles.badgeText}>
            {t('tools.detector.aiScore', { score: item.aiScore })}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  icon: { width: 36, height: 36, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  textIcon: { fontWeight: '800' },
  body: { flex: 1, gap: 2 },
  badge: {
    backgroundColor: Colors.orangeSoft,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  badgeText: { fontWeight: '700' },
});
