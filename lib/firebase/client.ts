// Firebase istemcisinin tekil başlatılması (ARCHITECTURE.md §5).
// Firestore kalıcı önbellekli (IndexedDB, çoklu sekme). Emülatör modunda yerel emülatörlere bağlanır.
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  memoryLocalCache,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore';
import { DATA_SOURCE, EMULATOR_PROJECT_ID, firebaseConfig } from './config';

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

export function firebaseApp(): FirebaseApp {
  if (app) return app;
  const config =
    process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'emulator'
      ? { apiKey: 'demo-key', projectId: EMULATOR_PROJECT_ID, authDomain: 'localhost' }
      : firebaseConfig;
  app = getApps().length ? getApp() : initializeApp(config);
  return app;
}

export function firebaseAuth(): Auth {
  if (auth) return auth;
  auth = getAuth(firebaseApp());
  if (process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'emulator') {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  }
  return auth;
}

export function firestore(): Firestore {
  if (db) return db;
  const hasIndexedDb = typeof indexedDB !== 'undefined';
  db = initializeFirestore(firebaseApp(), {
    localCache: hasIndexedDb
      ? persistentLocalCache({ tabManager: persistentMultipleTabManager() })
      : memoryLocalCache(),
  });
  if (process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'emulator') connectFirestoreEmulator(db, '127.0.0.1', 8080);
  return db;
}

/** Çıkışta çağrılır: sonraki girişte yeni bir Firestore örneği oluşturulsun. */
export function forgetFirestore() {
  db = undefined;
}
