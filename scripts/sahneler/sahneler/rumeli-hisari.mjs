// Rumelihisarı yükseliyor, yaz 1452. X doğu-güneydoğu (Boğaz, karşı kıyı), −X yamaç, Z güney (şehir yönü), −Z Karadeniz yönü. Gerçek arazi, gerçek ölçek.
// Zemin, plan ve yarım duvarların kotları modeller/rumeli-santiye altındadır; vinci, arabaların yükünü ve taş zincirini ozel/rumeli-hisari.ts yürütür.
import fs from 'node:fs';
import { rastgele, fbm, yumusak, dizi, serp, kar } from '../ortak.mjs';
import { h, kiyi, yolUzak, YOL, HAL, SAR, ZAG, TERAS, SEYIR, KULE, BURC, W, ustu } from '../modeller/rumeli-santiye/zemin.mjs';
const f = rastgele(1452), R = '#rumeli-santiye/', M = '#surlar-447/', G = '#karadan-gemiler/';
const P = (x, z, dy) => [x, h(x, z) + dy, z];
/** Perdenin üstü: taraf, parça, t (0–1), dış yüzden içeri v metre → [x, z, y] */
const UST = Object.fromEntries(['dogu', 'kuzey', 'bati', 'guney'].map((t) => { const d = new URL(`../modeller/rumeli-santiye/ust-${t}.json`, import.meta.url); return [t, fs.existsSync(d) ? JSON.parse(fs.readFileSync(d)) : []]; }));
const duvar = (taraf, i, t, v = 2.1) => { const { A, B, E } = UST[taraf][i], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), u = t * L, e = E.find((q) => u >= q[0] && u <= q[1]) ?? E[0]; return [A[0] + dx * t + (dz / L) * v, A[1] + dz * t - (dx / L) * v, e[3] - (v > 0.75 && v < 3.45 ? 0.32 : 0)]; };
const duvarYon = (taraf, i) => { const { A, B } = UST[taraf][i]; return (Math.atan2(B[0] - A[0], B[1] - A[1]) * 180) / Math.PI; };
const HK = HAL; // Halil Paşa kulesi
// Çarklı vinç kulenin batıya bakan yüzünde (φ = 270°) durur, kolu avluya uzanır (ozel betiğindeki sayılarla aynı)
const VA = 270, vr = (r, d = 0) => { const a = (VA * Math.PI) / 180; return [HK[0] + r * Math.sin(a) + d * Math.cos(a), HK[1] + r * Math.cos(a) - d * Math.sin(a)]; }, VY = ustu('halil', VA, 11)[2], VK = vr(16.2);
const TASY = h(...VK) + 1.76; // yerdeki taşın kanca kotu
const vk = (ad, m, r, y, r2) => { const [x, z] = vr(r); return { m: M + m, ad, x, y, z, r: r2 }; };
const RZ = 6, RX = kiyi(RZ) - 1.4; // tahta rıhtım
const OCAK = [47, -53], OCAK2 = [41.5, -66];
const BEY = [24.9, 11.2];
const SANCAK = [[12.6, 35.4], [-3.4, 33.4], [57.4, 21.6], [62.6, 21.2]];
const beyR = (Math.atan2(HK[0] - BEY[0], HK[1] - BEY[1]) * 180) / Math.PI; // kuleye bakış
// Arabaların yolu: kuzey kıyısından rıhtım önüne, ana kapıdan içeri, yamaçtan batıdaki boşluğa
const ARABA = [[8, -262], [24, -190], [36, -140], [45, -112], [52, -82], [61, -50], [70, -28], [77.4, -6], [76.2, 9], [70, 15.6], ...[...YOL].reverse().slice(1), [-84, 14], [-130, 24], [-210, 10]].map(([x, z]) => [x, z, h(x, z)]);
const yola = (x, z) => { let e = 1e9; for (let i = 1; i < ARABA.length; i++) { const [a, b] = ARABA[i - 1], [c, d] = ARABA[i], L = (c - a) ** 2 + (d - b) ** 2, t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / L)); e = Math.min(e, Math.hypot(x - a - t * (c - a), z - b - t * (d - b))); } return e; };
const isci = ['3-zanaatkar-dukkanci', '3-bostanci-koylu', '4-kurt-arnavut-tasra'], isci2 = ['4-kurt-arnavut-tasra', '3-bostanci-koylu', '3-zanaatkar-dukkanci'];
const tasiyan = ['2-harc-tasiyan', '4-hamal-yuklu', '3-sarnic-sucu'];
const K = {
  dukas: { ad: 'Dukas, Bizans Tarihi (çev. Mirmiroğlu, 1956), s. 147' }, krit: { ad: 'Kritoboulos, Tarih 1.6–11 (çev. Riggs, 1954)' }, tr: { ad: 'Vikipedi, Rumeli Hisarı (Genim 2023, Ayverdi 1973 ve TDV İA aktarımıyla)', url: 'https://tr.wikipedia.org/wiki/Rumeli_Hisar%C4%B1' }, en: { ad: 'Wikipedia, Rumelihisarı', url: 'https://en.wikipedia.org/wiki/Rumelihisar%C4%B1' }, ah: { ad: 'Vikipedi, Anadolu Hisarı', url: 'https://tr.wikipedia.org/wiki/Anadolu_Hisar%C4%B1' },
};
/** İçeride, duvarların çevrelediği yamaç mı? */
const icte = (x, z) => x > -14 && x < 58 && z > -92 && z < 92 && x < (z < -30 ? 22 : z < 0 ? 44 + (z + 23) * 0.6 : 56);
const surda = (x, z) => ['dogu', 'kuzey', 'bati', 'guney'].some((t) => UST[t].some(({ A, B }) => { const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), u = ((x - A[0]) * dx + (z - A[1]) * dz) / L, v = ((x - A[0]) * dz - (z - A[1]) * dx) / L; return u > -3 && u < L + 3 && v > -3.4 && v < 6.4; })) || [[HK, 15], [SAR, 15], [ZAG, 17]].some(([c, r]) => Math.hypot(x - c[0], z - c[1]) < r) || BURC.some(([p, r]) => { const c = W(...p); return Math.hypot(x - c[0], z - c[1]) < r + 1.5; });

