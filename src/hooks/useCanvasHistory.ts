import { useDrawingStore } from '@/stores/drawingStore';

export function useCanvasHistory() {
  const undoStack = useDrawingStore((state) => state.undoStack);
  const redoStack = useDrawingStore((state) => state.redoStack);

  return {
    canUndo: undoStack.length > 0,
    canRedo: redoStack.length > 0,
    undoCount: undoStack.length,
    redoCount: redoStack.length,
  };
}
