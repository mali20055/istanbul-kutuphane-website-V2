// Nika Ayaklanması, 18 Ocak 532. Hipodrom'un doğu pistinde Maviler ve Yeşiller locaya karşı bağırır; kuzeyde (kareye göre arkada) eski Ayasofya yanar.
// Olay ozel/nika.ts'te: locadaki Justinianus çekilir, Belisarius'un askerleri tribünden, Mundus'unkiler Nekra kapısından iner, kalkan hattı kalabalığı geri iter.
import { fbm, rastgele, yumusak } from '../ortak.mjs';
import { arazi, cevre, DENIZ, disZemin, hipodrom, kenar, yer, DILIM, OLCU } from './ortak-hipodrom.mjs';
import { taraftar } from './ortak-taraftar.mjs';
const f = rastgele(532), KZ = OLCU.kathisma[1];
// Kamera duraklarının yeri; kalabalık bu yolu boş bırakır (ozel betik de kaçanları buradan uzak tutar)
const KAM = [[-8, -76], [-16.5, -48.5], [-18, -45.5]];
const yolaUzak = (x, z) => Math.min(...KAM.slice(1).map(([bx, bz], i) => { const [ax, az] = KAM[i], L = (bx - ax) ** 2 + (bz - az) ** 2, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L)); return Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t); }));
export const MERDIVEN = 12, NEKRA = 33;
// Yanan kilise, Zeuxippos ve Augustaion'un yeri boş kalır
const CEVRE = cevre({ tohum: 5, bos: (x, z) => x < 130 && x > -185 && z > 95 && (x < 60 || z > 207) });
const H = hipodrom({ odak: [-14, -46], porphyrios: true });
// Maviler tahtın sağında (kuzey, +Z; Belisarius'un geçtiği “Maviler revağı”), Yeşiller solda; o gün birleştikleri için her üç dört dilimden biri karışık.
// Doğuda z 18,6'nın altı ve −56'nın üstü boş: askerlerin indiği basamak, loca ve gerçek figürlerin durduğu bölüm.
const ALAN = [-38.4, -53, -3.4, 30];
const SEYIRCI = taraftar({ odak: [-14, -46], bakis: { alan: ALAN, nokta: KAM }, yay: (d, i) => i % 3 > 0, dilim: (d, i) => {
  if (d.taraf === 'dogu' && d.z < 18.6 && d.z > -56) return null;
  const t = d.z > KZ ? 'mavi' : 'yesil', iki = i % 2 ? '2' : '';
  return { alt: i % 4 === 1 ? 'karma' : t, ust: (i % 3 === 2 ? 'karma' : t) + iki };
} });
const KAYNAK = {
  prokopios: { ad: 'Prokopios, Savaşlar 1.24' },
  grout: { ad: 'J. Grout, “The Nika Riot”, Encyclopaedia Romana', url: 'https://penelope.uchicago.edu/encyclopaedia_romana/circusmaximus/nika.html' },
  paskhale: { ad: 'Chronicon Paschale 284–628 AD, çev. M. ve M. Whitby (Liverpool, 1989)' },
  greatrex: { ad: 'G. Greatrex, “The Nika Riot: A Reappraisal”, Journal of Hellenic Studies 117 (1997)', url: 'https://doi.org/10.2307/632550' },
  akyurek: { ad: 'E. Akyürek, The Hippodrome of Constantinople (Cambridge, 2021)', url: 'https://doi.org/10.1017/9781108942959' },
  mainstone: { ad: 'R. J. Mainstone, Hagia Sophia: Architecture, Structure and Liturgy of Justinian’s Great Church (1988)' },
};
// ---- kalabalık: kişiler arası en az 1 m; loca önünde sık, kameraya doğru seyrek
const erkek = ['2-denizci-hamal', '2-insaat-iscisi', '2-zanaatkar-dukkanci', '!2-kisi-paenula', '!2-kisi-tunika', '!2-kisi-isci'];
const yuzu = (x, z) => (Math.atan2(-44 - x, KZ - z) * 180) / Math.PI;
const pist = [];
{
  const dolu = (x, z, d) => pist.some((q) => Math.hypot(q[0] - x, q[1] - z) < d);
  const olmaz = (x, z) => x < -37 || (x < -34.6 && Math.abs(z - KZ) < 3.6) || (x < -31.6 && Math.abs(z - MERDIVEN) < 4.4) || (x < -35.4 && Math.abs(z - NEKRA) < 3.4) || (x < -29.5 && Math.abs(z + 31.5) < 4.4) || yolaUzak(x, z) < 1.9;
  let n = 0;
  for (let k = 0; k < 60000 && n < 246; k++) {
    const x = f.ara(-36.6, -4.6), z = f.ara(-66, 24), yakin = Math.exp(-(((x + 24) / 15) ** 2) - ((z + 21) / 21) ** 2);
    if (olmaz(x, z) || f() > 0.14 + yakin || dolu(x, z, 0.98 + (1 - yakin) * 0.5)) continue;
    pist.push([x, z, yuzu(x, z) + f.ara(-16, 16)]); n++;
  }
}
// Batı pisti ve spina üstü: uzakta kalan kalabalık
const bati = []; for (let k = 0; k < 4000 && bati.length < 44; k++) { const x = f.ara(5, 30), z = f.ara(-52, 44); if (!bati.some((q) => Math.hypot(q[0] - x, q[1] - z) < 1.3)) bati.push([x, z, -90 + f.ara(-20, 20)]); }
const spinaUst = [[-1.9, -36.0, -60], [1.6, -32.6, -80], [-2.1, -31.9, -70], [-2.0, -20.9, -90], [-1.9, -24.4, -80], [-2.2, 4.6, -100], [-1.8, 7.6, -110]].map(([x, z, r]) => [x, z, r, 1.6]);
// Doğu tribünü: locanın iki yanında ayakta bağıranlar
const tribun = (z0, z1, n, ust) => { const o = [], M = DILIM.filter((d) => d.taraf === 'dogu').map((d) => d.z); for (let k = 0; k < 6000 && o.length < n; k++) { const s = Math.floor(f() ** 1.25 * ust), p = yer('dogu', f.ara(z0, z1), s); if (M.some((m) => Math.abs(m - p[1]) < 0.5) || o.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.85)) continue; p[2] = yuzu(p[0], p[1]) * 0.35 + 90 * 0.65 + f.ara(-14, 14); o.push(p); } return o; };
const guney = tribun(-47, -29.2, 104, 14);
const bol = (L, n) => { const G = Array.from({ length: n }, () => []); L.forEach((p, i) => G[i % n].push(p)); return G; };
const TON = { mavi: ['#8aa9dc', '#a2bbe2'], yesil: ['#9cc088', '#b4cc9c'], karma: ['#f0e2cc', '#d8c0a0'] };
const halk = (ad, L, ek = {}) => bol(L, 6).map((yerler, i) => { const t = ['mavi', 'yesil', 'karma'][i % 3]; return { ad: `${ad}-${i}`, kim: i < 3 ? [erkek[0], erkek[2], erkek[4], erkek[3]] : i === 5 ? [erkek[1], erkek[5], '2-kadin-yoksul', erkek[4]] : [erkek[1], erkek[3], erkek[5], erkek[2]], yerler, yap: 'alkis', klipler: ['alkis', 'dovus', 'dur', 'kos', 'yuru'], renk: TON[t][i < 3 ? 0 : 1], aksesuar: t === 'mavi' ? ['flamaMavi', 'flamaMavi', 'sopa'] : t === 'yesil' ? ['flamaYesil', 'sopa'] : ['sopa'], oran: t === 'karma' ? 0.16 : 0.2, tohum: 100 + i * 7 + ad.length, ...ek }; });
const sirala = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const alev = (L) => L.map(([x, y, z]) => [x, y, z]);
const KIL = [-94, 13, 256];                                   // yanan kilise: gerçek doğrultusunda, daha yakına alınmış
export default {
  id: 'nika', ozel: 'nika', ad: 'Nika Ayaklanması', tarih: 'Ocak 532', odak: [-18, -30], yaricap: 62, yakinMenzil: 95, ortaMenzil: 420,
  gok: { hdr: 'gunbatimi', gunes: { az: 26, yuk: 10, guc: 8.5, renk: '#ff9850' }, siddet: 0.5, sis: { renk: '#a5705a', uzak: 1100, tavan: 160 }, pozlama: 0.78 },
  deniz: DENIZ,
  zemin: { kare: [-42, -112, 42, 62], adim: 1, uzak: 900, buyume: 1.13, h: (x, z) => arazi(x, z) + 0.05 * (fbm(x / 5, z / 7, 3, 2) - 0.5) + 13 * yumusak(z, 222, 240), kat: ['kum', 'toprak', 'ot'], olcek: [3, 3.4, 3],
    agirlik: disZemin((x, z) => { const a = Math.abs(x), kosu = yumusak(a, 5, 8) * (1 - yumusak(a, 24, 33)); return [1 - 0.6 * kosu, 0.25 + kosu * (0.5 + fbm(x / 1.3, z / 9, 3, 6)), 0]; }, [0.2, 1, 0.7]) },
  agac: () => CEVRE.agac,
  yapilar: () => [...H.yapilar, ...CEVRE.evler,
    { m: '#nika/merdiven', x: kenar('dogu', MERDIVEN), y: 0, z: MERDIVEN, r: 90, lod: 'yakin' }, { m: '#nika/nekra', x: kenar('dogu', NEKRA), y: 0, z: NEKRA, r: 90, lod: 'yakin' },
    { m: '#nika/kursu', x: -39.4, y: 4.5, z: KZ, r: 90, sx: 3.6, lod: 'yakin' }, { m: '#nika/kursu', x: -39.45, y: 5.05, z: KZ, r: 90, sz: 0.8, lod: 'yakin' }, { m: '#nika/ortu', x: -37.72, y: 4.5, z: KZ, r: 90, lod: 'yakin' }, { m: '#nika/kilise', x: KIL[0], y: KIL[1] - 0.3, z: KIL[2], r: 180, sy: 1.18, lod: 'yakin' },
    { m: '#nika/barikat', x: -33.4, y: 0, z: -31.5, r: 78, lod: 'yakin' },
    ...sirala(5, (i) => ({ m: '#nika/barikat', x: -34 + i * 6.6, y: 0, z: -89 + (i % 2) * 1.4, r: 6 - i * 5, lod: 'yakin', modul: false })),
    { m: '2/zeuxippos-hamami', x: -128, y: 2, z: 205, r: 90, lod: 'uzak' }, { m: '2/milion', x: 6, y: 5, z: 268, r: 0, lod: 'orta' }],
  esya: () => [...SEYIRCI, ...[[-24, 3, 20], [-17, -26, 130], [-28.6, -29, 60], [-9, -14, 210], [-24.5, -49, 300], [-6.6, -52.6, 95], [-26, 14, 15], [-30, -66, 40], [-18, -72, 160], [-13, 12, 60], [-25, 26, 150], [-9, 34, 25], [-19, 44, 100], [-30, 52, 10], [-7, 20, 170]].map(([x, z, r]) => ({ m: '#nika/sira', x, z, r })),
    ...[[-12, -28, 10], [-30.4, -45, 100], [-8.2, -44, 200], [-26.4, -7, 300]].map(([x, z, r]) => ({ m: '0/moloz-dokuntu', x, z, r, s: 0.55 }))],
  aksesuar: { mizrak: { sekil: 'mizrak', kemik: 'elSag' }, kalkanA: { m: '#nika/kalkan-a', kemik: 'elSol', don: [70, 0, 0], yer: [0.06, 0, 0] }, kalkanB: { m: '#nika/kalkan-b', kemik: 'elSol', don: [70, 0, 0], yer: [0.06, 0, 0] }, sancak: { sekil: 'sancak', kemik: 'elSag', renk: '#7a1f1c' }, sopa: { sekil: 'sopa', kemik: 'elSag', olcek: 0.8 },
    flamaMavi: { sekil: 'flama', kemik: 'elSag', renk: '#2a62c8' }, flamaYesil: { sekil: 'flama', kemik: 'elSag', renk: '#286030' }, kitap: { sekil: 'kitap', kemik: 'elSag', renk: '#a9803a' }, tac: { sekil: 'tac', kemik: 'bas' } },
  kalabalik: () => [
    ...halk('halk', pist), ...halk('spina', spinaUst, { oran: 0.6 }).filter((g) => g.yerler.length), ...bol(bati, 2).map((yerler, i) => ({ ad: `bati-${i}`, kim: i ? [erkek[0], erkek[5]] : [erkek[4], erkek[1]], yerler, yap: 'alkis', klipler: ['dovus'], renk: i ? '#9cb8e0' : '#a9c892', aksesuar: [i ? 'flamaMavi' : 'flamaYesil'], oran: 0.2, tohum: 41 + i })),
    ...halk('guney', guney, { klipler: ['dovus', 'dur'] }),
    // locadakiler
    { ad: 'justinianus', kim: ['2-memur'], yerler: [[-39.1, KZ, 90, 5.6]], yap: 'tut', klipler: ['alkis', 'dur', 'yuru'], renk: '#9a4f86', aksesuar: ['tac'], olcek: 1.03, tohum: 3 },
    { ad: 'saray', kim: ['2-memur', '!2-kisi-paenula'], yerler: [[-39.7, KZ - 3.0, 84, 5.05], [-39.6, KZ + 2.9, 98, 5.05], [-42.4, KZ + 1.3, 95, 4.5]], yap: 'dur', klipler: ['yuru'], tohum: 6 },
    { ad: 'kandidatos', kim: ['2-candidatus'], yerler: [[-39.0, KZ - 1.8, 88, 5.05], [-39.0, KZ + 1.8, 92, 5.05], [-39.0, KZ - 4.6, 84, 5.05], [-39.0, KZ + 4.6, 96, 5.05], [-39.3, KZ - 8.8, 82, 4.5], [-39.3, KZ + 8.8, 98, 4.5]], yap: 'dur', aksesuar: ['mizrak'], tohum: 8 },
    { ad: 'loca-muhafiz', kim: ['2-muhafiz-nobet'], yerler: [[-36.5, KZ - 2.3, 90], [-36.5, KZ + 2.3, 90], [-37.2, KZ - 6.2, 86], [-37.2, KZ + 6.2, 94]], yap: 'dur', aksesuar: ['mizrak'], tohum: 9 },
    // askerler: başta görünmez, ozel betik yürütür
    { ad: 'belisarius', kim: ['2-asker-muhafiz'], yerler: sirala(32, (i) => [-54, MERDIVEN + ((i % 6) - 2.5) * 0.95, 90, 10.5]), yap: 'dur', klipler: ['kos', 'yuru', 'tut'], aksesuar: ['kalkanA'], gizle: true, tohum: 12 },
    { ad: 'belisarius-arka', kim: ['2-asker-muhafiz'], yerler: sirala(12, (i) => [-54, MERDIVEN + ((i % 6) - 2.5) * 0.95, 90, 10.5]), yap: 'dur', klipler: ['kos', 'yuru', 'tut'], aksesuar: ['mizrak', 'mizrak', 'mizrak', 'sancak'], gizle: true, tohum: 14 },
    { ad: 'mundus', kim: ['2-asker-muhafiz'], yerler: sirala(18, (i) => [-42, NEKRA + ((i % 3) - 1) * 0.8, 90, 0]), yap: 'dur', klipler: ['kos', 'yuru', 'tut'], aksesuar: ['kalkanB'], renk: '#e8c69a', gizle: true, tohum: 16 },
    { ad: 'mundus-arka', kim: ['2-asker-muhafiz'], yerler: sirala(8, (i) => [-42, NEKRA + ((i % 3) - 1) * 0.8, 90, 0]), yap: 'dur', klipler: ['kos', 'yuru', 'tut'], aksesuar: ['mizrak'], renk: '#e8c69a', gizle: true, tohum: 18 },
  ],
  isikler: [{ yer: [-116, 46, 216], guc: 90000, renk: '#ff7a2a', r: 6 }, { yer: [-72, 46, 216], guc: 90000, renk: '#ff7a2a', r: 6 }, { yer: [-94, 42, 256], guc: 60000, renk: '#ff7a2a', r: 5 }, { yer: [-33.4, 2.4, -31.5], guc: 900, renk: '#ff7a2a', r: 0.5 }],
  hava: [
    // yanan şehir: kilise ve doğuda Augustaion, Zeuxippos yönü
    { tur: 'ates', yerler: [[-32, 25], [-22, 27], [-9, 24], [3, 28], [13, 23], [27, 26]].map(([x, y]) => [KIL[0] + x, KIL[1] + y, KIL[2]]), boy: 23, parlak: 1.25, renk: '#ff7a1c' },
    { tur: 'ates', yerler: sirala(7, (i) => [KIL[0] - 33 + i * 10.4, KIL[1] + 12 + (i % 3) * 2, KIL[2] - 25.5]), boy: 9, parlak: 1.1, renk: '#ff7a1c' },
    { tur: 'ates', yerler: [[-92, 19, 118], [-97, 20, 131], [-101, 24, 160], [-94, 24, 172]], boy: 11, parlak: 1.15, renk: '#ff7a1c' },
    { tur: 'halka', yerler: [[KIL[0], 46, KIL[2] + 10]], boy: 90, renk: '#ff8a34', parlak: 0.14 },
    { tur: 'duman', yerler: [[KIL[0] - 28, 40, KIL[2] + 16], [KIL[0] - 2, 42, KIL[2] + 16], [KIL[0] + 26, 40, KIL[2] + 16]], n: 36, boyut: [17, 64], omur: 34, hiz: 5.4, yogun: 0.9, koz: 0.8, renk: '#15171c', ruzgar: [-0.7, 0, -1.5] },
    { tur: 'duman', yerler: [[-96, 26, 124], [-98, 30, 166]], n: 26, boyut: [6, 38], omur: 28, hiz: 4.4, yogun: 0.85, koz: 0.7, renk: '#1a1b20', ruzgar: [-0.5, 0, -1.3] },
    { tur: 'duman', yerler: [[60, 30, 330], [120, 28, 230]], n: 22, boyut: [8, 50], omur: 36, hiz: 4.8, yogun: 0.7, koz: 0.4, renk: '#22232a', ruzgar: [-0.9, 0, -0.8] },
    // göğe yayılan duman tavanı
    { tur: 'duman', yerler: [[-190, 120, 210], [-90, 135, 190], [20, 135, 230]], n: 12, boyut: [55, 105], omur: 70, hiz: 0.5, yogun: 0.62, renk: '#202229', ruzgar: [-0.5, 0, -1.6] },
    // pistteki yangınlar
    { tur: 'ates', yerler: [[-33.8, 0.7, -32.8], [-33.1, 1.0, -31.4], [-33.5, 0.6, -30]], boy: 1.7, parlak: 1.4, renk: '#ff7218' }, { tur: 'duman', yerler: [[-33.4, 1.6, -31.5]], n: 20, boyut: [0.5, 4.4], omur: 8, hiz: 1.9, yogun: 0.5, koz: 0.7, renk: '#2c2826', ruzgar: [-0.9, 0, -0.7] },
    { tur: 'ates', yerler: [[-27, 0.7, -87.4], [-20.6, 0.8, -89], [-8, 0.8, -88.6]], boy: 1.8, parlak: 1.4, renk: '#ff7218' }, { tur: 'duman', yerler: [[-24, 1.6, -88], [-8, 1.6, -88.6]], n: 18, boyut: [0.6, 5], omur: 9, hiz: 1.8, yogun: 0.5, koz: 0.6, renk: '#2c2826', ruzgar: [-0.8, 0, -0.9] },
    { tur: 'duman', ad: 'ayak-tozu', yerler: [[-32, 0.2, 10], [-27, 0.2, 4], [-20, 0.2, 2], [-12, 0.2, 0]], n: 9, boyut: [1.2, 5.5], omur: 8, hiz: 0.4, yogun: 0.3, renk: '#a8855f', ruzgar: [-0.3, 0, -0.8], gizle: true },
    { tur: 'ok', ad: 'tas', kure: true, boy: 0.05, nereden: [-32, 1.9, -43, -7, 2.1, -33], nereye: [-35, 0.5, -26.5, -6, 1.7, -23], n: 22, kavis: 1.9, omur: 1.15, ara: 3.2, renk: '#8d8172', gizle: true },
  ],
  bilgi: [
    { baslik: 'Kathisma', metin: 'Justinianus o sabah bu locaya elinde İncil’le çıktı, halka af sözü verdi, yuhalandı. Öğleden sonra kalabalık, eski imparator Anastasios’un yeğeni Hypatios’u aynı yere oturtup imparator ilan etti.', yer: [-36.4, 3.4, KZ], duzey: 'belgeli', kaynak: [KAYNAK.paskhale, KAYNAK.greatrex], menzil: 40 },
    { baslik: '“Nika!”', metin: 'Yarışlarda sürücülere “Yen!” diye bağrılırdı. İsyancılar bu sözü parola yaptı. Birbirine düşman iki taraf, Maviler ve Yeşiller, idamdan kurtulan iki adam affedilmeyince birleşmişti.', yer: [-24, 2.6, -30], duzey: 'belgeli', kaynak: [KAYNAK.paskhale, KAYNAK.greatrex], menzil: 22 },
    { baslik: 'Yanan kilise', metin: 'Alevler içindeki yapı, II. Theodosius’un 415’te açtığı Ayasofya. Bazilikanın yerinde birkaç hafta sonra bugünkü Ayasofya’nın yapımı başladı. Kilise gerçekte Hipodrom’a buradaki kadar yakın değildi.', yer: [-12, 9, 60], duzey: 'tahmin', kaynak: [KAYNAK.mainstone, KAYNAK.prokopios], menzil: 130 },
    { baslik: 'Belisarius’un yolu', metin: 'Belisarius locaya doğrudan giremeyince yanmış yıkıntıların arasından dolaştı ve imparator tahtının sağındaki Maviler revağından tribüne çıktı. Askerleri kalabalığın üstüne buradan indi.', yer: [-34, 3.2, MERDIVEN], duzey: 'belgeli', kaynak: [KAYNAK.prokopios], menzil: 34 },
    { baslik: 'Nekra, ölüler kapısı', metin: 'Mundus’un askerleri “Nekra” (ölüler) denen kapıdan daldı. Kapının tam yeri bilinmiyor; buradaki yeri ve biçimi temsilî. Prokopios o gün Hipodrom’da otuz binden çok kişinin öldüğünü yazar.', yer: [-36.6, 3.4, NEKRA], duzey: 'tahmin', kaynak: [KAYNAK.prokopios, KAYNAK.akyurek], menzil: 34 },
  ],
  gez: { baslangic: [-16.5, -48.5, -30], alan: ALAN, adim: 0.35, yasak: [...H.yasak] },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.7 },
  cekim: { nika: {
    yol: [{ p: [-8, 6, -76], b: [-32, 8, 4], a: 45 }, { p: [-16.5, 3.4, -48.5], b: [-40.5, 8.6, -9.4], a: 43 }, { p: [-18, 3.2, -45.5], b: [-41, 8.6, -7.4], a: 43 }], sure: 40, gelis: 6,
    dar: [{ p: [-8, 6, -76], b: [-28, 10, 10], a: 50 }, { p: [-16.5, 3.4, -48.5], b: [-39.5, 10.5, -3], a: 52 }, { p: [-18, 3.2, -45.5], b: [-41, 10.5, -4], a: 52 }],
  } },
  ses: { kalabalik: 1, tezahurat: 1, ates: 0.55, ruzgar: 0.3, kilic: 0.15 },
  belge: {
    ozet: '18 Ocak 532: Maviler ve Yeşiller Hipodrom’da I. Justinianus’a karşı toplanmış, Belisarius ile Mundus’un askerleri iki ayrı yerden içeri giriyor.', duzey: 'tahmin',
    kaynaklar: [KAYNAK.prokopios, KAYNAK.grout, KAYNAK.paskhale, KAYNAK.greatrex, KAYNAK.akyurek, KAYNAK.mainstone],
    temsili: ['Hipodrom’un dışındaki sokaklar ve evler', 'Justinianus’un sabahki çıkışı ile askerlerin öğleden sonraki girişi arka arkaya gösterilir; aradaki saatler ve Hypatios’un tahta oturtulması gösterilmez', 'Günlere yayılan yangınların hepsi aynı anda görünür; kilise gerçekte daha uzaktaydı ve o gün çoktan yanmıştı', 'Akşam ışığı', 'Nekra kapısının yeri ve biçimi, tribünden piste inen basamak, kalabalığın yığdığı barikatlar', 'Eski Ayasofya’nın görünüşü (yalnız giriş revağının kalıntısı biliniyor)', 'Tribünlerde Mavilerin ve Yeşillerin oturduğu bölümlerin sınırı, karışık bölümler ve doluluk', 'Kişilerin sayısı, yüzleri ve askerlerin donanımı; katliam gösterilmez'],
  },
};
