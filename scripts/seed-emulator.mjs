// Firebase EMÜLATÖRÜNE örnek veri yükler (GECE_MODU.md §3.3 "emulator" modu).
// Canlı projeye ASLA yazmaz: FIRESTORE_EMULATOR_HOST tanımlı değilse durur, proje kimliği demo-* olmak zorunda.
// Kaynak: .data/fixtures/books.json varsa o, yoksa tests/fixtures/books.sample.json.
// Ayrıca Auth emülatöründe ortak hesabı oluşturur (parola: kitaplik).
// Kullanım (ayrı terminalde `npm run emulators` açıkken):
//   FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 npm run scripts:seed-emulator
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const PROJECT = 'demo-istanbulkutuphane';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

if (!process.env.FIRESTORE_EMULATOR_HOST) {
  console.error('✖ FIRESTORE_EMULATOR_HOST tanımlı değil. Bu script sadece emülatöre yazar; canlıya asla.');
  process.exit(1);
}
delete process.env.GOOGLE_APPLICATION_CREDENTIALS; // servis hesabı burada asla kullanılmaz

const candidates = [path.join(root, '.data/fixtures/books.json'), path.join(root, 'tests/fixtures/books.sample.json')];
const file = candidates.find((f) => fs.existsSync(f));
const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
const books = Array.isArray(raw) ? raw : raw.books;

initializeApp({ projectId: PROJECT });
const db = getFirestore();

let n = 0;
for (let i = 0; i < books.length; i += 400) {
  const batch = db.batch();
  for (const b of books.slice(i, i + 400)) {
    batch.set(db.collection('books').doc(String(b.id)), b);
    n++;
  }
  await batch.commit();
}
console.log(`✓ ${n} kitap emülatöre yüklendi (${path.relative(root, file)}).`);

if (process.env.FIREBASE_AUTH_EMULATOR_HOST) {
  const email = process.env.NEXT_PUBLIC_LIBRARY_LOGIN_EMAIL || 'kitaplik@example.test';
  let uid;
  try {
    uid = (await getAuth().createUser({ email, password: 'kitaplik' })).uid;
    console.log(`✓ Auth emülatöründe ortak hesap: ${email} · parola: kitaplik`);
  } catch {
    uid = (await getAuth().getUserByEmail(email)).uid;
    console.log(`✓ Auth emülatöründe ortak hesap zaten var: ${email}`);
  }
  // Emülatördeki Firestore kurallarını bu hesabın UID'siyle yeniden yükle (repodaki dosyaya dokunmaz).
  const rules = fs
    .readFileSync(path.join(root, 'firestore.rules'), 'utf8')
    .replace(/request\.auth\.uid == '[^']+'/g, `request.auth.uid == '${uid}'`);
  const res = await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${PROJECT}:securityRules`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: rules }] } }),
  });
  console.log(res.ok ? '✓ Emülatör kuralları bu hesabın UID’siyle yüklendi.' : `✖ Emülatör kuralları yüklenemedi (${res.status}).`);
}
