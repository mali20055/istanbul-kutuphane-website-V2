// Belgeselin sesli anlatımını üretir (ElevenLabs, K-86). Yalnız metni ya da ayarı değişen perdeler yeniden üretilir.
//
//   npm run scripts:anlatim                      ne eksik, kaç kredi: hiçbir şey üretmez
//   npm run scripts:anlatim -- --uret            eksikleri üretir (kredi harcar)
//   npm run scripts:anlatim -- --uret --yalniz tunel,nika    yalnız bu perdeler
//   npm run scripts:anlatim -- --uret --yeni --yalniz tunel  sesi beğenilmeyen perdeyi baştan üretir
//   npm run scripts:anlatim -- --uret --en-cok 5000         yeniden denemeler ve denetim dahil bu krediyi aşmaz
//   npm run scripts:anlatim -- --isle            kredi harcamadan, saklanan ham seslerden dosyaları yeniden hazırlar
//
// Anahtar: ELEVENLABS_API_KEY ortam değişkeni (.env.local). Bulut oturumunda anahtarı ağ vekili ekler, değişken gerekmez.
// Her ses yazıya geri çevrilip metinle karşılaştırılır; tutmazsa başka tohumla yeniden denenir.
// Ham sesler .data/anlatim/ altında kalır (git'e girmez). Gerekenler: ffmpeg, Node 22.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { okunus } from './okunus.mjs';
import { CHAPTERS, CLOSING, OPENING } from '../../../lib/tarih/film.ts';
import { kartAnlatimi, kartKimligi, kunyeAnlatimi, metinOzeti, perdeAnlatimi } from '../../../lib/tarih/anlatim-metin.ts';

export const SES = { id: 'fg8pljYEn5ahwjyOQaro', ad: 'Mustafa Silici' };
export const MODEL = 'eleven_v4';
const AYAR = { stability: 0.5, similarity_boost: 0.75 };
const YON = '[calm, measured documentary narration]';
const LUFS = -18;
const API = 'https://api.elevenlabs.io/v1';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const DIZIN = join(KOK, 'lib/tarih/anlatim.json');
const CIKTI = join(KOK, 'public/tarih/ses/anlatim');
const HAM = join(KOK, '.data/anlatim');

const arg = process.argv.slice(2);
const var_ = (a) => arg.includes(a);
const yalniz = arg.includes('--yalniz') ? new Set(arg[arg.indexOf('--yalniz') + 1].split(',')) : null;

/** Kredi sınırı. Hesabın sayacı dakikalarca geriden geldiği için gönderilen her istek burada da toplanır; büyüğü sayılır.
 *  v4 karakter başına ~0,45 kredi düşüyor; 0,6 yazıya çevirme denetimini de karşılar. */
const SINIR = var_('--en-cok') ? +arg[arg.indexOf('--en-cok') + 1] : Infinity;
if (Number.isNaN(SINIR)) throw new Error('--en-cok bir sayı ister');
// Sayaç en çok 20 sn'de bir sorulur: her klipte sorulunca API hız sınırına takılıyor (429). Aradaki harcama `gonderilen`de.
let sayac = { t: -Infinity, p: Promise.resolve(0) };
const kullanim = () => {
  if (Date.now() - sayac.t > 20_000) sayac = { t: Date.now(), p: istek('/user/subscription', []).then((j) => JSON.parse(j).character_count) };
  return sayac.p;
};
let ilkKullanim = 0;
let gonderilen = 0;
async function harca(karakter, is) {
  const k = karakter * 0.6;
  gonderilen += k; // beklemeden önce: aynı anda çalışan işçiler birbirini saysın
  if (SINIR < Infinity && Math.max(gonderilen, (await kullanim()) - ilkKullanim + k) > SINIR) {
    gonderilen -= k;
    throw new Error(`kredi sınırı ${SINIR}`);
  }
  return is();
}

/** Belgeselin sırasıyla okunacak perdeler; “Biliyor muydunuz?” kutusu ayrı kliptir (`<perde>-kart`). */
function perdeler() {
  const out = [];
  const beat = (b) => {
    const m = perdeAnlatimi(b);
    if (m) out.push({ id: b.id, metin: m });
    if (b.card) out.push({ id: kartKimligi(b.id), metin: kartAnlatimi(b) });
  };
  OPENING.forEach(beat);
  CHAPTERS.forEach((ch, ci) => {
    out.push({ id: `bolum-${ch.id}`, metin: kunyeAnlatimi(ch, ci) });
    ch.beats.forEach(beat);
  });
  CLOSING.forEach(beat);
  return out.map((p) => {
    const soz = okunus(p.metin);
    const anahtar = createHash('sha256').update(JSON.stringify([SES.id, MODEL, AYAR, YON, soz])).digest('hex').slice(0, 10);
    return { ...p, soz, anahtar, ozet: metinOzeti(p.metin) };
  });
}

