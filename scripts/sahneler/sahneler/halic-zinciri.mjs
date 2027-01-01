// Haliç'in ağzı, Nisan 1453. Orijin: şehir yakasında Kentenarion kulesinin dibi. −Z zincir boyunca Galata (pusula 318°),
// −X Haliç'in içi, +X Boğaz ağzı. Yatay ölçü 0,74: iki uç arası 755 m yerine 560 m (Genç'in 550–600 m tahmini).
import { rastgele, fbm, yumusak, dizi, serp, kar, icinde, cizgiye, arazi } from '../ortak.mjs';
const uz = (x, z, c) => cizgiye(x, z, c).d;
const OLC = 0.74, ham = arazi(41.017042, 28.983727, 318), f = rastgele(1453), DER = 180 / Math.PI;
// Şehrin kıyı suru (kıyı çizgisi walls.geojson'dan sadeleşti): [x, z] noktaları, deniz solda kalacak yönde
const SOL = [[-64, 0], [-110.5, -12], [-157, -22], [-190, -57], [-224, -91], [-306, -157], [-378, -218], [-503, -278], [-526, -350], [-494, -445], [-513, -490], [-607, -578], [-604, -629], [-575, -679], [-700, -786], [-746, -900], [-730, -1045], [-732, -1190]];
const SAG = [[64, 0], [103.3, 27.5], [134, 64], [150.6, 109], [146, 157], [117, 222], [98, 250], [52, 306], [30, 350], [0, 388], [-28, 427], [-57, 494], [-142, 570], [-256, 647], [-342, 698], [-480, 778]];
const KIYI = [...[...SOL].reverse(), ...SAG];
const GAL = [[-263, -826], [-190, -748], [-92, -662], [-50, -622], [40, -622], [162, -638], [303, -655], [379, -655]]; // Galata kıyı suru
const GALIC = [[-263, -826], [-190, -748], [-92, -664], [-50, -626], [40, -626], [162, -642], [303, -659], [376, -659], [350, -752], [343, -814], [121, -821], [66, -880], [42, -963], [35, -1086], [28, -1112], [-90, -1183], [-250, -1168], [-275, -1146], [-266, -1024], [-281, -930]];
const h = (x, z) => {
  let y = ham(x / OLC, z / OLC); const d = uz(x, z, KIYI), ic = icinde(x, z, [...KIYI, [-1500, 1500], [-1500, -1190]]);
  if (Math.hypot(x, z) < 900 && z > -1100) {
    if (!ic) { if (d < 60) y = Math.min(y, kar(-3.2, -6, yumusak(d, 12, 60))); }       // sur önü: rıhtım denize oturur
    else y = kar(d < 3 ? -3.2 : 0.9, Math.max(1, y), yumusak(d, 9, 70));
  }
  if (z < -540) { const g = uz(x, z, GAL); if (g < 46 && z > -900 && x > -290 && x < 400) y = icinde(x, z, GALIC) ? Math.max(1.4, y) : Math.min(y, g > 13 ? -3 : -1.4); }
  return y;
};
/** Bir çizgiyi sur modülleriyle kaplar; ön yüz denize bakar */
const surla = (c, m, en, ek = {}) => c.slice(1).flatMap((b, i) => { const a = c[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / en)), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; return dizi(n, (k) => ({ m, x: a[0] + ux * L * ((k + 0.5) / n), z: a[1] + uz * L * ((k + 0.5) / n), r: Math.atan2(ux, uz) * DER + 90, sx: L / n / en, ...ek })); });

