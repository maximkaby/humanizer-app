import { getLocales } from 'expo-localization';
import { I18n } from 'i18n-js';

import en from './locales/en';
import ru, { type Translations } from './locales/ru';

// To add a language: create locales/<code>.ts typed as Translations and register it here.
export const translations = { ru, en } satisfies Record<string, Translations>;

export type AppLocale = keyof typeof translations;
export const SUPPORTED_LOCALES = Object.keys(translations) as AppLocale[];
export const DEFAULT_LOCALE: AppLocale = 'en';

export const i18n = new I18n(translations);
i18n.enableFallback = true;
i18n.defaultLocale = DEFAULT_LOCALE;

export function isAppLocale(code: string | null | undefined): code is AppLocale {
  return !!code && code in translations;
}

/** Device language if supported, otherwise English. */
export function getDeviceLocale(): AppLocale {
  const code = getLocales()[0]?.languageCode;
  return isAppLocale(code) ? code : DEFAULT_LOCALE;
}

// All keys like 'settings.title': TypeScript autocompletes them and catches typos.
type Paths<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${K}`
    : Paths<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

export type TranslationKey = Paths<Translations>;
