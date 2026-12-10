import { useCallback } from 'react';
import { Alert } from 'react-native';

import { useTranslation } from './use-translation';

/** Временная заглушка для кнопок, чьи экраны появятся на следующих этапах. */
export function useComingSoon() {
  const { t } = useTranslation();
  return useCallback(() => Alert.alert(t('common.soon'), t('common.soonMessage')), [t]);
}
