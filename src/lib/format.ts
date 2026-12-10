import type { TranslationKey } from '@/lib/i18n';

type Translate = (key: TranslationKey, options?: Record<string, string | number>) => string;

/** «только что», «5 мин назад», «3 ч назад», «2 дн назад». */
export function formatTimeAgo(timestamp: number, t: Translate, now = Date.now()): string {
  const minutes = Math.floor((now - timestamp) / 60_000);
  if (minutes < 1) return t('time.justNow');
  if (minutes < 60) return t('time.minutesAgo', { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t('time.hoursAgo', { count: hours });
  return t('time.daysAgo', { count: Math.floor(hours / 24) });
}

/** 10000 → «10 000». Без Intl, чтобы одинаково работало на всех движках. */
export function formatNumber(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
