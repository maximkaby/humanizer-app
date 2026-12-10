import { useLocales } from 'expo-localization';
import { useCallback } from 'react';

import { DEFAULT_LOCALE, i18n, isAppLocale, type AppLocale, type TranslationKey } from '@/lib/i18n';
import { useAppSelector } from '@/store/hooks';

/** Current UI language: the one chosen in settings or the device language. */
export function useLocale(): AppLocale {
  const chosen = useAppSelector((s) => s.settings.locale);
  const deviceCode = useLocales()[0]?.languageCode;
  if (chosen) return chosen;
  return isAppLocale(deviceCode) ? deviceCode : DEFAULT_LOCALE;
}

export function useTranslation() {
  const locale = useLocale();
  const t = useCallback(
    (key: TranslationKey, options?: Record<string, string | number>) =>
      i18n.t(key, { locale, ...options }),
    [locale],
  );
  return { t, locale };
}
