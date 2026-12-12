// Kural dosyalarının yayına hazır olup olmadığını denetler (YAYIN YAPMAZ).
// - OWNER_UID yer tutucusu duruyorsa hata.
// - Seçenek B satırı (books okuma herkese açık) varsa uyarı.
// - Yedek ve eski kuralların varlığını kontrol eder (FIREBASE.md §5 "Yayınlamadan önce").
// Kullanım: npm run rules:check
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const warnings = [];

for (const f of ['firestore.rules', 'storage.rules']) {
  const src = fs.readFileSync(path.join(root, f), 'utf8');
  // Sadece kural içindeki tırnaklı yer tutucu sayılır; açıklama satırlarındaki "OWNER_UID" sözcüğü değil.
  if (src.includes("'OWNER_UID'")) problems.push(`${f}: OWNER_UID yer tutucusu duruyor (ortak hesabın UID'si girilmedi).`);
  // Yalnız `books` bloğunun içine bakılır (bir sonraki `match`e kadar); books_public'in herkese açık okuması (K-26) sayılmaz.
  const booksBlock = src.match(/match \/books\/\{bookId\}([\s\S]*?)(?=\n\s*match \/|$)/)?.[1] ?? '';
  if (/allow read: if true;/.test(booksBlock)) warnings.push(`${f}: Seçenek B (books okuma herkese açık) etkin; fiyatlar ziyaretçiye açılır.`);
}

for (const f of ['firestore.rules', 'storage.rules']) {
  if (!fs.existsSync(path.join(root, 'docs/reference/rules-before', f))) problems.push(`docs/reference/rules-before/${f} yok (eski kurallar kaydedilmeli).`);
}

const backups = path.join(root, '.data', 'backups');
const latest = fs.existsSync(backups)
  ? fs.readdirSync(backups).filter((n) => n.startsWith('firestore-') && n.endsWith('.json')).sort().at(-1)
  : undefined;
if (!latest) problems.push('.data/backups/ altında Firestore yedeği yok: önce `npm run scripts:backup`.');
else {
  const ageH = (Date.now() - fs.statSync(path.join(backups, latest)).mtimeMs) / 36e5;
  if (ageH > 24) warnings.push(`En yeni yedek ${ageH.toFixed(0)} saat önce alınmış (${latest}). Yayından hemen önce yenisini al.`);
}

for (const w of warnings) console.warn(`⚠ ${w}`);
if (problems.length) {
  for (const p of problems) console.error(`✖ ${p}`);
  console.error('\nKurallar yayına HAZIR DEĞİL.');
  process.exit(1);
}
console.log('✓ Kurallar yayına hazır görünüyor. Yayın yine de kullanıcı onayıyla: npx firebase deploy --only firestore:rules,storage');
