import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabBarButton } from '@/components/tab-bar-button';
import { Colors, Radius, Spacing, TabBarHeight } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

// Свой таб-бар (expo-router/ui): плавающая «пилюля» поверх контента, как в референсе.
export default function TabsLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Tabs>
      <TabSlot />
      <TabList style={[styles.bar, { bottom: Math.max(insets.bottom - 8, Spacing.sm) }]}>
        <TabTrigger name="index" href="/" asChild>
          <TabBarButton icon="home" label={t('tabs.home')} />
        </TabTrigger>
        <TabTrigger name="solve" href="/solve" asChild>
          <TabBarButton icon="scan" label={t('tabs.solve')} />
        </TabTrigger>
        <TabTrigger name="history" href="/history" asChild>
          <TabBarButton icon="history" label={t('tabs.history')} />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.lg,
    height: TabBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
});
