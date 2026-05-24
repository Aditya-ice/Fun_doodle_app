import { useEffect } from 'react';
import { subscribeToUserProfile } from '@/services/users';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';

export function usePartner(): string {
  const partnerId = useAuthStore((state) => state.user?.partnerId ?? null);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);
  const partnerName = useSettingsStore((state) => state.partnerName);
  const setPartnerName = useSettingsStore((state) => state.setPartnerName);

  useEffect(() => {
    if (!partnerId) {
      if (!isDemoMode) {
        setPartnerName('Partner');
      }
      return undefined;
    }

    if (partnerId === 'demo-partner') {
      setPartnerName('Maya');
      return undefined;
    }

    return subscribeToUserProfile(partnerId, (profile) => {
      setPartnerName(profile.displayName);
    });
  }, [isDemoMode, partnerId, setPartnerName]);

  return partnerName;
}
