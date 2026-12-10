import { useCallback } from 'react';
import { Alert } from 'react-native';

import { useTranslation } from './use-translation';

/** Temporary handler for buttons whose screens come in later stages. */
export function useComingSoon() {
  const { t } = useTranslation();
  return useCallback(() => Alert.alert(t('common.soon'), t('common.soonMessage')), [t]);
}
