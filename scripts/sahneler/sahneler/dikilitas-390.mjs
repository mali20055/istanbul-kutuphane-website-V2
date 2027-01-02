// Dikilitaş dikiliyor, 390. Taşı, halatları, bocurgat millerini ve onları çeviren işçileri components/tarih/sahne/ozel/dikilitas-390.ts yürütür.
// Taş −Z yanındaki toprak rampadan kaldırılır; kamera kuzeyde (+Z) durur, imparator locası kulenin solunda görünür.
import { dizi, fbm, rastgele, yumusak } from '../ortak.mjs';
import { arazi, cevre, DENIZ, disZemin, hipodrom, koltuklar, MEYDAN, meydanBos, sec, yer, OLCU } from './ortak-hipodrom.mjs';
import { taraftar } from './ortak-taraftar.mjs';
const f = rastgele(390), Z0 = OLCU.dikilitasZ;
const CEVRE = cevre({ tohum: 5, bos: meydanBos });
const H = hipodrom({ odak: [10, 34], dikilitas: 'kaide', orme: false, santiye: [-8.8, 32] });
// 390: yarış günü değil, işi seyre gelen karışık halk. Locanın karşısı dolu, loca yanında (doğu) üst sıralar yer yer boş; doğuda z 6–60 arasının ilk sıralarında gerçek figürler oturur
const ALAN = [-36, -30, 37, 72];
const SEYIRCI = taraftar({ odak: [10, 34], bakis: { alan: ALAN, nokta: [[-45, -21], [-43, -16]] }, dilim: (d, i) => {
  const ust = d.taraf === 'bati' || (i * 7) % 5 ? 'karma' : null;
  return d.taraf === 'dogu' && d.z > 6 && d.z < 60 ? { ust } : { alt: 'karma', ust };
} });
// Bocurgatlar: iki yanda dörder; ozel betikteki BOCURGAT ile aynı sıra
export const BOCURGAT = [[15, 37], [21, 28.6], [15.4, 20.4], [21, 11.6], [-15, 37], [-21, 28.6], [-15.4, 20.4], [-21, 11.6]];
const rampaH = (z) => Math.max(0, 6.2 * (1 - (Z0 - 3.3 - z) / 28));
const oturan = ['!2-kisi-seyirci', '!2-kisi-seyirci-kadin', '!2-kisi-oturan'];
const L = (lx, lz, r = 90, y = 4.5) => [OLCU.kathisma[0] + lz, OLCU.kathisma[1] - lx, r, y];                       // kathisma yerel → sahne
const KAYNAK = {
  safran: { ad: 'L. Safran, “Points of View: The Theodosian Obelisk Base in Context”, GRBS 34 (1993)', url: 'https://grbs.library.duke.edu/article/viewFile/3381/5747' },
  legacy: { ad: 'The Byzantine Legacy, “Obelisk of Theodosius”', url: 'https://www.thebyzantinelegacy.com/theodosius-obelisk' },
  livius: { ad: 'Livius.org, “Constantinople, Hippodrome, Obelisk of Theodosius”', url: 'https://www.livius.org/articles/place/constantinople-istanbul/constantinople-photos/constantinople-hippodrome/constantinople-hippodrome-obelisk-of-theodosius/' },
  theodosius: { ad: 'Livius.org, “Theodosius I”', url: 'https://www.livius.org/articles/person/theodosius-i/' },
  proculus: { ad: 'Vikipedi (İngilizce), “Proculus (prefect of Constantinople)”', url: 'https://en.wikipedia.org/wiki/Proculus_(prefect_of_Constantinople)' },
};
export default {
  id: 'dikilitas-390', ad: 'Dikilitaş dikiliyor', tarih: '390', odak: [8, 34], yaricap: 52, yakinMenzil: 110, ortaMenzil: 240,
  gok: { hdr: 'ogleden', gunes: { az: 74, yuk: 33, guc: 8.2, renk: '#ffe4bf' }, siddet: 1, sis: { renk: '#d6d1c5', uzak: 1500, tavan: 120 }, pozlama: 0.6 },
  deniz: DENIZ,
  zemin: { kare: [-42, -44, 42, 86], adim: 1, uzak: 900, buyume: 1.13, h: (x, z) => arazi(x, z) + 0.07 * (fbm(x / 5, z / 7, 3, 2) - 0.5), kat: ['kum', 'toprak', 'moloz', 'ot'], olcek: [3, 3.4, 2.6, 3],
    agirlik: disZemin((x, z) => { const d = Math.hypot(x / 1.3, (z - 24) / 1.6), is = 1 - yumusak(d, 12, 22); return [1.0 - 0.6 * is, 0.12 + 0.75 * is * (0.45 + fbm(x / 3, z / 3, 3, 6)), 0.5 * is * yumusak(fbm(x / 2.2, z / 2.2, 3, 9), 0.52, 0.7), 0]; }, [0.2, 1, 0.1, 0.85]) },
  agac: () => CEVRE.agac,
  yapilar: () => [...H.yapilar, ...CEVRE.evler, ...MEYDAN,
    { m: '#dikilitas/kule', x: 0, y: 0, z: Z0, r: 180, lod: 'yakin', gecilir: true }, { m: '#dikilitas/rampa', x: 0, y: 0, z: Z0, r: 180, lod: 'yakin' },
    { m: '#dikilitas/kursu', x: 9.6, y: 0, z: 47.5, r: 25, lod: 'yakin' }, { m: '#dikilitas/taht', ...(([x, z, r, y]) => ({ x, z, r, y }))(L(0, 10.0)), lod: 'yakin' },
  ],
  esya: () => [...SEYIRCI,
    ...BOCURGAT.map(([x, z]) => ({ m: '#dikilitas/ayak', x, z, y: 0, r: x > 0 ? 0 : 180 })),
    ...[[24.5, 0], [24.5, 50], [-24.5, 0], [-24.5, 50]].map(([x, z]) => ({ m: '#dikilitas/ayak', x, z, y: 0, r: z ? 45 : -45 })),                 // gergi kazıkları
    ...[[25.5, 41, 28], [27.5, 34, 94], [9.5, 6, 80], [-26, 20, 10], [-12, 47, 70], [30, 20, 5], [11.8, 0, 60]].map(([x, z, r]) => ({ m: '#dikilitas/istif', x, z, r })),
    ...[[18.6, 44.6, 20], [22.4, 45.8, 130], [12.2, 30.6, 200], [16.4, 14.6, 80], [-11, 31, 0], [8.4, 38.2, 300], [25.6, 24.2, 160], [-9, 14, 40], [6.6, 34.6, 90]].map(([x, z, r]) => ({ m: '#dikilitas/kangal', x, z, r })),
    { m: '2/mese9/kereste', x: 29, z: 27, r: 70 }, { m: '2/mese9/kereste', x: -27, z: 32, r: 30 }, { m: '2/mese9/kereste', x: 13, z: -6, r: 15 },
    { m: '#dikilitas/istif', x: 30, z: 6, r: 12 }, { m: '#dikilitas/kangal', x: 28.2, z: 9.4, r: 40 },
  ],
  hareketli: [
    { m: '#dikilitas/tas', ad: 'tas', x: 0, y: 6.47, z: Z0 }, { m: '#dikilitas/mil', ad: 'mil', x: 15, y: 0, z: 37 }, { m: '#dikilitas/halat', ad: 'halat', x: 0, y: 1, z: Z0 },
  ],
  aksesuar: { mizrak: { sekil: 'mizrak', kemik: 'elSag' }, tac: { sekil: 'tac', kemik: 'bas' }, cekic: { sekil: 'cekic', kemik: 'elSag' }, balta: { sekil: 'balta', kemik: 'elSag' }, sopa: { sekil: 'sopa', kemik: 'elSag' }, asa: { sekil: 'asa', kemik: 'elSag' }, ferman: { sekil: 'ferman', kemik: 'elSol' }, kova: { sekil: 'kova', kemik: 'elSag' }, cuval: { sekil: 'cuval', kemik: 'sirt' } },
  kalabalik: () => [
    // her bocurgatta 4 kol × 2 işçi
    { ad: 'cark', kim: ['2-insaat-iscisi', '2-denizci-hamal', '!2-kisi-tunika', '2-insaat-iscisi', '2-denizci-hamal'], yerler: BOCURGAT.flatMap(([x, z]) => dizi(8, (k) => { const a = (Math.floor(k / 2) * Math.PI) / 2, R = k % 2 ? 1.5 : 2.3; return [x + R * Math.cos(a), z + R * Math.sin(a), 0, 0]; })), yap: 'yuru', klipler: ['tut', 'dur'], hiz: 0.8, tohum: 3 },
    // taşın iki yanından çekilen denge halatları
    { ad: 'halatci', kim: ['2-insaat-iscisi', '2-denizci-hamal', '2-zanaatkar-dukkanci', '!2-kisi-tunika'], yerler: [...dizi(9, (k) => [0, 0, 0, 0]), ...dizi(9, (k) => [0, 0, 0, 0])], yap: 'cek', tohum: 5 },
    { ad: 'takozcu', kim: ['2-zanaatkar-dukkanci', '2-insaat-iscisi'], yerler: [[2.5, 18.6, -160], [2.7, 16.2, -120], [-2.5, 17.6, 150], [-2.6, 14.6, 110], [2.6, 12.4, -100]].map(([x, z, r]) => [x, z, r, rampaH(z)]), yap: 'vur', aksesuar: ['cekic'], tohum: 7 },
    { ad: 'rampaci', kim: ['2-denizci-hamal', '2-insaat-iscisi'], yerler: [[0.9, 6.4, 20], [-1.2, 4.2, 160], [1.6, 1.2, -30]].map(([x, z, r]) => [x, z, r, rampaH(z)]), yap: 'egil', tohum: 8 },
    // kule platformları (kot 6,8 / 13,4 / 20)
    { ad: 'iskeleci', kim: ['2-denizci-hamal', '2-insaat-iscisi', '!2-kisi-tunika'], yerler: [[5.1, 23.4, -110, 7.03], [5.2, 26.8, -80, 7.03], [4.9, 22.2, -120, 13.63], [5.0, 25.6, 100, 13.63], [4.6, 27.6, -100, 20.23], [4.6, 23.0, -130, 20.23], [-5.1, 24.6, 110, 7.03], [-4.9, 26.4, 80, 13.63], [-4.6, 23.6, 130, 20.23]], yap: 'dur', klipler: ['is'], tohum: 9 },
    { ad: 'usta', kim: ['!2-kisi-tunika'], yerler: [[8.6, 29.6, 200], [-8.4, 30, 160]], yap: 'alkis', aksesuar: ['sopa'], tohum: 11 },
    // gözcüler: kürsüde şehir valisi, kâtip ve memurlar
    { ad: 'memur', kim: ['2-memur', '!2-kisi-memur', '2-forum-hatibi'], yerler: [[9.0, 46.9, 200, 0.9], [10.6, 47.4, 212, 0.9], [8.2, 48.2, 190, 0.9]], yap: 'dur', klipler: ['is'], tohum: 12 },
    { ad: 'katip', kim: '2-katip', yerler: [[11.2, 48.3, 215, 0.9]], yap: 'is', tohum: 13 },
    { ad: 'gozcu', kim: ['2-memur', '!2-kisi-memur'], yerler: [[22.7, 50.4, 205], [23.6, 50.9, 218]], yap: 'dur', klipler: ['is'], aksesuar: ['ferman'], oran: 0.5, renk: '#e2d2b0', tohum: 14 },
    { ad: 'muhafiz', kim: ['2-asker-muhafiz', '2-muhafiz-nobet'], yerler: [[6.4, 49.4, 200], [12.6, 50.2, 190], [26.8, 47.6, 230], [28.8, 40.4, 250], [30.4, 31, 262], [30, 14, 280], [-28, 14, 80], [-29, 26, 95], [-27, 40, 110]], yap: 'dur', aksesuar: ['mizrak'], tohum: 15 },
    { ad: 'tasiyan', kim: ['2-denizci-hamal', '!2-kisi-hamal', '2-harc-tasiyan'], n: 7, yol: [[27, 8], [26.6, 18], [27, 30], [24, 40], [13, 43.5], [11.5, 34], [9.5, 12], [16, 3]], hiz: 0.95, aksesuar: ['cuval', null], tohum: 16 },
    { ad: 'su', kim: '!2-kisi-tunika', n: 2, yol: [[12, 41], [18, 32.6], [25.4, 33], [25, 20], [18, 16], [11, 24]], hiz: 0.9, aksesuar: ['kova'], tohum: 17 },
    { ad: 'merakli', kim: ['!2-kisi-tunika', '!2-kisi-seyirci', '2-senator-varlikli-kadin'], yerler: [[33.4, 44, 250], [34.2, 45.3, 246], [33.8, 41.8, 255], [35, 38.2, 262], [34.4, 36.6, 268], [35.6, 47, 240], [33.2, 24, 275], [34.6, 22.6, 280], [34, 26, 270]], yap: 'dur', tohum: 18 },
    // imparator locası (kaidenin kabartmasındaki gibi)
    { ad: 'imparator', kim: '!2-kisi-oturan', yerler: [L(0, 9.85, 90, 4.88)], yap: 'dur', aksesuar: ['tac'], renk: '#7a3f63', tohum: 19 },
    { ad: 'saray', kim: ['2-memur', '2-senator-varlikli-kadin', '!2-kisi-memur', '2-forum-hatibi', '!2-kisi-stola'], yerler: [L(2.6, 10.5, 78), L(-2.6, 10.0, 84), L(4.0, 9.6, 70), L(-3.7, 9.2, 80), L(6.1, 10.4, 66), L(-6.6, 10.4, 82), L(7.0, 9.3, 60)], yap: 'dur', tohum: 20 },
    { ad: 'candidatus', kim: '2-candidatus', yerler: [L(2.1, 7.2, 84), L(-2.2, 7.3, 92), L(8.6, 10.6, 80), L(-8.6, 10.6, 80), L(10.2, 7.4, 110), L(-10.2, 7.4, 70)], yap: 'dur', aksesuar: ['mizrak'], tohum: 21 },
    // figürlerin dokusu taş gibi solgun: giysi rengi üstlerindeki sıralarla aynı aileden boyanır
    ...sec(koltuklar('dogu', 8, 58, [0, 1, 2, 3, 4, 5, 6], f, { ara: 1.15, dolu: 0.55 }), 5, f).map((yerler, i) => ({ ad: `seyirci-${i}`, kim: oturan, yerler, yap: 'dur', klipler: ['alkis'], renk: ['#b06a4c', '#8d9468', '#d8bf94', '#8590ab', '#a8854f'][i], tohum: 22 + i })),
  ],
  hava: [{ tur: 'kus', yer: [6, 34, 0], r: 26, n: 7 }],
  bilgi: [
    { baslik: 'Otuz gün mü, otuz iki mi?', metin: 'Kaidede iki yazıt var. Latincesi taşın otuz günde dikildiğini söyler, Yunancası otuz iki günde. Aradaki farkın nedeni bilinmiyor.', yer: [3.6, 3, 26.5], duzey: 'belgeli', kaynak: [KAYNAK.legacy, KAYNAK.livius], menzil: 36 },
    { baslik: 'Bocurgat', metin: 'Dik bir mile sarılan halatı, kollarını iten işçiler gerer. Kaidenin alt kabartmasında yerde yatan taş, halatlar ve bocurgat başındaki işçiler görülür. Buradaki kule ile rampa o kabartmaya bakılarak tasarlandı.', yer: [15, 2.4, 37], duzey: 'tahmin', kaynak: [KAYNAK.safran, KAYNAK.legacy], menzil: 30 },
    { baslik: 'Pembe granit', metin: 'Taş, Mısır’da firavun III. Thutmosis için kesilmişti. Yaklaşık yirmi metrelik bu parça, asıl dikilitaşın üst bölümüdür. Ne zaman kırıldığı bilinmez; belki de burada dikilirken kırıldı.', yer: [1.6, 14, 14], duzey: 'belgeli', kaynak: [KAYNAK.legacy], menzil: 60 },
    { baslik: 'Şehir valisi Proclus', metin: 'Yunanca yazıta göre işi vali Proclus yönetti. 392’de gözden düştü, ertesi yıl idam edildi. Adı taştan kazındı, sonra yeniden yazıldı.', yer: [9.6, 3.4, 47.5], duzey: 'belgeli', kaynak: [KAYNAK.proculus, KAYNAK.safran], menzil: 26 },
    { baslik: 'Theodosius locada mıydı?', metin: 'Kabartma onu ailesiyle locada gösterir. Oysa 390’da İtalya’daydı, başkente 391’de döndü. Sahne kabartmaya uyar.', yer: [-38.5, 7.4, -12.4], duzey: 'temsili', kaynak: [KAYNAK.theodosius, KAYNAK.safran], menzil: 70 },
  ],
  gez: { baslangic: [27, 53, -40], alan: ALAN, adim: 0.35, yasak: [[[-3.3, 90], [3.3, 90], [3.3, 32], [-3.3, 32]], [[-3.3, -8.8], [3.3, -8.8], [3.3, -60], [-3.3, -60]], [[-4.2, 32.2], [4.2, 32.2], [4.2, -8], [-4.2, -8]], ...BOCURGAT.map(([x, z]) => dizi(8, (k) => [x + 3.1 * Math.cos((k * Math.PI) / 4), z + 3.1 * Math.sin((k * Math.PI) / 4)]))] },
  pisir: { zeminYogun: 0.7 },
  // Belgesel karesi locadan: kamera sütunların gerisinden gelir, imparatorun sağ omzunun gerisinde durur
  cekim: { dikilitas: { yol: [{ p: [-45.3, 6.9, -21.6], b: [-15, 8.6, 12.6], a: 44 }, { p: [-43.6, 6.62, -16.9], b: [-15.8, 9.3, 12], a: 42 }, { p: [-43.1, 6.55, -16.5], b: [-15.4, 9.6, 12.2], a: 40 }], sure: 40, gelis: 6,
    dar: [{ p: [-45.3, 6.9, -21.6], b: [-17, 8.6, 10.6], a: 54 }, { p: [-43.6, 6.62, -16.9], b: [-16.6, 9.2, 11.2], a: 52 }] } },
  ses: { kalabalik: 0.5, cekic: 0.6, davul: 0.35, ruzgar: 0.25 },
  belge: {
    ozet: 'Karnak’tan gelen dikilitaşın 390’da Hipodrom’un ortasında kaldırılışı.', duzey: 'tahmin',
    kaynaklar: [KAYNAK.safran, KAYNAK.legacy, KAYNAK.livius, KAYNAK.proculus, KAYNAK.theodosius],
    temsili: ['Hipodrom’un dışındaki sokaklar ve evler; kuzeydeki kilisenin biçimi, hamamın ve bazilikanın aralığı', 'Kaldırma kulesi, toprak rampa ve bocurgatların sayısı, ölçüsü, yeri', 'İmparatorun törende bulunması (kaidedeki kabartmaya göre)', 'İşçilerin, memurların ve seyircilerin sayısı', 'Kaidenin taş dikilmeden önce kabartmalı ve bitmiş olması', 'Tribünlerin ve locanın ayrıntısı'],
  },
  ozel: 'dikilitas-390',
};
