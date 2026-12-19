import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { CapsuleButton } from '@/components/ui/capsule-button';
import { Colors, Spacing } from '@/constants/theme';
import { useComingSoon } from '@/hooks/use-coming-soon';
import { useTranslation } from '@/hooks/use-translation';

import { DemoCard } from '../components/DemoCard';
import { PaywallHeader } from '../components/PaywallHeader';
import { PlanCards } from '../components/PlanCards';
import { ToolWheel } from '../components/ToolWheel';
import type { PlanId } from '../plans';

const LINKS = ['paywall.restore', 'paywall.terms', 'paywall.privacy'] as const;

// Opened by a direct link, the window has no screen behind it
const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** Subscription window. Purchases and restore come with HUM-39, the documents with HUM-41. */
export default function PaywallScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const soon = useComingSoon();
  const [plan, setPlan] = useState<PlanId>('weekly');

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <PaywallHeader onClose={close} />
      {/* Scrolls only on small iPhones; the plans and the button stay visible */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        alwaysBounceVertical={false}
        showsVerticalScrollIndicator={false}>
        <ToolWheel />
        <DemoCard />
      </ScrollView>
      <PlanCards value={plan} onChange={setPlan} />
      <CapsuleButton title={t('paywall.action')} onPress={soon} style={styles.action} />
      <AppText color={Colors.textSecondary} style={styles.cancel}>
        {t('paywall.cancelAnytime')}
      </AppText>
      <View style={styles.links}>
        {LINKS.map((link) => (
          <Pressable key={link} accessibilityRole="link" onPress={soon} style={styles.link}>
            <AppText variant="caption" color={Colors.textSecondary}>
              {t(link)}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: Spacing.lg, paddingHorizontal: Spacing.lg, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', gap: 14, paddingTop: Spacing.xs, paddingBottom: Spacing.lg },
  action: { marginTop: Spacing.md },
  cancel: { marginTop: 10, fontSize: 13, lineHeight: 18, textAlign: 'center' },
  links: { flexDirection: 'row', justifyContent: 'center' },
  link: { height: 44, justifyContent: 'center', paddingHorizontal: 10 },
});
