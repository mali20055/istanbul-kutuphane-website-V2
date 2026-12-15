// tiles.py çıktısını sayfa için kodlar: karolar → public/tarih/harita/t/<düzey>/<sütun>-<satır>.avif,
// kaba altlıklar (base/) → public/tarih/harita/<katman>-<px>.avif + .webp
// Çalıştır: node scripts/tarih/harita/tiles.mjs <tiles.py-çıktı-klasörü> [kalite]
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { cpus } from 'node:os';
import sharp from 'sharp';

const src = process.argv[2];
const quality = Number(process.argv[3] ?? 52);
const outDir = new URL('../../../public/tarih/harita/t/', import.meta.url).pathname;
const baseOut = new URL('../../../public/tarih/harita/', import.meta.url).pathname;
sharp.concurrency(1);

const jobs = [];
for (const level of readdirSync(src).filter((d) => d !== 'base')) {
  mkdirSync(`${outDir}${level}`, { recursive: true });
  for (const f of readdirSync(`${src}/${level}`)) {
    if (f.endsWith('.png')) jobs.push([`${src}/${level}/${f}`, `${outDir}${level}/${f.replace(/\.png$/, '.avif')}`]);
  }
}
let next = 0;
let bytes = 0;
const worker = async () => {
  while (next < jobs.length) {
    const [a, b] = jobs[next++];
    const info = await sharp(a).avif({ quality, effort: 6 }).toFile(b);
    bytes += info.size;
  }
};
await Promise.all(Array.from({ length: Math.max(1, cpus().length) }, worker));
if (existsSync(`${src}/base`)) {
  for (const f of readdirSync(`${src}/base`).filter((n) => n.endsWith('.png'))) {
    const img = sharp(`${src}/base/${f}`);
    const name = f.replace(/\.png$/, '');
    await img.clone().avif({ quality: 50, effort: 6 }).toFile(`${baseOut}${name}.avif`);
    await img.clone().webp({ quality: 70, alphaQuality: 60 }).toFile(`${baseOut}${name}.webp`);
    console.log('altlık', name);
  }
}
console.log('ok', jobs.length, 'karo,', Math.round(bytes / 1024), 'KB');
