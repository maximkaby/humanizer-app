import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { CapsuleButton } from '@/components/ui/capsule-button';
import type { IconName } from '@/components/ui/icon';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

const STEP_COUNT = 5;

type Props = {
  /** 1 is the welcome step: it has no progress bar */
  step: number;
  title: string;
  subtitle: string;
  /** Shown above the title; the whole step is then centered */
  hero?: ReactNode;
  children: ReactNode;
  action: { title: string; icon?: IconName; disabled?: boolean; onPress: () => void };
};

/** Frame of every onboarding step: progress bar, title, subtitle, content and the button at the bottom. */
export function StepLayout({ step, title, subtitle, hero, children, action }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + Spacing.sm }]}>
      {step > 1 && (
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={t('onboarding.progress', { step, total: STEP_COUNT })}
          style={styles.track}>
          <View style={[styles.fill, { width: `${((step - 1) / (STEP_COUNT - 1)) * 100}%` }]} />
        </View>
      )}
      {/* Scrolls only on small iPhones; the button stays visible */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, hero != null && styles.centered]}
        alwaysBounceVertical={false}
        showsVerticalScrollIndicator={false}>
        {hero}
        <AppText variant="largeTitle" accessibilityRole="header" style={[styles.title, hero == null && styles.stepTitle]}>
          {title}
        </AppText>
        <AppText color={Colors.textSecondary} style={styles.subtitle}>
          {subtitle}
        </AppText>
        {children}
      </ScrollView>
      <CapsuleButton {...action} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: Spacing.lg, backgroundColor: Colors.background },
  track: {
    width: 96,
    height: 4,
    marginTop: Spacing.md,
    alignSelf: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.border,
    overflow: 'hidden',
  },
  fill: { height: 4, borderRadius: Radius.pill, backgroundColor: Colors.accent },
  scroll: { flex: 1 },
  content: { flexGrow: 1, paddingVertical: Spacing.lg },
  centered: { justifyContent: 'center' },
  title: { textAlign: 'center', letterSpacing: -0.4 },
  stepTitle: { fontSize: 26, lineHeight: 32 },
  subtitle: { marginTop: Spacing.xs, marginHorizontal: Spacing.sm, fontSize: 16, lineHeight: 22, textAlign: 'center' },
});
