import { Alert } from 'react-native';

import { useAsyncAction } from '@/hooks/use-async-action';
import { useTranslation } from '@/hooks/use-translation';
import { sharePdf } from '@/lib/pdf/sharePdf';

/** `exportPdf` builds a report's PDF and opens the share sheet; a failure shows an alert. */
export function usePdfExport(buildHtml: () => string | Promise<string>, checkedAt: string) {
  const { t } = useTranslation();

  const { run, loading } = useAsyncAction(async () => {
    const seconds = Math.floor(new Date(checkedAt).getTime() / 1000);
    try {
      await sharePdf(await buildHtml(), `${t('app.name')}_Report_${seconds}.pdf`);
    } catch (error) {
      console.warn('The report PDF was not created', error);
      Alert.alert(t('report.pdfFailed'));
    }
  });

  return { exportPdf: run, exporting: loading };
}
