import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { GlassIconButton } from '@/components/ui/glass-icon-button';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

/** Шапка вкладок: название приложения и стеклянные кнопки «История» и «Настройки». */
export function AppHeader() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + Spacing.xs }]}>
      <AppText variant="title" style={styles.title}>
        {t('app.name')}
      </AppText>
      <View style={styles.actions}>
        <GlassIconButton icon="history" label={t('header.history')} onPress={() => router.push('/history')} />
        <GlassIconButton icon="settings" label={t('header.settings')} onPress={() => router.push('/settings')} />
      </View>
    </View>
  );
}

/** Каркас вкладки: шапка сверху, содержимое под ней. Native tabs не дают общую шапку. */
export function TabScreen({ children }: { children: ReactNode }) {
  return (
    <View style={styles.screen}>
      <AppHeader />
      {children}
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
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.background,
  },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: Spacing.sm },
});
