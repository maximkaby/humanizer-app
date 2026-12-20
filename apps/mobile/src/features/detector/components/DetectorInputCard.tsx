import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { CapsuleButton } from '@/components/ui/capsule-button';
import { Icon } from '@/components/ui/icon';
import { Colors, Spacing } from '@/constants/theme';
import type { ImportedPdf } from '@/hooks/usePdfImport';
import { useTranslation } from '@/hooks/use-translation';
import { formatNumber } from '@/lib/format';

import { PdfFileRow } from './PdfFileRow';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  maxChars: number;
  onPdf: () => void;
  /** A picked PDF: its row replaces the text field */
  pdf: ImportedPdf | null;
  onRemovePdf: () => void;
  onPaste: () => void;
  /** Defaults to the detector's "Text to analyze"; the Plagiarism tab passes its own */
  label?: string;
  placeholder?: string;
  /** Red text on the label's row, right side */
  error?: string;
};

/** Input block on the Text and Plagiarism tabs: label, text field, counter with clear, PDF and Paste. */
export function DetectorInputCard({
  value,
  onChangeText,
  maxChars,
  onPdf,
  pdf,
  onRemovePdf,
  onPaste,
  label,
  placeholder,
  error,
}: Props) {
  const { t } = useTranslation();
  const characters = pdf ? pdf.text.length : value.length;
  const overLimit = characters > maxChars;
  const reading = pdf?.status === 'reading';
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

      {pdf ? (
        <PdfFileRow pdf={pdf} onRemove={onRemovePdf} />
      ) : (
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
      )}

      <View style={styles.bottom}>
        <View style={styles.counter}>
          <AppText color={overLimit ? Colors.red : Colors.textSecondary} style={styles.count}>
            {t('tools.detector.chars', {
              count: formatNumber(characters),
              max: formatNumber(maxChars),
            })}
          </AppText>
          {!pdf && value.length > 0 && (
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
          <CapsuleButton variant="secondary" icon="pdf" title={t('tools.detector.pdf')} onPress={onPdf} disabled={reading} />
          <CapsuleButton variant="secondary" icon="paste" title={t('common.paste')} onPress={onPaste} disabled={reading} />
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
