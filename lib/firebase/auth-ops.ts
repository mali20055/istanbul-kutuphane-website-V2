// Firebase Auth/Firestore oturum işlemleri. session.ts bu modülü tembel yükler (giriş ekranının ilk paketi küçük kalır).
// Statik adlandırılmış içe aktarmalar ağaç sallamayı korur.
import {
  browserLocalPersistence,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
} from 'firebase/auth';
import { clearIndexedDbPersistence, terminate } from 'firebase/firestore';
import { firebaseAuth, firestore, forgetFirestore } from './client';

export function watchUser(cb: (u: { uid: string } | null) => void) {
  return onAuthStateChanged(firebaseAuth(), (u) => cb(u ? { uid: u.uid } : null));
}

export async function signInWithPassword(email: string, password: string) {
  const auth = firebaseAuth();
  await setPersistence(auth, browserLocalPersistence);
  await signInWithEmailAndPassword(auth, email, password);
}

export async function signOutAndClear() {
  const db = firestore();
  try {
    await terminate(db);
    await clearIndexedDbPersistence(db);
  } catch (e) {
    // Başka sekme açıksa önbellek silinemeyebilir; oturum yine de kapanır.
    console.warn('Önbellek temizlenemedi:', e);
  } finally {
    forgetFirestore();
  }
  await fbSignOut(firebaseAuth());
}
