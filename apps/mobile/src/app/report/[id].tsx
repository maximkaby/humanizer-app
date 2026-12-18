import { useLocalSearchParams } from 'expo-router';

import ReportScreen from '@/features/detector/screens/ReportScreen';
import { RewriteReportScreen } from '@/features/humanizer/screens/RewriteReportScreen';
import { PlagiarismReportScreen } from '@/features/plagiarism/screens/PlagiarismReportScreen';
import { ImageReportScreen } from '@/features/visual/screens/ImageReportScreen';
import { useAppSelector } from '@/store/hooks';

// One route for every history record: each tool opens its own screen, the text report is the default.
export default function ReportRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useAppSelector((s) => s.history.items.find((i) => i.id === id));

  if (item?.image && item.imageDetection) {
    return <ImageReportScreen item={{ ...item, image: item.image, imageDetection: item.imageDetection }} />;
  }
  if (item?.plagiarism) {
    return <PlagiarismReportScreen item={{ ...item, plagiarism: item.plagiarism }} />;
  }
  if (item?.tool === 'humanizer' || item?.tool === 'paraphraser') {
    return <RewriteReportScreen item={item} />;
  }
  return <ReportScreen />;
}
