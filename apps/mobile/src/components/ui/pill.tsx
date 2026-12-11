import { StyleSheet, View, type ColorValue } from 'react-native';

import { AppText } from './app-text';

type Props = { label: string; color: ColorValue; softColor: ColorValue };

/** Rounded label with a colored dot, e.g. the detector verdict. */
export function Pill({ label, color, softColor }: Props) {
  return (
    <View style={[styles.pill, { backgroundColor: softColor }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <AppText color={color} style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 32,
    borderRadius: 16,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontSize: 15, fontWeight: '700' },
});
