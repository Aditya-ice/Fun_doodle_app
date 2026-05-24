# CLAUDE.md — Ours (Collaborative Drawing App for Couples)

## Project overview

Ours is a cross-platform mobile app that gives couples a shared drawing canvas. Both partners can draw on the same widget simultaneously, see each other's strokes in real time, and revisit past drawings together. Think of it as a love letter that's always alive — a tiny shared space that lives on their home screens.

## Tech stack

| Layer | Technology | Why |
|---|---|---|
| Framework | React Native + Expo (SDK 52+) | One codebase, both platforms, OTA updates |
| Drawing engine | `react-native-skia` (via `@shopify/react-native-skia`) | GPU-accelerated, smooth Bézier curves, native touch |
| Real-time sync | Firebase Realtime Database | Zero backend to build for MVP, built-in listeners, offline support |
| Auth | Firebase Auth (email + Apple + Google sign-in) | Couples need accounts, Firebase handles it |
| Storage | Firebase Cloud Storage | Canvas snapshots, profile photos |
| Database | Firestore | User profiles, couple metadata, canvas gallery |
| Push notifications | Firebase Cloud Messaging (FCM) | "Your partner is drawing!" alerts |
| Home screen widget | Native modules (Swift WidgetKit / Kotlin Glance) | Show latest canvas on home screen |
| Navigation | Expo Router (file-based routing) | Clean navigation, deep linking |
| State management | Zustand | Lightweight, minimal boilerplate |
| Animations | `react-native-reanimated` | Smooth UI transitions |

## Project structure

```
ours/
├── CLAUDE.md                    # This file
├── DESIGN.md                    # Design system & aesthetic guide
├── app.json                     # Expo config
├── package.json
├── tsconfig.json
├── app/                         # Expo Router pages
│   ├── _layout.tsx              # Root layout (auth gate + providers)
│   ├── index.tsx                # Splash / entry redirect
│   ├── (auth)/                  # Unauthenticated routes
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   └── pair.tsx             # Couple pairing flow
│   └── (app)/                   # Authenticated routes
│       ├── _layout.tsx          # Tab navigator
│       ├── canvas.tsx           # Main drawing screen
│       ├── gallery.tsx          # Past drawings
│       ├── settings.tsx         # Profile, partner, preferences
│       └── gallery/[id].tsx     # View a saved drawing
├── src/
│   ├── components/
│   │   ├── canvas/
│   │   │   ├── DrawingCanvas.tsx      # Core Skia canvas component
│   │   │   ├── Toolbar.tsx            # Color picker, brush size, tools
│   │   │   ├── PartnerCursor.tsx      # Live cursor showing partner's position
│   │   │   ├── StrokeRenderer.tsx     # Renders all strokes on canvas
│   │   │   └── UndoRedoControls.tsx
│   │   ├── pairing/
│   │   │   ├── InviteCodeGenerator.tsx
│   │   │   └── CodeEntry.tsx
│   │   ├── gallery/
│   │   │   ├── CanvasCard.tsx
│   │   │   └── CanvasGrid.tsx
│   │   └── shared/
│   │       ├── Avatar.tsx
│   │       ├── Button.tsx
│   │       ├── StatusPill.tsx         # "Partner online" / "Drawing..."
│   │       └── Header.tsx
│   ├── hooks/
│   │   ├── useDrawing.ts             # Drawing state machine
│   │   ├── useRealtimeSync.ts        # Firebase RTDB stroke sync
│   │   ├── usePartnerPresence.ts     # Online/offline/drawing status
│   │   ├── useCouple.ts             # Couple relationship data
│   │   └── useCanvasHistory.ts      # Undo/redo stack
│   ├── services/
│   │   ├── firebase.ts              # Firebase init
│   │   ├── auth.ts                  # Auth helpers
│   │   ├── sync.ts                  # Real-time stroke sync logic
│   │   ├── storage.ts               # Canvas snapshot upload/download
│   │   ├── pairing.ts              # Couple pairing (invite codes)
│   │   └── notifications.ts        # Push notification setup
│   ├── stores/
│   │   ├── drawingStore.ts          # Zustand: strokes, tools, colors
│   │   ├── authStore.ts             # Zustand: user, couple state
│   │   └── settingsStore.ts         # Zustand: preferences
│   ├── types/
│   │   ├── drawing.ts               # Stroke, Point, Tool types
│   │   ├── user.ts                  # User, Couple types
│   │   └── canvas.ts                # Canvas, Gallery types
│   ├── utils/
│   │   ├── pathSmoothing.ts         # Bézier curve interpolation
│   │   ├── strokeOptimizer.ts       # Reduce point count for sync
│   │   └── colors.ts                # Color palette helpers
│   └── constants/
│       ├── theme.ts                 # Design tokens (see DESIGN.md)
│       └── config.ts                # App config, feature flags
├── native-modules/
│   ├── ios/
│   │   └── Widget/                  # WidgetKit extension
│   │       ├── WidgetBundle.swift
│   │       ├── OursWidget.swift
│   │       └── CanvasSnapshotView.swift
│   └── android/
│       └── widget/                  # Glance widget
│           ├── OursWidget.kt
│           └── CanvasSnapshotView.kt
├── assets/
│   ├── fonts/
│   └── images/
└── firebase/
    ├── firestore.rules
    ├── database.rules.json          # RTDB security rules
    └── storage.rules
```

