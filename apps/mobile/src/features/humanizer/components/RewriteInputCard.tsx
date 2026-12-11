import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { CapsuleButton } from '@/components/ui/capsule-button';
import { Icon } from '@/components/ui/icon';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import { countWords, formatNumber } from '@/lib/format';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  maxChars: number;
  label: string;
  placeholder: string;
  onPaste: () => void;
};

/** Input block on the Humanize tab: label, text field, "N words · N chars" with clear, Paste. */
export function RewriteInputCard({ value, onChangeText, maxChars, label, placeholder, onPaste }: Props) {
  const { t } = useTranslation();
  const overLimit = value.length > maxChars;

  return (
    <View style={styles.card}>
      <AppText color={Colors.textSecondary} style={styles.label}>
        {label}
      </AppText>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        accessibilityLabel={label}
        multiline
        textAlignVertical="top"
        style={styles.input}
      />

      <View style={styles.bottom}>
        <View style={styles.counter}>
          <AppText color={overLimit ? Colors.red : Colors.textSecondary} style={styles.count}>
            {t('tools.humanizer.counter', {
              words: formatNumber(countWords(value)),
              chars: formatNumber(value.length),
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
        <CapsuleButton variant="secondary" icon="paste" title={t('common.paste')} onPress={onPaste} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  label: { fontSize: 13, fontWeight: '600' },
  input: { height: 176, padding: 0, color: Colors.text, fontSize: 17, lineHeight: 24 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  counter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  count: { fontSize: 13, fontVariant: ['tabular-nums'] },
});
