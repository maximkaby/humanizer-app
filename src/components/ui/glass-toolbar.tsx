import { GlassView, isGlassEffectAPIAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type ColorValue, type StyleProp, type ViewStyle } from 'react-native';

import { Colors } from '@/constants/theme';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

const HAS_GLASS = isGlassEffectAPIAvailable();

/** Floating glass capsule for screen actions. The caller positions it. */
export function GlassToolbar({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return HAS_GLASS ? (
    <GlassView style={[styles.bar, style]}>{children}</GlassView>
  ) : (
    <View style={[styles.bar, styles.fallback, style]}>{children}</View>
  );
}

type ButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  tint?: ColorValue;
  /** false: icon-only button, the label is read by VoiceOver */
  showLabel?: boolean;
};

export function ToolbarButton({ icon, label, onPress, tint, showLabel = true }: ButtonProps) {
  const color = tint ?? Colors.accent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, !showLabel && styles.iconOnly, pressed && { opacity: 0.6 }]}>
      <Icon name={icon} size={18} color={color} />
      {showLabel && (
        <AppText color={color} style={styles.label}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 60,
    borderRadius: 30,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  fallback: {
    backgroundColor: Colors.surface,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  button: {
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconOnly: { width: 44, paddingHorizontal: 0, justifyContent: 'center' },
  label: { fontSize: 15, fontWeight: '600' },
});
