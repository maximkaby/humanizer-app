import { StyleSheet } from 'react-native';

import { SegmentedControl } from '@/components/ui/segmented-control';
import { Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

export type RewriteMode = 'humanize' | 'paraphrase';

type Props = { value: RewriteMode; onChange: (mode: RewriteMode) => void };

/** Humanize / Paraphrase switch at the top of the tab. */
export function ModeSwitch({ value, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <SegmentedControl<RewriteMode>
      options={[
        { value: 'humanize', label: t('tools.humanizer.modeHumanize') },
        { value: 'paraphrase', label: t('tools.humanizer.modeParaphrase') },
      ]}
      value={value}
      onChange={onChange}
      style={styles.control}
    />
  );
}

const styles = StyleSheet.create({
  control: { marginHorizontal: Spacing.lg },
});
