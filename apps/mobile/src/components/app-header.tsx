import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { GlassButton } from '@/components/ui/glass-button';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

/** Tab header: app name and glass History and Settings buttons. */
export function AppHeader() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + Spacing.xs }]}>
      <AppText variant="title" style={styles.title}>
        {t('app.name')}
      </AppText>
      <View style={styles.actions}>
        <GlassButton icon="history" label={t('header.history')} onPress={() => router.push('/history')} />
        <GlassButton icon="settings" label={t('header.settings')} onPress={() => router.push('/settings')} />
      </View>
    </View>
  );
}

/** Tab layout: header on top, content below. Native tabs have no shared header. */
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
  title: { fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -0.5 },
  actions: { flexDirection: 'row', gap: Spacing.sm },
});
