// K-21 adım 3 — Eksik / eskimiş kitap vektörlerini üretir → `book_vectors/{id}`. `books`'a HİÇ yazmaz.
// Eksik: açıklaması var ama book_vectors kaydı yok, ya da kayıt başka metinden (sourceHash) / başka modelden.
//   npm run scripts:embed-books                → DENEME: kaç kitap, tahmini token ve maliyet; hiçbir şey yazmaz
//   npm run scripts:embed-books -- --apply     → (onayla) Gemini ile gömer ve yazar; taze yedek şart
//   npm run scripts:embed-books -- --all       → hepsini yeniden göm (embed-probe eşleşme bulamadıysa)
import { FieldValue } from 'firebase-admin/firestore';
import { db, fail } from './lib/firebase.mjs';
import { VECTOR_COLLECTION, embedBatch, embedConfig, embedText, geminiClient, parseArgs, requireFreshBackup, sleep, textHash, writeReport } from './lib/vectors.mjs';

const { apply, flags } = parseArgs();
const all = flags.has('--all');
const cfg = embedConfig();
if (apply && !cfg.explicit) fail('KATIP_EMBED_MODEL tanımlı değil. Önce `npm run scripts:embed-probe` ve önerdiği satırları .env.local\'a ekle.');
if (apply) requireFreshBackup();

const PRICE_PER_M = 0.15; // gemini-embedding-001, $/1M token (Ara 2026, K-22). Tahmindir.
console.log(`Mod: ${apply ? 'UYGULA' : 'DENEME (hiçbir şey yazılmaz)'}${all ? ' · HEPSİ' : ''} · model=${cfg.model} · görev=${cfg.docTask || '(yok)'} · metin=${cfg.textMode}\n`);

const booksSnap = await db().collection('books').select('title', 'description').get();
const vecSnap = await db().collection(VECTOR_COLLECTION).select('sourceHash', 'model').get();
const existing = new Map(vecSnap.docs.map((d) => [d.id, d.data()]));

const todo = [];
let noText = 0;
for (const d of booksSnap.docs) {
  const b = d.data();
  const text = embedText(b.title, b.description, cfg.textMode);
  if (!text) {
    noText++;
    continue;
  }
  const hash = textHash(text);
  const e = existing.get(d.id);
  if (!all && e && e.sourceHash === hash && e.model === cfg.model) continue;
  todo.push({ id: d.id, text, hash });
}
const chars = todo.reduce((a, t) => a + t.text.length, 0);
const tokens = Math.round(chars / 3.5); // Türkçe için kaba tahmin
const summary = { kitap: booksSnap.size, gomulecek: todo.length, aciklamasiz: noText, tahminiToken: tokens, tahminiMaliyetUSD: +((tokens / 1e6) * PRICE_PER_M).toFixed(3) };
console.log(summary);

if (!apply) {
  writeReport('embed-books-dry-run', { generatedAt: new Date().toISOString(), config: cfg, summary, ornek: todo.slice(0, 10).map((t) => t.id) });
  console.log('\nDeneme bitti. Onay verirsen: npm run scripts:embed-books -- --apply' + (all ? ' --all' : ''));
  process.exit(0);
}

const ai = await geminiClient();
let done = 0;
const failed = [];
for (let i = 0; i < todo.length; i += 50) {
  const chunk = todo.slice(i, i + 50);
  let vecs;
  for (let attempt = 0; attempt < 4 && !vecs; attempt++) {
    try {
      vecs = await embedBatch(ai, chunk.map((t) => t.text), { model: cfg.model, task: cfg.docTask });
    } catch (e) {
      console.log(`  deneme ${attempt + 1} başarısız: ${(e instanceof Error ? e.message : String(e)).slice(0, 120)}`);
      await sleep(5000 * (attempt + 1));
    }
  }
  if (!vecs) {
    failed.push(...chunk.map((t) => t.id));
    continue;
  }
  const batch = db().batch();
  chunk.forEach((t, j) =>
    batch.set(db().collection(VECTOR_COLLECTION).doc(t.id), {
      embedding: FieldValue.vector(vecs[j]),
      model: cfg.model,
      task: cfg.docTask,
      sourceHash: t.hash,
      embeddedAt: FieldValue.serverTimestamp(),
      source: 'embed-books',
    }),
  );
  await batch.commit();
  done += chunk.length;
  console.log(`  gömüldü: ${done}/${todo.length}`);
  await sleep(1000);
}
writeReport('embed-books-apply', { generatedAt: new Date().toISOString(), config: cfg, summary, gomulen: done, basarisiz: failed });
console.log(failed.length ? `\n${failed.length} kitap gömülemedi (raporda). Tekrar çalıştırınca sadece eksikler denenir.` : '\nBitti.');
