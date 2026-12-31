// Süleymaniye şantiyesi, 1550'lerin ortası. (0, 0) kubbe ekseni; −Z kıble (gerçekte ~138°), +Z avlu ve tepenin kuzeybatısı, −X Haliç ağzı ve Galata, +X şantiyenin güneybatı düzlüğü (kamera burada).
// Gerçek pusula yönü → sahne yönü: az = gerçek − 138. Zemin 0 = denizden 58 m. Vinci ve sütun kızağını ozel/suleymaniye-santiye.ts yürütür (sayılar oradakiyle aynı).
import { rastgele, fbm, yumusak, dizi, serp, arazi } from '../ortak.mjs';
const f = rastgele(1553), R = '#suleymaniye-santiye/', M = '#surlar-447/', N = '#rumeli-santiye/', DENIZ = -58;
const ham = arazi(41.0162, 28.964, 138), duzluk = (x, z) => yumusak(Math.max(Math.abs(x - 22) - 88, Math.abs(z - 22) - 92), 0, 46);
const h = (x, z) => { const k = duzluk(x, z), y = ham(x, z), a = y < 0.5 ? DENIZ - 4 : y - 58, n = (fbm(x / 9, z / 9, 3, 6) - 0.5) * 0.22 * yumusak(Math.max(Math.abs(x) - 34, Math.abs(z - 24) - 64), 0, 8); return n * (1 - k) + (a + 0.6) * k; };
const P = (x, z, dy) => [x, h(x, z) + dy, z], bak = (x, z, a, b) => (Math.atan2(a - x, b - z) * 180) / Math.PI;
// Kağnı yolu: güneydoğudan gelir, cephenin önünden geçer, avlunun çevresini dolanıp yokuş aşağı iner
const ARABA = [[176, -170], [128, -112], [92, -66], [66, -34], [56, -8], [54.4, 8], [54.2, 30], [51.6, 48], [51, 74], [44, 97], [20, 108], [-30, 106], [-78, 96], [-120, 70], [-170, 50]].map(([x, z]) => [x, z, h(x, z)]);
const YOLBOY = ARABA.slice(1).reduce((t, b, i) => t + Math.hypot(b[0] - ARABA[i][0], b[1] - ARABA[i][1]), 0), KAGNI = 4, ARA = YOLBOY / KAGNI;
const yola = (x, z) => { let e = 1e9; for (let i = 1; i < ARABA.length; i++) { const [a, b] = ARABA[i - 1], [c, d] = ARABA[i], L = (c - a) ** 2 + (d - b) ** 2, t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / L)); e = Math.min(e, Math.hypot(x - a - t * (c - a), z - b - t * (d - b))); } return e; };
const yapida = (x, z, p = 0) => (Math.abs(x) < 35.5 + p && z > -32 - p && z < 31 + p) || (Math.abs(x) < 39 + p && z > 28 - p && z < 90 + p);
// Vinç: köşe kubbesinin yerindeki güvertede, kolu +X'e uzanır
const VX = 30.3, VZ = 21.4, VY = 20.3, v = (r, d = 0) => [VX + r, VZ - d];
const KAM = [75, 35]; // belgesel kamerasının durduğu yer
const KIZ = [49.4, 2]; // sütun kızağının başlangıcı; +Z'ye çekilir
const BEY = [61.6, 26.9]; // mimar ve bina emini
const isci = ['3-zanaatkar-dukkanci', '3-bostanci-koylu', '4-kurt-arnavut-tasra'], isci2 = ['4-kurt-arnavut-tasra', '3-bostanci-koylu', '3-zanaatkar-dukkanci'], tasiyan = ['2-harc-tasiyan', '4-hamal-yuklu', '3-sarnic-sucu'];
const kasnak = (a, r = 16.6, y = 41.0) => [r * Math.sin((a * Math.PI) / 180), r * Math.cos((a * Math.PI) / 180), a + 180, y];
const S = { sezer: { ad: 'Yavuz Sezer, Süleymaniye Camii ve Külliyesi, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/suleymaniye-camii-ve-kulliyesi-312.pdf' }, barkan: { ad: 'Ö. L. Barkan, Süleymaniye Cami ve İmareti İnşaatı (1550–1557), 1972–1979' }, tez: { ad: 'Sai Mustafa Çelebi, Tezkiretü’l-bünyân (16. yüzyıl sonu)' } };
// Yayaların yolu ve duran ustaların yeri: moloz öbekleri buralara düşmesin.
const YAYA = [[[56.0, 31.6], [51.2, 37.4], [46.2, 37.4], [45.2, 29.8], [39.2, 25.6]], [[61.2, 43.6], [54, 46], [44.6, 50.6], [40, 58.6], [24, 60]], [[44.6, -11], [45.5, -2], [45.6, 8], [44.0, 11.4], [39.0, 16.6]]];
const DURAN = [[60.5, 17.5], [58.9, 39.6], [61.1, 33.2], [64.4, -7.2], [66, 38.8], [65.6, 36.4], [59.6, 7.8], [59.9, 13.4], [56.8, 21.9], [61.6, 26.9]];
const parcaya = (x, z, [ax, az], [bx, bz]) => { const u = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); return Math.hypot(x - ax - u * (bx - ax), z - az - u * (bz - az)); };
const bos = (x, z) => YAYA.every((y) => y.slice(1).every((b, i) => parcaya(x, z, y[i], b) > 2.7)) && DURAN.every(([a, b]) => Math.hypot(x - a, z - b) > 2.6);
export default {
  id: 'suleymaniye-santiye', ad: 'Süleymaniye şantiyesi', tarih: '1550–1557', odak: [48, 16], yaricap: 46, yakinMenzil: 62, ortaMenzil: 200,
  gok: { hdr: 'yaz', gunes: { az: 74, yuk: 41, guc: 9.5, renk: '#ffe4bc' }, siddet: 1.05, pozlama: 0.56, sis: { renk: '#bccbd6', uzak: 3200, tavan: 260 } },
  zemin: {
    kare: [30, -46, 100, 76], adim: 1, uzak: 2600, buyume: 1.07, h, kat: ['toprak', 'cakil', 'cayir', 'yamac'], olcek: [3.2, 2.6, 3.4, 4.5],
    agirlik: (x, z, y) => { const n = fbm(x / 7, z / 7, 3, 4), n2 = fbm(x / 19, z / 19, 3, 9), k = duzluk(x, z), yol = 1 - yumusak(yola(x, z) + (n - 0.5) * 2, 1.6, 3.4); return [(0.7 + yol * 1.6 + 0.5 * n) * (1 - 0.8 * k * (1 - yol)), (1 - k) * (0.9 * yumusak(n2, 0.42, 0.62) + 0.35 * yumusak(n, 0.55, 0.75)) * (1 - yol * 0.6), (0.08 * yumusak(n, 0.5, 0.7) + k * (1.6 + 1.2 * n2)) * (1 - yol), k * 0.35 * yumusak(n, 0.5, 0.7) * (1 - yol)]; },
  },
  deniz: { y: DENIZ, dalga: 0.2, yon: 40, renk: '#0b3a4a', sig: '#3f8580', berrak: 0.4 },
  yapilar: () => [
    ...['govde', 'kubbe', 'iskele', 'minareler', 'avlu'].map((ad) => ({ m: R + ad, x: 0, y: 0, z: 0, lod: 'yakin' })),
    { m: M + 'vinc', x: VX, y: VY - 0.02, z: VZ, r: 90 },
    { m: R + 'cardak', x: 64.6, z: 8.6, r: 66 }, { m: R + 'cardak', x: 62.4, z: -12.5, r: 74 }, { m: R + 'cardak', x: 62.6, z: 48.4, r: 118 },
    { m: '3/osmanli-cadiri/corbaci', x: 87, z: -14, r: 300, dy: -0.05 }, ...[[98, 2, 280], [104, -14, 290], [101, -30, 300], [112, 6, 270], [96, 92, 230], [84, 102, 220], [72, 104, 200]].map(([x, z, r], i) => ({ m: '3/osmanli-cadiri/asker', x, z, r, dy: -0.1, lod: 'orta' })),
    // Çevredeki mahalleler ve karşı yakada Galata
    ...serp({ alan: [-430, -330, 330, 640], n: 1300, ara: 12.5, tohum: 11, uygun: (x, z) => (h(x, z) < DENIZ + 3 || duzluk(x, z) < 0.36 || yola(x, z) < 11 ? 0 : 0.55 + 0.45 * yumusak(fbm(x / 70, z / 70, 3, 5), 0.3, 0.5)) }).map((p, i) => ({ m: ['3/ev-tek-katli-yigma/sokak', '3/ev-iki-katli-gurfeli/balkonlu', '3/ev-tek-katli-yigma/avlulu', '3/ev-uzun-besik-catili/sokak'][i % 4], x: p.x, z: p.z, r: Math.round(p.a / 15) * 15, dy: -0.7, lod: Math.hypot(p.x - 60, p.z - 30) < 150 ? 'orta' : 'uzak' })),
    ...serp({ alan: [-1500, -160, -720, 620], n: 420, ara: 16, tohum: 17, uygun: (x, z) => (h(x, z) < DENIZ + 2 || h(x, z) > 4 ? 0 : 0.8 * yumusak(560 - Math.hypot(x + 1150, z - 210), 0, 160)) }).map((p, i) => ({ m: ['3/ev-iki-katli-gurfeli/balkonlu', '3/ev-uzun-besik-catili/sokak', '3/ev-tek-katli-yigma/sokak'][i % 3], x: p.x, z: p.z, r: Math.round(p.a / 15) * 15, dy: -0.8, lod: 'uzak' })),
    ...serp({ alan: [-760, -1500, 760, -330], n: 420, ara: 17, tohum: 21, uygun: (x, z) => (h(x, z) < DENIZ + 3 ? 0 : 0.2 + 0.8 * yumusak(fbm(x / 110, z / 110, 3, 5), 0.35, 0.55)) }).map((p, i) => ({ m: ['3/ev-tek-katli-yigma/sokak', '3/ev-iki-katli-gurfeli/balkonlu', '3/ev-tek-katli-yigma/avlulu', '3/ev-uzun-besik-catili/sokak'][i % 4], x: p.x, z: p.z, r: Math.round(p.a / 15) * 15, dy: -0.8, lod: 'uzak' })),
    { m: '3/galata-kulesi', x: -1331, z: 210, r: 100, dy: -0.5, lod: 'orta' },
  ],
  esya: () => [
    // Taş ocağından gelen bloklar, sütunlar, kereste, tuğla
    ...[[59.6, 20.4, 20], [57.6, 12.4, 80], [47.6, -14.6, 5], [62.8, 17.0, 65], [58.8, 32.6, 100], [40.6, 33.6, 95], [66.4, 41.6, 30], [44.4, 16.2, 4], [60.6, -5.4, 40]].map(([x, z, r], i) => ({ m: N + (i % 3 === 2 ? 'tas-yigin' : 'istif'), x, z, r })),
    { m: N + 'sutunlar', x: 63.4, z: 39.0, r: 128 }, { m: N + 'sutunlar', x: 42.4, z: 4.4, r: 4 }, { m: '0/sutun-basligi-bizans', x: 64.4, z: 34.9, r: 20 }, { m: '0/sutun-basligi-bizans', x: 58.6, z: 24.4, r: 70 },
    ...[[56.8, 41.0, 100], [59.0, 5.0, 20], [41.4, -9.4, 92]].map(([x, z, r]) => ({ m: M + 'kereste', x, z, r })), ...[[57.4, 29.6, 60], [59.6, 41.8, 80], [39.8, 7.6, 0]].map(([x, z, r]) => ({ m: M + 'tugla-istif', x, z, r })),
    { m: '@2-kirec-harci', x: 59.4, z: 37.6, r: 40 }, { m: '@2-kirec-harci', x: 41.4, z: -16.6, r: 95 }, { m: '@2-tugla-istifi', x: 58.6, z: 46.6, r: 30 },
    ...[[61.4, 21.9, 60], [58.6, 16.2, 80], [66.2, 6.8, 120], [63.8, 11.0, 60]].map(([x, z, r]) => ({ m: '0/tasci-tezgahi', x, z, r })),
    ...[[61.2, 38.4], [58.0, 39.4], [60.4, 35.8], [63.4, 19.4], [41.0, -14.4]].map(([x, z], i) => ({ m: i % 2 ? '!0-kova-ahsap' : '!3-fici', x, z, r: i * 50 })),
    ...dizi(46, () => { const x = f.ara(40, 70), z = f.ara(-14, 52); return { m: N + 'tas-yigin-b', x, z, r: f() * 360, s: f.ara(0.14, 0.3), dy: -0.05 }; }).filter((q) => yola(q.x, q.z) > 2.6 && !yapida(q.x, q.z, 0.8) && Math.hypot(q.x - BEY[0], q.z - BEY[1]) > 5 && !(Math.abs(q.x - KIZ[0]) < 3.2 && q.z > -8 && q.z < 36) && Math.hypot(q.x - KAM[0], q.z - KAM[1]) > 3.5 && bos(q.x, q.z)),
    // Vinç güvertesinde ve damda malzeme
    { m: M + 'tas-istif-a', x: 25.4, y: VY, z: 26.0, r: 90, s: 0.8 }, { m: M + 'tugla-istif', x: 33.2, y: VY, z: 17.2, r: 0 }, { m: '@2-kirec-harci', x: 26.2, y: 20.05, z: 3.4, r: 20 },
  ],
  agac: () => [
    ...serp({ alan: [-430, -330, 330, 640], n: 1500, ara: 7, tohum: 3, uygun: (x, z) => (h(x, z) < DENIZ + 2.5 || duzluk(x, z) < 0.24 || yola(x, z) < 7 ? 0 : 0.4 + 0.6 * yumusak(fbm(x / 46, z / 46, 3, 8), 0.45, 0.6)) }).map((p) => ({ m: f.sec(['0/servi-olgun', '0/mese', '0/fistik-cami-olgun', '0/servi-olgun']), x: p.x, z: p.z, r: p.a, s: 0.5 + p.u * 0.45, dy: -0.4, lod: 'uzak' })),
    ...serp({ alan: [-760, -1500, 760, -330], n: 1500, ara: 13, tohum: 27, uygun: (x, z) => (h(x, z) < DENIZ + 3 ? 0 : 0.35 + 0.65 * yumusak(fbm(x / 90, z / 90, 3, 9), 0.3, 0.5)) }).map((p) => ({ m: f.sec(['0/mese', '0/fistik-cami-olgun', '0/servi-olgun']), x: p.x, z: p.z, r: p.a, s: 0.7 + p.u * 0.5, dy: -0.4, lod: 'uzak' })),
    ...serp({ alan: [-1900, -900, -720, 1100], n: 1100, ara: 13, tohum: 5, uygun: (x, z) => (h(x, z) < DENIZ + 2 || Math.hypot(x + 1150, z - 210) < 420 ? 0 : 0.3 + 0.7 * yumusak(fbm(x / 130, z / 130, 3, 9), 0.25, 0.5)) }).map((p) => ({ m: f.sec(['0/mese', '0/fistik-cami-olgun', '0/servi-olgun']), x: p.x, z: p.z, r: p.a, s: 0.9 + p.u * 0.6, dy: -0.4, lod: 'uzak' })),
  ],
  hareketli: [
    ...dizi(KAGNI, (i) => ({ m: '%2/tasima/plaustrum-kereste', ad: 'kagni', x: 0, y: 0, z: 0, yol: ARABA, hiz: 0.7, bas: 24 + i * ARA })), { m: M + 'boyunduruk', ad: 'boyunduruk', x: 40, y: 3, z: 0, gizle: true }, { m: N + 'tas-yigin-b', ad: 'yuk', x: 40, y: 3, z: 0, gizle: true },
    { m: M + 'cark', ad: 'cark', x: v(-2.4)[0], y: VY + 3.05, z: VZ, r: 90 }, { m: M + 'kanca', ad: 'kanca', x: v(6.1)[0], y: 1.76, z: VZ, r: 90 }, { m: M + 'tas-iri', ad: 'vinc-tas', x: v(6.1)[0], y: 1.76, z: VZ, r: 90 }, { m: M + 'ip', ad: 'ip', x: v(6.1)[0], y: 1.76, z: VZ },
    { m: R + 'kizak', ad: 'kizak', x: KIZ[0], z: KIZ[1], r: 0 }, { m: M + 'ip', ad: 'halat', x: KIZ[0] - 0.6, y: 0.6, z: KIZ[1] + 5.4 }, { m: M + 'ip', ad: 'halat', x: KIZ[0] + 0.6, y: 0.6, z: KIZ[1] + 5.4 },
    ...[[[-560, -120], [-600, 160], [-640, 420], 0.2], [[-640, 520], [-560, 240], [-520, -80], 0.6]].map(([a, b, c, t]) => ({ m: '2/kayik-mavna', ad: 'mavna', x: a[0], y: DENIZ, z: a[1], yuz: 1, yol: [a, b, c].map((p) => [...p, DENIZ]), hiz: 1.2, dongu: 'gitgel', bas: t * 600 })),
  ],
  aksesuar: {
    sarik: { m: '#karadan-gemiler/sarik', kemik: 'bas', yer: [0, -0.01, 0] }, bork: { m: '#karadan-gemiler/bork', kemik: 'bas', yer: [0, -0.022, 0.028], olcek: 0.9 }, cekic: { sekil: 'cekic', kemik: 'elSag' }, mala: { sekil: 'mala', kemik: 'elSag' }, kurek: { sekil: 'kurek', kemik: 'elSag' }, kova: { sekil: 'kova', kemik: 'elSag' }, cuval: { sekil: 'cuval', kemik: 'sirt', renk: '#a58d66', olcek: 0.9 }, tas: { sekil: 'taskiri', kemik: 'sirt' }, ferman: { sekil: 'ferman', kemik: 'elSag' }, asa: { sekil: 'asa', kemik: 'elSag' }, kitap: { sekil: 'kitap', kemik: 'elSol' },
  },
  kalabalik: () => [
    // Mimar Sinan, bina emini, kâtip, yanlarında yeniçeriler
    { ad: 'mimar', kim: '4-softa', yerler: [[BEY[0], BEY[1], bak(BEY[0], BEY[1], 40, 14)]], yap: 'is', aksesuar: ['ferman', 'sarik'], renk: '#e6e0ff' }, { ad: 'emin', kim: '3-soylu-erkek', yerler: [[BEY[0] - 0.5, BEY[1] - 1.35, bak(BEY[0], BEY[1], 40, 16)]], yap: 'dur', aksesuar: ['sarik'], oran: 1 },
    { ad: 'katip', kim: '4-alim', yerler: [[BEY[0] + 1.35, BEY[1] - 0.6, 262]], yap: 'dur' }, { ad: 'kalfa', kim: '3-zanaatkar-dukkanci', yerler: [[BEY[0] - 1.75, BEY[1] - 0.2, 70]], yap: 'dur', aksesuar: ['sarik'], oran: 1 }, { ad: 'solak', kim: '3-savunucu-rum-okcu', yerler: [[BEY[0] + 2.7, BEY[1] - 2.1, 268], [BEY[0] + 1.5, BEY[1] - 3.3, 284]], yap: 'dur', aksesuar: ['bork'], oran: 1, renk: '#c79a92' },
    // Sütunu çekenler: iki sıra; arkada kaldıraçla iten, yanda takozcular
    ...[0, 1, 2].map((k) => ({ ad: `ceken${k}`, kim: [['4-kurt-arnavut-tasra', '3-denizci-hamal'], ['3-bostanci-koylu', '4-kurt-arnavut-tasra'], ['3-denizci-hamal', '3-zanaatkar-dukkanci']][k], yerler: dizi(8, (i) => { const j = i * 3 + k, s = j % 2 ? 1 : -1; return [KIZ[0] + s * 1.12, KIZ[1] + 7.0 + Math.floor(j / 2) * 1.12, 180 + s * 6]; }), yap: 'cek', aksesuar: ['bork', 'sarik'], oran: [0.35, 0.7, 0][k], renk: ['#ffffff', '#c9d2b4', '#c3cfd8'][k], tohum: 4 + k })),
    { ad: 'iten', kim: isci2, yerler: [[KIZ[0] - 0.7, KIZ[1] - 6.4, 0], [KIZ[0] + 0.7, KIZ[1] - 6.5, 0], [KIZ[0] - 1.9, KIZ[1] - 2.6, 40], [KIZ[0] + 1.9, KIZ[1] - 1.2, -40]], yap: 'is', aksesuar: ['asa'], tohum: 9 }, { ad: 'kahya', kim: '3-savunucu-rum-okcu', yerler: [[KIZ[0] + 2.5, KIZ[1] + 9.4, 220]], yap: 'alkis', aksesuar: ['bork'], oran: 1 },
    // Vinç: çarkın içinde yürüyen, güvertede yük alanlar
    { ad: 'cark-adam', kim: '4-kurt-arnavut-tasra', yerler: [[v(-2.4)[0], VZ, 90, VY + 1.12]], yap: 'yuru' }, { ad: 'vincci', kim: isci2, yerler: [[...v(0.8, 2.6), 120, VY], [...v(1.6, -2.4), 60, VY], [...v(2.6, 3.0), 160, VY], [26.4, 25.0, 30, VY]], yap: 'cek', aksesuar: ['sarik'], oran: 0.6 }, { ad: 'yukleyen', kim: isci, yerler: [[37.6, 23.6, 230], [38.4, 20.4, 300], [35.9, 24.0, 150]], yap: 'egil', aksesuar: ['sarik'], oran: 0.6, tohum: 3 },
    // Taşçılar
    { ad: 'yontucu', kim: '2-yontucu', yerler: [[60.6, 22.6, 130], [62.5, 21.1, 300], [57.6, 16.9, 100], [59.5, 15.2, 320], [56.8, 21.9, 60], [64.6, 11.8, 220], [66.8, 7.8, 230], [61.1, 33.2, 260], [59.9, 13.4, 250], [64.4, -7.2, 290], [66.0, 38.8, 230]], yap: 'vur' }, { ad: 'yontucu2', kim: isci, yerler: [[60.5, 17.5, 60], [64.4, 17.6, 260], [57.4, 34.0, 110], [58.9, 39.6, 300], [65.6, 36.4, 250], [59.6, 7.8, 200], [63.0, 9.8, 60], [62.6, -9.8, 40], [66.2, 43.2, 200]], yap: 'vur', aksesuar: ['cekic', 'sarik', 'cekic'], tohum: 7 },
    { ad: 'harcci', kim: isci, yerler: [[58.0, 37.0, 80], [60.8, 36.6, 300], [59.8, 39.4, 190], [40.0, -17.8, 60], [42.8, -15.4, 220]], yap: 'egil', aksesuar: ['kurek'], tohum: 13 },
    // Cephe iskelelerinde duvarcılar
    { ad: 'iskeleci', kim: isci2, yerler: [[33.95, -18.4, 270, 18.6], [33.95, -23.0, 262, 18.6], [33.95, -27.4, 275, 16.6], [33.95, -20.6, 270, 14.6], [34.15, -12.6, 270, 24.4], [34.15, -14.8, 280, 22.4], [34.15, 14.6, 270, 24.4], [34.15, 12.6, 262, 20.4], [29.65, -6.4, 270, 19.4], [29.65, 5.2, 270, 19.4], [29.65, -0.6, 262, 17.4], [16.3, 6.0, 270, 34.2], [16.3, -3.4, 265, 32.2]], yap: 'vur', aksesuar: ['mala', 'cekic', 'sarik'], tohum: 5 },
    // Kubbede tuğla örenler ve kalıpçılar
    { ad: 'kubbeci', kim: isci2, yerler: [96, 78, 62, 45, 28, 108, 124, 141, 10, 350].map((a) => kasnak(a)), yap: 'vur', aksesuar: ['mala', 'sarik'], tohum: 15 }, { ad: 'kubbeci2', kim: isci, yerler: [87, 53, 36, 115, 70].map((a, i) => kasnak(a, 16.7, i % 2 ? 38.4 : 41.0)), yap: 'egil', aksesuar: ['sarik'], oran: 0.6, tohum: 16 }, { ad: 'kalipci', kim: isci2, yerler: [[3.4, 2.2, 120, 50.2], [1.2, 4.6, 40, 50.2], [5.4, -2.0, 90, 50.2], [7.6, 4.6, 70, 47.6], [4.2, 8.0, 30, 47.6]], yap: 'vur', aksesuar: ['cekic'], tohum: 17 },
    // Minarede
    { ad: 'minareci', kim: isci, yerler: [[39.0, 32.4, 270, 34.0], [35.4, 37.7, 180, 34.0], [39.0, 34.8, 262, 32.0], [33.0, 37.7, 185, 30.0]], yap: 'vur', aksesuar: ['mala', 'cekic'], tohum: 18 },
    // Taş, tuğla, harç, su taşıyanlar
    { ad: 'tasiyici', kim: tasiyan, n: 14, yol: [[56.0, 31.6], [51.2, 37.4], [46.2, 37.4], [45.2, 29.8], [39.2, 25.6]], hiz: 0.75, yay: 0.5, dongu: 'gitgel', sira: 1, aralik: 3.4, tohum: 19 }, { ad: 'tasiyici2', kim: ['4-hamal-yuklu', '2-harc-tasiyan', '3-sarnic-sucu'], n: 9, yol: [[61.2, 43.6], [54, 46], [44.6, 50.6], [40, 58.6], [24, 60]], hiz: 0.75, yay: 0.4, dongu: 'gitgel', sira: 1, aralik: 5.2, tohum: 23 }, { ad: 'tasiyici3', kim: tasiyan, n: 9, yol: [[44.6, -11], [45.5, -2], [45.6, 8], [44.0, 11.4], [39.0, 16.6]], hiz: 0.7, yay: 0.3, dongu: 'gitgel', sira: 1, aralik: 4.2, tohum: 29 },
    { ad: 'avluda', kim: isci2, yerler: [[27.6, 44.4, 200], [24.6, 46.6, 120], [26.0, 55.0, 300], [18, 50, 90], [21, 64, 220], [12, 56, 40]], yap: 'is', aksesuar: ['sarik', 'asa'], tohum: 31 },
    { ad: 'okuzler', kim: '0-okuz', n: 2 * KAGNI, yol: ARABA, sira: 2, yay: 1.06, aralik: ARA, bas: 24 + 2.35, hiz: 0.7, dongu: 'sar' }, { ad: 'yularci', kim: ['4-kurt-arnavut-tasra', '3-bostanci-koylu'], n: KAGNI, yol: ARABA, sira: 1, aralik: ARA, bas: 24 + 4.5, hiz: 0.7, dongu: 'sar', aksesuar: ['asa'] },
  ],
  hava: [
    { tur: 'toz', kutu: [40, 0.3, -10, 70, 10, 50], n: 420, renk: '#e8d8b8' }, { tur: 'kus', yer: [10, 58, 30], r: 60, n: 16 },
    { tur: 'duman', ad: 'ates', yerler: [P(89.5, -20.6, 0.4)], n: 14, boyut: [0.4, 5], omur: 11, hiz: 1.1, yogun: 0.22, renk: '#b1aba0', ruzgar: [-0.5, 0, 0.7] },
    { tur: 'duman', ad: 'taş tozu', yerler: [P(59.6, 18, 0.8), P(61.4, 21.6, 0.8)], n: 10, boyut: [0.3, 2.4], omur: 5, hiz: 0.3, yogun: 0.12, renk: '#e6ddca', ruzgar: [-0.3, 0, 0.5] },
  ],
  bilgi: [
    { baslik: 'Kimler çalıştı?', metin: 'Defterleri kalan son beş buçuk yılda iki milyon altı yüz binden çok iş günü harcandı. Bunun yaklaşık yüzde 55’i ücretli işçilerin, yüzde 40’a yakını acemi oğlanlarının, yüzde 5’ten biraz fazlası da padişahın forsalarınındı.', yer: [53.2, 1.9, 17], duzey: 'belgeli', kaynak: [S.barkan, S.sezer], menzil: 16 },
    { baslik: 'Hafta sonu hesabı', metin: 'Ücretler ve nafakalar her haftanın sonunda deftere işlendi. Son beş yıl yedi buçuk ayın defterleri neredeyse eksiksiz günümüze ulaştı.', yer: [BEY[0] + 2.2, 1.9, BEY[1] + 0.8], duzey: 'belgeli', kaynak: [S.barkan, S.sezer], menzil: 13 },
    { baslik: 'Sütunların yolculuğu', metin: 'Caminin dört büyük sütunundan birinin İstanbul’da Kıztaşı yakınından, adam gövdesi kalınlığında halatlarla indirilip taşındığı anlatılır. Kızakta çekilen bu sütun ise avlu içindir; çekiliş biçimi ve yeri temsilîdir.', yer: [KIZ[0] + 2.4, 2.4, KIZ[1] - 1], duzey: 'temsili', kaynak: [S.tez, S.sezer], menzil: 14 },
    { baslik: 'Büyük kubbe', metin: 'Kubbe kapanıp içine ayet yazıldığında iskele hâlâ içerideydi. Sinan’ı çekemeyenler padişaha bunu kusurların saklandığına, kubbenin duracağının şüpheli olduğuna işaret diye anlattı. Buradaki ahşap kalıp ve iskele temsilîdir.', yer: [42.4, 2.2, 28], duzey: 'temsili', kaynak: [S.tez, S.sezer], menzil: 14 },
    { baslik: 'Ustaların adı', metin: 'Defterlerde 3.523 ustanın adı geçer: yüzde 51’i Hristiyan, yüzde 49’u Müslümandır. Taşçı, duvarcı, marangoz, demirci, kurşuncu, camcı ve nakkaşların çoğu ücretli çalışıyordu.', yer: [62.2, 2.1, 23.6], duzey: 'belgeli', kaynak: [S.barkan, S.sezer], menzil: 15 },
  ],
  gez: { baslangic: [68.6, 31.5, 255, 0], alan: [36, -30, 92, 72], adim: 0.3 },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.8 },
  cekim: {
    'suleymaniye-santiye': { yol: [{ p: [88, 8, 45], b: [28, 13, 14], a: 47 }, { p: [75, 3.7, 35], b: [20, 13.9, 17], a: 51 }, { p: [66, 11.5, 36], b: [18, 26, 9], a: 51 }, { p: [58, 33, 56], b: [2, 35, 4], a: 50 }], sure: 44, gelis: 7, dar: [{ p: [88, 8, 45], b: [30, 16, 12], a: 56 }, { p: [75, 3.7, 35], b: [28, 14.5, 12], a: 60 }, { p: [66, 11.5, 36], b: [16, 27, 4], a: 60 }, { p: [58, 33, 56], b: [2, 36, 2], a: 58 }] },
  },
  ses: { cekic: 0.7, kalabalik: 0.4, ruzgar: 0.3, kus: 0.2, marti: 0.15 },
  belge: { ozet: 'Kimlerin, kaç gün, hangi ücretle çalıştığı masraf defterlerinden bilinir. Yapının ölçüleri bugünkü camiden alındı; hangi bölümün hangi ay ne kadar yükseldiği temsilîdir.', duzey: 'belgeli', kaynaklar: [S.barkan, S.sezer, S.tez, { ad: 'Gülru Necipoğlu, The Age of Sinan, 2005' }], temsili: ['Gövdenin, kubbenin, minarelerin ve avlunun yarım hâli', 'İskeleler, kubbe kalıbı ve çarklı vinç', 'Şantiyenin yerleşimi, taş ve kereste yığınları', 'Çekilen sütun ve çekiliş biçimi', 'Kişiler ve giysiler', 'Çevredeki evler ve ağaçlar'] },
  ozel: 'suleymaniye-santiye',
};
