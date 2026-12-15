// Sayfa başlıklarındaki gravür bantları (G1, K-36): Melchior Lorichs'in 1559 İstanbul panoraması
// (1902 Oldenbourg tıpkıbasımı, kamu malı; Wikimedia Commons "Prospect of Constantinople (1559)").
// Kalem çizimi lekeli, yırtık bir kâğıtta; düz eşik lekeleri de mürekkep sanır. Bu yüzden önce kâğıdın
// kendi tonu (geniş bulanıklık) çıkarılır: yalnız çevresinden belirgin biçimde koyu olan çizgiler kalır.
//
// Kullanım: node scripts/make-plate.mjs <kaynak.jpg> <ad> [üst%] [yükseklik%]
//   üst%, yükseklik%: yatay şeridin kaynaktaki yeri (varsayılan 8, 62)
//   YATAY="sol%,genişlik%" (ortam değişkeni): kaynağın yalnız bir dilimi (varsayılan 1.5,97)
//   SIL="x,y,r;…" (ortam değişkeni): kütüphane damgası gibi sonradan eklenmiş işaretleri sil. Çıktıdaki
//   yer yüzde olarak (x, y), yarıçap genişliğin yüzdesi (r).
// Çıktı: public/img/levha/<ad>-{1600,800}.avif + <ad>-800.webp. Beyaz piksel + saydamlık = mürekkep.
import { mkdirSync, statSync } from 'node:fs';
import sharp from 'sharp';

const [src, name, topArg, hArg] = process.argv.slice(2);
if (!src || !name) {
  console.error('Kullanım: node scripts/make-plate.mjs <kaynak.jpg> <ad> [üst%] [yükseklik%]');
  process.exit(1);
}
const meta = await sharp(src).metadata();
const top = Math.round((meta.height * Number(topArg ?? 8)) / 100);
const height = Math.min(meta.height - top, Math.round((meta.height * Number(hArg ?? 62)) / 100));
// YATAY="sol%,genişlik%": yalnız bir dilim (ör. yırtık bir kenarı dışarıda bırakmak için)
const [l0, w0] = (process.env.YATAY ?? '1.5,97').split(',').map(Number);
const crop = { left: Math.round((meta.width * l0) / 100), top, width: Math.round((meta.width * w0) / 100), height };

mkdirSync('public/img/levha', { recursive: true });
const erase = (process.env.SIL ?? '')
  .split(';')
  .filter(Boolean)
  .map((t) => t.split(',').map(Number));

const outs = [
  { w: 1600, fmt: 'avif', opt: { quality: 26, effort: 5 } },
  { w: 800, fmt: 'avif', opt: { quality: 30, effort: 5 } },
  { w: 800, fmt: 'webp', opt: { quality: 42, alphaQuality: 50, effort: 6 } },
];
for (const o of outs) {
  const base = sharp(src).extract(crop).resize(o.w).grayscale();
  const { data, info } = await base.clone().raw().toBuffer({ resolveWithObject: true });
  // Kâğıdın yerel tonu: geniş bulanıklık (lekeler, sararma, gölge burada)
  const { data: bg } = await base.clone().blur(Math.max(6, o.w / 90)).raw().toBuffer({ resolveWithObject: true });
  const px = info.width * info.height;
  const out = Buffer.alloc(px * 2);
  for (let i = 0; i < px; i++) {
    // Çizgi koyuluğu: kâğıda göre ne kadar koyu (0..1). Yırtık (bembeyaz) ve leke (geniş, yumuşak) silinir.
    const r = data[i] / Math.max(24, bg[i]);
    const ink = 1 - r;
    const a = Math.max(0, Math.min(255, (ink - 0.1) * 640));
    out[i * 2] = 255;
    out[i * 2 + 1] = a;
  }
  for (const [x, y, r] of erase) {
    const cx = (x / 100) * info.width;
    const cy = (y / 100) * info.height;
    const rr = (r / 100) * info.width;
    for (let py = Math.max(0, Math.floor(cy - rr)); py < Math.min(info.height, Math.ceil(cy + rr)); py++)
      for (let px2 = Math.max(0, Math.floor(cx - rr)); px2 < Math.min(info.width, Math.ceil(cx + rr)); px2++)
        if ((px2 - cx) ** 2 + (py - cy) ** 2 <= rr * rr) out[(py * info.width + px2) * 2 + 1] = 0;
  }
  const file = `public/img/levha/${name}-${o.w}.${o.fmt}`;
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 2 } })
    .blur(o.w > 1000 ? 0.7 : 0.45)
    [o.fmt](o.opt)
    .toFile(file);
  const s = await sharp(file).metadata();
  console.log(file, `${s.width}×${s.height}`, `${Math.round(statSync(file).size / 1024)} KB`);
}
