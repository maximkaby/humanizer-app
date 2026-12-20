import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { LoadingBar } from '@/components/ui/loading-bar';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { ImportedPdf } from '@/hooks/usePdfImport';
import { useTranslation } from '@/hooks/use-translation';

type Props = { pdf: ImportedPdf; onRemove: () => void };

/** The picked PDF in place of the text field: name, how much text was read or why it was not, remove. */
export function PdfFileRow({ pdf, onRemove }: Props) {
  const { t } = useTranslation();
  const failed = pdf.status === 'failed';

  return (
    <View style={styles.row}>
      <View style={[styles.tile, { backgroundColor: failed ? Colors.redSoft : Colors.accentSoft }]}>
        <Icon name={failed ? 'warning' : 'pdf'} size={21} color={failed ? Colors.red : Colors.accent} />
      </View>
      <View style={styles.texts}>
        <AppText numberOfLines={1} ellipsizeMode="middle" style={styles.name}>
          {pdf.name}
        </AppText>
        <AppText accessibilityLiveRegion="polite" color={failed ? Colors.red : Colors.textSecondary} style={styles.caption}>
          {pdf.caption}
        </AppText>
        {pdf.status === 'reading' && (
          <View style={styles.progress}>
            <LoadingBar label={pdf.caption} />
          </View>
        )}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={t('pdf.remove')} onPress={onRemove} style={styles.remove}>
        <Icon name="close" size={14} color={Colors.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 14,
    paddingLeft: 14,
    paddingRight: Spacing.xs,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceRaised,
  },
  tile: { width: 40, height: 40, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  texts: { flex: 1 },
  name: { fontSize: 16, lineHeight: 21, fontWeight: '700' },
  caption: { fontSize: 13, lineHeight: 18 },
  progress: { marginTop: Spacing.sm },
  remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
