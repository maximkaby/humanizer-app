import { Host, Picker, Text } from '@expo/ui/swift-ui';
import { pickerStyle, tag } from '@expo/ui/swift-ui/modifiers';
import { StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

export type RewriteMode = 'humanize' | 'paraphrase';

type Props = { value: RewriteMode; onChange: (mode: RewriteMode) => void };

/** Native iOS segmented control: Humanize / Paraphrase. */
export function ModeSwitch({ value, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <Host matchContents={{ vertical: true }} style={styles.host}>
      <Picker<RewriteMode> selection={value} onSelectionChange={onChange} modifiers={[pickerStyle('segmented')]}>
        <Text modifiers={[tag('humanize')]}>{t('tools.humanizer.modeHumanize')}</Text>
        <Text modifiers={[tag('paraphrase')]}>{t('tools.humanizer.modeParaphrase')}</Text>
      </Picker>
    </Host>
  );
}

const styles = StyleSheet.create({
  host: { marginHorizontal: Spacing.lg },
});
