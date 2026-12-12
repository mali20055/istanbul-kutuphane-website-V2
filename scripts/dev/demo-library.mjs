// SADECE GELİŞTİRME: tasarımı gerçek ölçekte (2.400+ kitap, kapaklı) görmek için SENTETİK bir deneme
// kitaplığı üretir. Gerçek koleksiyon DEĞİLDİR, canlıya hiçbir şey yazmaz.
//   node scripts/dev/demo-library.mjs            → .data/fixtures/books.json + .data/dev-covers/*.jpg
// Gerçek veriyle çalışmak için bunun yerine: npm run scripts:fixture (canlıdan salt okunur).
// Kapaklar dev rotası /api/dev/cover/<ad> üzerinden servis edilir (üretimde 404).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUT = path.join(ROOT, '.data', 'fixtures', 'books.json');
const COVERS = path.join(ROOT, '.data', 'dev-covers');
const N = Number(process.argv.find((a) => a.startsWith('--n='))?.slice(4) ?? 2480);

// mulberry32: belirlenimci, ilişkisiz ardışık seçimler
let seed = 1905;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (a) => a[Math.floor(rnd() * a.length)];
const chance = (p) => rnd() < p;

const places = ['İSTANBUL', 'GALATA', 'PERA', 'BEYOĞLU', 'ÜSKÜDAR', 'KADIKÖY', 'EYÜP', 'FATİH', 'BOĞAZİÇİ', 'HALİÇ', 'SULTANAHMET', 'BALAT', 'FENER', 'CİHANGİR', 'MODA', 'ADALAR', 'BÜYÜKADA', 'RUMELİHİSARI', 'KUZGUNCUK', 'BEŞİKTAŞ', 'SÜLEYMANİYE', 'TOPKAPI', 'YEDİKULE', 'SAMATYA', 'KONSTANTİNOPOLİS', 'DERSAADET', 'ASİTANE', 'BİZANS', 'TARABYA', 'ARNAVUTKÖY'];
const nouns = ['SOKAKLARI', 'ÇARŞILARI', 'HANLARI', 'HAMAMLARI', 'CAMİLERİ', 'KİLİSELERİ', 'SARAYLARI', 'YALILARI', 'KONAKLARI', 'MEZARLIKLARI', 'ÇEŞMELERİ', 'KAHVEHANELERİ', 'MEYHANELERİ', 'VAPURLARI', 'TRAMVAYLARI', 'SURLARI', 'BAHÇELERİ', 'KÖŞKLERİ', 'TİYATROLARI', 'GAZETELERİ', 'ESNAFI', 'YANGINLARI', 'DEPREMLERİ', 'SEMTLERİ', 'MAHALLELERİ'];
const frames = [
  (p, n) => `${p} ${n}`,
  (p, n) => `ESKİ ${p} ${n}`,
  (p) => `${p} TARİHİ`,
  (p) => `${p}'UN SESLERİ`,
  (p) => `${p} HATIRALARI`,
  (p, n) => `OSMANLI ${p}'UNDA ${n}`,
  (p) => `BİR ZAMANLAR ${p}`,
  (p) => `${p} GÜNLÜĞÜ`,
  (p) => `${p} ÜZERİNE NOTLAR`,
  (p) => `KAYBOLAN ${p}`,
  (p) => `${p}: BİR ŞEHRİN HAFIZASI`,
  (p) => `${p} SEYAHATNAMESİ`,
  (p, n) => `18. YÜZYILDA ${p} ${n}`,
  (p, n) => `19. YÜZYIL ${p} ${n}`,
  (p) => `${p} KARTPOSTALLARI`,
  (p) => `${p} FOTOĞRAFLARI 1880-1930`,
  (p) => `${p} VE İNSANLARI`,
  (p) => `${p} ANSİKLOPEDİSİ`,
  (p) => `${p} KİTABI`,
  (p) => `${p} AŞKINA`,
];
const first = ['AHMET', 'MEHMET', 'AYŞE', 'FATMA', 'ZEYNEP', 'MURAT', 'SELİM', 'NURİ', 'REŞAT', 'HALİDE', 'SAİT', 'TARIK', 'İLBER', 'ORHAN', 'YAHYA', 'REFİK', 'SAMİHA', 'ŞEVKET', 'ÇELİK', 'ÜLKÜ', 'DOĞAN', 'GÜLSÜM', 'İSKENDER', 'ÖZDEMİR', 'SUNA', 'HÜSEYİN', 'ŞULE', 'CEMAL', 'ERHAN', 'BURÇAK'];
const last = ['KOÇU', 'ERGİN', 'YILMAZ', 'KAYA', 'ŞAHİN', 'ÇELİK', 'ÖZTÜRK', 'AYDIN', 'ARSLAN', 'DOĞAN', 'KILIÇ', 'ÇETİN', 'KARA', 'ŞİMŞEK', 'GÜNEŞ', 'TUNCER', 'ERDOĞDU', 'BAŞARAN', 'GÖKÇE', 'İNALCIK', 'SAKAOĞLU', 'ÜNVER', 'ATASOY', 'EYİCE', 'YÜCEL', 'ÖZDEŞ', 'KUBAN', 'ORTAYLI', 'BİLGİN', 'ÇAĞLAR'];
const foreign = ['JOHN FREELY', 'PHILIP MANSEL', 'BETTANY HUGHES', 'EDMONDO DE AMICIS', 'THÉOPHILE GAUTIER', 'JULIA PARDOE', 'GÉRARD DE NERVAL', 'ROBERT MANTRAN', 'STEPHANE YERASIMOS', 'CYRIL MANGO'];
const publishers = ['YAPI KREDİ YAYINLARI', 'İLETİŞİM YAYINLARI', 'TİMAŞ YAYINLARI', 'KİTAP YAYINEVİ', 'İŞ BANKASI KÜLTÜR YAYINLARI', 'TARİH VAKFI YURT YAYINLARI', 'PAN YAYINCILIK', 'DERGÂH YAYINLARI', 'KUBBEALTI', 'İSTANBUL BÜYÜKŞEHİR BELEDİYESİ KÜLTÜR A.Ş.', 'KOÇ ÜNİVERSİTESİ YAYINLARI', 'BOĞAZİÇİ ÜNİVERSİTESİ YAYINEVİ', 'EREN YAYINCILIK', 'ÖTÜKEN', 'CAN YAYINLARI', 'DOĞAN KİTAP', 'EVEREST YAYINLARI', 'KAPI YAYINLARI', 'AYRINTI YAYINLARI', 'METİS YAYINLARI', 'YAYINEVİ BİLGİSİ YOK'];
const sizes = ['13,5x19,5 cm', '13,5x21 cm', '16,5x24 cm', '12x19 cm', '15x23 cm', '20x28 cm', '24x31 cm', '11x18 cm', ''];
const sentences = [
  'Kentin değişen dokusunu belgeler ve arşiv fotoğraflarıyla destekler.',
  'Yazar, *Dersaadet* sokaklarını bir gezgin gözüyle anlatıyor.',
  'Osmanlı başkentinin gündelik hayatına dair tanıklıklar içerir.',
  'Bizans döneminden Cumhuriyet\'e uzanan bir mekân tarihi.',
  'Haritalar, gravürler ve kartpostallarla zenginleştirilmiştir.',
  'Semt semt dolaşarak unutulmuş yapıların izini sürer.',
  'Vakıf kayıtları ve kadı sicillerinden derlenen belgelerle hazırlanmıştır.',
  'Boğaziçi yalılarının sahiplerini ve hikâyelerini anlatır.',
  'Yangınlar, depremler ve yeniden inşa süreçleri üzerine bir inceleme.',
  'Esnaf loncalarının ve çarşı düzeninin ayrıntılı bir dökümü.',
];
const palette = ['#7b2d26', '#1f3a5f', '#2e5e4e', '#8a6d1f', '#4a2c3d', '#20303a', '#9c4a1a', '#3f4a2a', '#5a1f1f', '#14324a', '#c9b48a', '#e7dcc4', '#2b2b2b', '#6b4e3a', '#365c73', '#a33b2b'];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

