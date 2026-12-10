import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { ProButton } from '@/components/ui/pro-button';
import { Colors, Radius, Spacing, TabBarHeight } from '@/constants/theme';
import { HistoryRow } from '@/features/history/components/HistoryRow';
import { TOOLS } from '@/features/tools/tools';
import { useComingSoon } from '@/hooks/use-coming-soon';
import { useTranslation } from '@/hooks/use-translation';
import type { TranslationKey } from '@/lib/i18n';
import { useAppSelector } from '@/store/hooks';

import { PromoCard } from '../components/PromoCard';
import { ToolCard } from '../components/ToolCard';

function greetingKey(hour: number): TranslationKey {
  if (hour >= 5 && hour < 12) return 'greeting.morning';
  if (hour >= 12 && hour < 17) return 'greeting.day';
  if (hour >= 17 && hour < 23) return 'greeting.evening';
  return 'greeting.night';
}

export default function HomeScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const soon = useComingSoon();
  const recent = useAppSelector((s) => s.history.items.slice(0, 3));

  // Таб-бар и баннер «Версия для компьютера» висят поверх — оставляем под них место
  const bottomSpace = insets.bottom + TabBarHeight + 72;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <AppText variant="body" color={Colors.textSecondary}>
          {t(greetingKey(new Date().getHours()))}
        </AppText>
        <AppText variant="largeTitle">{t('home.title')}</AppText>
        <View style={styles.headerActions}>
          <ProButton onPress={soon} />
          <Link href="/settings" asChild>
            <Pressable accessibilityRole="button" accessibilityLabel="settings" style={styles.iconButton}>
              <Icon name="settings" size={18} color={Colors.textSecondary} />
            </Pressable>
          </Link>
        </View>
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.content, { paddingBottom: bottomSpace }]}
        showsVerticalScrollIndicator={false}>
        <PromoCard onPress={soon} />

        {TOOLS.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}

        <Pressable onPress={soon} style={({ pressed }) => [styles.suggest, pressed && { opacity: 0.8 }]}>
          <Icon name="lightbulb" size={18} color={Colors.orange} />
          <View style={styles.flex}>
            <AppText variant="body" style={styles.bold}>
              {t('home.suggestTitle')}
            </AppText>
            <AppText variant="caption" color={Colors.textSecondary}>
              {t('home.suggestSubtitle')}
            </AppText>
          </View>
          <Icon name="chevronRight" size={14} color={Colors.textMuted} />
        </Pressable>

        {recent.length > 0 && (
          <View style={styles.recent}>
            <View style={styles.sectionHeader}>
              <AppText variant="overline" color={Colors.textMuted}>
                {t('home.recent')}
              </AppText>
              <Link href="/history">
                <AppText variant="body" color={Colors.accent}>
                  {t('home.seeAll')}
                </AppText>
              </Link>
            </View>
            {recent.map((item) => (
              <HistoryRow key={item.id} item={item} />
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable
        onPress={soon}
        style={[styles.desktop, { bottom: insets.bottom + TabBarHeight + Spacing.md }]}>
        <Icon name="laptop" size={18} color={Colors.accent} />
        <View style={styles.flex}>
          <AppText variant="caption" style={styles.bold}>
            {t('home.desktopTitle')}
          </AppText>
          <AppText variant="caption" color={Colors.textSecondary}>
            {t('home.desktopSubtitle')}
          </AppText>
        </View>
        <Icon name="external" size={14} color={Colors.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  header: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md, gap: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.sm },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  content: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  suggest: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  recent: { gap: Spacing.sm, marginTop: Spacing.lg },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  desktop: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surfaceRaised,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
});