export default {
  id: 'rumeli-hisari', ad: 'Rumelihisarı yükseliyor', tarih: 'Yaz 1452', odak: [44, 4], yaricap: 66, yakinMenzil: 70, ortaMenzil: 220,
  gok: { hdr: 'yaz', gunes: { az: 190, yuk: 47, guc: 9.5, renk: '#ffe6c0' }, siddet: 1.05, pozlama: 0.56, sis: { renk: '#bccbd6', uzak: 2300, tavan: 260 } },
  zemin: {
    kare: [-20, -76, 92, 64], adim: 1, uzak: 2700, buyume: 1.07, h, kat: ['cayir', 'toprak', 'yamac', 'kiyi'], olcek: [3.4, 3.2, 4.5, 3],
    agirlik: (x, z, y) => {
      const n = fbm(x / 7, z / 7, 3, 4), n2 = fbm(x / 19, z / 19, 3, 9), yol = 1 - yumusak(yola(x, z) + (n - 0.5) * 2, 1.7, 3.6), san = yumusak(130 - Math.hypot((x - 30) * 1.05, z), 0, 40), duz = san * yumusak(4.6 - y, 0, 1.6);
      if (x > 500) return [0.12 * n2, 0.12, 1 + n, 2.2 * (1 - yumusak(y, 0.6, 2.2))];
      const e = Math.hypot(h(x + 1.5, z) - h(x - 1.5, z), h(x, z + 1.5) - h(x, z - 1.5)) / 3;
      return [Math.max(0, 1.15 - yol * 1.8 - duz * 1.4) * (0.45 + n2), 0.1 + san * (0.1 + 0.75 * yumusak(n2, 0.5, 0.68)) + yol * 1.5 + duz * 1.0 + san * 0.5 * yumusak(e, 0.7, 1.1), Math.max(0, 1.1 - yol * 1.8 - duz) * yumusak(n, 0.38, 0.62) * (1 - 0.45 * san), 2.6 * (1 - yumusak(y, 0.55, 1.35))];
    },
  },
  deniz: { y: 0, dalga: 0.24, yon: 25, renk: '#0b3a4a', sig: '#3f8580', berrak: 0.5 },
  yapilar: () => [
    ...['halil', 'halil-iskele', 'perde-dogu', 'perde-kuzey'].map((ad) => ({ m: R + ad, x: 0, y: 0, z: 0, lod: 'yakin' })),
    ...['perde-bati', 'perde-guney', 'saruca', 'saruca-iskele', 'zaganos', 'zaganos-iskele'].map((ad) => ({ m: R + ad, x: 0, y: 0, z: 0, lod: 'yakin' })),
    { m: M + 'vinc', x: vr(10.1)[0], y: VY - 0.02, z: vr(10.1)[1], r: VA },
    { m: R + 'ocak', x: OCAK[0], z: OCAK[1], r: 80, dy: -0.1 }, { m: R + 'ocak', x: OCAK2[0], z: OCAK2[1], r: 70, dy: -0.1 },
    { m: R + 'rihtim', x: RX, y: 1.02, z: RZ, r: 90 }, { m: R + 'rihtim', x: kiyi(42) - 1.4, y: 1.02, z: 42, r: 90, lod: 'orta' },
    { m: '3/osmanli-cadiri/asker', x: 1.2, z: 36.6, r: 120, dy: -0.05 },
    // Ordugâh ve işçi çadırları: kuzey kıyısında ve batı sırtında
    ...[[40, -92, 80, 1], [35, -101, 70, 0], [44, -101, 95, 1], [36, -112, 85, 0], [27, -118, 75, 1], [30, -128, 90, 0], [20, -134, 80, 1]].map(([x, z, r, k]) => ({ m: '3/osmanli-cadiri/asker', x, z, r, dy: -0.12, lod: 'orta', s: 0.92 + 0.1 * k })),
    ...[[-34, -22, 90, 0], [-38, -36, 95, 1], [-46, -8, 80, 0], [-48, -26, 90, 1], [-34, 26, 100, 1], [-44, 36, 110, 0], [-56, 22, 95, 0]].map(([x, z, r, k]) => ({ m: '3/osmanli-cadiri/asker', x, z, r, dy: -0.12, lod: 'orta', s: 0.92 + 0.12 * k })),
    { m: '3/anadolu-hisari', x: 953, z: -88, r: -70, lod: 'orta' },
  ],
  esya: () => [
    // Rıhtım önü: boşaltılan taş, kereste, sütunlar
    { m: R + 'tas-yigin', x: 79.6, z: 15.2, r: 20 }, { m: R + 'tas-yigin', x: 73.4, z: -14.6, r: 100 }, { m: R + 'tas-yigin-b', x: 80.6, z: 22.4, r: 60 }, { m: R + 'tas-yigin-b', x: 69.4, z: -21, r: 10 }, { m: R + 'tas-yigin', x: 61.5, z: -33.5, r: 50 },
    { m: R + 'sutunlar', x: 70.6, z: 26.4, r: 74 }, { m: '0/sutun-basligi-bizans', x: 73.6, z: 24.0, r: 20 }, 
    { m: M + 'kereste', x: 81.2, z: 33.4, r: 4 }, { m: M + 'kereste', x: 77.0, z: 35.4, r: 82 }, { m: R + 'istif', x: 68.6, z: 21.0, r: 4 }, { m: R + 'istif', x: 73.2, z: 41, r: 95 }, { m: R + 'istif', x: 66.6, z: -29.2, r: 60 },
    { m: '@2-kirec-harci', x: 71.4, z: 33.8, r: 95 }, { m: '@2-kirec-harci', x: 52.4, z: 21.6, r: 60 }, { m: '@2-kirec-harci', x: 37.6, z: -14.6, r: 40 },
    // İçeride, kulenin eteği
    { m: R + 'tas-yigin', x: 47.8, z: 13.8, r: 130 }, { m: R + 'tas-yigin-b', x: 55, z: 24.6, r: 0 }, { m: R + 'istif', x: 53.6, z: 28.6, r: 96 }, { m: R + 'tas-yigin-b', x: 40, z: 27, r: 40 }, { m: M + 'kereste', x: 47.2, z: 31, r: 92 },
    { m: R + 'tas-yigin-b', x: 40.2, z: 4.4, r: 20, s: 0.85, dy: -0.25 }, { m: R + 'tas-yigin-b', x: 37.6, z: 15.8, r: 80, s: 0.8, dy: -0.25 },
    // Kulenin üstü: harç tekneleri, su fıçısı, tahta
    ...[[150, 8.6, '@2-kirec-harci', 30], [243, 8.9, '@2-kirec-harci', 100], [318, 8.8, '@2-kirec-harci', 60], [60, 8.6, '@2-kirec-harci', 10], [292, 8.0, '!0-kova-ahsap', 0], [297, 9.2, '!0-kova-ahsap', 0], [222, 8.6, '!3-fici', 0], [205, 9.0, '!0-kova-ahsap', 0], [120, 8.0, '!0-kova-ahsap', 0]].map(([a, r, m, d]) => { const [x, z, y] = ustu('halil', a, r); return { m, x, z, y, r: d }; }),
    ...[[79.4, -11.4, '!3-fici'], [80.2, -12.2, '!3-fici'], [54.6, 18.8, '!3-fici'], [69.2, 36.4, '!3-fici'], [53.8, 23.6, '!0-kova-ahsap'], [72.2, 36, '!0-kova-ahsap'], [70.6, 31.8, '!0-kova-ahsap'], [51.2, 24, '!0-kova-ahsap']].map(([x, z, m], i) => ({ m, x, z, r: i * 47 })),
    { m: '!3-odun-yigini', x: OCAK[0] + 5.6, z: OCAK[1] - 4.4, r: 95 }, { m: '!3-odun-yigini', x: OCAK[0] + 6.4, z: OCAK[1] + 4.6, r: 60 }, { m: '!3-odun-yigini', x: OCAK2[0] + 6, z: OCAK2[1] - 2, r: 80 }, { m: R + 'tas-yigin-b', x: OCAK[0] + 1.5, z: OCAK[1] + 6.4, r: 30 }, { m: R + 'tas-yigin-b', x: OCAK2[0] + 1, z: OCAK2[1] - 6.4, r: 70 },
    ...dizi(26, () => { const x = f.ara(44, 78), z = f.ara(-38, 44); return { m: R + 'tas-yigin-b', x, z, r: f() * 360, s: f.ara(0.16, 0.34), dy: -0.05 }; }).filter((q) => yola(q.x, q.z) > 3 && !surda(q.x, q.z) && q.x < kiyi(q.z) - 4),
    // Hükümdarın durduğu düzlük: tuğlar, sancaklar, halı, sandık
    ...[[23.4, 5.4], [22.4, 6.4]].map(([x, z]) => ({ m: G + 'tug', x, z })),
    ...SANCAK.map(([x, z]) => ({ m: G + 'sancak', x, z })),
  ],
  agac: () => [
    // Avrupa yakası: hisarın çevresinde koru; şantiyede ağaçlar kesilmiş
    ...serp({ alan: [-420, -520, 130, 620], n: 760, ara: 9, tohum: 3, uygun: (x, z) => (h(x, z) < 2.4 || surda(x, z) || yola(x, z) < 7 || Math.hypot((x - 26) * 1.15, z) < 104 || (x < -24 && x > -66 && Math.abs(z) < 48) ? 0 : yumusak(fbm(x / 80, z / 80, 3, 7), 0.3, 0.5)) }).map((p) => ({ m: f.sec(['0/mese', '0/fistik-cami-olgun', '0/mese', '0/servi-olgun']), x: p.x, z: p.z, r: p.a, s: 0.7 + p.u * 0.5, dy: -0.4, lod: Math.hypot(p.x - 30, p.z) < 170 ? 'orta' : 'uzak' })),
    // Anadolu yakası
    ...serp({ alan: [560, -1700, 1520, 700], n: 4600, ara: 9, tohum: 5, uygun: (x, z) => (h(x, z) < 2.2 || Math.hypot(x - 953, z + 88) < 76 ? 0 : 0.35 + 0.65 * yumusak(fbm(x / 130, z / 130, 3, 9), 0.2, 0.4)) }).map((p) => ({ m: f.sec(['0/mese', '0/mese', '0/fistik-cami-olgun', '0/servi-olgun']), x: p.x, z: p.z, r: p.a, s: 1.0 + p.u * 0.7, dy: -0.4, lod: 'uzak' })),
    ...serp({ alan: [-14, -88, 56, 88], n: 340, ara: 2.0, tohum: 8, uygun: (x, z) => (!(icte(x, z) || (x > -14 && x < 40 && z < -30 && z > -92)) || surda(x, z) || yola(x, z) < 3.4 || Math.hypot(x - TERAS[0], z - TERAS[1]) < 11 || Math.hypot(x - SEYIR[0], z - SEYIR[1]) < 9.5 || Math.hypot(x - 17.5, z - 15.5) < 9 || Math.hypot(x - 42.6, z) < 4.5 || h(x, z) < 6.5 ? 0 : 0.7) }).map((p) => ({ m: f.sec(['0/alcak-cali', '0/alcak-cali', '0/ot-obek']), x: p.x, z: p.z, r: p.a, s: 0.5 + p.u * 0.45 })),
    ...[[30, -66, 0], [14, 62, 1], [36, 60, 0], [24, 70, 1], [4, -52, 0], [12, -72, 1]].map(([x, z, k], i) => ({ m: k ? '0/servi-olgun' : '0/mese', x, z, r: i * 70, s: 0.8 + 0.1 * (i % 3), dy: -0.3, lod: 'orta' })),
  ],
  cim: () => [
    ...serp({ alan: [-14, -20, 50, 48], n: 6400, ara: 0.36, tohum: 21, uygun: (x, z) => (surda(x, z) || yola(x, z) < 2.6 || h(x, z) < 5 ? 0 : yumusak(fbm(x / 7, z / 7, 3, 4), 0.34, 0.6) * (Math.hypot((x - TERAS[0]) / 10.5, (z - TERAS[1]) / 8.5) < 0.85 || Math.hypot(x - SEYIR[0], z - SEYIR[1]) < 5 ? 0.3 : 1)) }),
    ...serp({ alan: [56, -40, 84, 60], n: 700, ara: 0.6, tohum: 22, uygun: (x, z) => (surda(x, z) || yola(x, z) < 3 || h(x, z) < 1.6 ? 0 : yumusak(fbm(x / 7, z / 7, 3, 4), 0.5, 0.7)) }),
  ].map((p) => ({ x: p.x, z: p.z, s: 0.7 + p.u * 0.8, t: Math.floor(p.v * 4) })),
  hareketli: [
    // Anadolu’dan taş getiren mavnalar: ikisi rıhtımda, öbürleri yolda
    { m: '2/kayik-mavna', ad: 'mavna', x: RX + 10.5, y: 0, z: RZ - 5.6, r: 90, yuz: 1 }, { m: '2/kayik-mavna', ad: 'mavna', x: kiyi(42) + 9.5, y: 0, z: 47.4, r: 90, yuz: 1 },
    ...[[[118, -30], [430, -96], [800, -150], 0.55], [[126, 24], [420, 60], [830, 40], 0.3], [[150, -74], [470, -190], [760, -300], 0.12], [[170, 80], [520, 150], [860, 190], 0.7]].map(([a, b, c, t], i) => ({ m: '2/kayik-mavna', ad: 'mavna', x: a[0], y: 0, z: a[1], yuz: 1, yol: (i % 2 ? [a, b, c] : [c, b, a]).map((p) => [...p, 0]), hiz: 1.1, dongu: 'gitgel', bas: t * 700 })),
    ...[[96, 26, 60]].map(([x, z, r]) => ({ m: '@3-liman-kayigi', ad: 'kayik', x, y: -0.28, z, r, yuz: 1 })),
    // Karadeniz’den inen tüccar gemisi: hisar bitince böyleleri durdurulacak
    { m: '#halic-zinciri/nave-seyir', ad: 'nave', x: 420, y: 0, z: -640, yuz: 1, yol: [[380, -900, 0], [430, -420, 0], [400, -60, 0], [360, 400, 0], [240, 900, 0]], hiz: 2.0, dongu: 'sar', bas: 700 },
    ...dizi(8, (i) => ({ m: '%2/tasima/plaustrum-kereste', ad: 'kagni', x: 0, y: 0, z: 0, yol: ARABA, hiz: 0.75, bas: 32 + i * 79 })), { m: M + 'boyunduruk', ad: 'boyunduruk', x: 0, y: 3, z: 20, gizle: true }, { m: R + 'tas-yigin-b', ad: 'yuk', x: 0, y: 3, z: 20, gizle: true },
    vk('cark', 'cark', 7.7, VY + 3.05, VA), vk('kanca', 'kanca', 16.2, TASY, VA), vk('vinc-tas', 'tas-iri', 16.2, TASY, VA), vk('ip', 'ip', 16.2, TASY, 0), { m: M + 'tas', ad: 'zincir-tas', x: 79, y: 2, z: 6 },
  ],
  aksesuar: {
    sarik: { m: G + 'sarik', kemik: 'bas', yer: [0, -0.01, 0] }, bork: { m: G + 'bork', kemik: 'bas', yer: [0, -0.022, 0.028], olcek: 0.9 }, mizrak: { sekil: 'mizrak', kemik: 'elSag' }, cekic: { sekil: 'cekic', kemik: 'elSag' }, mala: { sekil: 'mala', kemik: 'elSag' }, kurek: { sekil: 'kurek', kemik: 'elSag' }, kazma: { sekil: 'kazma', kemik: 'elSag' },
    kova: { sekil: 'kova', kemik: 'elSag' }, cuval: { sekil: 'cuval', kemik: 'sirt', renk: '#a58d66', olcek: 0.9 }, tas: { sekil: 'taskiri', kemik: 'sirt' }, sepet: { sekil: 'sepet', kemik: 'elSol' }, ferman: { sekil: 'ferman', kemik: 'elSag' }, asa: { sekil: 'asa', kemik: 'elSag' },
  },
  kalabalik: () => {
    const q = (d, z, r) => { const a = (beyR * Math.PI) / 180, x0 = BEY[0] + Math.sin(a) * z + Math.cos(a) * d, z0 = BEY[1] + Math.cos(a) * z - Math.sin(a) * d; return [x0, z0, beyR + r]; }; // beyin önünde z, sağında... d
    const kule = (a, r, yon) => { const [x, z, y] = ustu('halil', a, r); return [x, z, a + yon, y]; }, iske = (a, r, dy, yon) => { const k = KULE.halil, i = Math.round(a / 30) % 12, t = (a * Math.PI) / 180; return [HK[0] + r * Math.sin(t), HK[1] + r * Math.cos(t), a + 180 + yon, k.kot + k.H[i] - 0.55 - dy]; };
    const sur = (t, i, u, v, yon) => { const [x, z, y] = duvar(t, i, u, v); return [x, z, duvarYon(t, i) + yon, y]; };
    const zincir = dizi(9, (i) => { const t = i / 8, x = kar(RX - 0.4, 66.4, t), z = kar(4.2, -9.6, t); return [x + (i % 2 ? 0.16 : -0.16), z + (i % 2 ? 0.2 : -0.2), i % 2 ? 40 : 220]; });
    return [
      // II. Mehmed, vezirler, mimar, solaklar
      { ad: 'sultan', kim: '3-soylu-erkek', yerler: [[BEY[0], BEY[1], beyR]], yap: 'dur', aksesuar: ['sarik'], renk: '#fff0e0', olcek: 1.03 },
      { ad: 'mimar', kim: '4-softa', yerler: [q(1.2, 0.75, -62)], yap: 'is', aksesuar: ['ferman'] }, { ad: 'vezir', kim: ['4-alim'], yerler: [q(-1.55, -0.75, 20)], yap: 'dur', aksesuar: ['sarik'], olcek: 1.01 },
      { ad: 'pasalar', kim: ['4-softa', '4-alim'], yerler: [q(-3.5, 0.55, 48), q(-2.75, 1.15, -70)], yap: 'is', aksesuar: ['sarik'], renk: '#c9d2ea' }, { ad: 'pasa', kim: '4-softa', yerler: [q(2.35, -1.35, -8)], yap: 'dur', aksesuar: ['sarik'], renk: '#b7a78f' },
      { ad: 'solak', kim: '3-savunucu-rum-okcu', yerler: [q(-5.0, -1.3, 8), q(3.7, 0.9, 4), q(0.5, -3.1, -14)], yap: 'dur', aksesuar: ['bork'], renk: '#b9c6e0' }, { ad: 'solak2', kim: '3-savunucu-rum-okcu', yerler: [q(-3.3, -3.5, 22), q(4.7, -2.3, -30)], yap: 'dur', aksesuar: ['mizrak'], renk: '#c9b89e' },
      { ad: 'yokus', kim: tasiyan, n: 14, yol: [[29.4, 3.6], [28.0, -14], [25, -17.5], [22, -13], [8, 5], [-4, 7]].map(([x, z]) => [x + 1.5, z + 0.6]), hiz: 0.7, yay: 0.5, dongu: 'gitgel', sira: 1, aralik: 6.3, tohum: 19 },
      { ad: 'at', kim: '0-at-doru', yerler: [[17.6, 3.4, 70], [16.2, 5.4, 60], [7.2, 27.4, 100]], yap: 'dur' }, { ad: 'seyis', kim: '4-kurt-arnavut-tasra', yerler: [[18.8, 4.6, 230], [8.6, 28.2, 210]], yap: 'dur', aksesuar: ['sarik'] },
      // Halil Paşa kulesi: üstünde duvarcılar, iskelede sıvacılar ve taşıyıcılar
      { ad: 'duvarci', kim: isci2, yerler: [kule(250, 10.9, 180), kule(290, 10.7, 10), kule(300, 11.0, 170), kule(316, 10.6, 190), kule(332, 10.8, 180), kule(238, 10.8, 170), kule(214, 10.8, 180), kule(180, 10.8, 180), kule(150, 10.7, 170), kule(118, 10.8, 180), kule(88, 10.9, 190), kule(56, 10.8, 180)], yap: 'vur', aksesuar: ['cekic', 'mala', 'sarik', 'cekic'], tohum: 5 },
      { ad: 'duvarci2', kim: isci, yerler: [kule(247, 7.4, 60), kule(292, 6.9, 0), kule(308, 7.6, -40), kule(324, 7.0, 30), kule(234, 7.4, 20), kule(214, 7.2, -30), kule(196, 7.6, 10), kule(168, 7.0, 0), kule(134, 7.4, 60), kule(100, 7.2, 10)], yap: 'egil', aksesuar: ['sarik'], oran: 0.5, tohum: 6 },
      { ad: 'vincci', kim: isci2, yerler: [[...vr(10.2, 2.1), VA + 150, VY - 0.35], [...vr(10.0, -2.2), VA + 200, VY - 0.35], [...vr(8, 2.6), VA + 100, VY - 0.35]], yap: 'cek', aksesuar: ['sarik'], oran: 0.6 },
      { ad: 'cark-adam', kim: '4-kurt-arnavut-tasra', yerler: [[...vr(7.7), VA, VY + 1.12]], yap: 'yuru' },
      { ad: 'tasbekleyen', kim: isci, yerler: [[...vr(15.4, 1.9), VA + 110, h(...vr(15.4, 1.9))], [...vr(17.6, -1.4), VA + 210, h(...vr(17.6, -1.4))]].map(([x, z, r]) => [x, z, r]), yap: 'tut', aksesuar: ['sarik'], oran: 0.5 },
      { ad: 'iskeleci', kim: isci, yerler: [iske(300, 12.6, 2, 10), iske(328, 12.5, 0, -10), iske(212, 12.6, 2, 5), iske(180, 12.6, 0, 0), iske(296, 12.5, 2, 30), iske(332, 12.6, 4, 0), iske(210, 12.6, 0, 10), iske(150, 12.6, 0, 0), iske(120, 12.6, 0, 10), iske(92, 12.6, 0, 0), iske(62, 12.6, 0, 0), iske(88, 12.6, 4, 0), iske(120, 12.6, 6, 10)], yap: 'is', aksesuar: ['mala', 'cekic', 'sarik'], oran: 0.8, tohum: 7 },
      // Kıyı perdesi ve kuzey perdesi
      { ad: 'surcu', kim: isci, yerler: [...[0.12, 0.26, 0.4, 0.58, 0.74, 0.9].map((u, i) => sur('dogu', 0, u, i % 2 ? 1.6 : 2.6, i % 2 ? 90 : -90)), ...[0.68, 0.76, 0.85, 0.94].map((u, i) => sur('dogu', 1, u, i % 2 ? 1.4 : 2.8, i % 2 ? 90 : 200)), ...[0.08, 0.2, 0.3].map((u, i) => sur('dogu', 2, u, 1.5 + i * 0.6, 90 - i * 70))], yap: 'vur', aksesuar: ['cekic', 'mala', 'sarik'], tohum: 9 },
      { ad: 'surcu2', kim: isci2, yerler: [...[0.3, 0.5, 0.68, 0.86].map((u, i) => sur('kuzey', 0, u, i % 2 ? 1.4 : 2.8, i % 2 ? 90 : -90)), ...[0.2, 0.55, 0.85].map((u, i) => sur('kuzey', 1, u, 2, i * 90)), ...[0.12, 0.3, 0.44, 0.6, 0.78].map((u, i) => sur('kuzey', 2, u, i % 2 ? 1.4 : 2.8, i % 2 ? 90 : -90))], yap: 'egil', aksesuar: ['sarik', 'mala'], oran: 0.7, tohum: 10 },
      { ad: 'surcu3', kim: isci, yerler: [...[0.1, 0.35, 0.6, 0.85].flatMap((u, i) => [sur('bati', 2, u, 1.6, 90 * i), sur('bati', 4, u, 2.4, 70 * i)]), ...[0.3, 0.7].flatMap((u, i) => [sur('guney', 0, u, 1.8, 90 * i), sur('guney', 1, u, 2.2, 60 + 90 * i), sur('guney', 2, u, 2, 90 * i)]), ...dizi(6, (i) => { const [x, z, y] = ustu('zaganos', 20 + i * 46, 10.4); return [x, z, i * 70, y]; }), ...dizi(5, (i) => { const [x, z, y] = ustu('saruca', 10 + i * 40, 8.4); return [x, z, i * 80, y]; })], yap: 'vur', aksesuar: ['cekic', 'sarik'], oran: 0.6, tohum: 12 },
      { ad: 'nobetci', kim: '3-savunucu-rum-okcu', yerler: [sur('dogu', 1, 0.1, 1.2, 90), sur('dogu', 1, 0.4, 1.2, 90), sur('bati', 0, 0.4, 1.4, 90), [55.2, 20.4, 200], [63.2, 20.6, 60], [30, 30.6, 120], [41.6, 12.4, 160]], yap: 'dur', aksesuar: ['mizrak'], renk: '#b9c6e0' },
      // Rıhtımdan kuleye elden ele taş zinciri; kıyıda yontucular, harççılar, hamallar
      { ad: 'zincir', kim: isci2, yerler: zincir, yap: 'tut', aksesuar: ['sarik'], oran: 0.5, tohum: 3 },
      { ad: 'yontucu', kim: '2-yontucu', yerler: [[64.4, 26.6, 60], [66.8, 30.4, 100], [69.0, 17.0 + 7.4, 200], [75.8, 28.0, 240], [63.4, -28.2, 40], [65.0, -24.4, 90], [57.0, 27.6, 200], [50.2, 17.2, 60]], yap: 'vur' },
      { ad: 'harcci', kim: isci, yerler: [[69.6, 33.0, 70], [72.0, 31.7, 10], [73.0, 35.2, 230], [51.0, 20.2, 40], [54.2, 21.0, 280], [51.8, 23.6, 170], [36.4, -16.2, 30], [39.4, -13.8, 260]], yap: 'egil', aksesuar: ['kurek'], tohum: 13 },
      { ad: 'bosaltan', kim: ['4-hamal-yuklu', '2-harc-tasiyan'], n: 8, yol: [[RX + 14, RZ, 1.04], [RX + 1, RZ, 1.04], [RX - 3, RZ + 1.5], [79.0, 11.2], [78.2, 12.4]], hiz: 0.85, yay: 0.35, dongu: 'gitgel', sira: 1, aralik: 4.4 },
      { ad: 'mavnaci', kim: ['4-kurt-arnavut-tasra', '3-zanaatkar-dukkanci'], yerler: [[RX + 6.8, RZ + 1.0, 180, 1.03], [RX + 11.4, RZ + 0.9, 200, 1.03], [RX + 14.6, RZ - 0.6, 170, 1.03]], yap: 'cek', aksesuar: ['sarik'], oran: 0.5 },
      { ad: 'tasiyici', kim: tasiyan, n: 16, yol: [[67, 13.6], [60.4, 15.3], [56.2, 13.9], [53.0, 8.4], [48.6, 4.0], [43.4, 6.2], [40.2, 12.0], [37.2, 18.4]], hiz: 0.85, yay: 0.35, dongu: 'gitgel', sira: 1, aralik: 7.2, tohum: 14 },
      { ad: 'tasiyici2', kim: tasiyan, n: 9, yol: [[70, -18], [67, -24], [60, -29.4], [55.4, -33], [51.4, -40]], hiz: 0.85, yay: 0.4, dongu: 'gitgel', sira: 1, aralik: 6.4, tohum: 15 },
      { ad: 'tasiyici3', kim: tasiyan, n: 10, yol: [[79.6, 11.8], [77.4, 20], [75.8, 32], [76.4, 44], [78, 58]], hiz: 0.9, yay: 0.5, dongu: 'gitgel', sira: 1, aralik: 8, tohum: 16 },
      { ad: 'yamacci', kim: isci, yerler: [[33.4, -4.6, 120], [35.6, 12.4, 200], [34.2, 13.4, 250], [38.2, 29.0, 160], [42.0, 26.0, 250], [20.6, -20.6, 80], [36.4, -2.6, 70], [36.6, 5.4, 190]], yap: 'vur', aksesuar: ['kazma', 'kurek'], tohum: 17 },
      { ad: 'ustabasi', kim: '4-softa', yerler: [[72.8, 19.2, 230], [49.6, 25.8, 150], [66.2, -20.4, 200]], yap: 'is', aksesuar: ['asa'] }, { ad: 'katip', kim: '3-zanaatkar-dukkanci', yerler: [[74.0, 18.2, 260]], yap: 'dur' },
      // Kireç ocakları
      { ad: 'ocakci', kim: ['3-bostanci-koylu', '3-zanaatkar-dukkanci'], yerler: [[OCAK[0] + 4.4, OCAK[1] + 0.2, 260], [OCAK[0] + 5.0, OCAK[1] + 1.8, 240], [OCAK2[0] + 4.4, OCAK2[1] + 0.6, 250]], yap: 'is', aksesuar: ['kurek'], oran: 0.6 }, { ad: 'oduncu', kim: '4-hamal-yuklu', n: 4, yol: [[52, -84], [54, -70], [52.6, -60]], hiz: 0.9, dongu: 'gitgel', sira: 1, aralik: 6 },
      // Kağnılar: ikişer öküz ve yularcı
      { ad: 'okuzler', kim: '0-okuz', n: 16, yol: ARABA, sira: 2, yay: 1.06, aralik: 79, bas: 32 + 2.35, hiz: 0.75, dongu: 'sar' }, { ad: 'yularci', kim: ['4-kurt-arnavut-tasra', '3-bostanci-koylu'], n: 8, yol: ARABA, sira: 1, aralik: 79, bas: 32 + 4.5, hiz: 0.75, dongu: 'sar', aksesuar: ['asa'] }, { ad: 'katirlar', kim: '0-katir', n: 8, yol: ARABA, sira: 1, aralik: 79, bas: 32 + 38, hiz: 0.75, dongu: 'sar' },
      // Mola: çadırların önünde oturanlar
      { ad: 'mola', kim: '!3-kisi-oturan', yerler: [[45.6, -88.4, 120], [47.2, -87.2, 200], [44.2, -86.4, 60], [84.4, 52, 250], [83.4, 53.4, 200]] }, { ad: 'sucu', kim: '3-sarnic-sucu', n: 4, yol: [[80.8, 26], [74.6, 22], [66, 18.4], [57, 17.6]], hiz: 0.95, dongu: 'gitgel', sira: 1, aralik: 9 },
    ];
  },
  hava: [
    { tur: 'duman', ad: 'kirec', yerler: [P(OCAK[0], OCAK[1], 3.7), P(OCAK2[0], OCAK2[1], 3.7)], n: 30, boyut: [0.7, 8], omur: 15, hiz: 1.5, yogun: 0.34, renk: '#a9a49b', ruzgar: [1.1, 0, -0.9] }, { tur: 'ates', yerler: [[OCAK, 80], [OCAK2, 70]].map(([k, r]) => P(k[0] + 2.75 * Math.sin((r * Math.PI) / 180), k[1] + 2.75 * Math.cos((r * Math.PI) / 180), 0)), boy: 0.6 },
    { tur: 'duman', yerler: [P(45.4, -87.2, 0.1), P(-40, 14, 0.2)], n: 12, boyut: [0.3, 2.6], omur: 9, hiz: 1.1, yogun: 0.28, koz: 0.5, ruzgar: [0.3, 0, -0.6] },
    { tur: 'duman', ad: 'toz', yerler: [P(48, 10, 0.2), P(66, 24, 0.2), P(74, 8, 0.2), [HK[0] - 8, ustu('halil', 280, 9)[2], HK[1] + 1], [HK[0] + 2, ustu('halil', 180, 9)[2], HK[1] - 8]], n: 8, boyut: [0.5, 3.4], omur: 8, hiz: 0.5, yogun: 0.16, renk: '#d8ccb4', ruzgar: [0.3, 0, -0.5] },
    { tur: 'bayrak', yerler: SANCAK.map(([x, z]) => P(x, z, 4.35)), boyut: [1.9, 1.2], renkler: ['#9c2420'], aci: 330 }, { tur: 'kus', yer: [96, 20, 10], r: 46, n: 14 }, { tur: 'toz', kutu: [44, 3, -10, 80, 9, 34], n: 160 },
  ],
  bilgi: [
    { baslik: 'Halil Paşa kulesi', metin: 'Kıyıdaki on iki köşeli kule Sadrazam Çandarlı Halil Paşa’ya verilmişti. Çapı 23 metreyi, duvarı 6 metreyi geçer; bitince 22 metreye çıktı. Sahne kuleyi yarı yükseklikte gösterir.', yer: [70.6, 4.6, 12.4], duzey: 'belgeli', kaynak: [K.tr, K.en], menzil: 24 },
    { baslik: 'Paşaların yarışı', metin: 'Üç büyük kuleyi Halil, Zağanos ve Saruca paşalar üstlendi; aralarındaki duvarları ve küçük burçları II. Mehmed kendi üzerine aldı. Yukarıdaki yuvarlak kule Zağanos Paşa’nın, kuzeydeki Saruca Paşa’nındır.', yer: [...((p) => [p[0], h(p[0], p[1]) + 1.7, p[1]])([29.6, 14.0])], duzey: 'belgeli', kaynak: [K.dukas, K.tr], menzil: 20 },
    { baslik: 'Bin usta', metin: 'Dukas bin usta çalıştığını yazar. Mimarlık tarihçisi Ayverdi’nin hesabı 300 usta, 700–800 işçi ve taşımayla uğraşan 200 kişidir.', yer: [51.4, 6.4, 20.4], duzey: 'belgeli', kaynak: [K.dukas, K.tr], menzil: 16 },
    { baslik: 'Taş Anadolu’dan', metin: 'Kereste İzmit’ten ve Karadeniz Ereğlisi’nden, taş Anadolu’dan geldi. Yakındaki harap kiliselerin taşı ve sütunları da duvarlara girdi.', yer: [72.4, 3.4, 26.8], duzey: 'belgeli', kaynak: [K.tr, K.dukas], menzil: 18 },
    { baslik: 'Kireç ocağı', metin: 'Harç için kireçtaşı günlerce odun ateşinde yakılırdı. Ocakların kıyıda, burada durduğu temsilîdir; biçimleri geleneksel kuyu ocaklardan alındı.', yer: [OCAK[0] + 4.4, h(...OCAK) + 2.2, OCAK[1] + 2.4], duzey: 'temsili', kaynak: [K.en], menzil: 26 },
    { baslik: 'Karşıdaki hisar', metin: 'Karşı kıyıdaki hisarı II. Mehmed’in büyük dedesi Yıldırım Bayezid, 1390’larda yaptırmıştı. İki hisarın topları Boğaz’ın en dar yerini iki yandan tutacaktı.', yer: [RX + 12.6, 2.9, RZ - 1.2], duzey: 'belgeli', kaynak: [K.ah, K.krit], menzil: 26 },
  ],
  gez: { baslangic: [23.6, 13.6, beyR + 4, h(23.6, 13.6) + 0.3], alan: [-8, -48, 100, 60], adim: 0.3 },
  pisir: { zeminYogun: 1.0, ortam: [-10, -60, 96, 60] },
  cekim: {
    hisarlar: { yol: [{ p: [-1, 39.5, 33], b: [66, 9, -10], a: 43 }, { p: [13.6, 26.7, 18.6], b: [60, 13.4, -0.5], a: 40 }, { p: [15.2, 25.9, 17.4], b: [60, 13.8, -0.5], a: 39 }], sure: 40, gelis: 6 },
  },
  ses: { cekic: 0.6, kalabalik: 0.45, ruzgar: 0.35, dalga: 0.3, deniz: 0.25, marti: 0.4, kurek: 0.1, ates: 0.05 },
  belge: {
    ozet: 'Hisar 1452 baharında başladı, yaz sonunda bitti. Plan, kulelerin yeri, çapı ve duvar kalınlığı bugünkü yapının ölçülerinden; arazi gerçek yükseltiden alınmıştır. Duvarların o yaz hangi sırayla yükseldiği yazılı değildir; yarım hâl temsilîdir.', duzey: 'tahmin',
    kaynaklar: [K.dukas, K.krit, K.tr, K.en, K.ah],
    temsili: ['Duvarların ve kulelerin yarım hâldeki yüksekliği', 'İskelelerin, vincin, kireç ocaklarının ve rıhtımın yeri', 'Kağnılar: Roma dönemi modelinden uyarlandı', 'Giysiler: dönemin İstanbul ve Galata figürlerinden uyarlandı', 'Hükümdarın teftiş ettiği yer ve yanındakiler', 'Bitki örtüsü, gök ve hava'],
  },
  ozel: 'rumeli-hisari',
};
