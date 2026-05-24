import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { Platform } from 'react-native';
import { storage, isFirebaseConfigured } from '@/services/firebase';

export async function uploadCanvasSnapshot(
  coupleId: string,
  canvasId: string,
  base64: string,
): Promise<string | null> {
  if (!isFirebaseConfigured || !storage) return null;
  if (Platform.OS !== 'web') return null;

  const storageRef = ref(storage, `canvases/${coupleId}/${canvasId}.png`);
  const cleanBase64 = base64.replace(/^data:image\/png;base64,/, '');

  try {
    await uploadString(storageRef, cleanBase64, 'base64', {
      contentType: 'image/png',
    });
  } catch (err) {
    console.warn('Canvas snapshot upload failed; saving gallery metadata only.', err);
    return null;
  }

  return getDownloadURL(storageRef);
}

export async function downloadCanvasSnapshot(url: string): Promise<string | null> {
  if (!url) return null;
  return url;
}
