import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import { SUPPORTED_LOCALES, type AppLocale } from '@/lib/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

import { setLocale, setTheme, type ThemePreference } from '../settingsSlice';

// Language names in their own language, so people can find theirs whatever the UI language
const LOCALE_NAMES: Record<AppLocale, string> = { ru: 'Русский', en: 'English' };

export default function SettingsScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const locale = useAppSelector((s) => s.settings.locale);
  const theme = useAppSelector((s) => s.settings.theme);

  const themeOptions: Option<ThemePreference>[] = [
    { value: 'light', label: t('settings.themeLight') },
    { value: 'dark', label: t('settings.themeDark') },
    { value: 'system', label: t('settings.themeSystem') },
  ];

  const localeOptions: Option<AppLocale | null>[] = [
    { value: null, label: t('settings.systemLanguage') },
    ...SUPPORTED_LOCALES.map((code) => ({ value: code, label: LOCALE_NAMES[code] })),
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <OptionGroup
        title={t('settings.theme')}
        options={themeOptions}
        selected={theme}
        onSelect={(value) => dispatch(setTheme(value))}
      />
      <OptionGroup
        title={t('settings.language')}
        options={localeOptions}
        selected={locale}
        onSelect={(value) => dispatch(setLocale(value))}
      />
    </ScrollView>
  );
}

type Option<T> = { value: T; label: string };

function OptionGroup<T>({
  title,
  options,
  selected,
  onSelect,
}: {
  title: string;
  options: Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
}) {
  return (
    <View style={styles.section}>
      <AppText variant="overline" color={Colors.textMuted} style={styles.sectionTitle}>
        {title}
      </AppText>
      <View style={styles.group}>
        {options.map((option, i) => (
          <Pressable
            key={String(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: option.value === selected }}
            onPress={() => onSelect(option.value)}
            style={[styles.row, i > 0 && styles.divider]}>
            <AppText style={styles.flex}>{option.label}</AppText>
            {option.value === selected && <Icon name="check" size={16} color={Colors.accent} />}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.xl },
  section: { gap: Spacing.sm },
  sectionTitle: { paddingHorizontal: Spacing.xs },
  group: { backgroundColor: Colors.surface, borderRadius: Radius.lg, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.border },
  flex: { flex: 1 },
});
