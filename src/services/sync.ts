import {
  child,
  ref,
  set,
  remove,
  onChildAdded,
  onChildRemoved,
  onValue,
  serverTimestamp,
  type DatabaseReference,
} from 'firebase/database';
import { rtdb, isFirebaseConfigured } from '@/services/firebase';
import { config } from '@/constants/config';
import { optimizeStrokePoints } from '@/utils/strokeOptimizer';
import type { CursorState, Stroke } from '@/types/drawing';

function getRoomRef(coupleId: string): DatabaseReference | null {
  if (!isFirebaseConfigured || !rtdb) return null;
  return ref(rtdb, `rooms/${coupleId}`);
}

export async function pushStroke(coupleId: string, stroke: Stroke): Promise<void> {
  const roomRef = getRoomRef(coupleId);
  if (!roomRef) return;

  const optimizedPoints = optimizeStrokePoints(
    stroke.points,
    config.strokeSimplifyEpsilon,
    config.maxPointsPerStroke,
  );

  await set(child(roomRef, `strokes/${stroke.id}`), {
    userId: stroke.userId,
    points: optimizedPoints.map((point) => [point.x, point.y]),
    color: stroke.color,
    width: stroke.width,
    tool: stroke.tool,
    timestamp: serverTimestamp(),
  });
}

export async function deleteStroke(coupleId: string, strokeId: string): Promise<void> {
  if (!isFirebaseConfigured || !rtdb) return;
  await remove(ref(rtdb, `rooms/${coupleId}/strokes/${strokeId}`));
}

export async function updateCursor(
  coupleId: string,
  userId: string,
  cursor: Omit<CursorState, 'lastSeen'>,
): Promise<void> {
  if (!isFirebaseConfigured || !rtdb) return;

  await set(ref(rtdb, `rooms/${coupleId}/cursors/${userId}`), {
    ...cursor,
    lastSeen: serverTimestamp(),
  });
}

export function subscribeToStrokes(
  coupleId: string,
  userId: string,
  onStrokeAdded: (stroke: Stroke) => void,
  onStrokeRemoved: (strokeId: string) => void,
): () => void {
  if (!isFirebaseConfigured || !rtdb) return () => undefined;

  const strokesRef = ref(rtdb, `rooms/${coupleId}/strokes`);

  const addedListener = onChildAdded(strokesRef, (snapshot) => {
    const strokeData = snapshot.val() as {
      userId: string;
      points: number[][];
      color: string;
      width: number;
      tool: 'pen' | 'eraser';
      timestamp: number;
    };

    if (!strokeData || strokeData.userId === userId) return;

    onStrokeAdded({
      id: snapshot.key ?? '',
      userId: strokeData.userId,
      points: strokeData.points.map(([x, y]) => ({ x, y })),
      color: strokeData.color,
      width: strokeData.width,
      tool: strokeData.tool,
      timestamp: strokeData.timestamp,
    });
  });

  const removedListener = onChildRemoved(strokesRef, (snapshot) => {
    if (!snapshot.key) return;
    onStrokeRemoved(snapshot.key);
  });

  return () => {
    addedListener();
    removedListener();
  };
}

export function subscribeToCursors(
  coupleId: string,
  userId: string,
  onCursorUpdate: (partnerId: string, cursor: CursorState) => void,
): () => void {
  if (!isFirebaseConfigured || !rtdb) return () => undefined;

  const cursorsRef = ref(rtdb, `rooms/${coupleId}/cursors`);

  const unsubscribe = onValue(cursorsRef, (snapshot) => {
    const data = snapshot.val() as Record<string, CursorState> | null;
    if (!data) return;

    Object.entries(data).forEach(([partnerId, cursor]) => {
      if (partnerId === userId) return;
      onCursorUpdate(partnerId, cursor);
    });
  });

  return unsubscribe;
}

export async function clearRoomStrokes(coupleId: string): Promise<void> {
  if (!isFirebaseConfigured || !rtdb) return;
  await remove(ref(rtdb, `rooms/${coupleId}/strokes`));
}
