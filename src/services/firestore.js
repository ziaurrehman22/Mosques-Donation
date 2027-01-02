import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export const COLLECTIONS = {
  MOSQUES: 'mosques',
  REQUIREMENTS: 'requirements',
  DONATIONS: 'donations',
  EXPENSES: 'expenses',
  WITHDRAWALS: 'withdrawals',
  AUDIT_LOGS: 'auditLogs',
  NOTIFICATIONS: 'notifications',
  USERS: 'users',
  MESSAGES: 'messages',
  OPINIONS: 'opinions',
  MANAGED_FUNDS: 'managedFunds',
};

export function subscribeCollection(name, onData, onError) {
  try {
    return onSnapshot(
      collection(db, name),
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        onData(items);
      },
      (error) => {
        console.warn(`Firestore listener error (${name}):`, error?.message || error);
        onError?.(error);
      }
    );
  } catch (error) {
    console.warn(`Firestore subscribe failed (${name}):`, error?.message || error);
    return () => {};
  }
}

export async function saveDocument(collectionName, id, data) {
  try {
    await setDoc(doc(db, collectionName, id), data);
    return true;
  } catch (error) {
    console.warn(`Firestore save error (${collectionName}/${id}):`, error?.message || error);
    return false;
  }
}

export async function patchDocument(collectionName, id, updates) {
  try {
    await updateDoc(doc(db, collectionName, id), updates);
    return true;
  } catch (error) {
    console.warn(`Firestore update error (${collectionName}/${id}):`, error?.message || error);
    return false;
  }
}

export async function removeDocument(collectionName, id) {
  try {
    await deleteDoc(doc(db, collectionName, id));
    return true;
  } catch (error) {
    console.warn(`Firestore delete error (${collectionName}/${id}):`, error?.message || error);
    return false;
  }
}
