import { ComingSoonTab } from '@/components/coming-soon-tab';
import { useTranslation } from '@/hooks/use-translation';

// Placeholder until HUM-12
export default function PlagiarismScreen() {
  const { t } = useTranslation();
  return (
    <ComingSoonTab
      icon="plagiarism"
      title={t('tools.plagiarism.title')}
      description={t('tools.plagiarism.description')}
    />
  );
}