// ---- gemiler. Liman (zincirin ardında, başları zincire): r 90 = +X
const T = '#halic-zinciri/';
const LIMAN = [['karaka-demir', -30, -66, 93], ['venedik-demir', -35, -106, 88], ['karaka-demir', -31, -150, 95], ['nave-demir', -27, -190, 88]];
// 20 Nisan: dört yardım gemisi yan yana sıkışmış; u zincire doğru, v ona dik
const U = [-0.86, -0.51], Vv = [0.51, -0.86], C = [86, -62], RU = Math.atan2(U[0], U[1]) * DER;
const yer = (u, v, dr = 0) => [C[0] + U[0] * u + Vv[0] * v, C[1] + U[1] * u + Vv[1] * v, RU + dr];
const BUYUK = [['karaka-seyir', ...yer(10, 3, -2)], ['karaka-seyir', ...yer(-6, -12.5, 4)], ['nave-seyir', ...yer(-9, 17, -5)], ['nave-seyir', ...yer(-36, 1, 3)]];
const KAD = [['kadirga-kurek', ...yer(45, -5, -174)], ['kadirga-kurek', ...yer(20, 36, 112)], ['kadirga-kurek', ...yer(-37, -29, -52)], ['kadirga-kurek', ...yer(-66, 8, -6)]];
const FUS = [['fusta-kurek', ...yer(17, -31, -100)], ['fusta-kurek', ...yer(-3, -32, -84)], ['fusta-kurek', ...yer(37, -28, -130)], ['fusta-kurek', ...yer(-19, -43, -88)], ['fusta-kurek', ...yer(52, 16, 152)], ['fusta-kurek', ...yer(-58, -33, -48)]];
const UZAK = [['fusta-kurek', 172, -92, 262], ['fusta-kurek', 196, -58, 268], ['kadirga-kurek', 214, -112, 258]];
const gemi = (L, on, lod, ek = {}) => L.map(([m, x, z, r], i) => ({ m: T + m, ad: `${on}${i}`, x, y: 0, z, r, yuz: 1, lod, ...ek }));
const KUREK = { fusta: { en: 2.0, sn: 2.5, aci: 21, kalk: 0.15 }, kadirga: { en: 2.95, sn: 2.9, aci: 20, kalk: 0.14 } };
/** Mürettebat: gemi eksenlerinde [x, y, z, yön] → dünya. Ad: mur|<gemi>|<rol>; olay betiği her karede gemiye bağlar. */
const mur = (L, on, i, rol, kim, yerler, ek = {}) => { const [, gx, gz, gr] = L[i], a = gr / DER, c = Math.cos(a), s = Math.sin(a); return { ad: `mur|${on}${i}|${rol}`, kim, yerler: yerler.map(([x, y, z, r = 0]) => [gx + c * x + s * z, gz - s * x + c * z, gr + r, y]), ...ek }; };
const cift = (n, z0, ara, x, y, r = 180) => dizi(n, (i) => [[-x, y, z0 + i * ara, r], [x, y, z0 + i * ara, r]]).flat();
const LATIN = ['3-savunucu-ceneviz-zirhli', '3-savunucu-venedikli', '3-savunucu-ceneviz-arbaletci', '3-denizci-hamal'], OK = ['3-savunucu-ceneviz-arbaletci', '3-savunucu-rum-okcu'], OSM = ['!3-kisi-kaftan', '!3-kisi-koylu'];
const buyukMur = (L, on, i, ek) => { const k = L[i][0][0] === 'k'; return k ? [
  mur(L, on, i, 'ok', OK, [[-2.4, 6.0, 9, -70], [2.4, 6.0, 8.2, 75], [-1.6, 6.35, 12.4, -30], [1.5, 6.35, 12.6, 25], [-2.9, 6.35, -5, -88], [2.9, 6.35, -5.4, 92], [-2.7, 6.6, -9, -100], [2.7, 6.6, -9.4, 100], [0.4, 6.9, -11.7, 170]], { yap: 'nisan', aksesuar: ['yay'], oran: 1, ...ek }),
  mur(L, on, i, 'er', LATIN, [[-3.1, 1.4, 3.4, -85], [3.1, 1.4, 2.2, 88], [-3.2, 1.4, -1.6, -92], [3.2, 1.4, -2.8, 95], [-1.2, 1.4, 1, 20], [1.4, 1.4, 4.2, 60], [0.9, 6.45, -6.2, 60], [-1.0, 6.05, 9.8, -20]], { yap: 'dovus', aksesuar: ['mizrak', 'kilic', 'balta', 'kargi'], oran: 0.95, ...ek })] : [
  mur(L, on, i, 'ok', OK, [[-1.7, 3.75, 8, -60], [1.7, 3.75, 7.4, 70], [-2.0, 3.95, -4.2, -88], [2.0, 3.95, -5, 92], [0.4, 4.4, -8.2, 175]], { yap: 'nisan', aksesuar: ['yay'], oran: 1, ...ek }),
  mur(L, on, i, 'er', LATIN, [[-2.6, 1.1, 2.4, -88], [2.6, 1.1, 1.4, 90], [-2.6, 1.1, -1.4, -80], [2.6, 1.1, 4.2, 80], [0.6, 3.95, -6.4, 90]], { yap: 'dovus', aksesuar: ['mizrak', 'kilic', 'balta', 'kargi'], oran: 0.95, ...ek })]; };
const kadMur = (L, on, i, ek) => [
  mur(L, on, i, 'kur', '1-kurekci', cift(9, -9.4, 1.95, 1.75, 0.9), { yap: 'kurek', aksesuar: ['kavuk'], oran: 0.8, renk: '#c9b79c', ...ek }),
  mur(L, on, i, 'ok', OSM, [[-0.9, 1.35, 11.4, -14], [0.9, 1.35, 11, 12], [0, 1.5, 9.4, 4], [-0.2, 1.5, 6.6, 8], [0.1, 1.5, -4, -30]], { yap: 'nisan', aksesuar: ['yay'], oran: 1, renk: '#d2a58c', ...ek }),
  mur(L, on, i, 'er', OSM, [[0, 1.8, 13.2, 0], [0.1, 1.5, 3.8, 0], [-0.1, 1.5, 0.2, 5], [0, 1.5, -11.2, 0]], { yap: 'dovus', aksesuar: ['pala', 'mizrak', 'pala-kalkan'], renk: '#a9b7c4', ...ek })];
const fusMur = (L, on, i, ek, tam = true) => [
  mur(L, on, i, 'kur', '1-kurekci', cift(tam ? 7 : 5, -5.6, tam ? 1.75 : 2.4, 0.82, 0.62), { yap: 'kurek', aksesuar: ['kavuk'], oran: 0.8, renk: '#cdbba2', ...ek }),
  mur(L, on, i, 'ok', OSM, [[-0.4, 1.12, 8.1, -8], [0.45, 1.12, 7.4, 10], [0, 1.2, 5.6, 0]], { yap: 'nisan', aksesuar: ['yay'], oran: 1, renk: ['#d2a58c', '#c3c39a', '#c9a0a0'][i % 3], ...ek }),
  mur(L, on, i, 'er', OSM, [[0, 1.2, 9.2, 0], [0, 1.2, 2.4, 0], [0, 1.45, -8.8, 0]], { yap: 'alkis', aksesuar: ['pala', 'sancak'], oran: 0.8, renk: '#b6b3c0', ...ek })];
