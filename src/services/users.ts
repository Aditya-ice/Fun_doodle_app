import { doc, getDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/services/firebase';
import type { User } from '@/types/user';

export async function getUserProfile(uid: string): Promise<Pick<User, 'displayName' | 'avatarUrl'> | null> {
  if (!isFirebaseConfigured || !db) return null;

  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;

  const data = snap.data();
  return {
    displayName: (data.displayName as string) ?? 'Partner',
    avatarUrl: (data.avatarUrl as string | null) ?? null,
  };
}

export function subscribeToUserProfile(
  uid: string,
  onProfile: (profile: Pick<User, 'displayName' | 'avatarUrl'>) => void,
): () => void {
  if (!isFirebaseConfigured || !db) {
    onProfile({ displayName: 'Partner', avatarUrl: null });
    return () => undefined;
  }

  return onSnapshot(doc(db, 'users', uid), (snap) => {
    if (!snap.exists()) {
      onProfile({ displayName: 'Partner', avatarUrl: null });
      return;
    }

    const data = snap.data();
    onProfile({
      displayName: (data.displayName as string) ?? 'Partner',
      avatarUrl: (data.avatarUrl as string | null) ?? null,
    });
  });
}

export async function updateDisplayName(uid: string, displayName: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;

  const trimmed = displayName.trim();
  if (!trimmed) return;

  await updateDoc(doc(db, 'users', uid), { displayName: trimmed });
}
