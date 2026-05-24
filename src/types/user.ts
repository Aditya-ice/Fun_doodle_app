import type { Timestamp } from 'firebase/firestore';

export interface User {
  uid: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  partnerId: string | null;
  coupleId: string | null;
  createdAt: Timestamp | null;
  fcmToken: string | null;
}

export interface Couple {
  id: string;
  userA: string;
  userB: string;
  pairedAt: Timestamp | null;
  activeCanvasId: string;
  status: 'active' | 'paused';
}

export interface InviteCode {
  code: string;
  createdBy: string;
  createdAt: Timestamp | null;
  expiresAt: Timestamp | null;
  used: boolean;
}
