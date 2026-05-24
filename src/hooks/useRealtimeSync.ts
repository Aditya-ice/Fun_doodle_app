import { useEffect, useRef } from 'react';
import { useDrawingStore } from '@/stores/drawingStore';
import { subscribeToStrokes } from '@/services/sync';
import type { Stroke } from '@/types/drawing';

export function useRealtimeSync(coupleId: string | null, userId: string | null) {
  const addStroke = useDrawingStore((state) => state.addStroke);
  const removeStroke = useDrawingStore((state) => state.removeStroke);
  const seenRef = useRef(new Set<string>());

  useEffect(() => {
    if (!coupleId || !userId) return undefined;

    seenRef.current = new Set(
      useDrawingStore
        .getState()
        .strokes.filter((stroke) => stroke.userId !== userId)
        .map((stroke) => stroke.id),
    );

    return subscribeToStrokes(
      coupleId,
      userId,
      (stroke: Stroke) => {
        if (seenRef.current.has(stroke.id)) return;
        seenRef.current.add(stroke.id);
        addStroke(stroke);
      },
      (strokeId: string) => {
        seenRef.current.delete(strokeId);
        removeStroke(strokeId);
      },
    );
  }, [addStroke, coupleId, removeStroke, userId]);
}
