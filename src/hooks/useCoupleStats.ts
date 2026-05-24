import { useEffect, useState } from 'react';
import { listGalleryCanvases } from '@/services/canvas';
import { getCouple } from '@/services/pairing';
import type { Timestamp } from 'firebase/firestore';

interface CoupleStats {
  drawingCount: number;
  daysPaired: number;
  pairedSinceLabel: string;
  isLoading: boolean;
}

function formatPairedSince(pairedAt: Timestamp | null): string {
  if (!pairedAt || typeof pairedAt.toMillis !== 'function') {
    return 'Paired recently';
  }

  const date = new Date(pairedAt.toMillis());
  return `Paired since ${date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}`;
}

function daysSince(pairedAt: Timestamp | null): number {
  if (!pairedAt || typeof pairedAt.toMillis !== 'function') return 0;
  const diffMs = Date.now() - pairedAt.toMillis();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function useCoupleStats(coupleId: string | null): CoupleStats {
  const [drawingCount, setDrawingCount] = useState(0);
  const [pairedSinceLabel, setPairedSinceLabel] = useState('Paired recently');
  const [daysPaired, setDaysPaired] = useState(0);
  const [isLoading, setIsLoading] = useState(Boolean(coupleId));

  useEffect(() => {
    if (!coupleId || coupleId.startsWith('demo-')) {
      setDrawingCount(12);
      setDaysPaired(42);
      setPairedSinceLabel('Paired since May 2026');
      setIsLoading(false);
      return;
    }

    let mounted = true;
    setIsLoading(true);

    void (async () => {
      try {
        const [couple, gallery] = await Promise.all([
          getCouple(coupleId),
          listGalleryCanvases(coupleId),
        ]);

        if (!mounted) return;

        setDrawingCount(gallery.length);
        setPairedSinceLabel(formatPairedSince(couple?.pairedAt ?? null));
        setDaysPaired(daysSince(couple?.pairedAt ?? null));
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [coupleId]);

  return {
    drawingCount,
    daysPaired,
    pairedSinceLabel,
    isLoading,
  };
}
