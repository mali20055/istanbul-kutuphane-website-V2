// Yerel scriptler için ortak Firebase Admin yardımcıları.
// Kimlik: GOOGLE_APPLICATION_CREDENTIALS (servis hesabı JSON'unun tam yolu, repo DIŞINDA).
// Bu modül sadece OKUMA yardımcıları içerir. Yazan scriptler kendi dry-run/apply korumalarını taşır.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

/**
 * Emülatör modu: FIRESTORE_EMULATOR_HOST tanımlıysa script'ler yalnızca yerel emülatöre bağlanır
 * (demo-* proje, kimlik dosyası kullanılmaz). Yazan script'ler önce burada denenir (faz-3-plan.md).
 */
export const EMULATOR = !!process.env.FIRESTORE_EMULATOR_HOST;
export const PROJECT_ID = EMULATOR ? 'demo-istanbulkutuphane' : 'istanbulkutuphane';
export const BUCKET = EMULATOR ? 'demo-istanbulkutuphane.appspot.com' : 'istanbulkutuphane.firebasestorage.app';
export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DATA_DIR = path.join(REPO_ROOT, '.data');

let app;

/** Firebase Admin'i başlatır. Kimlik dosyası yoksa veya repo içindeyse durur. */
export function initAdmin() {
  if (app) return app;
  if (EMULATOR) {
    delete process.env.GOOGLE_APPLICATION_CREDENTIALS; // emülatörde servis hesabı asla kullanılmaz
    console.log(`◆ EMÜLATÖR: ${process.env.FIRESTORE_EMULATOR_HOST} (proje ${PROJECT_ID}). Canlı veriye dokunulmaz.`);
    app = initializeApp({ projectId: PROJECT_ID, storageBucket: BUCKET });
    return app;
  }
  const cred = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!cred) {
    fail(
      'GOOGLE_APPLICATION_CREDENTIALS tanımlı değil.\n' +
        '  .env.local içine servis hesabı JSON dosyasının tam yolunu yaz, örn:\n' +
        '  GOOGLE_APPLICATION_CREDENTIALS=C:\\Projects\\istanbul-kutuphane-V2\\scripts\\serviceAccountKey.json',
    );
  }
  const resolved = path.resolve(cred);
  if (!fs.existsSync(resolved)) fail(`Kimlik dosyası bulunamadı: ${resolved}`);
  const rel = path.relative(REPO_ROOT, resolved);
  if (!rel.startsWith('..') && !path.isAbsolute(rel)) {
    fail(`Kimlik dosyası bu reponun içinde (${rel}). Repo dışına taşı; anahtar asla repoya girmez.`);
  }
  app = initializeApp({ credential: applicationDefault(), projectId: PROJECT_ID, storageBucket: BUCKET });
  return app;
}

export function db() {
  initAdmin();
  return getFirestore();
}

export function bucket() {
  if (EMULATOR && !process.env.FIREBASE_STORAGE_EMULATOR_HOST) fail('Emülatör modunda FIREBASE_STORAGE_EMULATOR_HOST da tanımlı olmalı (ör. 127.0.0.1:9199).');
  initAdmin();
  return getStorage().bucket(BUCKET);
}

/**
 * Firestore değerini JSON'a çevirir. Eski yedeklerle (backup-firestore.js) aynı biçim:
 * Timestamp → { __type: 'timestamp', value: ISO }. Diğer özel tipler de işaretlenir.
 */
export function serializeValue(value) {
  if (value === null || value === undefined) return value ?? null;
  if (typeof value.toDate === 'function') return { __type: 'timestamp', value: value.toDate().toISOString() };
  if (typeof value.latitude === 'number' && typeof value.longitude === 'number' && Object.keys(value).length <= 2) {
    return { __type: 'geopoint', latitude: value.latitude, longitude: value.longitude };
  }
  if (value.constructor?.name === 'DocumentReference') return { __type: 'reference', path: value.path };
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) return { __type: 'bytes', length: value.length };
  if (Array.isArray(value)) return value.map(serializeValue);
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = serializeValue(v);
    return out;
  }
  return value;
}

/** Bir koleksiyonun tüm belgelerini { [docId]: serializedData } olarak okur. */
export async function readCollection(name) {
  const snap = await db().collection(name).get();
  const docs = {};
  for (const d of snap.docs) docs[d.id] = serializeValue(d.data());
  return docs;
}

/** Kök koleksiyonların adları ve belge sayıları (count() toplaması: belge başına okuma faturalanmaz). */
export async function listRootCollections() {
  const cols = await db().listCollections();
  const out = [];
  for (const c of cols) {
    const agg = await c.count().get();
    out.push({ name: c.id, count: agg.data().count });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

export function timestampSlug(d = new Date()) {
  return d.toISOString().replace(/[:.]/g, '-');
}

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function fail(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}
