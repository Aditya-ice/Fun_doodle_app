import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { config } from '@/constants/config';
import { db, functions, isFirebaseConfigured } from '@/services/firebase';
import { generateInviteCode } from '@/utils/colors';
import type { Couple, InviteCode } from '@/types/user';

export type PairingErrorCode =
  | 'invalid'
  | 'expired'
  | 'used'
  | 'already-paired'
  | 'self-redeem'
  | 'unknown';

export class PairingError extends Error {
  constructor(
    message: string,
    readonly code: PairingErrorCode = 'unknown',
  ) {
    super(message);
    this.name = 'PairingError';
  }
}

function mapFunctionsError(code: string | undefined, message: string): PairingError {
  switch (code) {
    case 'functions/not-found':
    case 'functions/deadline-exceeded':
      return new PairingError(message, 'expired');
    case 'functions/already-exists':
    case 'functions/failed-precondition':
    case 'functions/aborted':
      if (message.toLowerCase().includes('expired')) {
        return new PairingError(message, 'expired');
      }
      if (message.toLowerCase().includes('used')) {
        return new PairingError(message, 'used');
      }
      if (message.toLowerCase().includes('already paired')) {
        return new PairingError(message, 'already-paired');
      }
      return new PairingError(message, 'unknown');
    case 'functions/invalid-argument':
      if (message.toLowerCase().includes('own invite')) {
        return new PairingError(message, 'self-redeem');
      }
      return new PairingError(message, 'invalid');
    default:
      return new PairingError(message, 'unknown');
  }
}

export function formatInviteTtlLabel(): string {
  const minutes = config.inviteCodeTtlMinutes;
  if (minutes >= 60 && minutes % 60 === 0) {
    const hours = minutes / 60;
    return hours === 1 ? '1 hour' : `${hours} hours`;
  }
  return `${minutes} minutes`;
}

export async function createInviteCode(userId: string): Promise<string> {
  if (!isFirebaseConfigured || !db) {
    return generateInviteCode(config.inviteCodeLength);
  }

  const userSnap = await getDoc(doc(db, 'users', userId));
  if (userSnap.exists() && userSnap.data()?.coupleId) {
    throw new PairingError('You are already paired. Unpair before creating a new invite.', 'already-paired');
  }

  const code = generateInviteCode(config.inviteCodeLength);
  const expiresAt = Timestamp.fromDate(
    new Date(Date.now() + config.inviteCodeTtlMinutes * 60 * 1000),
  );

  const invite: InviteCode = {
    code,
    createdBy: userId,
    createdAt: null,
    expiresAt,
    used: false,
  };

  await setDoc(doc(db, 'inviteCodes', code), {
    ...invite,
    createdAt: serverTimestamp(),
  });

  return code;
}

export async function redeemInviteCode(code: string, userId: string): Promise<Couple | null> {
  if (!isFirebaseConfigured || !db) {
    return {
      id: 'demo-couple',
      userA: 'demo-user',
      userB: userId,
      pairedAt: null,
      activeCanvasId: 'demo-canvas',
      status: 'active',
    };
  }

  const normalized = code.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (normalized.length !== config.inviteCodeLength) {
    throw new PairingError('Enter a valid 6-character invite code.', 'invalid');
  }

  if (!functions) {
    throw new PairingError(
      'Pairing is unavailable. Deploy Cloud Functions (redeemInviteCode) and try again.',
      'unknown',
    );
  }

  try {
    const redeem = httpsCallable<
      { code: string },
      { coupleId: string; partnerId: string; activeCanvasId: string }
    >(functions, 'redeemInviteCode');

    const result = await redeem({ code: normalized });
    const { coupleId, partnerId, activeCanvasId } = result.data;

    return {
      id: coupleId,
      userA: partnerId,
      userB: userId,
      pairedAt: null,
      activeCanvasId,
      status: 'active',
    };
  } catch (err: unknown) {
    const firebaseError = err as { code?: string; message?: string };
    const message = firebaseError.message ?? 'Unable to connect with your partner.';
    throw mapFunctionsError(firebaseError.code, message);
  }
}

export async function unpairCouple(coupleId: string): Promise<void> {
  if (!isFirebaseConfigured || coupleId.startsWith('demo-')) return;

  if (!functions) {
    throw new PairingError(
      'Unpair is unavailable. Deploy Cloud Functions (unpairCouple) and try again.',
      'unknown',
    );
  }

  try {
    const unpair = httpsCallable<{ coupleId: string }, { success: true }>(
      functions,
      'unpairCouple',
    );
    await unpair({ coupleId });
  } catch (err: unknown) {
    const firebaseError = err as { message?: string };
    throw new PairingError(firebaseError.message ?? 'Unable to unpair.', 'unknown');
  }
}

export async function getCouple(coupleId: string): Promise<Couple | null> {
  if (!isFirebaseConfigured || !db) return null;

  const snap = await getDoc(doc(db, 'couples', coupleId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<Couple, 'id'>) };
}
