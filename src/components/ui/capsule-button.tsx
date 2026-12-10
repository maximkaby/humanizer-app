import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

type Props = {
  title: string;
  icon?: IconName;
  onPress: () => void;
  /** primary: full-width blue capsule; secondary: small grey capsule */
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  loading?: boolean;
};

export function CapsuleButton({ title, icon, onPress, variant = 'primary', disabled, loading }: Props) {
  const inactive = disabled || loading;
  const primary = variant === 'primary';
  const color = primary ? (inactive ? Colors.textMuted : Colors.accentText) : Colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        primary ? styles.primary : styles.secondary,
        primary && { backgroundColor: inactive ? Colors.track : Colors.accent },
        pressed && { opacity: 0.8 },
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
  primaryLabel: { fontSize: 17, fontWeight: '700' },
  secondaryLabel: { fontSize: 15, fontWeight: '600' },
});
