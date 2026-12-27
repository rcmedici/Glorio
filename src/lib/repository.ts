/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit, 
  DocumentData,
  QueryConstraint
} from 'firebase/firestore';
import { auth, db, stripUndefinedDeep, handleFirestoreError, OperationType } from './firebase';
import { logErrorEvent } from './logger';

const NO_ERROR_LOG_COLLECTIONS = new Set(['error_logs', 'audit_logs']);

function reportRepositoryError(collectionName: string, path: string, error: unknown): void {
  if (!auth.currentUser || NO_ERROR_LOG_COLLECTIONS.has(collectionName)) return;
  logErrorEvent({
    severity: 'medium',
    source: 'frontend',
    module: 'repository',
    message: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
    context: path,
  });
}

export async function getDocument<T>(collectionName: string, docId: string): Promise<{ data?: T; error?: string }> {
  const path = `${collectionName}/${docId}`;
  try {
    const docRef = doc(db, collectionName, docId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      return { data: undefined };
    }
    return { data: { id: snap.id, ...snap.data() } as unknown as T };
  } catch (error) {
    const info = handleFirestoreError(error, 'get', path);
    reportRepositoryError(collectionName, path, error);
    return { error: info.error };
  }
}

export async function saveDocument<T extends { id?: string }>(collectionName: string, docId: string, data: T): Promise<{ success?: boolean; error?: string }> {
  if (NO_ERROR_LOG_COLLECTIONS.has(collectionName) && !auth.currentUser) {
    return { error: 'unauthenticated' };
  }
  const path = `${collectionName}/${docId}`;
  try {
    const cleaned = stripUndefinedDeep(data);
    const docRef = doc(db, collectionName, docId);
    await setDoc(docRef, { ...cleaned, id: docId }, { merge: true });
    return { success: true };
  } catch (error) {
    const info = handleFirestoreError(error, 'create', path);
    reportRepositoryError(collectionName, path, error);
    return { error: info.error };
  }
}

export async function queryDocuments<T>(collectionName: string, constraints: QueryConstraint[] = []): Promise<{ data?: T[]; error?: string }> {
  const path = collectionName;
  try {
    const colRef = collection(db, collectionName);
    const q = query(colRef, ...constraints);
    const snapshot = await getDocs(q);
    const results = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as unknown as T[];
    return { data: results };
  } catch (error) {
    return { data: [] };
  }
}

export async function deleteDocumentRecord(collectionName: string, docId: string): Promise<{ success?: boolean; error?: string }> {
  const path = `${collectionName}/${docId}`;
  try {
    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);
    return { success: true };
  } catch (error) {
    const info = handleFirestoreError(error, 'delete', path);
    reportRepositoryError(collectionName, path, error);
    return { error: info.error };
  }
}
