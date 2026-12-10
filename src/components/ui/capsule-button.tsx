import { ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

type Props = {
  title: string;
  icon?: IconName;
  onPress: () => void;
  /**
   * primary: full-width blue capsule; secondary: small grey capsule;
   * surface: 44 pt white capsule with accent text, for source pickers on the grey background
   */
  variant?: 'primary' | 'secondary' | 'surface';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function CapsuleButton({ title, icon, onPress, variant = 'primary', disabled, loading, style }: Props) {
  const inactive = disabled || loading;
  const primary = variant === 'primary';
  const color = primary
    ? inactive
      ? Colors.textMuted
      : Colors.accentText
    : variant === 'surface'
      ? Colors.accent
      : Colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles[variant],
        primary && { backgroundColor: inactive ? Colors.track : Colors.accent },
        pressed && { opacity: 0.8 },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={Colors.textSecondary} />
      ) : (
        icon && <Icon name={icon} size={primary ? 18 : 15} color={color} />
      )}
      <AppText color={color} style={primary ? styles.primaryLabel : styles.secondaryLabel}>
        {title}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primary: {
    height: 54,
    borderRadius: 27,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  secondary: {
    height: 36,
    borderRadius: 18,
    paddingHorizontal: 14,
    backgroundColor: Colors.surfaceRaised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  surface: {
    height: 44,
    borderRadius: 22,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryLabel: { fontSize: 17, fontWeight: '700' },
  secondaryLabel: { fontSize: 15, fontWeight: '600' },
});