## Data model

### Firebase Realtime Database (for live sync — low latency)

```
/rooms/{coupleId}/
  strokes/
    {strokeId}: {
      userId: string
      points: number[][]          # [[x, y], [x, y], ...]
      color: string               # Hex
      width: number
      tool: "pen" | "eraser"
      timestamp: number           # ServerValue.TIMESTAMP
    }
  cursors/
    {userId}: {
      x: number
      y: number
      isDrawing: boolean
      lastSeen: number
    }
  meta/
    backgroundColor: string
    lastUpdatedBy: string
    lastUpdatedAt: number
```

### Firestore (for persistent data)

```
users/{uid}:
  displayName: string
  email: string
  avatarUrl: string | null
  partnerId: string | null
  coupleId: string | null
  createdAt: Timestamp
  fcmToken: string

couples/{coupleId}:
  userA: string (uid)
  userB: string (uid)
  pairedAt: Timestamp
  activeCanvasId: string
  status: "active" | "paused"

canvases/{canvasId}:
  coupleId: string
  createdAt: Timestamp
  updatedAt: Timestamp
  snapshotUrl: string | null      # Cloud Storage URL
  strokeCount: number
  title: string | null            # Optional name for gallery

inviteCodes/{code}:
  createdBy: string (uid)
  createdAt: Timestamp
  expiresAt: Timestamp            # TTL: 15 minutes
  used: boolean
```

## Core types (TypeScript)

```typescript
// src/types/drawing.ts

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  id: string;
  userId: string;
  points: Point[];
  color: string;
  width: number;
  tool: "pen" | "eraser";
  timestamp: number;
}

interface CursorState {
  x: number;
  y: number;
  isDrawing: boolean;
  lastSeen: number;
}

interface CanvasState {
  strokes: Stroke[];
  myStrokes: Stroke[];            // Optimistic local strokes
  partnerStrokes: Stroke[];       // Received from sync
  currentStroke: Stroke | null;   // In-progress stroke
  backgroundColor: string;
  undoStack: Stroke[];
  redoStack: Stroke[];
}
```

## Key implementation details

### Stroke sync protocol

1. User touches canvas → create local stroke, render immediately (optimistic)
2. On touch move → append points to local stroke, render each frame
3. On touch end → finalize stroke, push to Firebase RTDB at `/rooms/{coupleId}/strokes/{id}`
4. Partner's Firebase listener fires → deserialize stroke → render on their canvas
5. Cursor position updates stream to `/rooms/{coupleId}/cursors/{userId}` at ~10fps (throttled)

### Point optimization before sync

Raw touch input generates too many points. Before sending to Firebase:
- Apply Ramer-Douglas-Peucker simplification (epsilon = 1.5)
- Cap at 200 points per stroke
- This reduces payload from ~2KB to ~300 bytes per stroke

### Offline support

- Use Firebase RTDB's built-in offline persistence
- Queue strokes locally when offline
- On reconnect, Firebase replays queued writes automatically
- Show "offline" badge in StatusPill component

### Undo/redo

- Undo removes the user's last stroke from Firebase (only their own strokes)
- Redo re-adds it
- Stack is local only — each user has independent undo history
- Max undo depth: 30 strokes

### Canvas lifecycle

- New couple → create first canvas automatically
- "New canvas" button → snapshot current canvas → save to Firestore + Cloud Storage → clear RTDB strokes → create new canvas document
- Gallery shows all saved canvases as snapshot thumbnails

### Couple pairing flow

1. Partner A taps "Invite partner" → generates 6-digit alphanumeric code
2. Code stored in Firestore `inviteCodes` collection with 15-min TTL
3. Partner B enters code on their pair screen
4. Cloud Function validates code, creates `couple` document, links both `user` docs
5. Both redirected to shared canvas

### Home screen widget

- Renders a static PNG snapshot of the latest canvas
- Updated when either partner saves or every 30 minutes via background fetch
- Tapping opens the app directly to the live canvas
- iOS: WidgetKit with SwiftUI, reads snapshot from shared App Group container
- Android: Glance (Jetpack Compose), reads snapshot from internal storage

### Push notifications

