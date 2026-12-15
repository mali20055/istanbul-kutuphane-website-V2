// Kare klasörünü sayfa videosuna çevirir: VP9 WebM + H.264 MP4 (sessiz) ve ilk/son kare AVIF afişleri.
// Çalıştır: node scripts/tarih/encode.mjs <kareler-klasörü> <video-adı> [gravur]
// "gravur": kâğıt dokusu ve ince tarama çok bit yer; hafif gürültü süzgeci ve daha yüksek CRF.
// Arazi uçuşları (K-40): 1080p, iki geçişli VP9 ve düşük CRF. Eski ayar (CRF 41, 720p) ince kıyı çizgisini
// karede bir görünüp kaybolacak kadar eziyordu. CRF_VP9 / CRF_264 ortam değişkenleriyle denenebilir.
// Çıktı: public/tarih/video/<ad>.webm, <ad>.mp4, <ad>-0.avif (ilk kare), <ad>-1.avif (son kare)
import { execFileSync } from 'node:child_process';
import { readdirSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import sharp from 'sharp';

const [dir, name, mode] = process.argv.slice(2);
const gravur = mode === 'gravur';
// Renk: kareler sRGB. BT.709 matrisiyle çevrilip etiketlenir; etiketsiz video tarayıcıya göre BT.601 ya da BT.709
// sayılıyor, son karenin sayfadaki haritayla (aynı doku) renk renk eşleşmesi için belirsizlik kalmasın.
const color = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-color_range', 'tv'];
const vf = ['-vf', `${gravur ? 'hqdn3d=3:3:4:4,' : ''}scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`];
if (!dir || !name) throw new Error('kullanım: encode.mjs <kareler> <ad>');
const out = process.env.OUT_DIR ?? new URL('../../public/tarih/video/', import.meta.url).pathname; // OUT_DIR: deneme
mkdirSync(out, { recursive: true });
const frames = readdirSync(dir).filter((f) => /^f\d{4}\.png$/.test(f)).sort();
const input = ['-y', '-loglevel', 'error', '-framerate', '30', '-i', join(dir, 'f%04d.png')];
const ff = (args) => execFileSync('ffmpeg', [...input, ...args], { stdio: 'inherit' });

const crfVp9 = process.env.CRF_VP9 ?? (gravur ? '47' : '31');
const crf264 = process.env.CRF_264 ?? (gravur ? '31' : '23');
const vp9 = [...vf, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', crfVp9, '-deadline', 'good', '-cpu-used', '2', '-row-mt', '1',
  '-tile-columns', '2', ...color, '-an'];
const log = join(tmpdir(), `vp9-${name}`);
if (gravur) ff([...vp9, join(out, `${name}.webm`)]);
else {
  ff([...vp9, '-pass', '1', '-passlogfile', log, '-f', 'null', '/dev/null']);
  ff([...vp9, '-pass', '2', '-passlogfile', log, join(out, `${name}.webm`)]);
}
ff([...vf, '-c:v', 'libx264', '-crf', crf264, '-preset', 'slow', '-profile:v', 'high', ...color, '-movflags', '+faststart',
  '-an', join(out, `${name}.mp4`)]);
// Afişler. İlk kare yalnız video başlayana kadar görünür ve ucus-0 açılışın kararmış arka planıdır (fetchPriority
// high: açılış cümlesinin yazı tipiyle aynı anda iner): 1280 px, ~20 KB. Son kare, hareket azaltıldığında videonun
// yerine durur: video boyunda, 1920 px.
for (const [i, f, w, q] of [[0, frames[0], 1280, 45], [1, frames.at(-1), 1920, 50]]) {
  await sharp(join(dir, f)).resize({ width: w, withoutEnlargement: true }).avif({ quality: q, effort: 6 }).toFile(join(out, `${name}-${i}.avif`));
}
for (const ext of ['webm', 'mp4', '0.avif', '1.avif']) {
  const f = join(out, ext.includes('avif') ? `${name}-${ext}` : `${name}.${ext}`);
  console.log(f.split('/').slice(-1)[0], Math.round(statSync(f).size / 1024), 'KB');
}
