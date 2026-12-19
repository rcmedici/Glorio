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
import { db, stripUndefinedDeep, handleFirestoreError, OperationType } from './firebase';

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
    return { error: info.error };
  }
}

export async function saveDocument<T extends { id?: string }>(collectionName: string, docId: string, data: T): Promise<{ success?: boolean; error?: string }> {
  const path = `${collectionName}/${docId}`;
  try {
    const cleaned = stripUndefinedDeep(data);
    const docRef = doc(db, collectionName, docId);
    await setDoc(docRef, { ...cleaned, id: docId }, { merge: true });
    return { success: true };
  } catch (error) {
    const info = handleFirestoreError(error, 'create', path);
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
    const info = handleFirestoreError(error, 'list', path);
    return { error: info.error };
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
    return { error: info.error };
  }
}
