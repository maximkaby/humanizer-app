import * as Clipboard from 'expo-clipboard';
import { Alert, Pressable, StyleSheet, TextInput, View, type ColorValue } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  maxWords: number;
  editable?: boolean;
};

/** Большое поле ввода с кнопками «микрофон / скан / загрузить / вставить» и счётчиком слов. */
export function TextInputCard({ value, onChangeText, placeholder, maxWords, editable = true }: Props) {
  const { t } = useTranslation();
  const words = countWords(value);
  const overLimit = words > maxWords;

  const showSoon = () => Alert.alert(t('common.soon'), t('common.soonMessage'));
  const paste = async () => {
    const text = await Clipboard.getStringAsync();
    if (text) onChangeText(value ? `${value}\n${text}` : text);
  };

  return (
    <View style={styles.card}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        multiline
        editable={editable}
        textAlignVertical="top"
        style={styles.input}
      />

      <View style={styles.footer}>
        <AppText variant="caption" color={overLimit ? Colors.red : Colors.textMuted}>
          {t('common.words', { count: words, max: maxWords })}
        </AppText>

        <View style={styles.actions}>
          {value.length > 0 && (
            <ActionButton icon="close" label={t('common.clear')} onPress={() => onChangeText('')} iconOnly />
          )}
          <ActionButton icon="mic" label="mic" onPress={showSoon} iconOnly tint={Colors.accent} />
          <ActionButton icon="docScan" label="scan" onPress={showSoon} iconOnly />
          <ActionButton icon="upload" label={t('common.upload')} onPress={showSoon} />
          <ActionButton icon="paste" label={t('common.paste')} onPress={paste} />
        </View>
      </View>
    </View>
  );
}

function ActionButton({
  icon,
  label,
  onPress,
  iconOnly,
  tint = Colors.textSecondary,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  iconOnly?: boolean;
  tint?: ColorValue;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.action, iconOnly && styles.actionIcon, pressed && { opacity: 0.6 }]}>
      <Icon name={icon} size={14} color={tint} />
      {!iconOnly && (
        <AppText variant="caption" color={Colors.textSecondary}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  input: {
    minHeight: 220,
    color: Colors.text,
    fontSize: 16,
    lineHeight: 22,
    padding: 0,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  actions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceRaised,
  },
  actionIcon: { paddingHorizontal: 7 },
});
