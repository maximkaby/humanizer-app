import { StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { ChipGroup } from '@/components/ui/chip-group';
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
      <ChipGroup
        options={READABILITY_LEVELS.map((level) => ({ value: level, label: t(`tools.humanizer.levels.${level}.title`) }))}
        value={value}
        onChange={onChange}
        accessibilityLabel={t('tools.humanizer.level')}
      />
      <AppText color={Colors.textSecondary} style={styles.hint}>
        {t(`tools.humanizer.levels.${value}.hint`)}
      </AppText>
    </>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 13, lineHeight: 18, marginTop: Spacing.sm, marginHorizontal: 20 },
});
