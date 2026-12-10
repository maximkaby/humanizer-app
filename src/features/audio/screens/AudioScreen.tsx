import { ComingSoonTab } from '@/components/coming-soon-tab';
import { useTranslation } from '@/hooks/use-translation';

// Placeholder until HUM-12
export default function AudioScreen() {
  const { t } = useTranslation();
  return (
    <ComingSoonTab
      icon="audio"
      title={t('tools.audio.title')}
      description={t('tools.audio.description')}
    />
  );
}
