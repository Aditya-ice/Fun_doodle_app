import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { ref, set } from 'firebase/database';
import { db, isFirebaseConfigured, rtdb } from '@/services/firebase';
import { config } from '@/constants/config';
import { generateInviteCode } from '@/utils/colors';
import type { Couple, InviteCode } from '@/types/user';

export async function createInviteCode(userId: string): Promise<string> {
  if (!isFirebaseConfigured || !db) {
    return generateInviteCode(config.inviteCodeLength);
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

  const inviteRef = doc(db, 'inviteCodes', code.toUpperCase());
  const inviteSnap = await getDoc(inviteRef);

  if (!inviteSnap.exists()) return null;

  const invite = inviteSnap.data() as InviteCode;
  if (invite.used) return null;

  const coupleId = `couple_${Date.now()}`;
  const couple: Couple = {
    id: coupleId,
    userA: invite.createdBy,
    userB: userId,
    pairedAt: null,
    activeCanvasId: `canvas_${Date.now()}`,
    status: 'active',
  };

  await setDoc(doc(db, 'couples', coupleId), {
    ...couple,
    pairedAt: serverTimestamp(),
  });

  await updateDoc(inviteRef, { used: true });
  await updateDoc(doc(db, 'users', invite.createdBy), {
    partnerId: userId,
    coupleId,
  });
  await updateDoc(doc(db, 'users', userId), {
    partnerId: invite.createdBy,
    coupleId,
  });

  if (rtdb) {
    await set(ref(rtdb, `couples/${coupleId}`), {
      userA: couple.userA,
      userB: couple.userB,
      activeCanvasId: couple.activeCanvasId,
      status: couple.status,
    });
  }

  return couple;
}

export async function getCouple(coupleId: string): Promise<Couple | null> {
  if (!isFirebaseConfigured || !db) return null;

  const snap = await getDoc(doc(db, 'couples', coupleId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<Couple, 'id'>) };
}
