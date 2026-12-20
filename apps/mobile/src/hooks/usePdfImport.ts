import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { Alert } from 'react-native';

import { useAsyncAction } from '@/hooks/use-async-action';
import { useTranslation } from '@/hooks/use-translation';
import { formatNumber } from '@/lib/format';
import { PdfError, readPdf } from '@/lib/pdf/readPdf';

export type ImportedPdf = { name: string; status: 'reading' | 'ready' | 'failed'; caption: string; text: string };

/** Picks a PDF and reads its text, at most `maxCharacters` of it. `pdf` is null until a file is picked; a canceled picker changes nothing. */
export function usePdfImport(maxCharacters: number) {
  const { t } = useTranslation();
  const [name, setName] = useState<string | null>(null);
  const { run, data, loading, error, reset } = useAsyncAction(readPdf);

  const pick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
      if (result.canceled) return;
      const [asset] = result.assets;
      setName(asset.name);
      await run({ uri: asset.uri, size: asset.size });
    } catch {
      Alert.alert(t('pdf.errors.unreadable'));
    }
  };

  const clear = () => {
    setName(null);
    reset();
  };

  const toPdf = (fileName: string): ImportedPdf => {
    if (error != null) {
      const key = error instanceof PdfError ? (`pdf.errors.${error.code}` as const) : 'common.error';
      return { name: fileName, status: 'failed', caption: t(key), text: '' };
    }
    if (loading || !data) return { name: fileName, status: 'reading', caption: t('pdf.reading'), text: '' };
    const text = data.slice(0, maxCharacters).trim();
    const count = formatNumber(text.length);
    const caption =
      data.length > maxCharacters
        ? t('pdf.extractedPart', { count, total: formatNumber(data.length) })
        : t('pdf.extracted', { count });
    return { name: fileName, status: 'ready', caption, text };
  };

  return { pdf: name === null ? null : toPdf(name), pick, clear };
}
