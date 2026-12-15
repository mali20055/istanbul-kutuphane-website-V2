// Commons'tan indirilen görselleri sayfa için hazırlar: AVIF (640, 1280, 1920, 2560; özgün ne kadar büyükse, özgün
// arada kalıyorsa kendi boyu da) + WebP (960, eski tarayıcılar için) ve thumbhash ön izlemesi. Büyük boylar tam
// ekran ve 2× ekranlar içindir. Sayfa, özgünü küçük görseli tam ekrana yaymaz, levha gibi gösterir (FilmMedia).
// Künyeler scripts/tarih/images.src.json'da (lisans dosya sayfasından okundu, araştırma §21).
// Çalıştır: node scripts/tarih/images.mjs <klasör> [<klasör> ...]  (bir dosya ilk bulunduğu klasörden alınır;
// büyük indirmeleri öne yazın). ONLY=darius,surlar node … yalnız o görselleri yeniden üretir.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import sharp from 'sharp';
import { rgbaToThumbHash } from 'thumbhash';

const dirs = process.argv.slice(2);
const WIDTHS = [640, 1280, 1920, 2560];
const list = JSON.parse(readFileSync(new URL('./images.src.json', import.meta.url), 'utf8'));
const outDir = new URL('../../public/tarih/img/', import.meta.url);
mkdirSync(outDir, { recursive: true });
const safe = (f) => f.replace(/[^A-Za-z0-9]+/g, '_').slice(0, 80) + '.img';

// ONLY=id1,id2 yalnız bu görselleri yeniden üretir; ötekiler var olan lib/tarih/images.ts'ten alınır
const only = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const tsPath = new URL('../../lib/tarih/images.ts', import.meta.url);
const prev = only ? JSON.parse(readFileSync(tsPath, 'utf8').match(/= (\{[\s\S]*\});\s*$/)[1]) : {};

const out = [];
for (const it of list) {
  if (only && !only.has(it.id) && prev[it.id]) {
    out.push({ ...prev[it.id], ...it });
    continue;
  }
  const src = dirs.map((d) => `${d}/${safe(it.file)}`).find((f) => existsSync(f));
  if (!src) {
    console.warn('YOK', it.id, it.file);
    continue;
  }
  let img = sharp(src, { failOn: 'none' }).rotate().flatten({ background: '#140d08' });
  const meta = await img.metadata();
  const turned = (meta.orientation ?? 1) >= 5;
  let sw = turned ? meta.height : meta.width;
  let sh = turned ? meta.width : meta.height;
  let ow = it.ow ?? sw;
  // İsteğe bağlı kırpma [x, y, genişlik, yükseklik] (oran): taramadaki kenar boşluğu ya da alt yazı şeridi gitsin
  if (it.crop) {
    const [cx, cy, cw, ch] = it.crop;
    const r = { left: Math.round(cx * sw), top: Math.round(cy * sh), width: Math.round(cw * sw), height: Math.round(ch * sh) };
    img = sharp(await img.extract(r).png().toBuffer());
    sw = r.width;
    sh = r.height;
    ow = Math.round(ow * cw);
  }
  // Özgünden büyük boy üretilmez. Commons istenen küçük resmi özgünden büyükse büyüterek verir; ayrıntı
  // eklemez, yalnız dosyayı şişirir. Bu yüzden sınır images.src.json'daki özgün genişlik (ow).
  const real = Math.min(sw, ow);
  const sizes = WIDTHS.filter((x) => x <= real);
  // Özgün iki standart boyun arasındaysa (ya da 640'tan küçükse) kendi boyu da üretilir; en büyük boy 2560
  if (real < WIDTHS.at(-1) && (!sizes.length || real > sizes.at(-1) * 1.15)) sizes.push(real);
  for (const x of sizes) {
    const q = x >= 1920 ? 54 : x >= 1280 ? 50 : 48;
    await img.clone().resize({ width: x }).avif({ quality: q, effort: 6 }).toFile(new URL(`${it.id}-${x}.avif`, outDir).pathname);
  }
  await img.clone().resize({ width: Math.min(960, real) }).webp({ quality: 70 }).toFile(new URL(`${it.id}-960.webp`, outDir).pathname);
  // Eski çalıştırmalardan kalan, artık kullanılmayan boyları sil
  for (const f of readdirSync(outDir)) {
    const m = f.match(/^(.+)-(\d+)\.avif$/);
    if (m && m[1] === it.id && !sizes.includes(Number(m[2]))) unlinkSync(new URL(f, outDir));
  }
  const w = sizes.at(-1);
  const h = Math.round((sh * w) / sw);
  const small = await img.clone().resize(100, 100, { fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const th = Buffer.from(rgbaToThumbHash(small.info.width, small.info.height, small.data)).toString('base64');
  out.push({ ...it, w, h, sizes, th });
  console.log('ok', it.id, sw, '→', sizes.join(','));
}

const ts = `// ÜRETİLDİ: scripts/tarih/images.mjs (elle değiştirmeyin; künyeler scripts/tarih/images.src.json'da)
export interface FilmImage {
  id: string;
  file: string;
  by: string;
  year: string;
  lic: string;
  alt: string;
  /** Commons'taki özgünün boyutu */
  ow: number;
  oh: number;
  /** Kırpma [x, y, genişlik, yükseklik] (oran) */
  crop?: number[];
  /** En büyük AVIF'in boyutu (özgünü aşmaz) */
  w: number;
  h: number;
  /** Var olan AVIF genişlikleri (public/tarih/img/<id>-<genişlik>.avif) */
  sizes: number[];
  /** thumbhash (base64): yüklenirken bulanık renkli ön izleme */
  th: string;
}

export const IMAGES: Record<string, FilmImage> = ${JSON.stringify(Object.fromEntries(out.map((o) => [o.id, o])), null, 2)};
`;
writeFileSync(tsPath, ts);
console.log('yazıldı lib/tarih/images.ts', out.length);
