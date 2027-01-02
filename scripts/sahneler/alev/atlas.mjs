// Benzetimin karelerinden doku: node atlas.mjs <kaynak klasörü> [tür ...]. Çıktı: public/tarih/sahne/hava/alev-<tür>.webp (gri)
// Düzen: 8×8 kare. Üst yarı: solda ışıma (karekök), sağda örtme; altta yarı boyda yatay ve dikey taşınma (kare oranı, ±ENV).
// Baştaki 12 kare, döngünün sonundan süren karelerle kaynaştırılır; ek yeri görünmez.
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp'; import { CIKTI } from '../yollar.mjs';
const ENV = 0.16, N = 64, EK = 12, SN = 24;
// yon: iki dik görünüşten hangisi; en, boy: kareye giren alan (m, tabandan); w, h: karenin boyu
export const TUR = { buyuk: { yon: 0, en: 1.5, boy: 2.6, w: 112, h: 192 }, mesale: { yon: 0, en: 0.7, boy: 1.75, w: 64, h: 160 }, su: { yon: 1, en: 2.3, boy: 1.6, w: 144, h: 96 } };
const [kay, ...sec] = process.argv.slice(2);
for (const ad of sec.length ? sec : Object.keys(TUR)) {
  const a = TUR[ad], b = fs.readFileSync(path.join(kay, `${ad}.bin`)), [X, Z, K, D] = new Int32Array(b.buffer, b.byteOffset, 4), kun = JSON.parse(fs.readFileSync(path.join(kay, `${ad}.json`)));
  const V = new Float32Array(b.buffer, b.byteOffset + 16, K * 2 * D * X * Z), dx = kun.en / X, al = (k, c) => V.subarray((k * 2 * D + a.yon * D + c) * X * Z, (k * 2 * D + a.yon * D + c + 1) * X * Z);
  const W = a.w * 8, H = a.h * 8, R = Buffer.alloc(2 * W * (H + H / 2), 0), Lm = Math.max(...Array.from({ length: N }, (_, k) => al(k, 0).reduce((m, q) => Math.max(m, q), 0)));
  const oku = (F, x, z) => { x = Math.min(Math.max(x, 0), X - 1.001); z = Math.min(Math.max(z, 0), Z - 1.001); const i = x | 0, k = z | 0, f = x - i, g = z - k, o = k * X + i; return (F[o] * (1 - f) + F[o + 1] * f) * (1 - g) + (F[o + X] * (1 - f) + F[o + X + 1] * f) * g; };
  for (let n = 0; n < N; n++) {
    const e = n < EK ? 1 - (n + 1) / (EK + 1) : 0, yaz = (c, w, h, ox, oy, f) => { const A = al(n, c), B = e ? al(n + N, c) : null, cx = ox + (n % 8) * w, cy = oy + (n >> 3) * h; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = (((i + 0.5) / w - 0.5) * a.en + kun.en / 2) / dx - 0.5, z = ((1 - (j + 0.5) / h) * a.boy) / dx - 0.5, q = oku(A, x, z); R[(cy + j) * 2 * W + cx + i] = Math.round(Math.min(255, Math.max(0, f(B ? q * (1 - e) + oku(B, x, z) * e : q) * 255))); } };
    yaz(0, a.w, a.h, 0, 0, (q) => Math.sqrt(q / Lm)); yaz(1, a.w, a.h, W, 0, (q) => q);
    yaz(2, a.w / 2, a.h / 2, 0, H, (q) => q / SN / a.en / ENV / 2 + 0.5); yaz(3, a.w / 2, a.h / 2, W / 2, H, (q) => q / SN / a.boy / ENV / 2 + 0.5);
  }
  const f = `${CIKTI}/hava/alev-${ad}.webp`; fs.mkdirSync(path.dirname(f), { recursive: true });
  await sharp(R, { raw: { width: 2 * W, height: H + H / 2, channels: 1 } }).webp({ quality: 82, effort: 6, smartSubsample: false }).toFile(f); console.log(f, 2 * W, H * 1.5, Math.round(fs.statSync(f).size / 1024), 'KB, ışıma üstü', Lm.toFixed(3));
}
