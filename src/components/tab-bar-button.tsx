import type { TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Colors, Radius } from '@/constants/theme';

// ref не пробрасываем: его тип в expo-router/ui не совпадает с Pressable, а нам он не нужен
type Props = Omit<TabTriggerSlotProps, 'ref'> & { icon: IconName; label: string };

/** Кнопка плавающего таб-бара. isFocused/onPress прокидывает TabTrigger (asChild). */
export function TabBarButton({ icon, label, isFocused, ...props }: Props) {
  const color = isFocused ? Colors.accent : Colors.textSecondary;
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={styles.button}>
      <View style={[styles.inner, isFocused && styles.innerFocused]}>
        <Icon name={icon} size={20} color={color} />
        <AppText variant="caption" color={color} style={styles.label}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  inner: {
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  innerFocused: { backgroundColor: Colors.accentSoft },
  label: { fontSize: 10, lineHeight: 13, fontWeight: '600' },
});
