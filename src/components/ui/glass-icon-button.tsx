import { GlassView, isGlassEffectAPIAvailable } from 'expo-glass-effect';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';

import { Icon, type IconName } from './icon';

// Проверяем один раз: на iOS < 26 стекла нет, рисуем обычный круглый фон.
const HAS_GLASS = isGlassEffectAPIAvailable();

type Props = { icon: IconName; label: string; onPress: () => void; size?: number };

/** Круглая кнопка-иконка: на iOS 26 — Liquid Glass, на старых iOS — заливка surface. */
export function GlassIconButton({ icon, label, onPress, size = 40 }: Props) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  const content = <Icon name={icon} size={size * 0.48} color={Colors.accent} />;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => pressed && !HAS_GLASS && { opacity: 0.6 }}>
      {HAS_GLASS ? (
        <GlassView isInteractive style={[styles.center, shape]}>
          {content}
        </GlassView>
      ) : (
        <View style={[styles.center, styles.fallback, shape]}>{content}</View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  fallback: { backgroundColor: Colors.surface },
});
