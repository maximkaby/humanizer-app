import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

import { AppText } from './app-text';

export type ChipOption<T extends string> = { value: T; label: string; count?: number };

type Props<T extends string> = {
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
};

/** Horizontally scrolling row of capsules; the selected one is filled with accent. */
export function ChipGroup<T extends string>({ options, value, onChange, accessibilityLabel }: Props<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      contentContainerStyle={styles.row}>
      {options.map((option) => {
        const selected = option.value === value;
        const color = selected ? Colors.accentText : Colors.text;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.chip,
              { backgroundColor: selected ? Colors.accent : Colors.surface },
              pressed && { opacity: 0.7 },
            ]}>
            <AppText color={color} style={styles.label}>
              {option.label}
            </AppText>
            {option.count ? (
              <AppText color={color} style={styles.count}>
                {option.count}
              </AppText>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  chip: {
    height: 36,
    borderRadius: 18,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: { fontSize: 15, fontWeight: '600' },
  count: { fontSize: 13, fontWeight: '600', opacity: 0.7, fontVariant: ['tabular-nums'] },
});
