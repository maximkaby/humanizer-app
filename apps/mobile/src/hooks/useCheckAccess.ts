import { router } from 'expo-router';

import { useAppSelector } from '@/store/hooks';

/** Returns a check to call before a request: true if it may be sent, otherwise opens the paywall and returns false. */
export function useCheckAccess() {
  const hasAccess = useAppSelector(({ paywall }) => paywall.subscribed || !paywall.freeCheckUsed);

  return () => {
    if (!hasAccess) router.push('/paywall');
    return hasAccess;
  };
}
