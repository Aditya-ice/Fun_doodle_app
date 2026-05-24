const firebaseEnv = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const missingFirebaseEnv = Object.entries(firebaseEnv)
  .filter(([, value]) => !value)
  .map(([key]) => key);

export const config = {
  firebaseEnv,
  missingFirebaseEnv,
  inviteCodeLength: 6,
  inviteCodeTtlMinutes: 15,
  cursorUpdateIntervalMs: 100,
  strokeSimplifyEpsilon: 1.5,
  maxPointsPerStroke: 200,
  maxUndoDepth: 30,
  demoMode: missingFirebaseEnv.length > 0,
};
