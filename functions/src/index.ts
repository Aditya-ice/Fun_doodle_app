import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getDatabase } from 'firebase-admin/database';
import { onCall, HttpsError } from 'firebase-functions/v2/https';

initializeApp();

const db = getFirestore();
const rtdb = getDatabase();

interface RedeemInviteRequest {
  code: string;
}

interface RedeemInviteResponse {
  coupleId: string;
  partnerId: string;
  activeCanvasId: string;
}

interface UnpairRequest {
  coupleId: string;
}

function normalizeCode(code: string): string {
  return code.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

export const redeemInviteCode = onCall<RedeemInviteRequest, Promise<RedeemInviteResponse>>(
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Sign in to connect with your partner.');
    }

    const userId = request.auth.uid;
    const code = normalizeCode(request.data?.code ?? '');

    if (code.length !== 6) {
      throw new HttpsError('invalid-argument', 'Enter a valid 6-character invite code.');
    }

    const redeemerRef = db.collection('users').doc(userId);
    const inviteRef = db.collection('inviteCodes').doc(code);
    const coupleId = `couple_${Date.now()}`;
    const activeCanvasId = `canvas_${Date.now()}`;
    let partnerId = '';

    await db.runTransaction(async (transaction) => {
      const freshInvite = await transaction.get(inviteRef);
      const redeemerSnap = await transaction.get(redeemerRef);

      if (!redeemerSnap.exists) {
        throw new HttpsError('failed-precondition', 'Create your profile before pairing.');
      }

      if (redeemerSnap.data()?.coupleId) {
        throw new HttpsError('already-exists', 'You are already paired with a partner.');
      }

      if (!freshInvite.exists) {
        throw new HttpsError('not-found', 'That code is invalid or expired.');
      }

      const invite = freshInvite.data()!;
      if (invite.used) {
        throw new HttpsError('aborted', 'That invite code was just used. Try again.');
      }

      partnerId = invite.createdBy as string;

      if (partnerId === userId) {
        throw new HttpsError('invalid-argument', 'You cannot redeem your own invite code.');
      }

      const expiresAt = invite.expiresAt as Timestamp | undefined;
      if (expiresAt && expiresAt.toMillis() < Date.now()) {
        throw new HttpsError('deadline-exceeded', 'That invite code has expired.');
      }

      const inviterRef = db.collection('users').doc(partnerId);
      const inviterSnap = await transaction.get(inviterRef);

      if (!inviterSnap.exists) {
        throw new HttpsError('not-found', 'The partner who created this code no longer exists.');
      }

      if (inviterSnap.data()?.coupleId) {
        throw new HttpsError('failed-precondition', 'Your partner is already paired with someone else.');
      }

      transaction.set(db.collection('couples').doc(coupleId), {
        userA: partnerId,
        userB: userId,
        pairedAt: FieldValue.serverTimestamp(),
        activeCanvasId,
        status: 'active',
      });

      transaction.set(db.collection('canvases').doc(activeCanvasId), {
        coupleId,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        snapshotUrl: null,
        strokeCount: 0,
        title: null,
        status: 'active',
      });

      transaction.update(inviteRef, { used: true });
      transaction.update(inviterRef, { partnerId: userId, coupleId });
      transaction.update(redeemerRef, { partnerId, coupleId });
    });

    await rtdb.ref(`couples/${coupleId}`).set({
      userA: partnerId,
      userB: userId,
      activeCanvasId,
      status: 'active',
    });

    await rtdb.ref(`rooms/${coupleId}/meta`).set({
      backgroundColor: '#FFFCFA',
      lastUpdatedBy: userId,
      lastUpdatedAt: Date.now(),
    });

    return { coupleId, partnerId, activeCanvasId };
  },
);

export const unpairCouple = onCall<UnpairRequest, Promise<{ success: true }>>(
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Sign in to manage your pairing.');
    }

    const userId = request.auth.uid;
    const coupleId = request.data?.coupleId;

    if (!coupleId) {
      throw new HttpsError('invalid-argument', 'A couple id is required.');
    }

    const coupleRef = db.collection('couples').doc(coupleId);

    await db.runTransaction(async (transaction) => {
      const coupleSnap = await transaction.get(coupleRef);

      if (!coupleSnap.exists) {
        throw new HttpsError('not-found', 'Couple record not found.');
      }

      const couple = coupleSnap.data()!;
      const isMember = couple.userA === userId || couple.userB === userId;

      if (!isMember) {
        throw new HttpsError('permission-denied', 'You are not part of this couple.');
      }

      const partnerId = couple.userA === userId ? couple.userB : couple.userA;

      transaction.update(coupleRef, { status: 'paused' });
      transaction.update(db.collection('users').doc(userId), {
        partnerId: null,
        coupleId: null,
      });
      transaction.update(db.collection('users').doc(partnerId), {
        partnerId: null,
        coupleId: null,
      });
    });

    await rtdb.ref(`couples/${coupleId}/status`).set('paused');
    await rtdb.ref(`rooms/${coupleId}/strokes`).remove();
    await rtdb.ref(`rooms/${coupleId}/cursors`).remove();

    return { success: true };
  },
);
