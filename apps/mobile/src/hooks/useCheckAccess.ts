import { router } from 'expo-router';

import { useAppSelector } from '@/store/hooks';

/** Returns `checkAccess`: call it before a request. Without access it opens the paywall and returns false. */
export function useCheckAccess() {
  const hasAccess = useAppSelector(({ paywall }) => paywall.subscribed || !paywall.freeCheckUsed);

  const checkAccess = () => {
    if (hasAccess) return true;

    router.push('/paywall');
    return false;
  };

  return checkAccess;
}
