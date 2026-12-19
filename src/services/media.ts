/**
 * Custom exercise media: the user picks a photo, GIF or video, which is copied
 * into the app's private storage so it survives the original being deleted.
 */
import * as RNFS from '@dr.pogodin/react-native-fs';
import { launchImageLibrary } from 'react-native-image-picker';
import { newId } from '@/db/id';

export type PickedMedia = { uri: string; type: 'image' | 'gif' | 'video' };

const MEDIA_DIR = `${RNFS.DocumentDirectoryPath}/exercise-media`;

export function mediaTypeFor(
  fileName: string | undefined,
  mime: string | undefined,
): PickedMedia['type'] {
  const lower = (fileName ?? '').toLowerCase();
  if (mime?.startsWith('video/') || /\.(mp4|mov|m4v|webm|3gp)$/.test(lower)) {
    return 'video';
  }
  if (mime === 'image/gif' || lower.endsWith('.gif')) {
    return 'gif';
  }
  return 'image';
}

export async function pickAndStoreMedia(): Promise<PickedMedia | null> {
  const res = await launchImageLibrary({
    mediaType: 'mixed',
    selectionLimit: 1,
    includeExtra: false,
  });
  const asset = res.assets?.[0];
  if (res.didCancel || !asset?.uri) {
    return null;
  }
  const type = mediaTypeFor(asset.fileName, asset.type);
  const ext = (
    asset.fileName?.split('.').pop() ?? (type === 'video' ? 'mp4' : 'jpg')
  ).toLowerCase();
  await RNFS.mkdir(MEDIA_DIR);
  const dest = `${MEDIA_DIR}/${newId()}.${ext}`;
  await RNFS.copyFile(asset.uri.replace(/^file:\/\//, ''), dest);
  return { uri: `file://${dest}`, type };
}

export async function deleteStoredMedia(uri: string | null | undefined): Promise<void> {
  if (!uri || !uri.includes('/exercise-media/')) {
    return;
  }
  const path = uri.replace(/^file:\/\//, '');
  if (await RNFS.exists(path)) {
    await RNFS.unlink(path);
  }
}
