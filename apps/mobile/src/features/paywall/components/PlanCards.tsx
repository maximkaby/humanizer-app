import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

import { PLANS, type PlanId } from '../plans';

type Props = { value: PlanId; onChange: (plan: PlanId) => void };

/** Two plans side by side; the selected one has an accent border, a tint and a check. */
export function PlanCards({ value, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {PLANS.map((plan) => {
        const selected = plan.id === value;
        return (
          <Pressable
            key={plan.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(plan.id)}
            style={[styles.card, selected && styles.cardSelected]}>
            {selected && <View style={styles.tint} />}
            {plan.bestValue && (
              <View style={styles.badge}>
                <AppText color={Colors.surface} style={styles.badgeLabel}>
                  {t('paywall.bestValue')}
                </AppText>
              </View>
            )}
            <View style={styles.top}>
              <AppText style={styles.title}>{t(plan.title)}</AppText>
              <View style={[styles.mark, selected && styles.markSelected]}>
                {selected && <Icon name="check" size={12} color={Colors.accentText} />}
              </View>
            </View>
            <AppText style={styles.price}>{plan.price}</AppText>
            <AppText style={styles.period}>{t(plan.period)}</AppText>
            <AppText color={Colors.textSecondary} style={styles.note}>
              {t(plan.note, { price: plan.notePrice })}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  card: {
    flex: 1,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderColor: Colors.surface,
    borderRadius: 24,
    backgroundColor: Colors.surface,
  },
  cardSelected: { borderColor: Colors.accent },
  tint: { ...StyleSheet.absoluteFill, borderRadius: 22, backgroundColor: Colors.accentSoft },
  badge: {
    position: 'absolute',
    top: -13,
    left: 14,
    height: 22,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: Radius.pill,
    backgroundColor: Colors.pro,
  },
  badgeLabel: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { lineHeight: 22, fontWeight: '600' },
  mark: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.textSecondary,
    borderRadius: Radius.pill,
  },
  markSelected: { borderColor: Colors.accent, backgroundColor: Colors.accent },
  price: {
    marginTop: Spacing.sm,
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
  },
  period: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  note: { fontSize: 13, lineHeight: 18 },
});
