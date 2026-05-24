import { create } from 'zustand';
import type { User } from '@/types/user';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isDemoMode: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setDemoMode: (enabled: boolean) => void;
  signOut: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isDemoMode: false,
  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
  setDemoMode: (isDemoMode) => set({ isDemoMode }),
  signOut: () => set({ user: null, isDemoMode: false }),
}));
