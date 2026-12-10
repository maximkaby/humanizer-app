import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

/** «Получите 2 бесплатные гуманизации» — ведёт на регистрацию (этап 3). */
export function PromoCard({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <AppText variant="headline">{t('home.promoTitle')}</AppText>
          <AppText variant="caption" color={Colors.textSecondary}>
            {t('home.promoSubtitle')}
          </AppText>
        </View>
        <View style={styles.gift}>
          <Icon name="gift" size={20} color={Colors.green} />
        </View>
      </View>

      <Pressable onPress={onPress} style={({ pressed }) => [styles.action, pressed && { opacity: 0.8 }]}>
        <Icon name="person" size={18} color={Colors.accent} />
        <View style={styles.flex}>
          <AppText variant="body" style={styles.bold}>
            {t('home.promoAction')}
          </AppText>
          <AppText variant="caption" color={Colors.textSecondary}>
            {t('home.promoActionHint')}
          </AppText>
        </View>
        <View style={styles.plus}>
          <AppText variant="caption" color={Colors.accentText} style={styles.bold}>
            +2
          </AppText>
        </View>
        <Icon name="chevronRight" size={14} color={Colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#12202A',
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: '#1E3442',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  flex: { flex: 1 },
  gift: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Colors.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  action: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  bold: { fontWeight: '700' },
  plus: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
});
