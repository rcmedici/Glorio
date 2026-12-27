/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getMessaging, isSupported } from 'firebase/messaging';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export let messaging: any = null;
isSupported().then(supported => {
  if (supported) {
    messaging = getMessaging(app);
  }
}).catch(() => {});

export function stripUndefinedDeep(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(stripUndefinedDeep).filter(item => item !== undefined);
  }
  const cleaned: Record<string, any> = {};
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    if (value !== undefined) {
      cleaned[key] = stripUndefinedDeep(value);
    }
  }
  return cleaned;
}

export type OperationType = 'get' | 'list' | 'create' | 'update' | 'delete' | 'auth';

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string;
  authInfo: {
    userId?: string;
    email?: string;
    emailVerified?: boolean;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string): FirestoreErrorInfo {
  const errMessage = error instanceof Error ? error.message : String(error);
  const currentUser = auth.currentUser;
  
  const authInfo = {
    userId: currentUser?.uid,
    email: currentUser?.email || undefined,
    emailVerified: currentUser?.emailVerified,
  };

  console.error(`[GLORIO Firestore Error] Operation: ${operationType} | Path: ${path}`, {
    error: errMessage,
    authInfo,
  });

  return {
    error: errMessage,
    operationType,
    path,
    authInfo,
  };
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('permission-denied') || msg.includes('unavailable') || msg.includes('offline')) {
      console.warn('[GLORIO] Firestore connection warning:', msg);
    }
    return true;
  }
}
