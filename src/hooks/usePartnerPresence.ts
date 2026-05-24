import { useEffect, useRef, useState } from 'react';
import { subscribeToCursors, updateCursor } from '@/services/sync';
import { config } from '@/constants/config';
import type { CursorState, PartnerPresence } from '@/types/drawing';

const OFFLINE_THRESHOLD_MS = 60_000;

export function usePartnerPresence(
  coupleId: string | null,
  userId: string | null,
  partnerId: string | null,
) {
  const [partnerCursor, setPartnerCursor] = useState<CursorState | null>(null);
  const [presence, setPresence] = useState<PartnerPresence>('offline');
  const lastUpdateRef = useRef<number>(0);

  useEffect(() => {
    if (!coupleId || !userId || !partnerId) return undefined;

    return subscribeToCursors(coupleId, userId, (_partnerId, cursor) => {
      setPartnerCursor(cursor);

      const lastSeen = typeof cursor.lastSeen === 'number' ? cursor.lastSeen : Date.now();
      const isRecent = Date.now() - lastSeen < OFFLINE_THRESHOLD_MS;

      if (!isRecent) {
        setPresence('offline');
      } else if (cursor.isDrawing) {
        setPresence('drawing');
      } else {
        setPresence('online');
      }
    });
  }, [coupleId, partnerId, userId]);

  const publishCursor = (cursor: Omit<CursorState, 'lastSeen'>) => {
    if (!coupleId || !userId) return;

    const now = Date.now();
    if (now - lastUpdateRef.current < config.cursorUpdateIntervalMs) return;

    lastUpdateRef.current = now;
    void updateCursor(coupleId, userId, cursor);
  };

  return { partnerCursor, presence, publishCursor };
}
