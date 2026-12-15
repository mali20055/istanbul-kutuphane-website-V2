// Kare klasörünü sayfa videosuna çevirir: VP9 WebM + H.264 MP4 (sessiz) ve ilk/son kare AVIF afişleri.
// Çalıştır: node scripts/tarih/encode.mjs <kareler-klasörü> <video-adı> [gravur]
// "gravur": kâğıt dokusu ve ince tarama çok bit yer; hafif gürültü süzgeci ve daha yüksek CRF.
// Çıktı: public/tarih/video/<ad>.webm, <ad>.mp4, <ad>-0.avif (ilk kare), <ad>-1.avif (son kare)
import { execFileSync } from 'node:child_process';
import { readdirSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const [dir, name, mode] = process.argv.slice(2);
const gravur = mode === 'gravur';
const vf = gravur ? ['-vf', 'hqdn3d=3:3:4:4'] : [];
if (!dir || !name) throw new Error('kullanım: encode.mjs <kareler> <ad>');
const out = new URL('../../public/tarih/video/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const frames = readdirSync(dir).filter((f) => /^f\d{4}\.png$/.test(f)).sort();
const input = ['-y', '-loglevel', 'error', '-framerate', '30', '-i', join(dir, 'f%04d.png')];
const ff = (args) => execFileSync('ffmpeg', [...input, ...args], { stdio: 'inherit' });

ff([...vf, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', gravur ? '47' : '41', '-deadline', 'good', '-cpu-used', '2', '-row-mt', '1',
  '-pix_fmt', 'yuv420p', '-an', join(out, `${name}.webm`)]);
ff([...vf, '-c:v', 'libx264', '-crf', gravur ? '31' : '27', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
  '-an', join(out, `${name}.mp4`)]);
for (const [i, f] of [[0, frames[0]], [1, frames.at(-1)]]) {
  await sharp(join(dir, f)).avif({ quality: 50, effort: 6 }).toFile(join(out, `${name}-${i}.avif`));
}
for (const ext of ['webm', 'mp4', '0.avif', '1.avif']) {
  const f = join(out, ext.includes('avif') ? `${name}-${ext}` : `${name}.${ext}`);
  console.log(f.split('/').slice(-1)[0], Math.round(statSync(f).size / 1024), 'KB');
}
