import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Tool } from '@/features/tools/tools';
import { useTranslation } from '@/hooks/use-translation';

export function ToolCard({ tool }: { tool: Tool }) {
  const { t } = useTranslation();

  return (
    // Не <Link asChild>: Link выкидывает style-функцию ({ pressed }) => …, и карточка теряет вёрстку
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(tool.href)}
      style={({ pressed }) => [
        styles.card,
        tool.highlighted && { borderColor: tool.color, backgroundColor: tool.background },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.icon, { backgroundColor: tool.background }]}>
        {tool.icon.kind === 'symbol' ? (
          <Icon name={tool.icon.name} size={22} color={tool.color} />
        ) : (
          <AppText variant="headline" color={tool.color} style={styles.textIcon}>
            {tool.icon.text}
          </AppText>
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="headline">{t(tool.title)}</AppText>
          {tool.badge && (
            <View style={[styles.badge, { backgroundColor: tool.badge.color }]}>
              <AppText variant="caption" color={Colors.background} style={styles.badgeText}>
                {t(tool.badge.label)}
              </AppText>
            </View>
          )}
        </View>
        <AppText variant="caption" color={Colors.textSecondary} numberOfLines={2}>
          {t(tool.description)}
        </AppText>
      </View>

      <Icon name="chevronRight" size={14} color={Colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  pressed: { opacity: 0.8 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textIcon: { fontWeight: '800' },
  body: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
  badge: { borderRadius: Radius.sm, paddingHorizontal: 6, paddingVertical: 1 },
  badgeText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
});
