import { clearRoomStrokes } from '@/services/sync';
import type { Stroke } from '@/types/drawing';

interface StartNewCanvasInput {
  coupleId: string | null;
  strokes: Stroke[];
  captureSnapshot: () => string | null;
  saveCurrentCanvas: (
    strokes: Stroke[],
    snapshotBase64: string | null,
    title?: string,
  ) => Promise<unknown>;
  clearCanvas: () => void;
}

export async function archiveAndStartNewCanvas({
  coupleId,
  strokes,
  captureSnapshot,
  saveCurrentCanvas,
  clearCanvas,
}: StartNewCanvasInput): Promise<void> {
  if (strokes.length > 0) {
    const snapshotBase64 = captureSnapshot();
    await saveCurrentCanvas(strokes, snapshotBase64);
  }

  clearCanvas();

  if (coupleId) {
    await clearRoomStrokes(coupleId);
  }
}
