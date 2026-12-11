import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';

import type { ImageInput } from '@/lib/ai';

export const MAX_IMAGE_BYTES = 10_000_000;

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
const ACCEPTED_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif)$/i;

export type PickResult =
  | { status: 'picked'; image: ImageInput }
  | { status: 'canceled' }
  | { status: 'tooLarge' }
  | { status: 'unsupported' };

/** Photo library. No permission prompt is needed for the system picker. */
export async function pickFromPhotos(): Promise<PickResult> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  if (res.canceled) return { status: 'canceled' };
  const asset = res.assets[0];
  return validate({
    uri: asset.uri,
    name: asset.fileName ?? 'photo.jpg',
    mimeType: asset.mimeType,
    size: asset.fileSize,
    width: asset.width,
    height: asset.height,
  });
}

/** Files app. The picker copies the file to the cache, so the uri stays readable. */
export async function pickFromFiles(): Promise<PickResult> {
  const res = await DocumentPicker.getDocumentAsync({ type: 'image/*', copyToCacheDirectory: true });
  if (res.canceled) return { status: 'canceled' };
  const asset = res.assets[0];
  const size = await getImageSize(asset.uri);
  return validate({
    uri: asset.uri,
    name: asset.name,
    mimeType: asset.mimeType,
    size: asset.size,
    ...size,
  });
}

function validate(image: ImageInput): PickResult {
  const typeOk = image.mimeType ? ACCEPTED_TYPES.includes(image.mimeType) : ACCEPTED_EXTENSIONS.test(image.name);
  if (!typeOk) return { status: 'unsupported' };
  if (image.size != null && image.size > MAX_IMAGE_BYTES) return { status: 'tooLarge' };
  return { status: 'picked', image };
}

/** Pixel size of a local image; undefined if it can't be read (the row then just omits it). */
function getImageSize(uri: string): Promise<{ width?: number; height?: number }> {
  return new Promise((resolve) => {
    Image.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      () => resolve({}),
    );
  });
}
