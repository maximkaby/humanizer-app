import type { TranslationKey } from '@/lib/i18n';

export type PlanId = 'weekly' | 'yearly';

export type Plan = {
  id: PlanId;
  title: TranslationKey;
  price: string;
  period: TranslationKey;
  note: TranslationKey;
  notePrice: string;
  bestValue: boolean;
};

// Placeholder prices until HUM-23; HUM-39 takes them from the App Store
export const PLANS: Plan[] = [
  {
    id: 'weekly',
    title: 'paywall.weekly.title',
    price: '$6.99',
    period: 'paywall.weekly.period',
    note: 'paywall.weekly.note',
    notePrice: '$7.99',
    bestValue: false,
  },
  {
    id: 'yearly',
    title: 'paywall.yearly.title',
    price: '$29.99',
    period: 'paywall.yearly.period',
    note: 'paywall.yearly.note',
    notePrice: '$0.58',
    bestValue: true,
  },
];