Trigger notifications for:
- "Your partner started drawing!" — when partner's cursor appears after >5 min idle
- "New drawing saved" — when partner saves a canvas to gallery
- "You have a pairing invite" — when invite code is created
- Respect quiet hours (configurable in settings)

## Security rules

### RTDB rules (database.rules.json)

```json
{
  "rules": {
    "rooms": {
      "$coupleId": {
        ".read": "auth != null && root.child('couples').child($coupleId).child('userA').val() === auth.uid || root.child('couples').child($coupleId).child('userB').val() === auth.uid",
        ".write": "auth != null && root.child('couples').child($coupleId).child('userA').val() === auth.uid || root.child('couples').child($coupleId).child('userB').val() === auth.uid"
      }
    }
  }
}
```

Only the two users in a couple can read/write their shared canvas.

### Firestore rules

```
match /users/{uid} {
  allow read, write: if request.auth.uid == uid;
}
match /couples/{coupleId} {
  allow read: if request.auth.uid == resource.data.userA
              || request.auth.uid == resource.data.userB;
  allow write: if request.auth.uid == resource.data.userA
               || request.auth.uid == resource.data.userB;
}
match /canvases/{canvasId} {
  allow read, write: if isCouplePartner(resource.data.coupleId);
}
```

## Build phases

### Phase 1 — MVP (week 1-2)
- [ ] Expo project scaffold with TypeScript
- [ ] Firebase project setup (RTDB + Firestore + Auth)
- [ ] Auth flow (email signup/login)
- [ ] Drawing canvas with `react-native-skia` (local only)
- [ ] Color picker + brush size toolbar
- [ ] Real-time stroke sync via Firebase RTDB
- [ ] Partner cursor presence

### Phase 2 — Pairing + polish (week 3)
- [ ] Couple pairing flow (invite codes)
- [ ] Partner status pill (online / drawing / offline)
- [ ] Undo/redo
- [ ] Eraser tool
- [ ] Canvas clear with confirmation

### Phase 3 — Gallery + persistence (week 4)
- [ ] Canvas snapshot (export canvas to PNG)
- [ ] Save to Cloud Storage
- [ ] Gallery screen with saved drawings
- [ ] New canvas creation
- [ ] Canvas title editing

### Phase 4 — Engagement (week 5-6)
- [ ] Push notifications
- [ ] Home screen widget (iOS + Android)
- [ ] Onboarding flow
- [ ] Settings (profile, quiet hours, theme)
- [ ] App Store / Play Store submission prep

## Commands

```bash
# Install dependencies
npx create-expo-app ours --template expo-template-blank-typescript
cd ours
npx expo install @shopify/react-native-skia
npx expo install expo-router
npm install zustand
npm install firebase
npm install react-native-reanimated

# Run dev
npx expo start

# Build
eas build --platform ios
eas build --platform android
```

## Code conventions

- TypeScript strict mode, no `any`
- Functional components only, hooks for all logic
- File naming: PascalCase for components, camelCase for hooks/utils/services
- One component per file
- Colocate styles with components (StyleSheet.create at bottom of file)
- All Firebase calls go through service layer (`src/services/`), never directly from components
- Use Zustand selectors for performance — never subscribe to entire store
- Comments: only "why", never "what"
- Errors: always catch and surface to user via toast, never swallow silently

## Testing

- Unit: Jest for services and utils
- Component: React Native Testing Library
- E2E: Detox for critical flows (pairing, drawing, sync)
- Test the sync layer with mock Firebase — verify strokes arrive, cursor updates throttle, offline queue replays

## Performance targets

- Stroke rendering: 60fps on mid-range devices
- Sync latency: <200ms stroke delivery to partner
- App cold start: <2 seconds
- Canvas snapshot: <500ms
- Bundle size: <15MB

## Environment variables

```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_DATABASE_URL=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

## Important notes for Claude Code

- Always read DESIGN.md before building any UI component — it has the exact colors, fonts, spacing, and component patterns to use
- When implementing the drawing canvas, start with local drawing first, verify it works at 60fps, then add sync
- Firebase RTDB is for real-time hot data (strokes, cursors). Firestore is for cold data (profiles, gallery). Never mix these roles
- Stroke sync must be optimistic — render locally first, sync in background. The user should never feel latency
- The eraser is implemented as a white stroke with `blendMode: 'clear'` in Skia, not by deleting points
- Throttle cursor position updates to 100ms intervals — unthrottled updates flood the database
- Use `firebase.database.ServerValue.TIMESTAMP` for all timestamps — never `Date.now()`
- The home screen widget is a native module — it cannot be built with React Native. Plan for ~100 lines of Swift and ~100 lines of Kotlin
- Test on both iOS simulator and Android emulator from day one — Skia rendering can differ
