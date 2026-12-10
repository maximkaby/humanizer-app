import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import { SUPPORTED_LOCALES, type AppLocale } from '@/lib/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

import { setLocale } from '../settingsSlice';

// Названия языков — на самих языках, чтобы человек нашёл свой при любом интерфейсе
const LOCALE_NAMES: Record<AppLocale, string> = { ru: 'Русский', en: 'English' };

export default function SettingsScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const chosen = useAppSelector((s) => s.settings.locale);

  const options: { value: AppLocale | null; label: string }[] = [
    { value: null, label: t('settings.systemLanguage') },
    ...SUPPORTED_LOCALES.map((code) => ({ value: code, label: LOCALE_NAMES[code] })),
  ];

  return (
    <View style={styles.screen}>
      <AppText variant="overline" color={Colors.textMuted}>
        {t('settings.language')}
      </AppText>
      <View style={styles.group}>
        {options.map((option, i) => (
          <Pressable
            key={option.value ?? 'system'}
            accessibilityRole="radio"
            accessibilityState={{ selected: option.value === chosen }}
            onPress={() => dispatch(setLocale(option.value))}
            style={[styles.row, i > 0 && styles.divider]}>
            <AppText style={styles.flex}>{option.label}</AppText>
            {option.value === chosen && <Icon name="check" size={16} color={Colors.accent} />}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background, padding: Spacing.lg, gap: Spacing.sm },
  group: { backgroundColor: Colors.surface, borderRadius: Radius.lg, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.border },
  flex: { flex: 1 },
});
