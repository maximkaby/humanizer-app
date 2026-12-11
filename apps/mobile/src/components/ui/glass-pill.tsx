import { GlassView, isGlassEffectAPIAvailable } from 'expo-glass-effect';
import { StyleSheet, View, type ColorValue, type StyleProp, type ViewStyle } from 'react-native';

import { Colors } from '@/constants/theme';

import { AppText } from './app-text';

const HAS_GLASS = isGlassEffectAPIAvailable();

type Props = { label: string; color: ColorValue; style?: StyleProp<ViewStyle> };

/** Verdict pill on top of a photo: glass on iOS 26, a surface capsule on older iOS. */
export function GlassPill({ label, color, style }: Props) {
  const content = (
    <>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <AppText color={color} style={styles.label}>
        {label}
      </AppText>
    </>
  );
  return HAS_GLASS ? (
    <GlassView style={[styles.pill, style]}>{content}</GlassView>
  ) : (
    <View style={[styles.pill, styles.fallback, style]}>{content}</View>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 34,
    borderRadius: 17,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    overflow: 'hidden',
  },
  fallback: { backgroundColor: Colors.surface },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontSize: 14, fontWeight: '700' },
});
