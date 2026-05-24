export interface Point {
  x: number;
  y: number;
}

export type Tool = 'pen' | 'eraser';

export interface Stroke {
  id: string;
  userId: string;
  points: Point[];
  color: string;
  width: number;
  tool: Tool;
  timestamp: number;
}

export interface CursorState {
  x: number;
  y: number;
  isDrawing: boolean;
  lastSeen: number;
}

export interface CanvasState {
  strokes: Stroke[];
  myStrokes: Stroke[];
  partnerStrokes: Stroke[];
  currentStroke: Stroke | null;
  backgroundColor: string;
  undoStack: Stroke[];
  redoStack: Stroke[];
}

export type PartnerPresence = 'online' | 'drawing' | 'offline';