function kos(cmd, args) {
  return new Promise((ok, hata) => {
    const p = spawn(cmd, args);
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('error', hata);
    p.on('close', (k) => (k ? hata(new Error(`${cmd}: ${out.slice(-600)}`)) : ok(out)));
  });
}

// curl: Node'un fetch'i bulut oturumundaki ağ vekilini kullanmaz
async function istek(yol, args, cikti) {
  const anahtar = process.env.ELEVENLABS_API_KEY;
  for (let i = 0; ; i++) {
    const out = await kos('curl', ['-sS', '-m', '120', ...(anahtar ? ['-H', `xi-api-key: ${anahtar}`] : []), ...args, ...(cikti ? ['-o', cikti] : []), '-w', '\n%{http_code}', `${API}${yol}`]);
    const kod = out.trim().split('\n').at(-1);
    if (kod === '200') return out.slice(0, out.lastIndexOf('\n'));
    const ileti = cikti && existsSync(cikti) ? readFileSync(cikti, 'utf8').slice(0, 400) : out.slice(0, 400);
    if (cikti) rmSync(cikti, { force: true });
    if (i >= 4 || !['429', '500', '502', '503', '000'].includes(kod)) throw new Error(`${yol} ${kod}: ${ileti}`);
    await new Promise((r) => setTimeout(r, 2000 * 2 ** i));
  }
}

const sade = (s) =>
  okunus(s.replace(/%\s?(?=\d)/g, 'yüzde ')).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\u0302/g, '').normalize('NFC').replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean);

/** Tutmayan sözcükler (en uzun ortak dizi). */
function fark(a, b) {
  const L = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const eksik = [];
  const fazla = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) (i++, j++);
    else if (j >= b.length || (i < a.length && L[i + 1][j] >= L[i][j + 1])) eksik.push(a[i++]);
    else fazla.push(b[j++]);
  }
  return { eksik, fazla };
}

async function dinle(dosya, soz) {
  const y = JSON.parse(await istek('/speech-to-text', ['-F', 'model_id=scribe_v1', '-F', 'language_code=tr', '-F', 'tag_audio_events=false', '-F', `file=@${dosya}`]));
  const a = sade(soz);
  const f = fark(a, sade(y.text));
  // Puan harf düzeyinde: “kaligaria / kaligarya” gibi yazım farkları için yeniden üretilip kredi harcanmasın
  const harf = [...a.join('')];
  const h = fark(harf, [...sade(y.text).join('')]);
  return { ...f, puan: Math.max(h.eksik.length, h.fazla.length) / harf.length, yazi: y.text };
}

