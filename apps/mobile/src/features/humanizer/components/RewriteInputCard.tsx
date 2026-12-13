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
  /** Shorter text is not sent; the card says how many characters are missing. */
  minChars: number;
  label: string;
  placeholder: string;
  onPaste: () => void;
};

/** Input block on the Humanize tab: label with "N words · N chars" and clear on top, text field, minimum hint and Paste below. */
export function RewriteInputCard({ value, onChangeText, maxChars, minChars, label, placeholder, onPaste }: Props) {
  const { t } = useTranslation();
  // Counted without leading and trailing whitespace, the same way the server checks the text
  const characters = value.trim().length;
  const missingChars = minChars - characters;
  const tooShort = value.length > 0 && missingChars > 0;
  const outOfLimits = tooShort || characters > maxChars;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <AppText color={Colors.textSecondary} style={styles.label}>
          {label}
        </AppText>
        <View style={styles.counter}>
          <AppText color={outOfLimits ? Colors.red : Colors.textSecondary} style={styles.count}>
            {t('tools.humanizer.counter', {
              words: formatNumber(countWords(value)),
              chars: formatNumber(characters),
            })}
          </AppText>
          {value.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.clear')}
              onPress={() => onChangeText('')}
              hitSlop={12}
              style={styles.clear}>
              <Icon name="close" size={9} color={Colors.surface} />
            </Pressable>
          )}
        </View>
      </View>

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

      <View style={styles.row}>
        <AppText color={Colors.textSecondary} style={styles.count}>
          {tooShort ? t('tools.humanizer.moreCharsNeeded', { count: formatNumber(missingChars) }) : ''}
        </AppText>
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
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  counter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  clear: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: { fontSize: 13, fontVariant: ['tabular-nums'] },
});
