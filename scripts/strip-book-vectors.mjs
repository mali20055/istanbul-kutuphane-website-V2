// K-21 adım 5 (SONRAKİ, AYRI ONAY) — `books` belgelerinden `descriptionEmbedding` alanını kaldırır.
// Amaç: katalog soğuk yükü ~26,8 MB → ~4,2 MB. Sadece BU tek alan silinir (merge), diğer hiçbir alana dokunulmaz.
// Güvenlik: bir kitabın alanı ancak book_vectors'ta BİREBİR aynı vektör varsa ya da kitabın gerçek açıklaması
// yoksa (anlamsız vektör) silinir. Değerler yedekte durur; geri yükleme mümkündür.
//   npm run scripts:strip-book-vectors              → DENEME: kaç belgeden silineceğini rapor eder
//   npm run scripts:strip-book-vectors -- --apply   → (kullanıcının AYRI açık onayıyla) siler; taze yedek şart
import { FieldValue } from 'firebase-admin/firestore';
import { db } from './lib/firebase.mjs';
import { VECTOR_COLLECTION, cleanDescription, parseArgs, requireFreshBackup, vectorArray, writeReport } from './lib/vectors.mjs';

const { apply } = parseArgs();
if (apply) requireFreshBackup();
console.log(`Mod: ${apply ? 'UYGULA' : 'DENEME (hiçbir şey yazılmaz)'}\n`);

const booksSnap = await db().collection('books').select('description', 'descriptionEmbedding').get();
const vecSnap = await db().collection(VECTOR_COLLECTION).select('embedding').get();
const copies = new Map(vecSnap.docs.map((d) => [d.id, vectorArray(d.data().embedding)]));

const strip = [];
const keep = [];
for (const d of booksSnap.docs) {
  const b = d.data();
  const v = vectorArray(b.descriptionEmbedding);
  if (!v) continue;
  const c = copies.get(d.id);
  const exact = c && c.length === v.length && c.every((x, i) => x === v[i]);
  if (exact || !cleanDescription(b.description)) strip.push(d.id);
  else keep.push(d.id);
}
const summary = { vektorluKitap: strip.length + keep.length, silinecek: strip.length, korunacak_kopyasiYok: keep.length };
console.log(summary);
if (keep.length) console.log('Kopyası doğrulanamayan kitaplarda alan KORUNUR. Önce: npm run scripts:migrate-vectors -- --verify');

if (!apply) {
  writeReport('strip-book-vectors-dry-run', { generatedAt: new Date().toISOString(), summary, korunacak: keep });
  console.log('\nDeneme bitti. AYRI onayınla: npm run scripts:strip-book-vectors -- --apply');
  process.exit(0);
}

let done = 0;
for (let i = 0; i < strip.length; i += 400) {
  const batch = db().batch();
  for (const id of strip.slice(i, i + 400)) batch.update(db().collection('books').doc(id), { descriptionEmbedding: FieldValue.delete() });
  await batch.commit();
  done += Math.min(400, strip.length - i);
  console.log(`  temizlendi: ${done}/${strip.length}`);
}
writeReport('strip-book-vectors-apply', { generatedAt: new Date().toISOString(), summary, temizlenen: done });
console.log('\nBitti. Katalog artık vektör indirmez.');