function wrap(t, max) {
  const out = [];
  let line = '';
  for (const w of t.split(' ')) {
    if ((line + ' ' + w).trim().length > max) {
      if (line) out.push(line);
      line = w;
    } else line = (line + ' ' + w).trim();
  }
  if (line) out.push(line);
  return out.slice(0, 5);
}

/** Çeşitli "gerçek kapak" düzenleri: düz zemin + tipografi, bantlı, fotoğraf benzeri gradyan, çerçeveli. */
function coverSvg(i, title, author, publisher) {
  const w = 400;
  const h = 600 + Math.round((rnd() - 0.5) * 80);
  const bg = pick(palette);
  const fg = ['#c9b48a', '#e7dcc4'].includes(bg) ? '#1c140c' : '#f3e8d2';
  const acc = pick(['#d9ae48', '#e0705f', '#6fa3d6', '#4db6a6', '#f3e8d2']);
  const style = i % 5;
  const lines = wrap(title, style === 2 ? 14 : 18);
  const fs = style === 2 ? 40 : 30;
  const font = pick(['Georgia, serif', 'DejaVu Serif, serif', 'DejaVu Sans, sans-serif', 'Liberation Serif, serif']);
  let deco = '';
  if (style === 0) deco = `<rect x="0" y="${h * 0.55}" width="${w}" height="${h * 0.45}" fill="${acc}" opacity=".85"/>`;
  if (style === 1) deco = `<rect x="24" y="24" width="${w - 48}" height="${h - 48}" fill="none" stroke="${acc}" stroke-width="3"/><rect x="34" y="34" width="${w - 68}" height="${h - 68}" fill="none" stroke="${acc}" stroke-width="1"/>`;
  if (style === 3) {
    deco = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pick(palette)}"/><stop offset=".6" stop-color="${bg}"/><stop offset="1" stop-color="#0b0805"/></linearGradient><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="4" seed="${i}"/><feColorMatrix type="saturate" values=".2"/><feComponentTransfer><feFuncA type="table" tableValues="0 .55"/></feComponentTransfer></filter></defs><rect width="${w}" height="${h}" fill="url(#g)"/><rect width="${w}" height="${h}" filter="url(#n)"/>`;
    const sky = Array.from({ length: 9 }, (_, k) => `${k * 50},${h * 0.62 - rnd() * 90 - (k % 3 === 1 ? 60 : 0)}`).join(' ');
    deco += `<polyline points="0,${h * 0.7} ${sky} ${w},${h * 0.7} ${w},${h} 0,${h}" fill="#0b0805" opacity=".75"/>`;
  }
  if (style === 4) deco = `<circle cx="${w / 2}" cy="${h * 0.62}" r="${90 + rnd() * 40}" fill="none" stroke="${acc}" stroke-width="2"/><circle cx="${w / 2}" cy="${h * 0.62}" r="${60 + rnd() * 20}" fill="${acc}" opacity=".35"/>`;
  const ty = style === 0 ? 90 : style === 3 ? 80 : 120;
  const text = lines.map((l, k) => `<text x="${style === 2 ? 36 : w / 2}" y="${ty + k * (fs + 8)}" font-family="${font}" font-size="${fs}" font-weight="700" fill="${style === 3 ? '#f3e8d2' : fg}" text-anchor="${style === 2 ? 'start' : 'middle'}">${esc(l)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${deco}${text}<text x="${w / 2}" y="${h - 70}" font-family="${font}" font-size="20" fill="${style === 0 ? '#1c140c' : fg}" text-anchor="middle" font-style="italic">${esc(author)}</text><text x="${w / 2}" y="${h - 36}" font-family="DejaVu Sans, sans-serif" font-size="12" letter-spacing="2" fill="${style === 0 ? '#1c140c' : fg}" opacity=".8" text-anchor="middle">${esc(publisher.slice(0, 30))}</text></svg>`;
}

