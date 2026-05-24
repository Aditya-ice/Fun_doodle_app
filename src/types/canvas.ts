import type { Timestamp } from 'firebase/firestore';

export interface Canvas {
  id: string;
  coupleId: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  snapshotUrl: string | null;
  strokeCount: number;
  title: string | null;
  savedBy: string | null;
  status: 'active' | 'saved';
}

export interface GalleryItem {
  id: string;
  coupleId: string;
  title: string;
  date: string;
  author: string;
  strokeCount: number;
  savedBy: string;
  snapshotUrl: string | null;
  snapshotBase64: string | null;
  createdAtMs: number;
}

export type GalleryFilter = 'All' | 'By you' | 'By partner' | 'Together';
