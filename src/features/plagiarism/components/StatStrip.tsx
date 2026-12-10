import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Colors, Spacing } from '@/constants/theme';
import { formatNumber } from '@/lib/format';

type Props = { items: { label: string; value: number }[] };

/** White block with a few numbers side by side, split by hairlines: Words · Matched · Sources. */
export function StatStrip({ items }: Props) {
  return (
    <View style={styles.strip}>
      {items.map((item, i) => (
        <View key={item.label} style={[styles.cell, i > 0 && styles.divider]}>
          <AppText style={styles.value}>{formatNumber(item.value)}</AppText>
          <AppText color={Colors.textSecondary} style={styles.label}>
            {item.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    marginHorizontal: Spacing.lg,
    paddingVertical: 14,
  },
  cell: { flex: 1, alignItems: 'center', gap: 2 },
  divider: { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: Colors.separator },
  value: { fontSize: 22, lineHeight: 28, fontWeight: '800', fontVariant: ['tabular-nums'] },
  label: { fontSize: 13, fontWeight: '500' },
});
