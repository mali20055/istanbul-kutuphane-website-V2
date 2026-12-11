// Arama testleri için canlı veriden fixture üretir (SALT OKUNUR).
// Yazar: .data/fixtures/books.json (git'e girmez). Fiyat/değer alanları bilinçli olarak dışarıda bırakılır.
// Kullanım: npm run scripts:fixture
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR, REPO_ROOT, ensureDir, readCollection } from './lib/firebase.mjs';

const toMs = (v) => {
  if (v && typeof v === 'object' && v.__type === 'timestamp') return Date.parse(v.value);
  if (typeof v === 'number') return v > 1e12 ? v : v * 1000;
  if (typeof v === 'string' && !Number.isNaN(Date.parse(v))) return Date.parse(v);
  return null;
};
const s = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v));

async function main() {
  const docs = await readCollection('books');
  const books = Object.entries(docs)
    .map(([docId, d]) => ({
      id: docId,
      title: s(d.title),
      author: s(d.author),
      publisher: s(d.publisher),
      year: typeof d.year === 'number' ? d.year : null,
      pages: typeof d.pages === 'number' ? d.pages : null,
      size: s(d.size),
      description: s(d.description),
      imageUrl: s(d.imageUrl),
      coverSyncStatus: d.coverSyncStatus ?? null,
      createdAt: toMs(d.createdAt),
      updatedAt: toMs(d.updatedAt),
      isbn: s(d.isbn),
      location: s(d.location),
      categories: Array.isArray(d.categories) ? d.categories.map(s) : [],
      // Vektörün kendisi fixture'a girmez (boyut); sadece varlığı (A-12 ölçümü ve toBook.hasEmbedding için).
      hasDescription: typeof d.hasDescription === 'boolean' ? d.hasDescription : null,
      descriptionEmbedding: d.descriptionEmbedding != null ? { omitted: true } : null,
    }))
    .sort((a, b) => a.id.localeCompare(b.id));

  const out = path.join(ensureDir(path.join(DATA_DIR, 'fixtures')), 'books.json');
  fs.writeFileSync(out, JSON.stringify(books, null, 1));
  console.log(`${books.length} kitap → ${path.relative(REPO_ROOT, out)} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
}

main().catch((err) => {
  console.error('Fixture hata ile sonlandı:', err);
  process.exit(1);
});
