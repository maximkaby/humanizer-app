import { useLocales } from 'expo-localization';
import { useCallback } from 'react';

import { DEFAULT_LOCALE, i18n, isAppLocale, type AppLocale, type TranslationKey } from '@/lib/i18n';

/** UI language: the device language if supported, otherwise English. */
export function useLocale(): AppLocale {
  const deviceCode = useLocales()[0]?.languageCode;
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
