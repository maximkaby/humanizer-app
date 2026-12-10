import { ComingSoonTab } from '@/components/coming-soon-tab';
import { useTranslation } from '@/hooks/use-translation';

// Placeholder until HUM-12
export default function VisualScreen() {
  const { t } = useTranslation();
  return (
    <ComingSoonTab
      icon="visual"
      title={t('tools.visual.title')}
      description={t('tools.visual.description')}
    />
  );
}
