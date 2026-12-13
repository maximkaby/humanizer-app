import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { CapsuleButton } from '@/components/ui/capsule-button';
import { Icon } from '@/components/ui/icon';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import { formatNumber } from '@/lib/format';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  maxChars: number;
  onPdf: () => void;
  onPaste: () => void;
  /** Defaults to the detector's "Text to analyze"; the Plagiarism tab passes its own */
  label?: string;
  placeholder?: string;
  /** Red text on the label's row, right side */
  error?: string;
};

/** Input block on the Text and Plagiarism tabs: label, text field, counter with clear, PDF and Paste. */
export function DetectorInputCard({ value, onChangeText, maxChars, onPdf, onPaste, label, placeholder, error }: Props) {
  const { t } = useTranslation();
  const overLimit = value.length > maxChars;
  const title = label ?? t('tools.detector.inputTitle');

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <AppText color={Colors.textSecondary} style={styles.label}>
          {title}
        </AppText>
        {error && (
          <AppText color={Colors.red} style={styles.label}>
            {error}
          </AppText>
        )}
      </View>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? t('tools.detector.placeholder')}
        placeholderTextColor={Colors.textMuted}
        accessibilityLabel={title}
        multiline
        textAlignVertical="top"
        style={styles.input}
      />

      <View style={styles.bottom}>
        <View style={styles.counter}>
          <AppText color={overLimit ? Colors.red : Colors.textSecondary} style={styles.count}>
            {t('tools.detector.chars', {
              count: formatNumber(value.length),
              max: formatNumber(maxChars),
            })}
          </AppText>
          {value.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.clear')}
              onPress={() => onChangeText('')}
              hitSlop={10}>
              <Icon name="close" size={14} color={Colors.textMuted} />
            </Pressable>
          )}
        </View>
        <View style={styles.actions}>
          <CapsuleButton variant="secondary" icon="pdf" title={t('tools.detector.pdf')} onPress={onPdf} />
          <CapsuleButton variant="secondary" icon="paste" title={t('common.paste')} onPress={onPaste} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 26,
    paddingTop: 18,
    paddingHorizontal: 18,
    paddingBottom: 14,
    gap: Spacing.md,
  },
  label: { fontSize: 13, fontWeight: '600' },
  input: { height: 190, padding: 0, color: Colors.text, fontSize: 17, lineHeight: 24 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  counter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  count: { fontSize: 13, fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', gap: Spacing.sm },
});
