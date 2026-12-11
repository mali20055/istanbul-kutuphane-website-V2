// Faz 3 M5: küçük kapaklar (480 px WebP q80) → kapak_kucuk/{id}.webp ve books.thumbUrl/coverPath/coverColor.
//   npm run scripts:make-thumbs                    → DENEME: karar sayıları ve rapor (hiçbir şey yazmaz)
//   npm run scripts:make-thumbs -- --limit=20      → 20 kapağı YERELDE üretir (.data/thumbs-sample/), boyut karşılaştırır; yüklemez
//   npm run scripts:make-thumbs -- --apply         → (onayla) yükler ve kitapları günceller; taze yedek şart
//   seçenekler: --force (güncelleri de yeniden üret), --concurrency=8
// Kaldığı yerden devam eder: küçük kapağı güncel olan (kaynak "generation"ı aynı) kitap atlanır.
// Kitap yazması alan bazında `update` + okuma anı önkoşulu; kullanıcının seçtiği coverColor korunur.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { BUCKET, DATA_DIR, REPO_ROOT, bucket, db, ensureDir } from './lib/firebase.mjs';
import { parseArgs, requireFreshBackup, writeReport } from './lib/safety.mjs';
import { THUMB_LONG_EDGE, THUMB_QUALITY, coverObjectPath, dominantColorFromRgb, downloadUrl, thumbDecision, thumbPath } from './lib/cleanup-core.mjs';

const { apply, flags } = parseArgs();
const arg = (k, d) => {
  const a = process.argv.find((x) => x.startsWith(`--${k}=`));
  return a ? Number(a.split('=')[1]) : d;
};
const limit = arg('limit', 0);
const concurrency = Math.max(1, Math.min(16, arg('concurrency', 8)));
const force = flags.has('--force');
if (apply && limit) console.log('Not: --apply ile --limit birlikte: yalnız ilk', limit, 'kitap işlenir.');
if (apply) requireFreshBackup();
const sample = !apply && limit > 0;
console.log(`Mod: ${apply ? 'UYGULA' : sample ? `YEREL ÖRNEK (${limit} kapak, yüklenmez)` : 'DENEME (hiçbir şey yazılmaz)'}\n`);

const snap = await db().collection('books').select('imageUrl', 'thumbUrl', 'coverColor').get();
const [files] = await bucket().getFiles();
const byName = new Map(files.map((f) => [f.name, f]));

const work = [];
const decisions = {};
for (const d of snap.docs) {
  const b = d.data();
  const objectPath = coverObjectPath(b.imageUrl, BUCKET);
  const src = objectPath ? byName.get(objectPath) : undefined;
  const thumb = byName.get(thumbPath(d.id));
  const decision = thumbDecision(b, objectPath, src && { generation: String(src.metadata.generation) }, thumb && { sourceGeneration: thumb.metadata.metadata?.sourceGeneration }, { force });
  decisions[decision] = (decisions[decision] ?? 0) + 1;
  if (decision === 'üret' || decision === 'yenile') work.push({ id: d.id, ref: d.ref, updateTime: d.updateTime, data: b, objectPath, src });
}
console.log(decisions);
const queue = limit ? work.slice(0, limit) : work;

async function render(file) {
  const [buf] = await file.download();
  const img = sharp(buf, { failOn: 'none' }).rotate();
  const webp = await img.clone().resize({ width: THUMB_LONG_EDGE, height: THUMB_LONG_EDGE, fit: 'inside', withoutEnlargement: true }).webp({ quality: THUMB_QUALITY }).toBuffer();
  const rgb = await img.clone().resize(24, 36, { fit: 'fill' }).removeAlpha().raw().toBuffer();
  return { original: buf.length, webp, color: dominantColorFromRgb(rgb) };
}

const results = [];
const failures = [];
let next = 0;
const sampleDir = sample ? ensureDir(path.join(DATA_DIR, 'thumbs-sample')) : null;
async function worker() {
  while (next < queue.length) {
    const job = queue[next++];
    try {
      const r = await render(job.src);
      if (sample) {
        fs.writeFileSync(path.join(sampleDir, `${job.id}.webp`), r.webp);
        results.push({ id: job.id, asilKB: Math.round(r.original / 1024), kucukKB: Math.round(r.webp.length / 1024), renk: r.color });
        continue;
      }
      if (!apply) continue;
      const token = crypto.randomUUID();
      const dest = bucket().file(thumbPath(job.id));
      await dest.save(r.webp, {
        resumable: false,
        contentType: 'image/webp',
        metadata: { cacheControl: 'public, max-age=31536000', metadata: { firebaseStorageDownloadTokens: token, sourceGeneration: String(job.src.metadata.generation) } },
      });
      const patch = { thumbUrl: downloadUrl(BUCKET, thumbPath(job.id), token), coverPath: job.objectPath };
      if (!job.data.coverColor) patch.coverColor = r.color;
      await job.ref.update(patch, { lastUpdateTime: job.updateTime });
      results.push({ id: job.id, asilKB: Math.round(r.original / 1024), kucukKB: Math.round(r.webp.length / 1024), once: { thumbUrl: job.data.thumbUrl ?? null, coverColor: job.data.coverColor ?? null } });
      if (results.length % 50 === 0) console.log(`  ${results.length}/${queue.length}`);
    } catch (e) {
      failures.push({ id: job.id, hata: /precondition|FAILED_PRECONDITION/i.test(e.message) ? 'kitap bu arada değişti (atlandı; tekrar çalıştırınca tamamlanır)' : e.message });
    }
  }
}
if (apply || sample) await Promise.all(Array.from({ length: concurrency }, worker));

if (results.length) {
  const a = results.reduce((s, r) => s + r.asilKB, 0);
  const k = results.reduce((s, r) => s + r.kucukKB, 0);
  console.log(`\n${results.length} kapak: asıl ${a} KB → küçük ${k} KB (ortalama ${Math.round(k / results.length)} KB)`);
}
if (failures.length) console.log(`Hata: ${failures.length} (rapora bak)`);
if (sample) console.log(`Örnekler: ${path.relative(REPO_ROOT, sampleDir)}`);
writeReport(apply ? 'make-thumbs-uygula' : sample ? 'make-thumbs-ornek' : 'make-thumbs-deneme', { mod: apply ? 'uygula' : sample ? 'örnek' : 'deneme', kararlar: decisions, islendi: results, hatalar: failures });
