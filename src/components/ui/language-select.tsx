import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import { OUTPUT_LANGUAGES, type OutputLanguage } from '@/lib/ai';

import { AppText } from './app-text';
import { Icon } from './icon';

type Props = {
  value: OutputLanguage;
  onChange: (value: OutputLanguage) => void;
};

/** «Язык вывода (опционально)» — строка-селект, открывающая список снизу. */
export function LanguageSelect({ value, onChange }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.wrapper}>
      <AppText variant="headline">{t('common.outputLanguage')}</AppText>

      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.select, pressed && { opacity: 0.8 }]}>
        <Icon name="globe" size={18} color={Colors.accent} />
        <AppText style={styles.flex}>{t(`languages.${value}`)}</AppText>
        <Icon name="chevronDown" size={14} color={Colors.textSecondary} />
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.lg }]}>
          <AppText variant="title" style={styles.sheetTitle}>
            {t('common.outputLanguage')}
          </AppText>
          <FlatList
            data={OUTPUT_LANGUAGES}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onChange(item);
                  setOpen(false);
                }}
                style={({ pressed }) => [styles.option, pressed && { backgroundColor: Colors.surfaceRaised }]}>
                <AppText style={styles.flex}>{t(`languages.${item}`)}</AppText>
                {item === value && <Icon name="check" size={16} color={Colors.accent} />}
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: Spacing.sm },
  flex: { flex: 1 },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingTop: Spacing.lg,
    maxHeight: '60%',
  },
  sheetTitle: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
});
