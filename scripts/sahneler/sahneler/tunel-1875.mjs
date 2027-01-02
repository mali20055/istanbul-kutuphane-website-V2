// Tünel’in ilk vagonu, Karaköy (Galata) istasyonu, 17 Ocak 1875. X doğu, −Z tünel yönü (Beyoğlu). Peron üstü 0, ray üstü −1,0.
// Batı hattındaki tren kalkar (ozel/tunel-1875.ts); doğu hattındaki tren durur, içine girilir.
import { rastgele, dizi } from '../ortak.mjs';
const f = rastgele(1875), M = '#tunel-ic/';
const YO = 14.1, TX = 1.31, RAY = -1; // tuğla tünelin başladığı yer (−z), hat ekseni, ray üstü
const zy = (y) => { const d = Math.max(0, y - YO); return 0.015 * d + 0.0001117 * d * d; }; // build.py ile aynı eğim
const AYAK = dizi(8, (i) => 14 - (27 * i) / 7); // yan duvar ayakları (z)
const duvarLamba = [1, 3, 5].flatMap((i) => [[-7.62, 2.75, AYAK[i], 90], [7.62, 2.75, AYAK[i], -90]]);
const avize = [2, 5].flatMap((i) => [[-5.3, 3.3, AYAK[i]], [5.3, 3.3, AYAK[i]]]);
const tunelLamba = dizi(17, (i) => { const y = YO + 5 + i * 12; return { x: i % 2 ? 2.93 : -2.93, y: 1.75 + zy(y), z: -y, r: i % 2 ? 180 : 0 }; });
const vagonLamba = [-3.3, 0, 3.3].map((k) => [TX, RAY + 3.12, 5.6 + k]);
const tasi = (n, x0, x1, z0, z1, yon, sac) => dizi(n, (i) => [f.ara(x0, x1), z0 + ((z1 - z0) * (i + 0.5 + f.ara(-0.28, 0.28))) / n, yon + f.ara(-sac, sac)]);
const CIRPAN = ['4-efendi', '4-rum-erkek', '4-gayrimuslim-kadin', '4-efendi', '4-frenk-kadin', '!4-kisi-efendi'], DURAN = ['4-pera-ziyaretci', '4-cicek-tasi', '4-pera-ziyaretci'];
const UGUR = [...tasi(11, -3.7, -3.15, 4.2, -10.6, 90, 26), ...tasi(6, -4.5, -4.2, -4.2, -10.8, 88, 34)];
const ON = dizi(5, (i) => [[-2.02 + f.ara(-0.06, 0.1), -1.2 - i * 1.62 + f.ara(-0.2, 0.2), -90 + f.ara(-40, 25), 0.05], [-1.28 + f.ara(-0.1, 0.1), -0.75 - i * 1.62 + f.ara(-0.15, 0.15), 180 + f.ara(-70, 60), 0.05], [-0.6 + f.ara(-0.08, 0.05), -1.35 - i * 1.62 + f.ara(-0.2, 0.2), 180 + f.ara(-90, 40), 0.05]]).flat();
const ARKA = [9.95, 8.6, 7.8, 6.55, 5.6, 4.4, 3.4, 2.35, 1.2].map((z, i) => [i % 3 === 1 ? -1.25 : -1.95 + f.ara(-0.05, 0.1), z, -90 + f.ara(-35, 35), 0.05]);
const tek = [{ ad: 'İETT, Tünel’in tarihçesi', url: 'https://iett.istanbul/icerik/Tunnel' }], lpj = { ad: 'Lepetitjournal.com İstanbul, Le Tünel d’Istanbul', url: 'https://lepetitjournal.com/istanbul/le-tunel-distanbul-ou-le-plus-petit-metro-du-monde-340929' }, fun = { ad: 'Funimag 26, Tünel (Gavand 1876’dan)', url: 'https://funimag.com/funimag26/Istanbul-Tunel02.htm' };
export default {
  id: 'tunel-1875', ad: 'Tünel’in ilk vagonu', tarih: '17 Ocak 1875', odak: [-1.5, 0], yaricap: 26, yakinMenzil: 60, ortaMenzil: 130,
  gok: { hdr: 'gunduz', gunes: { az: 146, yuk: 22, guc: 9, renk: '#ffe3bd' }, siddet: 0.8, pozlama: 1.25, ic: true, titresim: 0.03, sis: { renk: '#17120e', uzak: 150 } },
  zemin: null,
  yapilar: () => [
    ...['peron', 'bati', 'dogu', 'kuzey', 'guney', 'tavan', 'hat'].map((a) => ({ m: M + a, x: 0, y: 0, z: 0, modul: false, lod: 'yakin' })),
    ...[6, 21, 45, 90, 230].map((o, i) => ({ m: `${M}tup-${i}`, x: 0, y: 0, z: -YO - o, modul: false, lod: i === 4 ? 'orta' : 'yakin' })),
    ...AYAK.map((z) => ({ m: M + 'makas', x: 0, y: 0, z: Math.max(-12.92, Math.min(13.92, z)), modul: false, lod: 'yakin' })),
    { m: M + 'vagon', x: TX, y: RAY, z: 5.6, modul: false, lod: 'yakin' }, { m: M + 'platform', x: TX, y: RAY, z: -4.8, modul: false, lod: 'yakin' },
    { m: M + 'hali', x: -5.5, y: 0, z: 9.65, modul: false, lod: 'yakin', gecilir: true },
    ...[2, 4, 6].flatMap((i) => [{ m: M + 'bayrak', x: -8.03, y: 4.0, z: AYAK[i], r: 90, modul: false, lod: 'yakin', gecilir: true }, { m: M + 'bayrak', x: 8.03, y: 4.0, z: AYAK[i], r: -90, modul: false, lod: 'yakin', gecilir: true }]),
    ...[-1, 1].map((s) => ({ m: M + 'bayrak', x: s * 5.75, y: 4.25, z: -12.78, r: 0, modul: false, lod: 'yakin', gecilir: true })),
  ],
  esya: () => [
    ...duvarLamba.map(([x, y, z, r]) => ({ m: M + 'aplik', x, y, z, r, golgesiz: true })), ...avize.map(([x, y, z]) => ({ m: M + 'avize', x, y, z, r: 45, golgesiz: true })), ...tunelLamba.map((l) => ({ m: M + 'tunel-lamba', ...l, golgesiz: true })),
    { m: M + 'celenk', x: 0, y: 4.35, z: -12.7, r: 0, golgesiz: true }, ...[-1, 1].flatMap((s) => dizi(7, (i) => ({ m: M + 'girland', x: s * 8.2, y: 4.52, z: (AYAK[i] + AYAK[i + 1]) / 2, r: s * -90, golgesiz: true }))),
    ...[-1, 1].flatMap((s) => [0, 2, 3, 5].map((i) => ({ m: '!4-bank', x: s * 7.72, y: 0, z: (AYAK[i] + AYAK[i + 1]) / 2 + f.ara(-0.2, 0.2), r: s * -90 }))),
    ...[[-7.55, 13.2], [-3.55, 13.2], [3.55, 13.2], [7.55, 13.2], [-4.75, -12.45], [4.75, -12.45]].map(([x, z]) => ({ m: '!2-bitki-servi-saksi', x, y: 0, z, r: f.ara(0, 360) })),
    { m: '!4-sandiklar', x: 5.2, y: 0, z: -9.4, r: 12 }, { m: '!4-sandiklar', x: 6.5, y: 0, z: -9.9, r: -65 }, { m: '%4/tasima/el-arabasi-sandik', x: 5.6, y: 0, z: -6.9, r: 25 },
    { m: '!4-araba-yuk-kisa', x: TX, y: 0.05, z: -4.7, r: 90 },
  ],
  hareketli: [{ m: M + 'vagon-giden', ad: 'tren', x: -TX, y: RAY, z: 5.6 }, { m: M + 'platform-giden', ad: 'tren', x: -TX, y: RAY, z: -4.8 }],
  aksesuar: {
    boru: { m: M + 'tuba', kemik: 'govde', yer: [0.02, -0.02, 0.17], olcek: 0.72 }, tuba: { m: M + 'tuba', kemik: 'govde', yer: [0.02, 0, 0.2] }, trampet: { m: M + 'trampet', kemik: 'govde', yer: [0, -0.19, 0.25] }, davul: { m: M + 'davul', kemik: 'govde', yer: [0, -0.12, 0.44] },
    sopa: { sekil: 'sopa', kemik: 'elSag', olcek: 0.4 },
  },
  kalabalik: () => [
    // Peron kenarı: trene dönük uğurlayanlar. Şemsiyeli beyler ve çiçekli hanımlar el çırpmaz.
    { ad: 'ugur', kim: CIRPAN, yerler: UGUR.filter((_, i) => i % 5 !== 1 && i % 5 !== 3), yap: 'dur', klipler: ['alkis', 'is'], tohum: 3 },
    { ad: 'beyler', kim: DURAN, yerler: UGUR.filter((_, i) => i % 5 === 1 || i % 5 === 3), yap: 'dur', klipler: ['is'], tohum: 9 },
    { ad: 'on', kim: ['4-efendi'], yerler: [[-4.25, 5.1, 62]], yap: 'dur', klipler: ['alkis', 'is'], tohum: 21 }, { ad: 'on2', kim: ['4-pera-ziyaretci'], yerler: [[-3.5, 6.0, 118]], yap: 'dur' },
    // Duvar dibinde konuşanlar
    { ad: 'sohbet', kim: ['4-pera-ziyaretci', '4-efendi', '4-frenk-kadin', '4-rum-erkek'], yerler: [[-7.35, 3.7, 40], [-6.5, 4.35, 195], [-6.35, 3.3, -75], [-7.1, -9.6, 70], [-6.2, -9.2, 215], [-6.3, -10.5, -30], [-7.1, 11.2, 100], [-6.2, 10.9, -80]], yap: 'is', tohum: 5 },
    { ad: 'okur', kim: ['4-gazete-okuru'], yerler: [[-7.45, 5.9, 95]], yap: 'dur' }, { ad: 'zaptiye', kim: ['4-zaptiye'], yerler: [[-3.9, 12.4, 200], [-4.2, -11.9, 20], [3.5, -11.9, -20], [4.2, 12.3, 190]], yap: 'dur' },
    // Bando: batı duvarının önünde, trene dönük iki sıra
    { ad: 'trampetler', kim: ['4-asker'], yerler: dizi(3, (i) => [-6.15, 0.7 - i * 1.05, 78 + f.ara(-5, 5)]), yap: 'tut', aksesuar: ['trampet'] }, { ad: 'davulcu', kim: ['4-asker'], yerler: [[-6.25, -2.55, 80]], yap: 'vur', aksesuar: ['davul'] },
    { ad: 'borular', kim: ['4-asker'], yerler: dizi(3, (i) => [-6.15, -3.75 - i * 1.0, 82 + f.ara(-5, 5)]), yap: 'dua', aksesuar: ['boru'] },
    { ad: 'tubalar', kim: ['4-asker'], yerler: dizi(5, (i) => [-7.3, 0.35 - i * 1.22, 80 + f.ara(-5, 5)]), yap: 'tut', aksesuar: ['tuba'] }, { ad: 'sef', kim: ['4-zaptiye'], yerler: [[-4.95, -2.2, -92]], yap: 'is', aksesuar: ['sopa'] },
    // Trendekiler (olay betiği trenle taşır)
    { ad: 'yolcu-on', kim: CIRPAN, yerler: ON.filter((_, i) => i % 3 !== 1), yap: 'dur', klipler: ['alkis', 'is'], tohum: 12 }, { ad: 'yolcu-on2', kim: DURAN, yerler: ON.filter((_, i) => i % 3 === 1), yap: 'dur', klipler: ['is'], tohum: 15 },
    { ad: 'yolcu-arka', kim: CIRPAN, yerler: ARKA.filter((_, i) => i % 2 === 0), yap: 'dur', klipler: ['is', 'alkis'], tohum: 17 }, { ad: 'yolcu-arka2', kim: DURAN, yerler: ARKA.filter((_, i) => i % 2 === 1), yap: 'dur', klipler: ['is'], tohum: 18 },
    // Doğu peronu ve duran tren
    { ad: 'at', kim: ['0-at-doru'], yerler: [[TX, -7.75, 180, 0.05]], yap: 'dur' }, { ad: 'surucu', kim: ['4-surucu'], yerler: [[0.62, -7.0, 40, 0.05]], yap: 'dur' }, { ad: 'hamallar', kim: ['4-hamal', '4-yukcu'], yerler: [[4.75, -8.5, 160], [6.4, -8.4, 210], [4.3, -5.9, 250]], yap: 'is' },
    { ad: 'dogu', kim: CIRPAN, yerler: [[3.55, 1.2, -100], [3.4, -0.9, -80], [6.7, 4.6, 80], [7.0, 3.6, 10], [6.2, -2.2, 60], [3.8, 8.7, -110]], yap: 'dur', klipler: ['alkis', 'is'], tohum: 33 }, { ad: 'dogu2', kim: DURAN, yerler: [[4.4, 0.8, -60], [6.9, -1.7, 230], [4.7, 9.4, 200], [6.1, 3.9, -30]], yap: 'dur', tohum: 5 },
  ],
  isikler: [
    ...duvarLamba.map(([x, y, z]) => ({ yer: [x, y, z], guc: 70, renk: '#ffb873', r: 0.13 })), ...avize.map((p) => ({ yer: p, guc: 170, renk: '#ffb873', r: 0.55 })), ...vagonLamba.map((p) => ({ yer: [p[0], p[1] - 0.12, p[2]], guc: 48, renk: '#ffb06a', r: 0.1 })),
    ...tunelLamba.map((l) => ({ yer: [l.x * 0.94, l.y, l.z], guc: 75, renk: '#ffae66', r: 0.1 })),
  ],
  hava: [
    { tur: 'halka', yerler: [...duvarLamba.map((p) => p.slice(0, 3)), ...avize.flatMap(([x, y, z]) => [[x - 0.39, y, z - 0.39], [x + 0.39, y, z - 0.39], [x - 0.39, y, z + 0.39], [x + 0.39, y, z + 0.39]]), ...vagonLamba], boy: 0.55, renk: '#ffb566', parlak: 0.2 },
    { tur: 'halka', yerler: tunelLamba.map((l) => [l.x, l.y, l.z]), boy: 0.75, renk: '#ffa14c', parlak: 0.34 },
    { tur: 'isin', yerler: dizi(6, (i) => [-0.4, 6.9, 12.5 - i * 3.857]), yon: [-0.518, -0.375, -0.769], boyut: [1.5, 2.6], uzun: 13, renk: '#ffe9c8', parlak: 0.055 },
    { tur: 'toz', kutu: [-8, 0.3, -12, 4, 6, 13], n: 450, renk: '#ffe2b6' },
  ],
  bilgi: [
    { baslik: 'Açılış günü', metin: '17 Ocak 1875’te Osmanlı devlet adamları, elçiler ve çağrılılar Karaköy istasyonunda toplandı, trenle Beyoğlu’na çıktı. Hat halka açılmadan önceki törendi bu.', yer: [-3.4, 1.9, 1.6], duzey: 'belgeli', kaynak: [lpj, ...tek], menzil: 16 },
    { baslik: 'Bando', metin: 'Çağrılılar gidip dönerken Karaköy istasyonuna yerleştirilen bir orkestra çaldı. Çalgılar ve üniformalar burada temsilîdir.', yer: [-6.4, 2.2, -1.6], duzey: 'belgeli', kaynak: [lpj], menzil: 16 },
    { baslik: 'Vagon ve açık araba', metin: 'Her trende iki araç vardı: arkada kapalı yolcu vagonu, yokuş yukarı giden uçta araba, hayvan, yük ve ayakta yolcu alan açık araba. Elektrik olmadığı için vagonlar gaz lambasıyla aydınlanıyordu.', yer: [2.75, 1.75, 0.1], duzey: 'belgeli', kaynak: [fun, ...tek], menzil: 14 },
    { baslik: 'Kablo ve buhar makinesi', metin: 'Vagonların kendi motoru yoktu. Rayların arasındaki yassı kabloyu hattın üst ucunda, Beyoğlu’nda çalışan iki buhar makinesi çekiyordu; tepedeki kablo makaraları 4,5 metre çapındaydı.', yer: [0, 0.6, -11.2], duzey: 'belgeli', kaynak: [fun, ...tek], menzil: 15 },
    { baslik: 'Tuğla tünel', metin: 'Tünel 6,70 metre eninde ve 4,90 metre yüksekliğinde. Karaköy ucunda neredeyse düz başlıyor, yukarı çıktıkça dikleşiyor; Beyoğlu’na yakın eğim yüzde 15’e varıyor.', yer: [2.95, 3.0, -12.7], duzey: 'belgeli', kaynak: [fun, { ad: 'Vikipedi, Tünel', url: 'https://en.wikipedia.org/wiki/T%C3%BCnel' }], menzil: 18 },
  ],
  gez: { baslangic: [-5.5, 9.6, 180, 0], alan: [-8.2, -12.8, 8.2, 13.8], adim: 0.2, tavan: 3.6 },
  pisir: { boy: 3072, ornek: 28, ortam: [-8.4, -78, 8.4, 14] },
  cekim: {
    tunel: {
      yol: [{ p: [-6.2, 4.1, 12.6], b: [-0.4, 1.4, -10], a: 48 }, { p: [-5.15, 1.95, 9.6], b: [0.1, 1.55, -9], a: 44 }, { p: [-5.55, 1.85, 4.6], b: [-0.2, 1.75, -14], a: 44 }],
      sure: 34, gelis: 5.5, dar: [{ p: [-5.4, 3.4, 12.8], b: [-1.2, 1.6, -9], a: 48 }, { p: [-4.6, 1.95, 9.8], b: [-1.1, 1.75, -9], a: 46 }, { p: [-5.0, 1.85, 4.8], b: [-0.9, 1.85, -14], a: 46 }],
    },
  },
  ses: { kalabalik: 0.5, davul: 0.3, tezahurat: 0.22, zil: 0.16, makine: 0.22, at: 0.06, yanki: 0.75 },
  ozel: 'tunel-1875',
  belge: {
    ozet: 'Tünelin ölçüsü, iki hat, araçların düzeni, gaz lambaları, açılış daveti ve istasyondaki orkestra kaynaklarda geçer. Galata istasyonunun içi Gavand’ın kesitinden yola çıkarak kuruldu; bezemesi ve o günkü yerleşim temsilîdir.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'Eugène-Henri Gavand, Chemin de fer métropolitain de Constantinople, 1876 (kesit ve araç çizimleri)' }, { ad: 'Vahdettin Engin, Tünel: İstanbul’un Ulaşımında Bir Dönüm Noktası' }, ...tek, lpj, fun],
    temsili: ['İstasyonun iç bezemesi, pencereleri ve peron döşemesi', 'Bayraklar, defne askıları, çelenk ve halı', 'Kış güneşi ve günün saati', 'Tüneldeki lambalar ve istasyonun gaz avizeleri', 'İki trenin aynı anda istasyonda durması (biri inerken öbürü çıkardı)', 'Araçların rengi, iç döşemesi ve pencerelerinin camsız oluşu', 'Giysiler (1890 dolaylarının modelleri)', 'Bandonun kurulu ve çalgıları'],
  },
};
