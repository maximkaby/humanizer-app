import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import { formatNumber } from '@/lib/format';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  maxChars: number;
  loading: boolean;
  canDetect: boolean;
  onDetect: () => void;
  onPdf: () => void;
  onPaste: () => void;
};

/** Карточка ввода на вкладке Text: заголовок со счётчиком, поле, кнопки Detect AI / PDF / Paste. */
export function DetectorInputCard({
  value,
  onChangeText,
  maxChars,
  loading,
  canDetect,
  onDetect,
  onPdf,
  onPaste,
}: Props) {
  const { t } = useTranslation();
  const overLimit = value.length > maxChars;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <AppText variant="headline">{t('tools.detector.inputTitle')}</AppText>
        <View style={styles.counter}>
          {value.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.clear')}
              onPress={() => onChangeText('')}
              hitSlop={8}>
              <Icon name="close" size={14} color={Colors.textMuted} />
            </Pressable>
          )}
          <AppText variant="caption" color={overLimit ? Colors.red : Colors.textMuted}>
            {t('tools.detector.chars', {
              count: formatNumber(value.length),
              max: formatNumber(maxChars),
            })}
          </AppText>
        </View>
      </View>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={t('tools.detector.placeholder')}
        placeholderTextColor={Colors.textMuted}
        multiline
        textAlignVertical="top"
        style={styles.input}
      />

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !canDetect, busy: loading }}
          disabled={!canDetect}
          onPress={onDetect}
          style={({ pressed }) => [
            styles.primary,
            !canDetect && styles.primaryDisabled,
            pressed && { opacity: 0.85 },
          ]}>
          {loading ? (
            <ActivityIndicator size="small" color={Colors.accentText} />
          ) : (
            <AppText variant="headline" color={canDetect ? Colors.accentText : Colors.textMuted}>
              {t('tools.detector.action')}
            </AppText>
          )}
        </Pressable>
        <SecondaryButton icon="pdf" label={t('tools.detector.pdf')} onPress={onPdf} />
        <SecondaryButton icon="paste" label={t('common.paste')} onPress={onPaste} accent />
      </View>
    </View>
  );
}

function SecondaryButton({
  icon,
  label,
  onPress,
  accent,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  accent?: boolean;
}) {
  const color = accent ? Colors.accentText : Colors.textSecondary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.secondary,
        accent && styles.secondaryAccent,
        pressed && { opacity: 0.7 },
      ]}>
      <Icon name={icon} size={14} color={color} />
      <AppText variant="body" color={color} style={styles.secondaryLabel}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  counter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  input: {
    height: 220,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    color: Colors.text,
    fontSize: 15,
    lineHeight: 21,
    padding: Spacing.md,
  },
  actions: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: Spacing.sm },
  primary: {
    minWidth: 112,
    height: 40,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryDisabled: { backgroundColor: Colors.surfaceRaised },
  secondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    height: 40,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceRaised,
  },
  secondaryAccent: { backgroundColor: Colors.accent },
  secondaryLabel: { fontWeight: '600' },
});