const books = [];
for (let i = 0; i < N; i++) {
  const p = pick(places);
  const title = pick(frames)(p, pick(nouns));
  const author = chance(0.08) ? 'KOLLEKTİF' : chance(0.12) ? pick(foreign) : chance(0.1) ? `${pick(first)} ${pick(last)} - ${pick(first)} ${pick(last)}` : `${pick(first)} ${pick(last)}`;
  const publisher = pick(publishers);
  const id = chance(0.6) ? String(100000 + i * 37) : `demo${i.toString(36)}x${Math.floor(rnd() * 1e9).toString(36)}`;
  const desc = chance(0.9) ? Array.from({ length: 3 + Math.floor(rnd() * 8) }, () => pick(sentences)).join(' ') : 'AÇIKLAMA YOK';
  const year = chance(0.004) ? 0 : 1880 + Math.floor(rnd() ** 0.5 * 146);
  const hasCover = !chance(0.05);
  books.push({
    id,
    title: chance(0.04) ? ` ${title}  ` : title,
    author,
    publisher,
    year,
    pages: 80 + Math.floor(rnd() * 620),
    size: pick(sizes),
    price: Math.round(50 + rnd() * 900),
    current_value: Math.round(80 + rnd() * 2400),
    description: desc,
    imageUrl: hasCover ? `/api/dev/cover/${i}.jpg` : '',
    coverSyncStatus: hasCover ? 'synced' : 'failed',
    createdAt: chance(0.15) ? Date.now() - Math.floor(rnd() * 3e10) : null,
    updatedAt: null,
    isbn: chance(0.06) ? `978975${Math.floor(rnd() * 1e7).toString().padStart(7, '0')}` : '',
    location: '',
    category: '',
    categories: [],
    hasDescription: desc !== 'AÇIKLAMA YOK',
  });
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ _aciklama: 'SENTETİK deneme kitaplığı (scripts/dev/demo-library.mjs). Gerçek koleksiyon DEĞİLDİR.', books }));
console.log(`${books.length} sentetik kitap → ${path.relative(ROOT, OUT)}`);

fs.mkdirSync(COVERS, { recursive: true });
const byCover = new Map();
books.forEach((b) => {
  const m = b.imageUrl.match(/(\d+)\.jpg$/);
  if (m && !byCover.has(m[1])) byCover.set(m[1], b);
});
let made = 0;
for (const [n, b] of byCover) {
  const file = path.join(COVERS, `${n}.jpg`);
  if (fs.existsSync(file)) continue;
  await sharp(Buffer.from(coverSvg(Number(n), b.title.trim(), b.author, b.publisher))).jpeg({ quality: 78 }).toFile(file);
  made++;
}
console.log(`${made} kapak üretildi → ${path.relative(ROOT, COVERS)}`);
