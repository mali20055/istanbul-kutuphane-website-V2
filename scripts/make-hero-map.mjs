// Ana sayfa hero'su için Vavassore gravürünü (≈1535, kamu malı) çizgi maskesine çevirir.
// Kaynak: Wikimedia Commons, "Giovanni Andreas Vavassore, Byzantivm sive Costantineopolis.jpg" (PD-Art).
// Kullanım: node scripts/make-hero-map.mjs <kaynak.jpg>
// Çıktı: public/img/vavassore-{2000,1000}.avif + vavassore-1000.webp (eski tarayıcılar): beyaz piksel +
// saydamlık = mürekkep koyuluğu. Gravür çok ayrıntılı; hafif bulanıklık dosyayı yarıya indirir, soluk gösterildiği için fark edilmez.
// Renk sayfada CSS maskesiyle verilir (temaya göre altın ya da kahve).
import { statSync } from 'node:fs';
import sharp from 'sharp';

const src = process.argv[2];
if (!src) {
  console.error('Kullanım: node scripts/make-hero-map.mjs <kaynak.jpg>');
  process.exit(1);
}
const meta = await sharp(src).metadata();
// Kâğıt kenarını kırp (kaynağın ~%2,4'ü)
const mx = Math.round(meta.width * 0.024);
const my = Math.round(meta.height * 0.026);
const crop = { left: mx, top: my, width: meta.width - 2 * mx, height: meta.height - 2 * my };

const outs = [
  { w: 2000, blur: 0.6, fmt: 'avif', opt: { quality: 28, effort: 4 } },
  { w: 1000, blur: 0.4, fmt: 'avif', opt: { quality: 30, effort: 4 } },
  { w: 1000, blur: 0.4, fmt: 'webp', opt: { quality: 40, alphaQuality: 45, effort: 6 } },
];
for (const o of outs) {
  const { data, info } = await sharp(src)
    .extract(crop)
    .resize(o.w)
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  // Mürekkep → saydamlık: kâğıt (açık) tamamen saydam, çizgi opak. Yumuşak eşik, kenarlar pürüzsüz kalsın.
  const px = info.width * info.height;
  const out = Buffer.alloc(px * 2);
  for (let i = 0; i < px; i++) {
    const ink = 255 - data[i];
    const a = Math.max(0, Math.min(255, (ink - 70) * 1.9));
    out[i * 2] = 255;
    out[i * 2 + 1] = a;
  }
  const file = `public/img/vavassore-${o.w}.${o.fmt}`;
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 2 } })
    .blur(o.blur)
    [o.fmt](o.opt)
    .toFile(file);
  const s = await sharp(file).metadata();
  console.log(file, `${s.width}×${s.height}`, `${Math.round(statSync(file).size / 1024)} KB`);
}
