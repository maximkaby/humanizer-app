import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { GlassButton } from '@/components/ui/glass-button';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

// Opened by a direct link, the window has no screen behind it
const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** Subscription window. Empty for now: the design comes with HUM-11. */
export default function PaywallScreen() {
  const { t } = useTranslation();

  return (
    <View style={styles.screen}>
      <GlassButton icon="close" label={t('paywall.close')} onPress={close} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'flex-end', padding: Spacing.lg, backgroundColor: Colors.surface },
});
