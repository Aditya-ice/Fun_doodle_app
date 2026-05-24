# Ours

A collaborative drawing app for couples — shared canvas, real-time sync, and a warm intimate design.

## Quick start

```bash
nvm use
corepack pnpm install
corepack pnpm expo start
```

Press `i` for iOS simulator, `a` for Android emulator, or scan the QR code with Expo Go.

### Demo mode (no Firebase)

If you have not configured Firebase yet, the app runs in **demo mode**:

1. Open the app
2. Tap **Try demo mode** on the login screen
3. Tap **Skip** on the pairing screen
4. Start drawing on the canvas

## Firebase setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication** (Email/Password)
3. Create **Firestore**, **Realtime Database**, and **Storage**
4. Copy `.env.example` to `.env` and fill in your keys:

```bash
cp .env.example .env
```

5. Deploy security rules and Cloud Functions:

```bash
firebase deploy --only firestore:rules,database,storage
cd functions && npm install && npm run build && cd ..
firebase deploy --only functions
```

The app stays in demo mode until every `EXPO_PUBLIC_FIREBASE_*` value is present.

**Pairing** uses the `redeemInviteCode` Cloud Function when Firebase is configured (atomic couple + user updates). A client-side fallback remains for local testing without deployed functions.

**Unpair** uses the `unpairCouple` Cloud Function and clears the shared RTDB room strokes.

## Checks

```bash
corepack pnpm exec tsc --noEmit
corepack pnpm dlx expo-doctor
```

## Project structure

See `CLAUDE.md` for architecture, data model, and build phases.

## Design

Visual specs live in `DESIGN.md`. HTML mockups are in `Ours Front-End.html`.

## Build

```bash
corepack pnpm expo prebuild
eas build --platform ios
eas build --platform android
```

Skia requires a development build — Expo Go has limited Skia support. For full canvas functionality, use:

```bash
corepack pnpm expo run:ios
# or
corepack pnpm expo run:android
```
