import { useEffect, useState } from 'react';
import { getCouple } from '@/services/pairing';
import type { Couple } from '@/types/user';

export function useCouple(coupleId: string | null) {
  const [couple, setCouple] = useState<Couple | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(coupleId));

  useEffect(() => {
    if (!coupleId) {
      setCouple(null);
      setIsLoading(false);
      return;
    }

    let mounted = true;
    setIsLoading(true);

    void getCouple(coupleId).then((result) => {
      if (mounted) {
        setCouple(result);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, [coupleId]);

  return { couple, isLoading };
}