/** Ham ses → site dosyası: baştaki/sondaki sessizlik kırpılır, bütün perdeler aynı ses yüksekliğine gelir. */
async function isle(ham, hedef) {
  const KIRP = 'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.06,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.16,areverse';
  const o = await kos('ffmpeg', ['-hide_banner', '-i', ham, '-af', `${KIRP},ebur128`, '-f', 'null', '-']);
  const I = +[...o.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)[1];
  await kos('ffmpeg', ['-v', 'error', '-y', '-i', ham, '-af', `${KIRP},volume=${(LUFS - I).toFixed(2)}dB,alimiter=limit=0.84:level=false`, '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '96k', '-map_metadata', '-1', hedef]);
  return Math.round(+(await kos('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', hedef])) * 1000);
}

const oku = () => (existsSync(DIZIN) ? JSON.parse(readFileSync(DIZIN, 'utf8')) : { klipler: {} });

async function main() {
  const hepsi = perdeler();
  const eski = oku().klipler;
  const klipler = Object.fromEntries(hepsi.filter((p) => eski[p.id]).map((p) => [p.id, eski[p.id]]));
  const dosya = (p) => join(CIKTI, `${p.id}.${p.anahtar}.mp3`);
  const gecerli = (p) => klipler[p.id]?.f === p.anahtar && existsSync(dosya(p));
  const isler = hepsi.filter((p) => (yalniz ? yalniz.has(p.id) : true) && (var_('--isle') || var_('--yeni') || !gecerli(p)));
  const harf = isler.reduce((a, p) => a + p.soz.length + YON.length + 1, 0);
  console.log(`${hepsi.length} perde, ${isler.length} üretilecek, ${harf} karakter (en çok bu kadar kredi).`);
  if (!var_('--uret') && !var_('--isle')) {
    for (const p of isler) console.log(`- ${p.id}${eski[p.id] ? ' (metin değişmiş)' : ''}`);
    if (isler.length) console.log('Üretmek için: --uret');
    return;
  }
  mkdirSync(CIKTI, { recursive: true });
  mkdirSync(HAM, { recursive: true });
  const kaydet = () => {
    const sirali = Object.fromEntries(hepsi.filter((p) => klipler[p.id]).map((p) => [p.id, klipler[p.id]]));
    const satirlar = Object.entries(sirali).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
    writeFileSync(DIZIN, `{"ses":${JSON.stringify(SES.ad)},"model":${JSON.stringify(MODEL)},"klipler":{\n${satirlar.join(',\n')}\n}}\n`);
  };
  if (var_('--uret')) ilkKullanim = await kullanim();
  const kuyruk = [...isler];
  const kusurlu = [];
  const isci = async () => {
    for (let p = kuyruk.shift(); p; p = kuyruk.shift()) {
      const ham = join(HAM, `${p.id}.${p.anahtar}.mp3`);
      try {
        if (var_('--yeni') || (!existsSync(ham) && var_('--uret'))) {
          let iyi = null;
          for (let d = 0; d < 3; d++) {
            const gecici = `${ham}.${d}.mp3`;
            const seed = var_('--yeni') ? Math.floor(Math.random() * 2 ** 31) : 1453 + d;
            const uret = () => istek(
              `/text-to-speech/${SES.id}?output_format=mp3_44100_192`,
              ['-H', 'Content-Type: application/json', '-d', JSON.stringify({ text: `${YON} ${p.soz}`, model_id: MODEL, language_code: 'tr', seed, voice_settings: AYAR })],
              gecici,
            );
            try {
              await harca(p.soz.length + YON.length + 1, uret);
            } catch (e) {
              if (!iyi) throw e;
              console.log(`${p.id}: yeniden denenmedi (${e.message})`); // eldeki en iyi ses kalır
              break;
            }
            const s = await dinle(gecici, p.soz);
            if (!iyi || s.puan < iyi.s.puan) iyi = { s, gecici };
            if (s.puan <= 0.025) break;
          }
          writeFileSync(ham, readFileSync(iyi.gecici));
          for (let d = 0; d < 3; d++) rmSync(`${ham}.${d}.mp3`, { force: true });
          writeFileSync(`${ham}.txt`, iyi.s.yazi);
          if (iyi.s.puan > 0.01) kusurlu.push(p.id);
          console.log(`${p.id} ${(iyi.s.puan * 100).toFixed(1)}%${iyi.s.puan ? `  metinde: ${iyi.s.eksik.join(' ')}  |  duyulan: ${iyi.s.fazla.join(' ')}` : ''}`);
        }
        if (!existsSync(ham)) {
          console.log(`${p.id}: ham ses yok, atlandı`);
          continue;
        }
        const ms = await isle(ham, dosya(p));
        klipler[p.id] = { f: p.anahtar, ms, m: p.ozet };
        kaydet();
      } catch (e) {
        kusurlu.push(p.id);
        console.error(`HATA ${p.id}: ${e.message}`);
      }
    }
  };
  await Promise.all([isci(), isci(), isci(), isci()]);
  // Artık kullanılmayan sürümler
  const kalan = new Set(Object.entries(klipler).map(([id, k]) => `${id}.${k.f}.mp3`));
  for (const f of readdirSync(CIKTI)) if (f.endsWith('.mp3') && !kalan.has(f)) rmSync(join(CIKTI, f));
  kaydet();
  const dk = Object.values(klipler).reduce((a, k) => a + k.ms, 0) / 60_000;
  if (var_('--uret')) console.log(`Tahminî harcama: en çok ${Math.round(gonderilen)} kredi.`);
  console.log(`Bitti: ${Object.keys(klipler).length} klip, ${dk.toFixed(1)} dakika. Dinlenmesi iyi olur: ${kusurlu.join(', ') || 'yok'}`);
}
await main();
