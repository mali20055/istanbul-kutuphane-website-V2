// Pantokrator hastanesi, Ekim 1136 sonrası. X doğu, −Z kuzey. Koğuş Z boyunca: 5 göz × 4,2 m (20 yatak), ara göz (eczane ve yıkanma), kadınlar koğuşu 3 göz (12 yatak).
// Yapı ayakta değil; biçim temsilî, düzen vakfiyeden (Gautier 1974, satır 904-1154). Kuzeyde avlu ve Pantokrator kiliseleri.
import { rastgele, dizi } from '../ortak.mjs';
const A = 4.2, f = rastgele(1136), M = (a) => `#hastane-1136/${a}`;
const HOL = [-8.4, -4.2, 0, 4.2, 8.4], ARA = 12.6, KAD = [16.8, 21, 25.2], KUZEY = -10.5, GUNEY = 27.3;
const YX = 3.84;
// Yataklar: göz başına yanda iki; baş duvarda. Sıra: batı kuzeyden güneye, sonra doğu
const ERKEK = ['d-yesil', 'a-civit', 'c-keci', 'e-sari', 'b-civit', 'f-mor', 'a-kok', 'e-civit', 'f-keci', 'd-kok', /* doğu */ 'e-sari', 'f-mor', 'b-sari', 'a-civit', 'd-yesil', 'a-kok', 'bos', 'e-civit', 'c-yesil', 'c-keci'];
const KADIN = ['k-mor', 'l-yesil', 'm-keci', 'k-sari', 'm-civit', 'l-kok', 'm-keci', 'k-sari', 'l-yesil', 'k-mor', 'l-kok', 'm-civit'];
const yer = (G, L) => { const o = []; for (const s of [-1, 1]) for (const z of G) for (const k of [-1, 1]) o.push({ x: s * YX, z: z + k * 1.05 + f.ara(-0.03, 0.03), r: -s * 90 + f.ara(-1.5, 1.5), t: L[o.length] }); return o; };
const yatak = [...yer(HOL, ERKEK), ...yer(KAD, KADIN)];
// Muayene edilen hasta: doğu sırası, z ≈ 3,15 (yarı oturur)
const MZ = 3.15; { const y = yatak.find((q) => q.x > 0 && Math.abs(q.z - MZ) < 0.1), b = yatak.find((q) => q.x > 0 && q.t === 'b-sari'); const t = y.t; y.t = 'b-sari'; b.t = t; y.z = MZ; y.r = -90; }
const AVIZE = [[0, 3.05, -6.3], [0, 3.05, 6.3], [0, 3.05, ARA], [0, 3.05, 18.9]];
const KANDIL = [[-3.5, 2.55, KUZEY + 0.45], [3.5, 2.55, 10.0], [-3.5, 2.55, 15.2]]; // koğuş başına sönmeyen bir kandil
export default {
  id: 'pantokrator-hastanesi', ad: 'Pantokrator’un hastanesi', tarih: '1136', odak: [0, 8], yaricap: 15, yakinMenzil: 34, ortaMenzil: 60, ozel: 'pantokrator-hastanesi',
  gok: { hdr: 'ogleden', gunes: { az: 252, yuk: 27, guc: 22, renk: '#ffe8c6' }, siddet: 1.7, pozlama: 1.15, ic: true, titresim: 0.02, sis: { renk: '#c9bfae', uzak: 420 } },
  zemin: { kare: [-34, -76, 44, 34], adim: 2, uzak: 260, buyume: 1.3, h: () => -0.12, kat: ['cayir', 'tas-yol', 'toprak'], olcek: [4, 4, 5],
    agirlik: (x, z) => { const yol = Math.abs(x) < 3.2 || (z < -22 && z > -30) ? 1 : 0; const yatakT = !yol && Math.abs(x) < 9 && z > -22 && z < -13 ? 1 : 0; return [1 - yol - yatakT, yol, yatakT]; } },
  yapilar: () => [
    ...[...HOL, ARA, ...KAD].map((z) => ({ m: M(z === 0 || z === 21 ? 'goz-kubbe' : 'goz'), x: 0, y: 0, z, modul: false, lod: 'yakin' })),
    { m: M('uc-kapi'), x: 0, y: 0, z: KUZEY, modul: false, lod: 'yakin' }, { m: M('uc'), x: 0, y: 0, z: GUNEY, r: 180, modul: false, lod: 'yakin' },
    { m: M('bolme'), x: 0, y: 0, z: 10.5, modul: false, lod: 'yakin' }, { m: M('bolme'), x: 0, y: 0, z: 14.7, modul: false, lod: 'yakin' },
    ...[-6.3, -2.1, 2.1, 6.3, 18.9, 23.1].flatMap((z) => [-2.1, 2.1].map((x) => ({ m: M(Math.abs(z) < 3 ? 'sutun-koyu' : 'sutun'), x, y: 0, z, modul: false, lod: 'yakin' }))),
    { m: M('ocak'), x: 0, y: 0, z: 0, modul: false, lod: 'yakin' }, { m: M('ocak-kucuk'), x: 0, y: 0, z: 21, modul: false, lod: 'yakin' },
    { m: M('ilac-rafi'), x: 3.3, y: 0, z: 14.7 - 0.25 - 0.2, r: 180, modul: false, lod: 'orta' }, { m: M('ilac-rafi'), x: 3.3, y: 0, z: 10.5 + 0.25 + 0.2, r: 0, modul: false, lod: 'orta' },
    { m: M('sunak'), x: 0, y: 0, z: GUNEY - 0.5, r: 180, modul: false, lod: 'yakin' },
    { m: '3/pantokrator', x: 8, y: -0.12, z: -52, r: 0, lod: 'orta', modul: false },
    { m: '3/cesme-ayazma/kuyu-mermer', x: 5.4, y: -0.12, z: -19.5, r: 20 },
    { m: '!3-ev-bizans-b', x: -26, y: -0.12, z: -34, r: 70 }, { m: '!3-ev-bizans-c', x: 34, y: -0.12, z: -26, r: -60 }, { m: '!3-ev-bizans-a', x: -30, y: -0.12, z: 2, r: 90 }, { m: '!3-ev-bizans-d', x: 30, y: -0.12, z: 6, r: -90 },
  ],
  esya: () => [
    ...yatak.flatMap((y) => (y.t === 'bos' ? [{ m: M('yatak-bos'), x: y.x, y: 0, z: y.z, r: y.r }] : [{ m: M(`yatak-${y.t}`), x: y.x, y: 0, z: y.z, r: y.r }, { m: M(`hasta-${y.t[0]}`), x: y.x, y: 0, z: y.z, r: y.r }])),
    ...[...HOL, ...KAD].flatMap((z, i) => [{ m: M(`komodin-${i % 3}`), x: -4.5, y: 0, z, r: 90 }, { m: M(`komodin-${(i + 1) % 3}`), x: 4.5, y: 0, z: z + (z === 4.2 ? 0.1 : 0), r: -90 }]),
    ...AVIZE.map(([x, y, z]) => ({ m: M('avize'), x, y, z, r: 15, golgesiz: true })), ...KANDIL.map(([x, y, z]) => ({ m: M('kandil'), x, y, z, golgesiz: true })),
    { m: M('ikona'), x: -3.5, y: 1.62, z: KUZEY + 0.02 }, { m: M('ikona'), x: 3.5, y: 1.62, z: 10.23, r: 180 }, { m: M('ikona'), x: -3.5, y: 1.62, z: 14.97 }, { m: M('ikona'), x: 0, y: 2.0, z: GUNEY - 0.02 + 0.5, r: 180 },
    { m: M('eczaci-masasi'), x: 3.0, y: 0, z: ARA + 0.05, r: -90 }, { m: M('ot-askisi'), x: 3.4, y: 2.9, z: 14.0 }, { m: M('ot-askisi'), x: 3.4, y: 2.9, z: 11.2 }, { m: M('komodin-1'), x: 4.4, y: 0, z: ARA, r: -90 },
    { m: M('tekne'), x: -3.9, y: 0, z: ARA - 0.1, r: 90 }, { m: M('havlu'), x: -3.6, y: 0, z: 14.1, r: 0 }, { m: '@2-mangal', x: -2.75, y: 0, z: 11.25, r: 20 }, { m: '!0-legen-bakir', x: -2.8, y: 0, z: ARA + 0.4 }, { m: '!0-kova-ahsap', x: -2.75, y: 0, z: 13.3 }, { m: M('sedir'), x: -4.4, y: 0, z: 11.2, r: 90 },
    ...[[10.5, 'kok', 0.27], [14.7, 'civit', -0.27], [14.7, 'civit', 0.27]].flatMap(([z, r, d]) => [{ m: M('sirik'), x: 0, y: 3.45, z: z + d }, { m: M(`perde-${r}`), x: -1.38, y: 3.43, z: z + d }, { m: M(`perde-${r}`), x: 1.38, y: 3.43, z: z + d, r: 180 }]),
    { m: M('as-masasi'), x: 0.42, y: 0, z: 3.95, r: 84 }, { m: '!0-sepet-hasir', x: 0.95, y: 0, z: 3.2 }, { m: M('komodin-0'), x: -0.05, y: 0, z: 5.35, r: 30 },
    { m: M('sedir'), x: 1.55, y: 0, z: -1.35, r: -48 }, { m: M('sedir'), x: -1.5, y: 0, z: 22.3, r: 140 },
    { m: '@3-odun-demeti', x: -1.45, y: 0, z: -1.35, r: 60, s: 0.6 }, { m: '!0-kova', x: -1.5, y: 0, z: -0.75 }, { m: '@3-hasir', x: 0, y: 0, z: -30, s: 0.6 },
    { m: '@3-sandik', x: 2.6, y: 0, z: -9.9, r: 0 }, { m: M('ortu-yigini'), x: 2.6, y: 0.52, z: -9.9, r: 0 }, { m: '@3-firin-kup', x: -2.75, y: 0, z: -9.95 }, { m: '@3-firin-kup', x: -2.75, y: 0, z: 9.95, s: 0.9, r: 80 }, { m: '!0-sepet-hasir', x: 2.75, y: 0, z: 9.85 },
    { m: M('ortu-yigini'), x: -4.4, y: 0.46, z: 11.35, r: 90, s: 0.55 },
  ],
  agac: () => [
    ...[[-7.5, -20], [-7.8, -27], [-12, -40], [-6.6, -46], [22, -34], [-17, -58], [36, -48], [-14, 4], [15, -2], [14, 12], [-13, 16], [-16, -8], [17, 22], [-14, 27]].map(([x, z], i) => ({ m: i % 3 ? '%0/agac/servi-koru' : '0/servi-genc', x, z, r: i * 70, s: 0.85 + (i % 4) * 0.08 })),
  ],
  aksesuar: {
    tepsi: { m: M('tas-tepsi'), kemik: 'elSag', yer: [0.17, -0.14, 0.03], don: [80, 0, 0] }, kova: { sekil: 'kova', kemik: 'elSag' }, sepet: { sekil: 'sepet', kemik: 'elSol' }, defter: { sekil: 'kitap', kemik: 'elSol' }, sopa: { sekil: 'sopa', kemik: 'elSag', olcek: 0.7 }, bez: { m: M('ortu-yigini'), kemik: 'elSag', yer: [0.16, -0.05, 0.12], olcek: 0.62 },
  },
  kalabalik: () => [
    { ad: 'hekim', kim: ['3-soylu-erkek'], yerler: [[4.12, 2.46, -6, 0]], yap: 'egil', tohum: 2 },
    { ad: 'yardimci', kim: ['3-zanaatkar-dukkanci'], yerler: [[3.0, 1.95, 42, 0]], yap: 'dur', aksesuar: ['defter'], tohum: 5 },
    { ad: 'corbaci', kim: ['2-zanaatkar-dukkanci'], yerler: [[0.95, -5, 0, 0]], yap: 'yuru', klipler: ['tut', 'dur', 'egil'], aksesuar: ['tepsi'], tohum: 7 },
    { ad: 'ekmekci', kim: ['2-ekmekci'], n: 1, yol: [[-0.55, 5.3], [-0.7, 3.2], [-1.5, 1.1], [-1.5, -1.6], [-1.1, -8.6]], sira: 1, dongu: 'gitgel', hiz: 0.62, tohum: 4 },
    { ad: 'sofraci', kim: ['2-satici-seyyar'], yerler: [[0.52, 2.56, 0, 0]], yap: 'is', tohum: 3 },
    { ad: 'kazanci', kim: ['2-kiremitci'], yerler: [[-0.85, 0.95, 140, 0]], yap: 'is', aksesuar: ['sopa'], renk: '#c9bfae', tohum: 3 },
    { ad: 'isinan', kim: ['1-agora-saticisi'], yerler: [[1.3, -1.15, -48, 0]], yap: 'dur', tohum: 2 },
    { ad: 'orten', kim: ['2-sucu'], yerler: [[-2.72, 4.35, -75, 0]], yap: 'egil', renk: '#cfc8ba', tohum: 9 },
    { ad: 'yatak-yapan', kim: ['2-denizci-hamal'], yerler: [[3.35, -4.42, 180, 0]], yap: 'egil', renk: '#d6cdbc', tohum: 4 },
    { ad: 'hademe', kim: ['3-sarnic-sucu'], n: 1, yol: [[-0.1, -1.75], [-0.2, -9.6], [0.0, -13], [0.8, -30]], sira: 1, dongu: 'gitgel', hiz: 0.8, tohum: 6 },
    { ad: 'nosokomos', kim: ['3-rahip'], yerler: [[-3.3, KUZEY + 1.15, 185, 0]], yap: 'dua', tohum: 1 },
    { ad: 'kapidaki', kim: ['3-manastir', '3-yolcu'], yerler: [[0.55, -9.4, 200, 0], [-0.35, -9.75, 60, 0]], yap: 'dur', tohum: 8 },
    { ad: 'kesisler', kim: ['3-kesis-rahibe', '3-manastir'], n: 4, yol: [[-2, -25], [26, -27]], sira: 1, aralik: 6, yay: 0.4, dongu: 'gitgel', hiz: 0.8 },
    { ad: 'eczaci', kim: ['2-muhasebeci'], yerler: [[3.75, ARA - 0.05, -90, 0]], yap: 'is', renk: '#d8cfbf', tohum: 2 },
    { ad: 'cirak', kim: ['2-harc-tasiyan'], yerler: [[2.2, ARA + 0.95, 70, 0]], yap: 'dur', renk: '#cdbfa8', tohum: 5 },
    { ad: 'hamamci', kim: ['2-insaat-iscisi'], yerler: [[-2.95, ARA - 0.6, -70, 0]], yap: 'is', renk: '#d8cfbf', tohum: 6 },
    { ad: 'iatraina', kim: ['3-soylu-kadin'], yerler: [[3.45, 16.8, 0, 0]], yap: 'egil', tohum: 2 },
    { ad: 'hypourgissa', kim: ['3-halk-kadin', '3-su-tasiyan'], yerler: [[2.65, 17.1, 60, 0], [-2.7, 20.0, -70, 0]], yap: 'dur', tohum: 4 },
    { ad: 'hemsire', kim: ['2-kadin-orta'], n: 1, yol: [[0.9, 26], [0.9, 15.6]], sira: 1, dongu: 'gitgel', hiz: 0.7, tohum: 3 },
    { ad: 'egilen-kadin', kim: ['2-kadin-yoksul'], yerler: [[-3.4, 25.2, 0, 0]], yap: 'egil', renk: '#d9d0c0', tohum: 5 },
    { ad: 'sepetci', kim: ['3-sepetci'], yerler: [[-1.35, 21.9, 130, 0]], yap: 'dur', tohum: 2 },
  ],
  isikler: [
    ...AVIZE.map(([x, y, z]) => ({ yer: [x, y - 0.25, z], guc: 38, renk: '#ffd6a2', r: 0.3 })), ...KANDIL.map(([x, y, z]) => ({ yer: [x, y + 0.05, z], guc: 10, renk: '#ffc486', r: 0.05 })),
    { yer: [0, 0.8, 0.42], guc: 12, renk: '#ff9a55', r: 0.3 }, { yer: [0, 0.7, 21.3], guc: 8, renk: '#ff9a55', r: 0.2 },
    // Pencere önü dolgusu: gökyüzünden giren yumuşak ışığın payı
    ...[...HOL, ARA, ...KAD].flatMap((z) => [-3.7, 3.7].map((x) => ({ yer: [x, 3.0, z], guc: z === ARA ? 40 : 25, renk: '#fff3e2', r: 0.6 }))),
  ],
  hava: [
    { tur: 'ates', yerler: KANDIL.map(([x, y, z]) => [x, y - 0.01, z]), boy: 0.06 }, { tur: 'halka', yerler: KANDIL.map(([x, y, z]) => [x, y + 0.04, z]), boy: 0.5, renk: '#ffb060', parlak: 0.2 },
    { tur: 'ates', yerler: AVIZE.flatMap(([x, y, z]) => dizi(6, (k) => { const a = ((60 * k + 30 + 15) * Math.PI) / 180; return [x + 0.425 * Math.cos(a), y + 0.03, z + 0.425 * Math.sin(a)]; })), boy: 0.05 },
    { tur: 'ates', yerler: [[0.16, 0.62, 0.1], [-0.14, 0.62, -0.08], [0.02, 0.62, 0.2], [0.05, 0.6, 21.05], [-0.1, 0.6, 20.95]], boy: 0.2 },
    { tur: 'duman', yerler: [[0, 1.35, 0]], n: 16, boyut: [0.22, 1.1], omur: 6, hiz: 0.75, yogun: 0.12, renk: '#cfc8bd', ruzgar: [0, 0, 0] },
    { tur: 'isin', yerler: [...HOL, ...KAD].map((z) => [-5.2, 3.3, z]), yon: [0.85, -0.454, -0.276], boyut: [1.3, 2.6], uzun: 6.4, renk: '#ffe7c0', parlak: 0.05 },
    { tur: 'toz', kutu: [-4.6, 0.4, -10, 4.6, 4.2, 26], n: 420, renk: '#ffe9c8' },
  ],
  bilgi: [
    { baslik: 'Elli yatak, beş koğuş', metin: 'Vakfiye elli yatağı beş koğuşa böler: onu yaralı ve kırıklara, sekizi göz ve karın hastalarına, on ikisi kadınlara, kalan yirmisi öbür hastalara ayrılır. Her koğuşta bir de yedek yatak durur.', yer: [-3.2, 1.7, 0.1], duzey: 'belgeli', kaynak: [{ ad: 'P. Gautier, Le typikon du Christ Sauveur Pantocrator, REB 32 (1974), satır 904-920' }], menzil: 14 },
    { baslik: 'Ortadaki ocak', metin: 'Hastanenin üç ocağı vardı: büyüğü burada, küçükleri yaralılarda ve kadınlarda. Yılda yirmi araba kömür ayrılmıştı. Ocağın üstündeki dört sütunlu kubbe, Orlandos’un başka manastırlara bakarak yaptığı canlandırmadan alındı.', yer: [0, 1.75, 0.9], duzey: 'tahmin', kaynak: [{ ad: 'P. Gautier, Le typikon du Christ Sauveur Pantocrator, REB 32 (1974), satır 1152-1154' }, { ad: 'A. Orlandos, Pantokrator hastanesi canlandırması (1941)' }], menzil: 14 },
    { baslik: 'Yatak takımı', metin: 'Her yatağın hasırı, döşeği, yastığı ve örtüsü olacaktı; kışın iki battaniye daha verilirdi. Kımıldayamayan hastalar için ortası delik döşekli altı yatak vardı.', yer: [2.5, 1.35, 5.25], duzey: 'belgeli', kaynak: [{ ad: 'P. Gautier, Le typikon du Christ Sauveur Pantocrator, REB 32 (1974), satır 914-924' }] },
    { baslik: 'Haftada iki yıkanma', metin: 'Hekimlerin uygun gördüğü hastalar haftada iki kez hastanenin hamamında yıkanırdı. Daha sık yıkanması gerekeni hekimi hamama götürebilir, kimse ona engel olamazdı. Buradaki tekne, hamamın yerini tutar.', yer: [-2.9, 1.5, ARA + 0.1], duzey: 'belgeli', kaynak: [{ ad: 'P. Gautier, Le typikon du Christ Sauveur Pantocrator, REB 32 (1974), satır 1051-1060' }] },
    { baslik: 'Kadın hekim', metin: 'On iki yataklı kadınlar koğuşunda iki hekimin yanında bir kadın hekim çalışırdı. Yardımcıların altısı ve iki hizmetli de kadındı. Vakfiye onu tek sözcükle anar: iatraina.', yer: [2.6, 1.8, 16.7], duzey: 'belgeli', kaynak: [{ ad: 'P. Gautier, Le typikon du Christ Sauveur Pantocrator, REB 32 (1974), satır 938-943' }] },
  ],
  gez: { baslangic: [0.2, 9.0, 180, 0], alan: [-4.8, -10.9, 4.8, 27.1], adim: 0.2, tavan: 3 },
  pisir: { boy: 3072, ornek: 14, zeminYogun: 0.22 },
  cekim: {
    pantokrator: {
      yol: [{ p: [-1.35, 2.05, 9.3], b: [1.1, 1.45, -1.5], a: 50 }, { p: [-0.3, 1.8, 7.3], b: [2.0, 1.25, 0.8], a: 46 }, { p: [0.95, 1.62, 5.55], b: [3.05, 1.08, 2.4], a: 42 }], sure: 42, gelis: 8,
      dar: [{ p: [-0.6, 2.0, 9.0], b: [0.7, 1.4, -1], a: 58 }, { p: [1.1, 1.65, 5.6], b: [3.75, 1.05, 2.6], a: 50 }],
    },
  },
  ses: { ates: 0.25, yanki: 0.35, kalabalik: 0.06, can: 0.06, kus: 0.12 },
  belge: {
    ozet: 'Yatak sayısı, koğuş düzeni, ocaklar, yatak takımı, görevliler ve yıkanma II. İoannes Komnenos’un Ekim 1136 tarihli vakfiyesinde yazılıdır. Hastanenin binasından bir şey kalmadı; koğuşun biçimi temsilîdir.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'P. Gautier, Le typikon du Christ Sauveur Pantocrator, Revue des études byzantines 32 (1974)' }, { ad: 'Pantokrator Typikon’u, çev. R. Jordan (Byzantine Monastic Foundation Documents, 2000), seçme bölümler', url: 'https://artofthemiddleages.com/s/main/item/4390' }, { ad: 'T. S. Miller, The Birth of the Hospital in the Byzantine Empire (1985, 1997)' }, { ad: 'A. Orlandos, manastır hastaneleri ve Pantokrator canlandırması (1941)' }],
    temsili: ['Koğuşun mimarisi, ölçüsü ve yerleşimi', 'Hastaların, hekimlerin ve hizmetlilerin yüzleri ve giysileri', 'Eczane tezgâhı, ilaç kapları ve yıkanma teknesi', 'Hastanenin kiliselere göre yeri ve avlu'],
  },
};
