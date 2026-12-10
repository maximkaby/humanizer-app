import { useLocalSearchParams } from 'expo-router';

import ReportScreen from '@/features/detector/screens/ReportScreen';
import { ImageReportScreen } from '@/features/visual/screens/ImageReportScreen';
import { useAppSelector } from '@/store/hooks';

// One route for every report: an image check opens the image report, the rest the text one.
export default function ReportRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useAppSelector((s) => s.history.items.find((i) => i.id === id));

  if (item?.image && item.imageDetection) {
    return <ImageReportScreen item={{ ...item, image: item.image, imageDetection: item.imageDetection }} />;
  }
  return <ReportScreen />;
}
