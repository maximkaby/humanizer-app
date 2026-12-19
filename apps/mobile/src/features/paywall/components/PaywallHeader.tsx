import { StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { GlassButton } from '@/components/ui/glass-button';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

/** Wordmark with a "PRO" badge next to it on the left, close button on the right. */
export function PaywallHeader({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const name = t('app.name');

  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        {/* Same wordmark as on the launch screen: "Human" + "izer" in the accent color */}
        <AppText style={styles.wordmark}>
          {name.slice(0, -4)}
          <Text style={styles.wordmarkAccent}>{name.slice(-4)}</Text>
        </AppText>
        <View style={styles.pro}>
          <AppText color={Colors.surface} style={styles.proLabel}>
            {t('paywall.pro')}
          </AppText>
        </View>
      </View>
      <GlassButton icon="close" label={t('paywall.close')} onPress={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wordmark: { fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -0.8 },
  wordmarkAccent: { color: Colors.accent },
  // 24 pt high, like the capital letters of the wordmark
  pro: { paddingVertical: 3, paddingHorizontal: Spacing.sm, borderRadius: Radius.sm, backgroundColor: Colors.pro },
  proLabel: { fontSize: 15, lineHeight: 18, fontWeight: '800', letterSpacing: 0.8 },
});
