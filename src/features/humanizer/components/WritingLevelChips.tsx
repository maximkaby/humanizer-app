import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { SectionHeader } from '@/components/ui/grouped-list';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import { READABILITY_LEVELS, type Readability } from '@/lib/ai';

type Props = { value: Readability; onChange: (level: Readability) => void };

/** WRITING LEVEL: a scrollable row of capsules and a hint for the selected level. */
export function WritingLevelChips({ value, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <SectionHeader title={t('tools.humanizer.level')} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="radiogroup"
        accessibilityLabel={t('tools.humanizer.level')}
        contentContainerStyle={styles.row}>
        {READABILITY_LEVELS.map((level) => {
          const selected = level === value;
          return (
            <Pressable
              key={level}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onChange(level)}
              style={({ pressed }) => [
                styles.chip,
                { backgroundColor: selected ? Colors.accent : Colors.surface },
                pressed && { opacity: 0.7 },
              ]}>
              <AppText color={selected ? Colors.accentText : Colors.text} style={styles.label}>
                {t(`tools.humanizer.levels.${level}.title`)}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
      <AppText color={Colors.textSecondary} style={styles.hint}>
        {t(`tools.humanizer.levels.${value}.hint`)}
      </AppText>
    </>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  chip: { height: 36, borderRadius: 18, paddingHorizontal: 14, justifyContent: 'center' },
  label: { fontSize: 15, fontWeight: '600' },
  hint: { fontSize: 13, lineHeight: 18, marginTop: Spacing.sm, marginHorizontal: 20 },
});
