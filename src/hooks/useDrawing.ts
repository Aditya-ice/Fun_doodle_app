import { useCallback, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { useDrawingStore } from '@/stores/drawingStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAuthStore } from '@/stores/authStore';
import { pushStroke, deleteStroke } from '@/services/sync';
import type { Point, Stroke } from '@/types/drawing';

function createStrokeId(): string {
  return `stroke_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function useDrawing(coupleId: string | null) {
  const userId = useAuthStore((state) => state.user?.uid ?? 'local-user');
  const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled);

  const selectedColor = useDrawingStore((state) => state.selectedColor);
  const brushSize = useDrawingStore((state) => state.brushSize);
  const activeTool = useDrawingStore((state) => state.activeTool);
  const strokes = useDrawingStore((state) => state.strokes);
  const currentStroke = useDrawingStore((state) => state.currentStroke);
  const setCurrentStroke = useDrawingStore((state) => state.setCurrentStroke);
  const addStroke = useDrawingStore((state) => state.addStroke);
  const removeStroke = useDrawingStore((state) => state.removeStroke);
  const pushUndo = useDrawingStore((state) => state.pushUndo);
  const popUndo = useDrawingStore((state) => state.popUndo);
  const pushRedo = useDrawingStore((state) => state.pushRedo);
  const popRedo = useDrawingStore((state) => state.popRedo);
  const clearRedo = useDrawingStore((state) => state.clearRedo);
  const clearCanvas = useDrawingStore((state) => state.clearCanvas);

  const strokeRef = useRef<Stroke | null>(null);

  const triggerHaptic = useCallback(
    (style: Haptics.ImpactFeedbackStyle) => {
      if (hapticsEnabled) {
        void Haptics.impactAsync(style);
      }
    },
    [hapticsEnabled],
  );

  const startStroke = useCallback(
    (point: Point) => {
      const stroke: Stroke = {
        id: createStrokeId(),
        userId,
        points: [point],
        color: activeTool === 'eraser' ? '#FFFFFF' : selectedColor,
        width: brushSize,
        tool: activeTool,
        timestamp: Date.now(),
      };

      strokeRef.current = stroke;
      setCurrentStroke(stroke);
    },
    [activeTool, brushSize, selectedColor, setCurrentStroke, userId],
  );

  const extendStroke = useCallback(
    (point: Point) => {
      const stroke = strokeRef.current;
      if (!stroke) return;

      const updated: Stroke = {
        ...stroke,
        points: [...stroke.points, point],
      };
      strokeRef.current = updated;
      setCurrentStroke(updated);
    },
    [setCurrentStroke],
  );

  const endStroke = useCallback(async () => {
    const stroke = strokeRef.current;
    if (!stroke || stroke.points.length < 2) {
      strokeRef.current = null;
      setCurrentStroke(null);
      return;
    }

    addStroke(stroke);
    pushUndo(stroke);
    clearRedo();
    strokeRef.current = null;

    if (coupleId) {
      await pushStroke(coupleId, stroke);
    }
  }, [addStroke, clearRedo, coupleId, pushUndo, setCurrentStroke]);

  const undo = useCallback(async () => {
    const stroke = popUndo();
    if (!stroke) return;

    removeStroke(stroke.id);
    pushRedo(stroke);
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);

    if (coupleId) {
      await deleteStroke(coupleId, stroke.id);
    }
  }, [coupleId, popUndo, pushRedo, removeStroke, triggerHaptic]);

  const redo = useCallback(async () => {
    const stroke = popRedo();
    if (!stroke) return;

    addStroke(stroke);
    pushUndo(stroke);
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);

    if (coupleId) {
      await pushStroke(coupleId, stroke);
    }
  }, [addStroke, coupleId, popRedo, pushUndo, triggerHaptic]);

  const clear = useCallback(async () => {
    const myStrokes = strokes.filter((stroke) => stroke.userId === userId);
    clearCanvas();
    triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy);

    if (coupleId) {
      await Promise.all(myStrokes.map((stroke) => deleteStroke(coupleId, stroke.id)));
    }
  }, [clearCanvas, coupleId, strokes, triggerHaptic, userId]);

  return {
    strokes,
    currentStroke,
    startStroke,
    extendStroke,
    endStroke,
    undo,
    redo,
    clear,
  };
}
