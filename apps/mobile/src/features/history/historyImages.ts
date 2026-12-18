import { Directory, File, Paths } from 'expo-file-system';

import type { ImageInput } from '@/lib/ai';

const FOLDER = 'history-images';

/** Copies a picked image out of the cache, which iOS may clear. If that fails, the check keeps the original file. */
export function saveHistoryImage(id: string, image: ImageInput): ImageInput {
  try {
    const source = new File(image.uri);
    const folder = new Directory(Paths.document, FOLDER);
    folder.create({ intermediates: true, idempotent: true });
    const copy = new File(folder, `${id}${source.extension}`);
    source.copySync(copy);
    return { ...image, uri: copy.uri };
  } catch (error) {
    console.warn('History image was not copied', error);
    return image;
  }
}

/** iOS may move the app's folder on an update, so the path is rebuilt from the file name. */
export function restoreHistoryImage(image: ImageInput): ImageInput {
  return isSavedCopy(image) ? { ...image, uri: savedFile(image).uri } : image;
}

/** A failed delete only leaves an extra file: the check itself is already gone from history. */
export function deleteHistoryImage(image: ImageInput) {
  if (!isSavedCopy(image)) return;
  try {
    const file = savedFile(image);
    if (file.exists) file.delete();
  } catch (error) {
    console.warn('History image was not deleted', error);
  }
}

function isSavedCopy(image: ImageInput): boolean {
  return image.uri.includes(`/${FOLDER}/`);
}

function savedFile(image: ImageInput): File {
  return new File(Paths.document, FOLDER, Paths.basename(image.uri));
}
