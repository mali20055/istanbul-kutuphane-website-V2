// Faz 3 M6: kapağı olmayan / bozuk kapaklı kitaplar listesi → .data/reports/kapak-eksik.csv
// (Excel'de Türkçe karakterler bozulmadan açılır: UTF-8 BOM, ";" ayırıcı, CRLF). HİÇBİR ŞEY YAZMAZ.
//   npm run scripts:missing-covers
import fs from 'node:fs';
import path from 'node:path';
import { BUCKET, DATA_DIR, REPO_ROOT, bucket, db, ensureDir } from './lib/firebase.mjs';
import { writeReport } from './lib/safety.mjs';
import { coverObjectPath, toCsv } from './lib/cleanup-core.mjs';

const snap = await db().collection('books').select('title', 'author', 'publisher', 'year', 'imageUrl').get();
const [files] = await bucket().getFiles();
const names = new Set(files.map((f) => f.name));

const rows = [];
const counts = { kapakli: 0, bos: 0, tanınmadı: 0, dosyaYok: 0 };
for (const d of snap.docs) {
  const b = d.data();
  const url = typeof b.imageUrl === 'string' ? b.imageUrl.trim() : '';
  let reason = null;
  if (!url) reason = ['bos', 'Kapak yok (imageUrl boş)'];
  else {
    const p = coverObjectPath(url, BUCKET);
    if (!p) reason = ['tanınmadı', 'Kapak bağlantısı bu projenin deposunu göstermiyor'];
    else if (!names.has(p)) reason = ['dosyaYok', 'Kapak dosyası depoda yok'];
  }
  if (!reason) {
    counts.kapakli++;
    continue;
  }
  counts[reason[0]]++;
  rows.push([d.id, b.title ?? '', b.author ?? '', b.publisher ?? '', b.year || '', reason[1], url]);
}
rows.sort((a, b) => String(a[1]).localeCompare(String(b[1]), 'tr'));

const out = path.join(ensureDir(path.join(DATA_DIR, 'reports')), 'kapak-eksik.csv');
fs.writeFileSync(out, toCsv(['Kimlik', 'Ad', 'Yazar', 'Yayınevi', 'Yıl', 'Neden', 'imageUrl'], rows));
console.log(counts);
console.log(`CSV: ${path.relative(REPO_ROOT, out)} (${rows.length} satır)`);
writeReport('missing-covers', { sayilar: counts, kitap: snap.size, depodakiDosya: files.length });
