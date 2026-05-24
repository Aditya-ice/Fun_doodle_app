import { create } from 'zustand';
import { config } from '@/constants/config';
import { colors } from '@/constants/theme';
import type { Stroke, Tool } from '@/types/drawing';

interface DrawingState {
  strokes: Stroke[];
  currentStroke: Stroke | null;
  selectedColor: string;
  brushSize: number;
  activeTool: Tool;
  undoStack: Stroke[];
  redoStack: Stroke[];
  backgroundColor: string;
  setCurrentStroke: (stroke: Stroke | null) => void;
  addStroke: (stroke: Stroke) => void;
  removeStroke: (strokeId: string) => void;
  setStrokes: (strokes: Stroke[]) => void;
  setSelectedColor: (color: string) => void;
  setBrushSize: (size: number) => void;
  setActiveTool: (tool: Tool) => void;
  pushUndo: (stroke: Stroke) => void;
  popUndo: () => Stroke | undefined;
  pushRedo: (stroke: Stroke) => void;
  popRedo: () => Stroke | undefined;
  clearRedo: () => void;
  clearCanvas: () => void;
}

function withMaxDepth<T>(stack: T[], item: T): T[] {
  return [...stack.slice(-(config.maxUndoDepth - 1)), item];
}

export const useDrawingStore = create<DrawingState>((set, get) => ({
  strokes: [],
  currentStroke: null,
  selectedColor: colors.palette.rose,
  brushSize: 4,
  activeTool: 'pen',
  undoStack: [],
  redoStack: [],
  backgroundColor: colors.canvasPaper,
  setCurrentStroke: (currentStroke) => set({ currentStroke }),
  addStroke: (stroke) =>
    set((state) => ({
      strokes: [...state.strokes, stroke],
      currentStroke: null,
    })),
  removeStroke: (strokeId) =>
    set((state) => ({
      strokes: state.strokes.filter((stroke) => stroke.id !== strokeId),
    })),
  setStrokes: (strokes) => set({ strokes }),
  setSelectedColor: (selectedColor) => set({ selectedColor, activeTool: 'pen' }),
  setBrushSize: (brushSize) => set({ brushSize }),
  setActiveTool: (activeTool) => set({ activeTool }),
  pushUndo: (stroke) =>
    set((state) => ({
      undoStack: withMaxDepth(state.undoStack, stroke),
    })),
  popUndo: () => {
    const { undoStack } = get();
    if (undoStack.length === 0) return undefined;
    const stroke = undoStack[undoStack.length - 1];
    set({ undoStack: undoStack.slice(0, -1) });
    return stroke;
  },
  pushRedo: (stroke) =>
    set((state) => ({
      redoStack: withMaxDepth(state.redoStack, stroke),
    })),
  popRedo: () => {
    const { redoStack } = get();
    if (redoStack.length === 0) return undefined;
    const stroke = redoStack[redoStack.length - 1];
    set({ redoStack: redoStack.slice(0, -1) });
    return stroke;
  },
  clearRedo: () => set({ redoStack: [] }),
  clearCanvas: () =>
    set({
      strokes: [],
      currentStroke: null,
      undoStack: [],
      redoStack: [],
    }),
}));
