import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/services/firebase';
import { uploadCanvasSnapshot } from '@/services/storage';
import type { GalleryFilter, GalleryItem } from '@/types/canvas';
import type { Stroke } from '@/types/drawing';
import { formatRelativeDate } from '@/utils/colors';

const LOCAL_GALLERY_PREFIX = 'ours_gallery_';

interface SaveCanvasInput {
  coupleId: string;
  userId: string;
  partnerName: string;
  strokes: Stroke[];
  snapshotBase64: string | null;
  title?: string;
}

function localKey(coupleId: string): string {
  return `${LOCAL_GALLERY_PREFIX}${coupleId}`;
}

function defaultTitle(): string {
  return `Drawing · ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
}

function getAuthorLabel(strokes: Stroke[], userId: string, partnerName: string): string {
  const contributors = new Set(strokes.map((stroke) => stroke.userId));
  if (contributors.size > 1) return 'Together';
  if (contributors.has(userId)) return 'You';
  return partnerName;
}

function toGalleryItem(
  data: Omit<GalleryItem, 'date'> & { createdAtMs?: number },
): GalleryItem {
  const createdAtMs = data.createdAtMs ?? Date.now();
  return {
    ...data,
    createdAtMs,
    date: formatRelativeDate(new Date(createdAtMs)),
  };
}

async function loadLocalGallery(coupleId: string): Promise<GalleryItem[]> {
  const raw = await AsyncStorage.getItem(localKey(coupleId));
  if (!raw) return [];

  const items = JSON.parse(raw) as GalleryItem[];
  return items
    .map((item) => toGalleryItem(item))
    .sort((a, b) => b.createdAtMs - a.createdAtMs);
}

async function saveLocalGallery(coupleId: string, items: GalleryItem[]): Promise<void> {
  await AsyncStorage.setItem(localKey(coupleId), JSON.stringify(items));
}

export async function saveCanvasToGallery(input: SaveCanvasInput): Promise<GalleryItem> {
  const canvasId = `canvas_${Date.now()}`;
  const createdAtMs = Date.now();
  const title = input.title?.trim() || defaultTitle();
  const author = getAuthorLabel(input.strokes, input.userId, input.partnerName);
  const strokeCount = input.strokes.length;

  let snapshotUrl: string | null = null;
  let snapshotBase64: string | null = input.snapshotBase64;

  if (isFirebaseConfigured && db) {
    if (snapshotBase64) {
      snapshotUrl = await uploadCanvasSnapshot(input.coupleId, canvasId, snapshotBase64);
    }

    await setDoc(doc(db, 'canvases', canvasId), {
      coupleId: input.coupleId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      snapshotUrl,
      strokeCount,
      title,
      savedBy: input.userId,
      author,
      status: 'saved',
    });

    if (snapshotUrl) {
      snapshotBase64 = null;
    }
  }

  const item = toGalleryItem({
    id: canvasId,
    coupleId: input.coupleId,
    title,
    author,
    strokeCount,
    savedBy: input.userId,
    snapshotUrl,
    snapshotBase64,
    createdAtMs,
  });

  if (!isFirebaseConfigured) {
    const existing = await loadLocalGallery(input.coupleId);
    await saveLocalGallery(input.coupleId, [item, ...existing]);
  }

  return item;
}

export async function listGalleryCanvases(coupleId: string): Promise<GalleryItem[]> {
  if (!isFirebaseConfigured || !db) {
    return loadLocalGallery(coupleId);
  }

  const snapshot = await getDocs(
    query(
      collection(db, 'canvases'),
      where('coupleId', '==', coupleId),
      where('status', '==', 'saved'),
    ),
  );

  const items = snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    const createdAtMs =
      typeof data.createdAt?.toMillis === 'function' ? data.createdAt.toMillis() : Date.now();

    return toGalleryItem({
      id: docSnap.id,
      coupleId: data.coupleId as string,
      title: (data.title as string | null) ?? defaultTitle(),
      author: (data.author as string | null) ?? 'Together',
      strokeCount: (data.strokeCount as number) ?? 0,
      savedBy: data.savedBy as string,
      snapshotUrl: (data.snapshotUrl as string | null) ?? null,
      snapshotBase64: null,
      createdAtMs,
    });
  });

  return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
}

export async function updateCanvasTitle(
  coupleId: string,
  canvasId: string,
  title: string,
): Promise<void> {
  const trimmed = title.trim();
  if (!trimmed) return;

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'canvases', canvasId), {
      title: trimmed,
      updatedAt: serverTimestamp(),
    });
    return;
  }

  const items = await loadLocalGallery(coupleId);
  const next = items.map((item) =>
    item.id === canvasId ? { ...item, title: trimmed } : item,
  );
  await saveLocalGallery(coupleId, next);
}

export function filterGalleryItems(
  items: GalleryItem[],
  filter: GalleryFilter,
  userId: string,
  partnerName: string,
): GalleryItem[] {
  switch (filter) {
    case 'By you':
      return items.filter((item) => item.savedBy === userId || item.author === 'You');
    case 'By partner':
      return items.filter((item) => item.author === partnerName);
    case 'Together':
      return items.filter((item) => item.author === 'Together');
    case 'All':
    default:
      return items;
  }
}

export function getGalleryFilterLabel(filter: 'By partner', partnerName: string): string {
  return `By ${partnerName}`;
}
