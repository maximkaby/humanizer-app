import { StyleSheet, View, type ColorValue } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { ListRow } from './grouped-list';

type Props = { label: string; value: number; color: ColorValue; last?: boolean };

/** List row with a label, a percentage and a thin bar under them. */
export function MeterRow({ label, value, color, last }: Props) {
  const width = `${Math.max(0, Math.min(100, value))}%` as const;
  return (
    <ListRow last={last}>
      <View style={styles.top}>
        <AppText style={styles.label}>{label}</AppText>
        <AppText style={styles.value}>{value}%</AppText>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width, backgroundColor: color }]} />
      </View>
    </ListRow>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  label: { fontSize: 16 },
  value: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  track: { height: 6, borderRadius: 3, backgroundColor: Colors.track, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
});
