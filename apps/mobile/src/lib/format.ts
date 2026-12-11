import type { TranslationKey } from '@/lib/i18n';

type Translate = (key: TranslationKey, options?: Record<string, string | number>) => string;

/** "just now", "5 min ago", "3 hr ago", "2 d ago". */
export function formatTimeAgo(timestamp: number, t: Translate, now = Date.now()): string {
  const minutes = Math.floor((now - timestamp) / 60_000);
  if (minutes < 1) return t('time.justNow');
  if (minutes < 60) return t('time.minutesAgo', { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t('time.hoursAgo', { count: hours });
  return t('time.daysAgo', { count: Math.floor(hours / 24) });
}

/** 10000 → "10 000". No Intl, so it behaves the same on every JS engine. */
export function formatNumber(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** "Dec 09, 2026 · 18:11" (localized month). Intl is fine here: Hermes on iOS ships it. */
export function formatDateTime(date: Date, locale: string): string {
  const day = date.toLocaleDateString(locale, { month: 'short', day: '2-digit', year: 'numeric' });
  const time = date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${day} · ${time}`;
}

/** 1_234_567 → "1.2 MB", 2048 → "2 KB". */
export function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1000))} KB`;
}

/** Number of words separated by whitespace. */
export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/** "17:41". */
export function formatTime(timestamp: number, locale: string): string {
  return new Date(timestamp).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
}

/** Local midnight of the day, as a timestamp: a key to group items by day. */
export function startOfDay(timestamp: number): number {
  const d = new Date(timestamp);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** "Dec 9" (localized month). */
export function formatDay(timestamp: number, locale: string): string {
  return new Date(timestamp).toLocaleDateString(locale, { month: 'short', day: 'numeric' });
}
