// Commons'tan indirilen görselleri sayfa için hazırlar: AVIF (1280, 640) + WebP (960) ve thumbhash ön izlemesi.
// Künyeler scripts/tarih/images.src.json'da (lisans dosya sayfasından okundu, araştırma §21).
// Çalıştır: node scripts/tarih/images.mjs <indirilenler-klasörü>
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { rgbaToThumbHash } from 'thumbhash';

const raw = process.argv[2];
const list = JSON.parse(readFileSync(new URL('./images.src.json', import.meta.url), 'utf8'));
const outDir = new URL('../../public/tarih/img/', import.meta.url);
mkdirSync(outDir, { recursive: true });
const safe = (f) => f.replace(/[^A-Za-z0-9]+/g, '_').slice(0, 80) + '.img';

const out = [];
for (const it of list) {
  const src = `${raw}/${safe(it.file)}`;
  if (!existsSync(src)) {
    console.warn('YOK', it.id, it.file);
    continue;
  }
  const img = sharp(src, { failOn: 'none' }).rotate().flatten({ background: '#140d08' });
  const meta = await img.metadata();
  const w = Math.min(1280, meta.width);
  const h = Math.round((meta.height * w) / meta.width);
  await img.clone().resize({ width: w }).avif({ quality: 50, effort: 6 }).toFile(new URL(`${it.id}-1280.avif`, outDir).pathname);
  await img.clone().resize({ width: Math.min(640, w) }).avif({ quality: 48, effort: 6 }).toFile(new URL(`${it.id}-640.avif`, outDir).pathname);
  await img.clone().resize({ width: Math.min(960, w) }).webp({ quality: 70 }).toFile(new URL(`${it.id}-960.webp`, outDir).pathname);
  const small = await img.clone().resize(100, 100, { fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const th = Buffer.from(rgbaToThumbHash(small.info.width, small.info.height, small.data)).toString('base64');
  out.push({ ...it, w, h, th });
  console.log('ok', it.id, w, h);
}

const ts = `// ÜRETİLDİ: scripts/tarih/images.mjs (elle değiştirmeyin; künyeler scripts/tarih/images.src.json'da)
export interface FilmImage {
  id: string;
  file: string;
  by: string;
  year: string;
  lic: string;
  alt: string;
  w: number;
  h: number;
  /** thumbhash (base64): yüklenirken bulanık renkli ön izleme */
  th: string;
}

export const IMAGES: Record<string, FilmImage> = ${JSON.stringify(Object.fromEntries(out.map((o) => [o.id, o])), null, 2)};
`;
writeFileSync(new URL('../../lib/tarih/images.ts', import.meta.url), ts);
console.log('yazıldı lib/tarih/images.ts', out.length);
