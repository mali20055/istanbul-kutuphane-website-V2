// Selimiye Kışlası'nda hastane koridoru, 6 Kasım 1854, sabaha karşı beş. X doğu, −Z kuzey. Koridor Z boyunca: 18 göz × 4 m, en 5,8 m; pencereler batıda (−X).
// Ay: 6 Kasım 1854 05.00 yerel, az 270°, yükseklik 32°, %98 aydınlık (astronomy-engine); dolunay 4 Kasım gecesiydi. Işığı canlı güneş lambasıyla verilir (pisir.gunes: false).
import { rastgele, dizi } from '../ortak.mjs';
const A = 4, N = 18, HW = 2.9, f = rastgele(1854), Z = (i) => (i - (N - 1) / 2) * A;
const KAPI = [2, 11, 14], NIS = [4, 9, 13, 16], SOBA = 7, ACIK = 6, MASA = 10, CAMASIR = 12, BOS = ['W3-1', 'E150', 'W61', 'E51', 'W131'];
const M = (a) => `#selimiye-koridor/${a}`;
// Yataklar: göz başına yanda üç; baş duvarda. [x, z, r, tür, yedek renk]
const TUR = ['a', 'e', 'c', 'e', 'f', 'd', 'c', 'e', 'f', 'a'], yatak = [];
for (let i = 0; i < N; i++) for (const s of [-1, 1]) for (const k of [-1, 0, 1]) {
  if (s > 0 && ((KAPI.includes(i) || i === ACIK) ? k === 0 : i === SOBA || (i === CAMASIR && k !== 1))) continue;
  if (s < 0 && ((i === MASA && k !== 1) || (i === 2 && k === 0))) continue;
  const ad = `${s < 0 ? 'W' : 'E'}${i}${k}`, bos = BOS.includes(ad);
  let t = TUR[(i * 5 + (s > 0 ? 3 : 0) + (k + 1) * 3 + (i > 8 ? 1 : 0)) % 10]; if (ad === 'E81' || ad === 'W40' || ad === 'E12-1') t = 'b';
  yatak.push({ ad, x: s * (HW - 1.02 + f.ara(-0.03, 0.03)), z: Z(i) + k * 1.34 + f.ara(-0.05, 0.05), r: -s * 90 + f.ara(-2.5, 2.5), t, iki: f() < 0.45 ? '2' : '', bos });
}
const Y = (ad) => yatak.find((y) => y.ad === ad);
const FENER = [1, 5, 13, 16].map((i) => [0, 3.42, Z(i) + 2]); // kemerden asılı fenerlerin gövdesi
const MUM = [[-1.62, 0.76, Z(MASA) - 0.62], [2.62, 0.0, Z(9) + 0.67], [-2.55, 0.0, Z(6) + 0.67], [2.6, 0, Z(4) - 0.68], [-2.6, 0, Z(12) - 0.67], [2.55, 0, Z(14) + 0.0], [-2.6, 0, Z(2) + 0.1]]; // şişede mumlar: [x, taban, z]
const kx = HW + 0.85, kz = Z(ACIK); // açık koğuşun kapı duvarı
export default {
  id: 'selimiye-hastanesi', ad: 'Selimiye’deki hastane', tarih: 'Kasım 1854', odak: [1.5, 0], yaricap: 36, yakinMenzil: 24, ortaMenzil: 48, ozel: 'selimiye-hastanesi',
  gok: { hdr: 'gece', gunes: { az: 270, yuk: 32, guc: 1.5, renk: '#b4c9ff' }, siddet: 0.09, pozlama: 2.1, ic: true, titresim: 0.03, yansima: 0.3, sis: { renk: '#0b0d14', uzak: 170 } },
  zemin: null,
  deniz: { y: -27, dalga: 0.12, renk: '#0a1622', sig: '#12283a', yansima: false, kopuk: 0.1, boyut: 1400, berrak: 0.4 },
  yapilar: () => [
    ...dizi(N, (i) => ({ m: M(`goz-${KAPI.includes(i) ? 'kapi' : i === ACIK ? 'acik' : NIS.includes(i) ? 'nis' : 'duvar'}`), x: 0, y: 0, z: Z(i), modul: false, lod: 'yakin' })),
    { m: M('uc-acik'), x: 0, y: 0, z: Z(0) - 2, modul: false, lod: 'yakin' }, { m: M('uc'), x: 0, y: 0, z: Z(N - 1) + 2, r: 180, modul: false, lod: 'yakin' },
    { m: M('kogus'), x: kx, y: 0, z: kz, modul: false, lod: 'yakin' },
    { m: M('soba'), x: 2.25, y: 0, z: Z(SOBA), modul: false, lod: 'yakin' }, { m: M('soba'), x: kx + 5.4, y: 0, z: kz + 1.2, modul: false, lod: 'yakin' },
  ],
  esya: () => [
    ...yatak.flatMap((y) => (y.bos ? [{ m: M('yatak-bos'), x: y.x, y: 0, z: y.z, r: y.r }] : [{ m: M(`yatak-${y.t}${y.iki}`), x: y.x, y: 0, z: y.z, r: y.r }, { m: M(`hasta-${y.t}`), x: y.x, y: 0, z: y.z, r: y.r }])),
    ...[0, 1, 2].flatMap((k) => [{ m: M(`yatak-${'ecf'[k]}`), x: kx + 1.2 + k * 1.5, y: 0, z: kz - 2.95, r: 0 }, { m: M(`hasta-${'ecf'[k]}`), x: kx + 1.2 + k * 1.5, y: 0, z: kz - 2.95, r: 0 }]),
    ...FENER.map(([x, , z]) => ({ m: M('fener-asma'), x, y: 4.8, z, r: 45, golgesiz: true })),
    ...MUM.map(([x, y, z]) => ({ m: M('mum-sise'), x, y, z, golgesiz: true })),
    ...NIS.map((i) => ({ m: M('raf'), x: HW + 0.13, y: 1.32, z: Z(i), r: -90 })),
    ...[[8, 0, 1], [10, 0, 1], [5, 0, 1], [1, 0, 1], [15, 0, 1], [3, 1, 1]].map(([i, k]) => ({ m: M('asker-askisi'), x: HW - 0.02, y: 1.78, z: Z(i) + k * 1.2, r: -90 })),
    // hekim masası
    { m: '!4-masa', x: -1.95, y: 0, z: Z(MASA) - 0.55, r: 90 }, { m: M('masa-ustu'), x: -1.95, y: 0.755, z: Z(MASA) - 0.45, r: 90 }, { m: '@2-tabure', x: -2.35, y: 0, z: Z(MASA) + 0.55, r: 40 },
    // çamaşır
    { m: M('legen'), x: 2.15, y: 0, z: Z(CAMASIR) - 0.9, r: 20 }, { m: M('camasir-ip'), x: 2.55, y: 2.25, z: Z(CAMASIR) - 0.1 }, { m: '!0-kova-ahsap', x: 1.65, y: 0, z: Z(CAMASIR) - 1.45, r: 30 }, { m: '!0-legen-bakir', x: 1.5, y: 0, z: Z(CAMASIR) - 0.25 },
    // soba yanı
    { m: '@3-odun-demeti', x: 2.45, y: 0, z: Z(SOBA) + 1.45, r: 80, s: 0.75 }, { m: '@4-ibrik', x: 2.25, y: 0.735, z: Z(SOBA) + 0.12, s: 0.6 },
    // koğuş: hekim masası
    { m: '!0-masa-dar', x: kx + 2.7, y: 0, z: kz + 1.9, r: 0 }, { m: M('masa-ustu'), x: kx + 2.7, y: 0.8, z: kz + 1.9 }, { m: M('mum-sise'), x: kx + 3.25, y: 0.8, z: kz + 1.9, golgesiz: true }, { m: '@4-sandalye', x: kx + 1.2, y: 0, z: kz + 2.6, r: 120 }, { m: M('asker-askisi'), x: kx + 3.2, y: 1.8, z: kz + 3.98, r: 0 },
  ],
  hareketli: [
    ...[['sedye', 'sedye'], ['hasta-e', 'sedyeli'], ['sedye-ortu', 'sedye-ortu']].map(([m, ad]) => ({ m: M(m), ad, x: 0, y: 0.5, z: -30 })),
    ...['E51', 'W61', 'W3-1'].flatMap((a) => ['yatak-e2', 'hasta-e'].map((m) => ({ m: M(m), ad: m[0] === 'y' ? 'yeni' : 'yenih', x: Y(a).x, y: 0.02, z: Y(a).z, r: Y(a).r }))),
  ],
  aksesuar: {
    fanus: { m: M('fanus'), kemik: 'elSag', yer: [0, -0.02, 0.02] }, mumluk: { m: M('mum-sise'), kemik: 'elSag', yer: [0, 0, 0.03] }, kasket: { m: M('kasket'), kemik: 'bas', yer: [0, 0.2, 0.01], don: [0, 0, 0] },
    kova: { sekil: 'kova', kemik: 'elSag' }, defter: { sekil: 'kitap', kemik: 'elSol' },
  },
  kalabalik: () => [
    { ad: 'florence', kim: ['4-gayrimuslim-kadin'], yerler: [[0, -9, 0, 0]], yap: 'dur', klipler: ['yuru', 'tut', 'egil'], renk: '#4c4b52', aksesuar: ['fanus'], tohum: 3 },
    { ad: 'hemsire-gezen', kim: ['4-gayrimuslim-kadin'], n: 2, yol: [[0.35, 33], [0.35, 14]], sira: 1, aralik: 7, yay: 0, dongu: 'gitgel', hiz: 0.75, renk: '#a4a8b4', aksesuar: ['kova'], oran: 0.6 },
    { ad: 'hemsire-egilen', kim: ['4-gayrimuslim-kadin'], yerler: [[-0.72, Y('W90').z + 0.3, -90, 0], [0.75, Z(13) - 0.7, 90, 0], [0.72, Z(4) + 0.67, 80, 0]], yap: 'egil', renk: '#9ea3b0' },
    { ad: 'rahibe', kim: ['3-manastir'], yerler: [[-0.7, Z(5) + 0.2, -90, 0], [kx + 2.7, kz - 1.55, 180, 0]], yap: 'dua', renk: '#c9c6c2' },
    { ad: 'hekim', kim: ['4-efendi'], yerler: [[-1.22, Z(MASA) - 0.42, -90, 0], [kx + 2.6, kz + 1.25, 0, 0]], yap: 'is', aksesuar: ['kasket'] },
    { ad: 'hekim-kapida', kim: ['4-efendi'], yerler: [[1.5, kz + 0.95, -150, 0]], yap: 'dur', aksesuar: ['kasket'] },
    { ad: 'hademe', kim: ['4-yukcu'], n: 1, yol: [[-0.3, 30], [-0.3, 13]], sira: 1, dongu: 'gitgel', hiz: 0.8 },
    { ad: 'camasirci', kim: ['4-kunduraci'], yerler: [[1.62, Z(CAMASIR) - 0.75, 70, 0]], yap: 'is' },
    { ad: 'soba-basi', kim: ['4-kahve-musterisi'], yerler: [[1.35, Z(SOBA) - 0.55, 60, 0], [1.45, Z(SOBA) + 0.75, 125, 0]], yap: 'dur', renk: '#8f95a6' },
    { ad: 'tasiyan', kim: ['4-yukcu', '4-tulumbaci'], yerler: [[0, -29, 0, 0], [0, -31.6, 0, 0]], yap: 'yuru', klipler: ['dur', 'egil'], tohum: 11 },
  ],
  isikler: [
    // Yatakların üstüne yayılan loş ışık: elde taşınan mumların ve sobaların payı (temsilî)
    ...dizi(N, (i) => ({ yer: [i % 2 ? 1.1 : -1.1, 2.0, Z(i)], guc: 16, renk: '#ffbe88', r: 0.5 })),
    ...FENER.map(([x, y, z]) => ({ yer: [x, y, z], guc: 60, renk: '#ffb478', r: 0.1 })), ...MUM.map(([x, y, z]) => ({ yer: [x, y + 0.42, z], guc: 12, renk: '#ffa860', r: 0.03 })),
    { yer: [kx + 2.6, 2.6, kz - 0.4], guc: 130, renk: '#ffb06c', r: 0.2 }, { yer: [kx + 3.25, 1.3, kz + 1.9], guc: 14, renk: '#ffa860', r: 0.03 }, { yer: [1.72, 0.42, Z(SOBA) - 0.35], guc: 9, renk: '#ff6a26', r: 0.12 }, { yer: [-3.2, 3, Z(0) - 5.2], guc: 60, renk: '#ffae70', r: 0.15 },
  ],
  hava: [
    { tur: 'ates', yerler: [...MUM.map(([x, y, z]) => [x, y + 0.392, z]), [kx + 3.25, 1.192, kz + 1.9]], boy: 0.045 },
    { tur: 'halka', yerler: MUM.map(([x, y, z]) => [x, y + 0.41, z]), boy: 0.5, renk: '#ffb060', parlak: 0.2 }, { tur: 'halka', yerler: FENER, boy: 1.0, renk: '#ffb478', parlak: 0.16 },
    { tur: 'isin', yerler: dizi(N, (i) => [-3.55, 2.25, Z(i)]), yon: [0.848, -0.53, 0], boyut: [1.35, 1.7], uzun: 4.2, renk: '#aab6d2', parlak: 0.03 },
    { tur: 'toz', kutu: [-2.6, 0.4, -20, 2.6, 3.6, 20], n: 320, renk: '#cfd8f0' },
  ],
  bilgi: [
    { baslik: 'Kâğıt fanus', metin: 'Nightingale geceleri böyle katlanır bir Türk feneriyle dolaşırdı. Eski gravürlerde elinde görünen cin lambası biçimli yağ kandili yanlıştır.', yer: [1.2, 1.75, Y('E81').z], duzey: 'belgeli', kaynak: [{ ad: 'Smithsonian Magazine, Florence Nightingale Müzesi sergisi', url: 'https://www.smithsonianmag.com/smart-news/exhibition-celebrates-florence-nightingale-through-200-objectsincluding-her-famed-lamp-180974357/' }], menzil: 12 },
    { baslik: 'Dört millik koridor', metin: 'Kışlanın üç yanını dolaşan galeri ve koridorların uç uca dört mil tuttuğu yazılır. Koğuşlar dolunca yaralılar buralara iki sıra yatırıldı.', yer: [-0.9, 2.3, Z(13)], duzey: 'belgeli', kaynak: [{ ad: 'Sarah Tooley, The Life of Florence Nightingale (1904)', url: 'https://www.gutenberg.org/ebooks/72732' }] },
    { baslik: 'Şişeye dikilmiş mum', metin: 'İlk günlerde koğuşlarda eşya yoktu. Bir hemşire, şamdan yerine boş bira ve şarap şişesi kullandıklarını anlatır.', yer: [-1.62, 1.45, Z(MASA) - 0.62], duzey: 'belgeli', kaynak: [{ ad: 'Sarah Tooley, The Life of Florence Nightingale (1904)', url: 'https://www.gutenberg.org/ebooks/72732' }] },
    { baslik: 'Asıl düşman lağımdı', metin: 'Şubat 1855’te hastanedeki her yüz hastadan 42’si ölüyordu. Oran, mart ayında gelen Sağlık Komisyonu lağımları temizletip havalandırmayı düzeltince düştü.', yer: [1.3, 1.5, Z(CAMASIR) - 0.6], duzey: 'belgeli', kaynak: [{ ad: 'National Army Museum, Florence Nightingale', url: 'https://www.nam.ac.uk/explore/florence-nightingale-lady-lamp' }, { ad: 'Mark Bostridge, Florence Nightingale’s Secret War', url: 'https://hnn.us/article/8372' }] },
    { baslik: 'Dolunay', metin: 'Hemşireler Üsküdar’a dolunayda ayak bastı: ay 4 Kasım 1854 gecesi tamdı. Buradaki ışık, iki gece sonra sabaha karşı beşte ayın durduğu yerden gelir.', yer: [-2.75, 2.2, Z(11)], duzey: 'belgeli', kaynak: [{ ad: 'Gökbilim hesabı (astronomy-engine)' }] },
  ],
  gez: { baslangic: [0.1, 12.5, 180, 0], alan: [-3, -41, 10.2, 36], adim: 0.2, tavan: 2.5 },
  pisir: { boy: 3072, ornek: 20, gunes: false },
  cekim: {
    selimiye: {
      yol: [{ p: [-0.55, 2.25, 11.5], b: [0.35, 1.15, -8], a: 46 }, { p: [-0.35, 1.72, 4.6], b: [0.75, 0.95, -2.2], a: 42 }, { p: [-0.6, 1.62, 3.4], b: [0.8, 0.95, -1.6], a: 40 }], sure: 44, gelis: 9,
      dar: [{ p: [-0.35, 2.2, 10.5], b: [0.3, 1.1, -6], a: 56 }, { p: [-0.3, 1.75, 4.3], b: [0.62, 0.95, -1.5], a: 52 }],
    },
  },
  ses: { ruzgar: 0.12, ates: 0.2, yanki: 0.35, kalabalik: 0.05, damla: 0.05 },
  belge: {
    ozet: 'Koridorun biçimi 1850’lerin iki baskısından (Simpson ve Benwell) alındı; yatak düzeni, fener ve hemşire kıyafeti yazılı tanıklıklara dayanır. Ay ışığının yönü hesaptır. Yüzler ve o geceki tek tek olaylar temsilîdir.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'National Army Museum, Florence Nightingale', url: 'https://www.nam.ac.uk/explore/florence-nightingale-lady-lamp' }, { ad: 'Mark Bostridge, Florence Nightingale’s Secret War', url: 'https://hnn.us/article/8372' }, { ad: 'William Simpson, One of the wards of the hospital at Scutari (1856), Wellcome Collection V0015791' }, { ad: 'J. A. Benwell, Florence Nightingale in the military hospital at Scutari, Wellcome Collection V0015405' }, { ad: 'Sarah Tooley, The Life of Florence Nightingale (1904)', url: 'https://www.gutenberg.org/ebooks/72732' }, { ad: 'Smithsonian Magazine, Nightingale’in feneri', url: 'https://www.smithsonianmag.com/smart-news/exhibition-celebrates-florence-nightingale-through-200-objectsincluding-her-famed-lamp-180974357/' }],
    temsili: ['Koridorun ölçüleri ve pencerelerin denize bakması', 'Yaralıların, hemşirelerin ve hekimlerin yüzleri', 'Sedyeyle gelen yaralı, soba ve çamaşırın yeri', 'Nightingale’in yatak başında durduğu an'],
  },
};