const G = { gizle: true };

export default {
  id: 'halic-zinciri', ad: 'Haliç’in ağzındaki zincir', tarih: 'Nisan 1453', odak: [16, -10], yaricap: 74, yakinMenzil: 92, ortaMenzil: 270,
  gok: { hdr: 'gunduz', gunes: { az: 292, yuk: 31, guc: 8.4, renk: '#ffe0b4' }, siddet: 0.95, sis: { renk: '#c3cfd9', uzak: 3300, tavan: 320 }, pozlama: 0.6 },
  zemin: { kare: [-72, -14, 72, 26], adim: 2, uzak: 2600, buyume: 1.062, h, kat: ['yamac', 'moloz', 'kiyi', 'ot'], olcek: [9, 7, 3, 5],
    agirlik: (x, z, y) => { const n = fbm(x / 60, z / 60, 4, 4), b = fbm(x / 190, z / 190, 3, 12); return [0.8 * yumusak(y, 1.2, 3.4), 0.12 + 1.0 * yumusak(n, 0.46, 0.66) * yumusak(y, 1.6, 4), 2.4 * (1 - yumusak(y, 0.9, 2.3)), 1.2 * yumusak(b, 0.46, 0.6) * yumusak(y, 5, 16)]; } },
  deniz: { y: 0, dalga: 0.15, yon: 118, renk: '#0c3038', sig: '#3a7772', berrak: 0.42 },
  yapilar: () => [
    { m: T + 'kentenarion', x: 0, y: 0, z: 0, r: 180 }, 
    ...[-40, 40].map((x) => ({ m: '3/deniz-surlari/halic', x, y: 0, z: 0, r: 180, modul: false })),
    ...surla(SOL, '3/deniz-surlari/halic', 48, { y: -0.03 }), ...surla(SAG, '3/deniz-surlari/halic', 48, { y: -0.03 }),
    ...[[66, -5, 20], [70, -1, 80], [67, -9.5, 200]].map(([x, z, r]) => ({ m: '0/kaya-iri', x, y: 0.2, z, r, s: 1.5 })),
    // Galata: kıyı suru, Kastellion (zincirin öbür ucu), kule, kara suru ve yamaçtaki evler
    { m: '3/galata-surlari/kastellion', x: -8, y: 0, z: -590, r: 0 }, { m: '3/galata-kulesi', x: 30, z: -923, dy: -1, r: 0 },
    ...surla([...GAL].reverse(), '3/galata-surlari/kiyi', 44, { y: 0 }).map((o) => ({ ...o, r: o.r })),
    ...surla([[376, -659], [350, -752], [343, -814]], '3/galata-surlari/perde', 44, { dy: -2 }), ...surla([[-281, -930], [-263, -826]], '3/galata-surlari/perde', 44, { dy: -2 }), ...surla([[28, -1112], [35, -1086], [42, -963], [30, -935]], '3/galata-surlari/perde', 44, { dy: -2 }),
    { m: '3/arap-camii', x: -150, z: -800, r: 40, dy: -1 }, { m: '3/galata-palazzo-comunale', x: 8, z: -820, r: 0, dy: -1 },
    ...serp({ alan: [-280, -1180, 372, -650], n: 430, ara: 15.5, tohum: 8, uygun: (x, z) => (icinde(x, z, GALIC) && Math.hypot(x - 30, z + 923) > 20 && Math.hypot(x + 150, z + 800) > 34 && Math.hypot(x - 8, z + 820) > 24 && uz(x, z, GAL) > 12 ? 1 : 0) }).map((p) => ({ m: ['3/galata-ceneviz-evi/badanali', '3/galata-ceneviz-evi/dar', '3/galata-ceneviz-evi/konsollu', '3/ev7-galata-sivali'][Math.floor(p.u * 4)], x: p.x, z: p.z, r: (p.v - 0.5) * 50 + (p.x < -60 ? -35 : 0), s: 0.95 + p.a / 2400, dy: -1.6, lod: 'uzak' })),
    // Şehir yakası: Haliç sırtındaki evler (surların ardında)
    ...serp({ alan: [-1050, -1000, -90, 260], n: 230, ara: 21, tohum: 4, uygun: (x, z) => (icinde(x, z, [...KIYI, [-1500, 1500], [-1500, -1190]]) && uz(x, z, KIYI) > 26 ? 0.75 : 0) }).map((p) => ({ m: ['3/ev-iki-katli-gurfeli/balkonlu', '3/ev-uzun-besik-catili/konak', '3/ev7-kule-ev', '3/ev-tek-katli-yigma/avlulu'][Math.floor(p.u * 4)], x: p.x, z: p.z, r: 180 + (p.v - 0.5) * 90, dy: -0.9, lod: 'uzak' })),
    // Zincirin ardında bekleyen öbür gemiler
    ...[['nave-demir', -30, -232, 91], ['karaka-demir', -33, -276, 86], ['nave-demir', -29, -316, 94], ['karaka-demir', -32, -360, 90], ['nave-demir', -28, -402, 87], ['venedik-demir', -34, -446, 92], ['karaka-demir', -92, -128, 70], ['nave-demir', -118, -176, 100], ['venedik-demir', -102, -232, 84], ['nave-demir', -150, -262, 60], ['karaka-demir', -124, -318, 96], ['nave-demir', -178, -352, 78], ['nave-demir', -96, -392, 88], ['karaka-demir', -210, -300, 110], ['nave-demir', -160, -440, 95]].map(([m, x, z, r]) => ({ m: T + m, x, y: 0, z, r, lod: z > -330 && x > -100 ? 'yakin' : 'orta', modul: false })),
  ],
  esya: () => [
    { m: T + 'zincir-rihtim', x: 0, y: 0, z: 0, r: 180, gecilir: true }, { m: T + 'zincir-yigin', x: -10.4, y: 1, z: -6.9, r: 172 },
    ...dizi(187, (i) => ({ m: `${T}zincir-${i % 2 ? 'b' : 'a'}`, x: 0, y: -3.2, z: -12.6 - i * 3, r: 180, lod: i < 13 ? 'yakin' : i < 52 ? 'orta' : 'uzak' })),
    // Rıhtım, batı yarısı: demirci köşesi, kazan başı, erzak, siperler
    { m: '!3-demirci-orsu', x: -8.0, y: 1, z: -7.6, r: 40 }, { m: '!3-demirci-ocagi', x: -12.4, y: 1, z: -1.4, r: 180 }, { m: '!3-koruk', x: -15.2, y: 1, z: -1.6, r: 90 }, { m: '@3-kazan', x: -23.2, y: 1, z: -4.4, r: 20 },
    ...[[-24.9, -4.9, 70], [-22.2, -3.1, 160], [-14.2, -2.6, 20]].map(([x, z, r]) => ({ m: '@3-odun-demeti', x, y: 1, z, r })),
    ...[[-18.6, -1.2, 4], [-28.9, -1.1, -6], [-31.0, -1.2, 8], [15.4, -1.2, 2], [22.6, -1.1, -5], [30.8, -1.3, 7], [-47.6, -1.2, 3], [48.2, -1.2, -4], [15.1, -7.3, 78]].map(([x, z, r]) => ({ m: '!3-fici-cifti', x, y: 1, z, r })),
    ...[[-34.0, -2.0, 6], [18.6, -2.0, 184], [-50.4, -2.1, 175], [52.6, -2.0, 3]].map(([x, z, r]) => ({ m: '!3-sandik-yigini', x, y: 1, z, r })),
    ...[[-26.2, -1.0], [-25.4, -0.8], [-25.9, -1.8], [-24.7, -1.3], [-21.0, -0.9], [21.0, -0.9], [20.4, -1.5], [24.8, -1.0], [25.6, -0.8], [25.3, -1.7], [33.2, -1.0], [33.9, -1.6], [-45.4, -1.0], [46.0, -1.1]].map(([x, z], i) => ({ m: '0/cuval-dolu', x, y: 1, z, r: i * 67, s: 0.92 + (i % 3) * 0.06 })),
    ...[-16.9, -17.8, -18.7, -19.7, 20.9, 21.8, 22.8, 23.7, 33.4, 34.3].map((x, i) => ({ m: '@3-hasir-kalkan', x, y: 1, z: -9.72, r: 178 + (i % 3) * 3 })),
    ...[[-28.4, -9.3, 1], [-33.4, -9.2, -2], [27.6, -9.3, 1], [49, -9.2, 2]].map(([x, z, r]) => ({ m: '3/kusatma-kulesi-ve-siper/sepet-siper', x, y: 1, z, r: 180 + r })),
    ...[[12.6, -8.6, 176], [31, -8.7, 184], [-38, -8.7, 178]].map(([x, z, r]) => ({ m: '3/top-orban/cemberli', x, y: 1, z, r })), ...[[10.7, -7.1, 30], [32.9, -7.3, 110], [-36.2, -7.2, 70]].map(([x, z, r]) => ({ m: '3/top-orban/gulle-yigini', x, y: 1, z, r, s: 0.36 })),
    { m: '!3-araba-sandikli', x: 28.2, y: 1, z: -3.0, r: 94 }, { m: '!3-araba-sandikli', x: -41.6, y: 1, z: -7.4, r: 268 }, { m: '@3-capa', x: 7.2, y: 1, z: -8.4, r: 30 }, { m: '@3-capa', x: -26.4, y: 1, z: -7.6, r: 110 },
    ...[[-60.6, -8.4, 90], [-60.8, -4.4, 90], [-60.7, -1.2, 90], [60.6, -8.4, 270], [60.8, -4.4, 270], [60.7, -1.2, 270]].map(([x, z, r]) => ({ m: '3/kusatma-kulesi-ve-siper/savunucu-citi', x, y: 1, z, r })),
    ...dizi(17, (i) => ({ m: '0/ot-kenar', x: [-57, -52, -46, -36, -31, -26, -20, -14, -8.5, 8.4, 13, 19, 25, 31, 36, 47, 54][i], y: 0.98, z: -0.28, r: (i % 2) * 180, s: 0.7 + 0.1 * (i % 4) })),
  ],
  agac: () => [
    ...serp({ alan: [-900, -2300, 1500, -560], n: 1100, ara: 15, tohum: 21, uygun: (x, z) => (icinde(x, z, GALIC) || ham(x / OLC, z / OLC) < 4 || Math.hypot(x, z) > 2300 ? 0 : yumusak(fbm(x / 120, z / 120, 3, 7), 0.4, 0.6)) }).map((p) => ({ m: f.sec(['0/mese', '0/mese', '0/fistik-cami-olgun', '0/cinar-olgun', '0/servi-olgun']), x: p.x, z: p.z, r: p.a, s: 0.55 + p.u * 0.5, dy: -0.6, lod: 'uzak' })),
    ...serp({ alan: [-270, -1160, 365, -680], n: 150, ara: 17, tohum: 5, uygun: (x, z) => (icinde(x, z, GALIC) && uz(x, z, GAL) > 26 ? 1 : 0) }).map((p) => ({ m: f.sec(['0/servi-olgun', '0/fistik-cami-olgun', '0/zeytin']), x: p.x, z: p.z, r: p.a, s: 0.55 + p.u * 0.35, dy: -0.8, lod: 'uzak' })),
    ...serp({ alan: [-1100, -1050, 40, 500], n: 520, ara: 15, tohum: 11, uygun: (x, z) => (icinde(x, z, [...KIYI, [-1500, 1500], [-1500, -1190]]) && uz(x, z, KIYI) > 22 ? 0.35 + 0.65 * yumusak(fbm(x / 90, z / 90, 3, 9), 0.42, 0.6) : 0) }).map((p) => ({ m: f.sec(['0/servi-olgun', '0/fistik-cami-olgun', '0/zeytin', '0/mese']), x: p.x, z: p.z, r: p.a, s: 0.55 + p.u * 0.45, dy: -0.6, lod: 'uzak' })),
  ],
  hareketli: () => [
    ...gemi(LIMAN, 'lm', 'yakin'), ...gemi(BUYUK, 'svb', 'yakin', G),
    ...gemi(KAD, 'svk', 'yakin', { ...G, kurek: KUREK.kadirga }), ...gemi(FUS, 'svf', 'yakin', { ...G, kurek: KUREK.fusta }), ...UZAK.map((g, i) => gemi([g], 'x', 'orta', { ...G, ad: `svu${i}`, kurek: KUREK[g[0].split('-')[0]] })[0]),
    { m: '@3-liman-kayigi', ad: 'kk0', x: -1.5, y: -0.01, z: -26, r: 174, yuz: 1 }, ...[[9, -70, 20], [-22, -12.1, 91], [25.4, -12.1, 268], [-44, -12.2, 88]].map(([x, z, r], i) => ({ m: '@3-liman-kayigi', ad: `kk${i + 1}`, x, y: -0.01, z, r, yuz: 1 })),
  ],
  aksesuar: { mizrak: { sekil: 'mizrak', kemik: 'elSag' }, kargi: { sekil: 'uzun-mizrak', kemik: 'elSag' }, kilic: { sekil: 'kilic', kemik: 'elSag' }, balta: { sekil: 'balta', kemik: 'elSag' }, pala: { sekil: 'pala', kemik: 'elSag' }, 'pala-kalkan': { sekil: 'kalkan', kemik: 'elSol', renk: '#7a2f26' }, yay: { sekil: 'yay', kemik: 'elSol' }, kavuk: { sekil: 'kavuk', kemik: 'bas', renk: '#e4dcc8' }, sancak: { sekil: 'sancak', kemik: 'elSag', renk: '#a02a20' }, cekic: { sekil: 'cekic', kemik: 'elSag' }, cuval: { sekil: 'cuval', kemik: 'sirt', renk: '#9a8258', olcek: 0.85 }, kanca: { sekil: 'sopa', kemik: 'elSag', olcek: 1.6 }, 'kalkan-ayak': { sekil: 'uzun-kalkan', kemik: 'elSol', renk: '#8a2f28' } },
  kalabalik: () => [
    // Rıhtım: zincir ustaları, nöbetçiler, yük taşıyanlar
    { ad: 'demirci', kim: '3-zanaatkar-dukkanci', yerler: [[-8.62, -7.12, 128, 1]], yap: 'vur', aksesuar: ['cekic'] },
    { ad: 'usta', kim: ['3-denizci-hamal', '3-zanaatkar-dukkanci'], yerler: [[-7.3, -8.15, 306, 1], [-12.3, -8.0, 62, 1], [-10.5, -5.0, 178, 1], [-12.7, -3.1, 8, 1]], yap: 'egil', renk: '#d8c7a8' },
    { ad: 'ceken', kim: '3-denizci-hamal', yerler: [[-14.5, -7.25, 93, 1], [-15.5, -7.1, 91, 1]], yap: 'cek' },
    { ad: 'kazan', kim: '3-halk-kadin', yerler: [[-23.3, -5.35, 4, 1], [20.3, -4.7, 30, 1]], yap: 'egil' }, { ad: 'su', kim: '3-halk-kadin', yerler: [[-20.7, -3.9, 262, 1], [21.7, -4.3, 250, 1], [-31.5, -4.0, 200, 1]], yap: 'dur', renk: '#b98f86' },
    { ad: 'yemek', kim: ['3-savunucu-venedikli', '3-savunucu-rum-piyade', '3-savunucu-ceneviz-arbaletci', '3-denizci-hamal'], yerler: [[-24.6, -3.7, 118, 1], [-24.1, -2.9, 150, 1], [-22.1, -5.7, 320, 1], [21.0, -5.6, 350, 1], [22.6, -5.2, 300, 1], [19.2, -4.0, 80, 1], [-32.4, -4.6, 60, 1], [44.4, -7.1, 210, 1], [45.3, -7.9, 300, 1], [-48.6, -5.2, 100, 1], [-47.6, -5.5, 280, 1]], yap: 'dur' },
    { ad: 'nobet', kim: ['3-savunucu-ceneviz-zirhli', '3-savunucu-rum-piyade', '3-savunucu-venedikli'], yerler: [[2.6, -9.0, 168, 1], [5.8, -8.6, 150, 1], [-4.4, -7.0, 184, 1], [18.6, -9.1, 140, 1], [-17.4, -8.9, 176, 1], [-19.2, -8.9, 190, 1], [-27.6, -8.3, 178, 1], [21.4, -8.9, 165, 1], [23.4, -8.8, 150, 1], [33.9, -8.9, 172, 1], [-56.8, -6.4, 262, 1], [56.9, -6.2, 96, 1]], yap: 'dur', aksesuar: ['mizrak', 'kargi'], oran: 0.8 },
    { ad: 'nobet-ok', kim: OK, yerler: [[3.7, -8.3, 185, 1], [26.6, -8.3, 176, 1], [28.7, -8.2, 188, 1], [-29.4, -8.3, 184, 1], [-32.6, -8.2, 172, 1], [48.4, -8.1, 178, 1]], yap: 'dur' },
    { ad: 'topcu', kim: ['3-denizci-hamal', '3-savunucu-venedikli'], yerler: [[13.7, -7.7, 200, 1], [11.6, -7.0, 160, 1], [30.0, -7.5, 170, 1], [-37.0, -7.5, 200, 1]], yap: 'egil' },
    ...[[[-54, -6.0, 1], [-37, -5.2, 1], [-20, -6.8, 1], [-16.6, -4.6, 1], [-8.6, -4.5, 1], [-3.4, -8.0, 1]], [[3.2, -7.4, 1], [9, -5.0, 1], [24, -6.6, 1], [37, -6.6, 1], [54, -6.0, 1]]].map((yol, i) => ({ ad: `tasiyan${i}`, kim: ['3-denizci-hamal', '3-zanaatkar-dukkanci'], n: 4, yol, dongu: 'gitgel', hiz: 1.0, yay: 0.3, aksesuar: ['cuval'], oran: 0.7 })),
    { ad: 'surnobet', kim: ['3-savunucu-rum-piyade', '3-savunucu-ceneviz-zirhli', '3-savunucu-rum-okcu'], yerler: [[-10, 1.0, 172, 11], [-14, 1.1, 190, 11], [-22, 1, 165, 11], [-31, 1, 180, 11], [-52, 1, 175, 11], [12.5, 1, 160, 11], [-2.6, -4.2, 178, 21.5], [2.8, -4.4, 160, 21.5], [38.6, -3.6, 165, 14.6], [41.4, -3.5, 150, 14.6]], yap: 'dur', aksesuar: ['mizrak'], oran: 0.8 },
    // Zinciri denetleyen kayık
    { ad: 'mur|kk0|a', kim: ['3-denizci-hamal'], yerler: [[-1.05, -27.3, 82, 0.2]], yap: 'egil', aksesuar: ['kanca'] }, { ad: 'mur|kk0|b', kim: ['3-savunucu-venedikli'], yerler: [[-1.5, -24.7, 130, 0.2]], yap: 'dur' }, { ad: 'mur|kk0|c', kim: '1-kurekci', yerler: [[-1.5, -26, 354, 0.14]], yap: 'dur', renk: '#d0b890' },
    { ad: 'mur|kk1|a', kim: ['3-denizci-hamal'], yerler: [[9.3, -69.3, 20, 0.2]], yap: 'dur', aksesuar: ['kanca'] }, { ad: 'mur|kk1|c', kim: '1-kurekci', yerler: [[8.9, -70.4, 200, 0.14]], yap: 'kurek', renk: '#c9b79c' },
    // Demirli gemilerin tayfası
    ...[0, 2].map((i) => mur(LIMAN, 'lm', i, 'er', LATIN, [[-1.5, 6.2, 11.6, -10], [1.6, 6.2, 11.2, 20], [0.1, 6.35, 13.2, 0], [-2.8, 1.4, 3, -80], [2.9, 1.4, -1, 85], [2.4, 6.5, -7, 70], [-1.2, 6.6, -9, 10]], { yap: 'dur', aksesuar: ['mizrak'], oran: 0.35 })),
    mur(LIMAN, 'lm', 1, 'er', LATIN, [[-0.7, 1.55, 12.6, 0], [0.8, 1.55, 11, 20], [0, 1.6, 4, 10], [0.2, 1.6, -6, 180]], { yap: 'dur', aksesuar: ['mizrak'], oran: 0.5 }), mur(LIMAN, 'lm', 3, 'er', LATIN, [[-0.9, 3.8, 8.6, 0], [1.2, 3.75, 7.8, 10], [0.4, 4, -6, 0]], { yap: 'dur' }),
    // 20 Nisan: surdan seyredenler
    ...[
      ['3-halk-kadin', 'dur', 0, [[26.2, 2.1, 128], [29.4, 0.8, 140], [33.1, 1.9, 120], [49, 1.4, 150]]], ['3-halk-kadin', 'dua', '#b98f86', [[28.1, 2.5, 135], [31.6, 0.7, 146], [34.6, 0.8, 128], [53, 0.9, 140]]],
      ['3-soylu-erkek', 'dur', 0, [[27.3, 0.75, 138], [50.6, 0.8, 142]]], ['3-rahip', 'dua', 0, [[30.4, 2.2, 132], [46.8, 1.8, 150]]],
      ['3-zanaatkar-dukkanci', 'alkis', 0, [[28.7, 1.5, 128], [35.3, 1.4, 120], [47.6, 0.8, 140], [55, 1.2, 150]]], ['3-denizci-hamal', 'alkis', '#a9b48f', [[30.6, 0.75, 122], [54, 0.8, 138], [58, 1.0, 150]]],
      ['3-savunucu-rum-piyade', 'dur', 0, [[32.5, 0.75, 130], [45.6, 0.8, 140], [60.5, 0.9, 150]]], ['3-savunucu-rum-okcu', 'dur', 0, [[33.9, 0.7, 126], [51.8, 0.8, 145]]],
    ].map(([kim, yap, renk, L], i) => ({ ad: `seyir-${i}`, kim, yerler: L.map(([x, z, r]) => [x, z, r, 11]), yap, ...(renk ? { renk } : {}), ...G })),
    { ad: 'rihtim-asker', kim: ['3-savunucu-rum-piyade', '3-savunucu-venedikli', '3-savunucu-ceneviz-arbaletci'], yerler: [[23.2, -8.8, 145, 1], [24.6, -9.3, 130, 1], [27.3, -9.2, 128, 1], [45, -8.9, 142, 1], [46.4, -9.3, 135, 1], [48.2, -8.8, 150, 1]], yap: 'alkis', aksesuar: ['mizrak'], oran: 0.4, ...G },
    ...dizi(4, (i) => buyukMur(BUYUK, 'svb', i, G)).flat(), ...dizi(4, (i) => kadMur(KAD, 'svk', i, G)).flat(), ...dizi(6, (i) => fusMur(FUS, 'svf', i, G, i < 4)).flat(),
  ],
  hava: () => [
    { tur: 'kus', yer: [-20, 26, -90], r: 60, n: 18 }, { tur: 'kus', yer: [60, 20, -40], r: 40, n: 8 },
    { tur: 'bayrak', yerler: [[-4.6, 27.2, -4.6], [4.6, 27.2, -4.6]], boyut: [2.6, 1.7], renkler: ['#7d1a22', '#c9a13a'], desen: 'hac', aci: 60 }, { tur: 'bayrak', yerler: [[37.4, 19.2, -3.6]], boyut: [2.1, 1.4], renkler: ['#7d1a22', '#c9a13a'], desen: 'hac', aci: 60 },
    { tur: 'duman', ad: 'ocak', yerler: [[-60, 14, 40], [-140, 16, 40]], n: 10, boyut: [0.5, 5], omur: 14, hiz: 1.1, yogun: 0.2, koz: 0.4 },
    ...[[FUS[0], BUYUK[0]], [FUS[1], BUYUK[1]], [FUS[3], BUYUK[1]], [KAD[2], BUYUK[3]], [KAD[0], BUYUK[0]]].map(([a, b], i) => ({ tur: 'ok', ad: `ok${i}`, nereden: [a[1], 2.4, a[2], 3], nereye: [b[1], 5.5, b[2], 6], n: 44, kavis: 5, omur: 1.5, ara: 2.6 })),
    ...[[BUYUK[0], FUS[0]], [BUYUK[1], FUS[1]], [BUYUK[1], FUS[3]]].map(([a, b], i) => ({ tur: 'ok', ad: `kok${i}`, nereden: [a[1], 7.6, a[2], 4], nereye: [b[1], 1, b[2], 5], n: 30, kavis: 1.2, omur: 1.0, ara: 2.4 })),
    { tur: 'duman', ad: 'savas-duman', yerler: [[70, 2, -52], [88, 3, -80], [104, 2, -44], [60, 2, -84]], n: 14, boyut: [2.5, 13], omur: 17, hiz: 0.45, yogun: 0.2, renk: '#b7b1a6', ruzgar: [0.5, 0, 0.3], gizle: true },
  ],
  bilgi: [
    { baslik: 'Zincir', metin: 'Zincir 2 Nisan’da gerildi. Nicolò Barbaro, iri yuvarlak tomrukların demir kancalarla bağlandığını ve kalın demir zincirle sarıldığını yazar. Müzelerdeki halkalar yaklaşık 50 santim boyunda ve on iki, on üç kilo ağırlığındadır; hepsinin 1453’ten kaldığı kesin değildir.', yer: [0.4, 2.3, -10], duzey: 'tahmin', kaynak: [{ ad: 'Nicolò Barbaro, Giornale dell’assedio di Costantinopoli' }, { ad: 'U. Genç, The Golden Horn Chain (2023)', url: 'https://ancientportsantiques.com/wp-content/uploads/Documents/ETUDESarchivees/Chains/GoldenHornChain-Genc2023.pdf' }], menzil: 16 },
    { baslik: 'Kentenarion', metin: 'Zincirin şehir ucu Eugenios Kapısı’nın yanındaki kuleye, öbür ucu Galata’daki Kastellion’a bağlıydı. Kule bugün yok; buradaki biçimi temsilîdir. Kastellion’un alt katı bugün Yeraltı Camii’dir.', yer: [-3.4, 3.6, -6.2], duzey: 'tahmin', kaynak: [{ ad: 'F. Emecen, Konstantinopolis’in son kuşatması ve düşüşü', url: 'https://istanbultarihi.ist/assets/uploads/pdf/konstantinopolisin-son-kusatmasi-ve-dususu-55.pdf' }], menzil: 15 },
    { baslik: 'Zincirin ardındaki gemiler', metin: '9 Nisan’da on büyük gemi başları zincire dönük olarak dizildi: beşi Ceneviz, üçü Girit, biri Ankona, biri imparatorun gemisiydi. On yedi gemi de arkada yedekte bekledi.', yer: [-15, 3.4, -10], duzey: 'belgeli', kaynak: [{ ad: 'Nicolò Barbaro, Giornale dell’assedio di Costantinopoli' }], menzil: 16 },
    { baslik: 'Galata', metin: 'Karşı yakadaki surlu yerleşim Cenevizlilerindi ve kuşatmada tarafsız kaldığını söylüyordu. Yamacın tepesindeki yuvarlak kule bugünkü Galata Kulesi’dir.', yer: [12.6, 3.2, -9.6], duzey: 'belgeli', kaynak: [{ ad: 'E. Pears, The Destruction of the Greek Empire (1903)', url: 'https://www.gutenberg.org/ebooks/58119' }], menzil: 14 },
    { baslik: '20 Nisan çarpışması', metin: 'Üç Ceneviz gemisiyle imparatorun tahıl gemisi, rüzgâr kesilince burada kuşatıldı. Yüksek bordaları sayesinde saatlerce dayandılar; akşama doğru rüzgâr dönünce sura yanaştılar ve gece zincirin içine alındılar.', yer: [27, 3.2, -9.2], duzey: 'belgeli', kaynak: [{ ad: 'Nicolò Barbaro, Giornale' }, { ad: 'Kritoboulos, II. Mehmed tarihi' }, { ad: 'E. Pears, The Destruction of the Greek Empire (1903), s. 257–268', url: 'https://www.gutenberg.org/ebooks/58119' }], menzil: 18 },
  ],
  gez: { baslangiclar:  {'top-atesi': [27, -7.5, 132, 1]}, baslangic: [-6.2, -5.9, 158, 1], alan: [-59.6, -11, 59.6, 1], adim: 0.25 },
  pisir: { zeminYogun: 0.35 },
  cekim: {
    zincir: { yol: [{ p: [-2.9, 2.9, -8.2], b: [0.5, 1.2, -11.2], a: 42 }, { p: [-1.0, 1.38, -14.4], b: [0.9, 0.72, -24], a: 44 }, { p: [-0.35, 1.75, -20.4], b: [2.0, 0.9, -34], a: 44 }], sure: 40, gelis: 6 },
    'top-atesi': { yol: [{ p: [15, 19, 9], b: [84, 3, -60], a: 40 }, { p: [23.9, 13.3, 2.7], b: [82, 4.5, -58], a: 38 }, { p: [27.5, 14.3, -2.2], b: [82, 4.5, -57], a: 38 }, { p: [38, 8.6, -15], b: [79, 5, -57], a: 40 }], sure: 40, gelis: 6 },
  },
  ses: { deniz: 0.6, dalga: 0.55, ruzgar: 0.5, kalabalik: 0.3, marti: 0.5, cekic: 0.25 },
  belge: { ozet: 'Zincirin yeri, uçları ve ardındaki gemi dizisi tanık anlatılarına dayanır; tomruk aralığı, gemilerin tek tek yeri ve kulenin biçimi tahmindir. Çarpışma, tanıkların anlattığı yerde kuruldu; gemi sayısı azaltıldı.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'Nicolò Barbaro, Giornale dell’assedio di Costantinopoli (1453)' }, { ad: 'Kritoboulos, II. Mehmed tarihi' }, { ad: 'E. Pears, The Destruction of the Greek Empire (1903)', url: 'https://www.gutenberg.org/ebooks/58119' }, { ad: 'F. Emecen, Konstantinopolis’in son kuşatması ve düşüşü', url: 'https://istanbultarihi.ist/assets/uploads/pdf/konstantinopolisin-son-kusatmasi-ve-dususu-55.pdf' }, { ad: 'U. Genç, The Golden Horn Chain (2023)', url: 'https://ancientportsantiques.com/wp-content/uploads/Documents/ETUDESarchivees/Chains/GoldenHornChain-Genc2023.pdf' }],
    temsili: ['Kentenarion kulesinin biçimi ve kıyı suru modülleri', 'İki yaka arası sahnede 560 metredir; ölçülen uzaklık yaklaşık 755 metre', 'Osmanlı donanmasında en az 145 tekne vardı; sahnede on beş tekne görünür', 'Osmanlı denizcilerinin giysisi başka figürlerden uyarlandı', 'Galata ve şehir evlerinin yeri'] },
  ozel: 'halic-zinciri',
};
