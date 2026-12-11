// K-21 adım 2 (M8) — `books.descriptionEmbedding` → `book_vectors/{id}` KOPYALAMA.
// `books`'a HİÇ yazmaz. Varsayılan DENEME (dry-run): ne yazılacağını rapor eder, hiçbir şey yazmaz.
//   npm run scripts:migrate-vectors                 → deneme + rapor
//   npm run scripts:migrate-vectors -- --apply      → (kullanıcı onayıyla) yazar; taze yedek şart
//   npm run scripts:migrate-vectors -- --verify     → book_vectors ile books'taki vektörleri birebir karşılaştırır
// Açıklaması olmayan ("AÇIKLAMA YOK"/boş) kitapların vektörü taşınmaz (anlamsız metnin vektörü), raporda listelenir.
import { FieldValue } from 'firebase-admin/firestore';
import { db, fail } from './lib/firebase.mjs';
import { VECTOR_COLLECTION, embedConfig, embedText, parseArgs, requireFreshBackup, textHash, vectorArray, writeReport } from './lib/vectors.mjs';

const { apply, verify } = parseArgs();
const cfg = embedConfig();
if (apply && !cfg.explicit) {
  fail('KATIP_EMBED_MODEL tanımlı değil. Önce `npm run scripts:embed-probe` çalıştır ve önerdiği KATIP_EMBED_* satırlarını .env.local\'a ekle.');
}
if (apply) requireFreshBackup();

console.log(`Mod: ${apply ? 'UYGULA' : verify ? 'DOĞRULA' : 'DENEME (hiçbir şey yazılmaz)'} · model=${cfg.model} · metin=${cfg.textMode}\n`);

const booksSnap = await db().collection('books').select('title', 'description', 'descriptionEmbedding').get();
const vecSnap = await db().collection(VECTOR_COLLECTION).select('sourceHash', 'embedding').get();
const existing = new Map(vecSnap.docs.map((d) => [d.id, d.data()]));

const plan = [];
const noVector = [];
const noDescription = [];
const already = [];
for (const d of booksSnap.docs) {
  const b = d.data();
  const arr = vectorArray(b.descriptionEmbedding);
  if (!arr || arr.length !== 768) {
    noVector.push(d.id);
    continue;
  }
  const text = embedText(b.title, b.description, cfg.textMode);
  if (!text) {
    noDescription.push(d.id);
    continue;
  }
  const hash = textHash(text);
  if (existing.get(d.id)?.sourceHash === hash) {
    already.push(d.id);
    continue;
  }
  plan.push({ id: d.id, arr, hash });
}

const summary = {
  kitap: booksSnap.size,
  tasinacak: plan.length,
  zatenVar: already.length,
  vektoruYok: noVector.length,
  aciklamasizVektor: noDescription.length,
};
console.log(summary);

if (verify) {
  const bookVec = new Map(booksSnap.docs.map((d) => [d.id, vectorArray(d.data().descriptionEmbedding)]));
  let same = 0;
  const mismatch = [];
  for (const [id, v] of existing) {
    const a = vectorArray(v.embedding);
    const b = bookVec.get(id);
    if (!b) continue; // web'de üretilmiş (books'ta vektörü olmayan) kayıt
    if (a && a.length === b.length && a.every((x, i) => x === b[i])) same++;
    else mismatch.push(id);
  }
  const missing = plan.map((p) => p.id);
  console.log(`\nDoğrulama: birebir aynı ${same} · farklı ${mismatch.length} · book_vectors'ta eksik ${missing.length}`);
  writeReport('migrate-vectors-verify', { generatedAt: new Date().toISOString(), summary, same, mismatch, missing });
  process.exit(mismatch.length || missing.length ? 1 : 0);
}

if (!apply) {
  writeReport('migrate-vectors-dry-run', {
    generatedAt: new Date().toISOString(),
    config: cfg,
    summary,
    ornek: plan.slice(0, 5).map((p) => ({ id: p.id, sourceHash: p.hash })),
    aciklamasizVektor: noDescription,
  });
  console.log('\nDeneme bitti. Onay verirsen: npm run scripts:migrate-vectors -- --apply');
  process.exit(0);
}

let written = 0;
for (let i = 0; i < plan.length; i += 200) {
  const batch = db().batch();
  for (const p of plan.slice(i, i + 200)) {
    batch.set(db().collection(VECTOR_COLLECTION).doc(p.id), {
      embedding: FieldValue.vector(p.arr),
      model: cfg.model,
      task: cfg.docTask,
      sourceHash: p.hash,
      embeddedAt: FieldValue.serverTimestamp(),
      source: 'descriptionEmbedding',
    });
  }
  await batch.commit();
  written += Math.min(200, plan.length - i);
  console.log(`  yazıldı: ${written}/${plan.length}`);
}
writeReport('migrate-vectors-apply', { generatedAt: new Date().toISOString(), config: cfg, summary, yazilan: written });
console.log('\nBitti. Şimdi doğrula: npm run scripts:migrate-vectors -- --verify');
