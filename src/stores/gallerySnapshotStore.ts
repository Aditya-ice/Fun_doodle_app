import { create } from 'zustand';

interface GallerySnapshotState {
  captureSnapshot: (() => string | null) | null;
  setCaptureSnapshot: (capture: (() => string | null) | null) => void;
}

export const useGallerySnapshotStore = create<GallerySnapshotState>((set) => ({
  captureSnapshot: null,
  setCaptureSnapshot: (captureSnapshot) => set({ captureSnapshot }),
}));
