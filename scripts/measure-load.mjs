// A-12 için katalog yük ölçümü (SALT OKUNUR, ağ kullanmaz): en yeni yerel yedekten belge başına bayt.
// İstemcinin `books` dinleyicisinin indireceği verinin yaklaşık boyutunu, descriptionEmbedding ile ve
// onsuz karşılaştırır. Gerçek ağ boyutu Firestore'un ikili kodlaması yüzünden farklıdır; JSON boyutu
// üst sınır, vektör için ayrıca 768 × 8 bayt (double) alt sınır verilir.
// Kullanım: npm run scripts:measure-load [-- yedek.json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let file = process.argv[2];
if (!file) {
  const dir = path.join(root, '.data', 'backups');
  const latest = fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => n.endsWith('.json')).sort().at(-1) : null;
  if (!latest) {
    console.error('✖ Yedek bulunamadı. Önce `npm run scripts:backup` (servis hesabı gerekir) ya da yol ver.');
    process.exit(1);
  }
  file = path.join(dir, latest);
}

const backup = JSON.parse(fs.readFileSync(file, 'utf8'));
const books = backup.data?.books ?? backup.books ?? backup;
const ids = Object.keys(books);
const kb = (b) => (b / 1024).toFixed(1);
const mb = (b) => (b / 1024 / 1024).toFixed(2);

let withVec = 0;
let withoutVec = 0;
let vecDocs = 0;
let vecDims = 0;
let descBytes = 0;
const perDoc = [];
for (const id of ids) {
  const d = books[id];
  const full = Buffer.byteLength(JSON.stringify(d));
  const { descriptionEmbedding, ...rest } = d;
  const slim = Buffer.byteLength(JSON.stringify(rest));
  withVec += full;
  withoutVec += slim;
  perDoc.push(full);
  if (descriptionEmbedding != null) {
    vecDocs++;
    const arr = Array.isArray(descriptionEmbedding)
      ? descriptionEmbedding
      : descriptionEmbedding._values ?? descriptionEmbedding.values ?? descriptionEmbedding.value ?? [];
    vecDims = Math.max(vecDims, Array.isArray(arr) ? arr.length : 0);
  }
  if (typeof d.description === 'string') descBytes += Buffer.byteLength(d.description);
}
perDoc.sort((a, b) => a - b);
const median = perDoc[Math.floor(perDoc.length / 2)] ?? 0;
const dims = vecDims || 768;
const vecBinary = vecDocs * dims * 8;

console.log(`Kaynak: ${path.relative(root, file)}`);
console.log(`Kitap: ${ids.length} · vektörlü: ${vecDocs} (${dims} boyut)`);
console.log(`JSON toplam (vektörlerle):   ${mb(withVec)} MB · belge başına ort. ${kb(withVec / ids.length)} KB, medyan ${kb(median)} KB`);
console.log(`JSON toplam (vektörsüz):     ${mb(withoutVec)} MB · belge başına ort. ${kb(withoutVec / ids.length)} KB`);
console.log(`Açıklama metni toplamı:      ${mb(descBytes)} MB`);
console.log(`Vektörlerin ikili alt sınırı: ${mb(vecBinary)} MB (${vecDocs} × ${dims} × 8 bayt)`);
console.log(`→ Vektörler ayrı koleksiyona taşınırsa (A-12) soğuk yük en az ~${mb(vecBinary)} MB azalır.`);
