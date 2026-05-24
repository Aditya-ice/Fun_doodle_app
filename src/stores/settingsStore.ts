import { create } from 'zustand';

interface SettingsState {
  darkMode: boolean;
  hapticsEnabled: boolean;
  notificationsEnabled: boolean;
  privateGallery: boolean;
  partnerName: string;
  setDarkMode: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setPrivateGallery: (enabled: boolean) => void;
  setPartnerName: (name: string) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  darkMode: false,
  hapticsEnabled: true,
  notificationsEnabled: true,
  privateGallery: false,
  partnerName: 'Partner',
  setDarkMode: (darkMode) => set({ darkMode }),
  setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
  setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
  setPrivateGallery: (privateGallery) => set({ privateGallery }),
  setPartnerName: (partnerName) => set({ partnerName }),
}));
