import { useCallback, useEffect, useState } from 'react';
import {
  filterGalleryItems,
  getGalleryFilterLabel,
  listGalleryCanvases,
  saveCanvasToGallery,
  updateCanvasTitle,
} from '@/services/canvas';
import type { GalleryFilter, GalleryItem } from '@/types/canvas';
import type { Stroke } from '@/types/drawing';

export function useCanvasGallery(coupleId: string | null, userId: string | null, partnerName: string) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('All');

  const refresh = useCallback(async () => {
    if (!coupleId) {
      setItems([]);
      return;
    }

    setIsLoading(true);
    try {
      const canvases = await listGalleryCanvases(coupleId);
      setItems(canvases);
    } finally {
      setIsLoading(false);
    }
  }, [coupleId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const saveCurrentCanvas = useCallback(
    async (strokes: Stroke[], snapshotBase64: string | null, title?: string) => {
      if (!coupleId || !userId || strokes.length === 0) return null;

      const saved = await saveCanvasToGallery({
        coupleId,
        userId,
        partnerName,
        strokes,
        snapshotBase64,
        title,
      });

      setItems((current) => [saved, ...current.filter((item) => item.id !== saved.id)]);
      return saved;
    },
    [coupleId, partnerName, userId],
  );

  const renameCanvas = useCallback(
    async (canvasId: string, title: string) => {
      if (!coupleId) return;

      await updateCanvasTitle(coupleId, canvasId, title);
      setItems((current) =>
        current.map((item) => (item.id === canvasId ? { ...item, title: title.trim() } : item)),
      );
    },
    [coupleId],
  );

  const filteredItems = filterGalleryItems(
    items,
    activeFilter === 'By partner' ? 'By partner' : activeFilter,
    userId ?? '',
    partnerName,
  );

  const filterLabels: GalleryFilter[] = ['All', 'By you', 'By partner', 'Together'];

  const getFilterLabel = useCallback(
    (filter: GalleryFilter) =>
      filter === 'By partner' ? getGalleryFilterLabel('By partner', partnerName) : filter,
    [partnerName],
  );

  return {
    items: filteredItems,
    allItems: items,
    totalCount: items.length,
    isLoading,
    activeFilter,
    setActiveFilter,
    filterLabels,
    getFilterLabel,
    refresh,
    saveCurrentCanvas,
    renameCanvas,
  };
}
