import { File, Paths } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';

/** Renders the HTML to a PDF and opens the share sheet, where it can be saved to Files or sent. */
export async function sharePdf(html: string, fileName: string): Promise<void> {
  const { uri } = await printToFileAsync({ html });
  const file = new File(uri);
  // expo-print names the file with a random id; the share sheet shows this name to the user.
  await file.move(new File(Paths.cache, fileName), { overwrite: true });
  await shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}
