import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { storage, isFirebaseConfigured } from '@/services/firebase';

export async function uploadCanvasSnapshot(
  coupleId: string,
  canvasId: string,
  base64: string,
): Promise<string | null> {
  if (!isFirebaseConfigured || !storage) return null;

  const storageRef = ref(storage, `canvases/${coupleId}/${canvasId}.png`);
  await uploadString(storageRef, base64, 'base64', {
    contentType: 'image/png',
  });

  return getDownloadURL(storageRef);
}

export async function downloadCanvasSnapshot(url: string): Promise<string | null> {
  if (!url) return null;
  return url;
}
