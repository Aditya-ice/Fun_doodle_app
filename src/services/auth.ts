import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured, missingFirebaseEnv } from '@/services/firebase';
import type { User } from '@/types/user';

function firebaseSetupError(): Error {
  const suffix = missingFirebaseEnv.length
    ? ` Missing: ${missingFirebaseEnv.join(', ')}.`
    : '';
  return new Error(`Firebase is not configured. Use demo mode or add your .env keys.${suffix}`);
}

function mapFirebaseUser(firebaseUser: FirebaseUser, profile?: Partial<User>): User {
  return {
    uid: firebaseUser.uid,
    displayName: profile?.displayName ?? firebaseUser.displayName ?? 'Artist',
    email: firebaseUser.email ?? '',
    avatarUrl: profile?.avatarUrl ?? null,
    partnerId: profile?.partnerId ?? null,
    coupleId: profile?.coupleId ?? null,
    createdAt: profile?.createdAt ?? null,
    fcmToken: profile?.fcmToken ?? null,
  };
}

export async function signUp(email: string, password: string, displayName: string): Promise<User> {
  if (!isFirebaseConfigured || !auth || !db) {
    throw firebaseSetupError();
  }

  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName });

  const user: User = {
    uid: credential.user.uid,
    displayName,
    email,
    avatarUrl: null,
    partnerId: null,
    coupleId: null,
    createdAt: null,
    fcmToken: null,
  };

  await setDoc(doc(db, 'users', credential.user.uid), {
    ...user,
    createdAt: serverTimestamp(),
  });

  return user;
}

export async function signIn(email: string, password: string): Promise<User> {
  if (!isFirebaseConfigured || !auth || !db) {
    throw firebaseSetupError();
  }

  const credential = await signInWithEmailAndPassword(auth, email, password);
  const profileSnap = await getDoc(doc(db, 'users', credential.user.uid));
  const profile = profileSnap.exists() ? (profileSnap.data() as Partial<User>) : undefined;
  return mapFirebaseUser(credential.user, profile);
}

export async function signOut(): Promise<void> {
  if (!auth) return;
  await firebaseSignOut(auth);
}

export function subscribeToAuthChanges(callback: (user: User | null) => void): () => void {
  if (!isFirebaseConfigured || !auth || !db) {
    callback(null);
    return () => undefined;
  }

  const firestore = db;
  let unsubscribeProfile: (() => void) | null = null;

  const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
    unsubscribeProfile?.();
    unsubscribeProfile = null;

    if (!firebaseUser) {
      callback(null);
      return;
    }

    unsubscribeProfile = onSnapshot(doc(firestore, 'users', firebaseUser.uid), (profileSnap) => {
      const profile = profileSnap.exists() ? (profileSnap.data() as Partial<User>) : undefined;
      callback(mapFirebaseUser(firebaseUser, profile));
    });
  });

  return () => {
    unsubscribeProfile?.();
    unsubscribeAuth();
  };
}

export function createDemoUser(displayName: string): User {
  return {
    uid: 'demo-user',
    displayName,
    email: 'demo@ours.app',
    avatarUrl: null,
    partnerId: 'demo-partner',
    coupleId: 'demo-couple',
    createdAt: null,
    fcmToken: null,
  };
}
