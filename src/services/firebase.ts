import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  type Firestore,
} from 'firebase/firestore';
import { Platform } from 'react-native';
import { getDatabase, type Database } from 'firebase/database';
import { getFunctions, type Functions } from 'firebase/functions';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { config } from '@/constants/config';

export const isFirebaseConfigured = !config.demoMode;
export const missingFirebaseEnv = config.missingFirebaseEnv;

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let rtdb: Database | null = null;
let storage: FirebaseStorage | null = null;
let functions: Functions | null = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApp() : initializeApp(config.firebaseEnv);
  auth = getAuth(app);

  try {
    db =
      Platform.OS === 'web'
        ? initializeFirestore(app, {
            localCache: persistentLocalCache(),
          })
        : getFirestore(app);
  } catch {
    db = getFirestore(app);
  }

  rtdb = getDatabase(app);
  storage = getStorage(app);
  functions = getFunctions(app);
}

export { app, auth, db, rtdb, storage, functions };
