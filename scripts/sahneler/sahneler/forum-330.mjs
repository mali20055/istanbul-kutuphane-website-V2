// Konstantin Forumu, 11 Mayıs 330 sabahı. (0, 0) porfir sütunun ekseni; X doğu, −Z kuzey. Alay meydanda kapalı bir halka çizer: sütunun kuzeyinden doğu takının önüne gelir, güneyden geri döner.
import { rastgele, fbm, yumusak, dizi, serp, cizgiye } from '../ortak.mjs';
const f = rastgele(330), PI = Math.PI, der = (a) => (a * 180) / PI;
const D = 0.03, REVAK = 0.3, UST = 7.2, YOLY = 0.1; // döşeme, revak tabanı, üst kat, Mese taşıt yolu
/** Zemin: meydan düzlüğü, Mese sırtı boyunca hafif, iki yana Haliç’e ve Marmara’ya daha dik iner (temsilî) */
const h = (x, z) => { const r = Math.hypot(x, z); return -0.14 - yumusak(Math.abs(z), 40, 620) * 30 - yumusak(x, 160, 700) * 9 + (fbm(x / 60, z / 60, 3, 5) - 0.5) * 2.4 * yumusak(r, 96, 180) * yumusak(Math.abs(z), 20, 60); };
/** Yumuşatılmış alay yolu */
const egri = (P, adim = 6) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? c; for (let k = 0; k < adim; k++) { const t = k / adim, g = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); o.push([g(0), g(1)]); } } o.push(P.at(-1)); return o; };
const HALKA = [[-47, -3], [-32, -10], [-15, -15.5], [0, -16], [15, -10.5], [27, -4.2], [38, 0.6], [47, 2.6], [55, 4.4], [61, 9.5], [61.6, 17], [55, 24.5], [43, 29.5], [24, 33], [0, 33.5], [-24, 30], [-42, 21], [-50, 9]];
const IC = egri([HALKA.at(-1), ...HALKA, HALKA[0], HALKA[1]]).slice(6, -6); // kapalı, yumuşak
const ALAY = IC.map(([x, z]) => [x, z, D]);
const boyda = (hx, hz) => { let s = 0, en = 1e9, o = 0; for (let i = 1; i < IC.length; i++) { const L = Math.hypot(IC[i][0] - IC[i - 1][0], IC[i][1] - IC[i - 1][1]), u = Math.hypot(IC[i][0] - hx, IC[i][1] - hz); s += L; if (u < en) { en = u; o = s; } } return o; };
const HIZ = 0.62, W = boyda(38, 0.6) - HIZ * 6; // araba 6. saniyede (38, 0,6)’da
const bak = (x, z, hx, hz) => der(Math.atan2(hx - x, hz - z));
const yolaBak = (x, z) => { let en = 1e9, r = 0; for (const [a, b] of IC) { const d = Math.hypot(a - x, b - z); if (d < en) { en = d; r = bak(x, z, a, b); } } return r; };

// ---- halk: alay yoluna yakın sık, geride seyrek öbekler
const DIREK = [[62, -4.4], [46, -8.4], [29, -15.4], [10.5, -23.6], [9.8, 10], [-9.8, 10], [-10, -23.5], [-30, -18.8], [-28, 2], [-56, -8], [34, 24], [-14, 25], [30, 40.6], [-22, 39]];
const KAM = [54, 12], kamYer = [KAM, [52.5, 13.5], [50, 15], [47.5, 16.5]];
const yogun = (x, z) => {
  const r = Math.hypot(x, z), d = cizgiye(x, z, IC).d; if (r > 65.5 || d < 4.9 || Math.max(Math.abs(x), Math.abs(z)) < 8.6) return 0;
  if (kamYer.some(([a, b]) => Math.hypot(a - x, b - z) < 2.8) || DIREK.some(([a, b]) => Math.hypot(a - x, b - z) < 0.9)) return 0;
  const kume = yumusak(fbm(x / 8, z / 8, 3, 3), 0.44, 0.58), kam = Math.hypot(x - KAM[0], z - KAM[1]), uzak = 0.34 + 0.66 * yumusak(kam, 19, 27), dogu = 0.35 + 0.65 * yumusak(x, -44, -20);
  return uzak * (d < 10.5 ? 0.3 + 0.7 * dogu : d < 17 ? 0.03 + 0.42 * kume * dogu : 0.012 + 0.09 * kume);
};
const HALK = serp({ alan: [-62, -58, 64, 60], n: 1180, ara: 0.78, tohum: 12, uygun: yogun });
const TIP = {
  alkis: ['2-kadin-orta', '2-zanaatkar-dukkanci', '2-kumas-saticisi', '!2-kisi-tunika', '2-memur'],
  dur: ['2-memur', '2-pagan-rahip', '2-senator-varlikli-kadin', '2-forum-hatibi'],
};
const RENK = ['#ffffff', '#ffffff', '#ffe9c4', '#f3d6c8', '#dfe8d4', '#fff0c8', '#ffd2c0', '#dfe2f2'];
const halk = () => {
  const G = {};
  for (const p of HALK) {
    const yakin = cizgiye(p.x, p.z, IC).d < 12, yap = p.u < (yakin ? 0.62 : 0.3) ? 'alkis' : 'dur', k = Math.floor(p.v * 4), ad = `${yap}${k}`;
    (G[ad] ??= { ad: `halk-${ad}`, kim: TIP[yap], yap, renk: RENK[k * 2 + (yap === 'dur' ? 1 : 0)], tohum: 70 + k, yerler: [], ...(yap === 'alkis' ? { aksesuar: ['dal'], oran: 0.3 } : {}) }).yerler.push([p.x, p.z, yolaBak(p.x, p.z) + (p.a / 360 - 0.5) * 34, D]);
  }
  return Object.values(G);
};
/** Revak gözleri: aci, doğudan (+X) kuzeye doğru derece */
const cember = (aci, r) => [r * Math.cos((aci * PI) / 180), -r * Math.sin((aci * PI) / 180)];
const revakAci = (a) => { const q = ((a % 360) + 360) % 360; return !(q < 7 || q > 353 || Math.abs(q - 90) < 10 || Math.abs(q - 180) < 7 || Math.abs(q - 270) < 13); };
const seyir = (n, r0, r1, y, tohum) => { const g = rastgele(tohum), o = []; let dene = 0; while (o.length < n && dene++ < n * 40) { const a = g.ara(0, 360); if (!revakAci(a)) continue; const r = g.ara(r0, r1), [x, z] = cember(a, r); if (o.some((p) => Math.hypot(p[0] - x, p[1] - z) < 0.75)) continue; o.push([x, z, bak(x, z, 0, 0) + g.ara(-22, 22), y]); } return o; };

// ---- çevre: Mese boyunca revaklı cadde, arkasında kira blokları
const KONUT = ['insula-01', 'insula-02', 'insula-07', 'insula-04', 'villa-01', 'domus-06', 'kucuk-08', 'kucuk-10'].map((k) => '%2/konut/' + k);
const konut = () => {
  const g = rastgele(9), o = [];
  for (let i = -8; i <= 2; i++) for (let j = -7; j <= 7; j++) {
    const x = i * 36 + g.ara(-4, 4), z = j * 34 + g.ara(-3, 3), r = Math.hypot(x, z);
    if (r < 106 || r > 262 || Math.abs(z) < 34 || (Math.abs(x) < 60 && z < 0 && z > -160)) continue;
    o.push({ m: g.sec(KONUT), x, z, y: h(x, z) - 0.25, r: g.sec([0, 90, 180, 270]) + g.ara(-3, 3), modul: true, lod: 'uzak' });
  }
  return o;
};
const kaide = [[24, '@2-senato-athena', 1], [41, '0/heykel-tykhe', 1], [58, '0/heykel-apollon-tunc', 1.15], [122, '@2-senato-athena', 1], [140, '0/heykel-tykhe', 1], [-28, '0/heykel-tykhe', 1], [-46, '0/heykel-apollon-tunc', 1.15], [-62, '@2-senato-athena', 1]].map(([a, m, s]) => { const x = -63 * Math.sin((a * PI) / 180), z = -63 * Math.cos((a * PI) / 180); return { m, s, x, z, y: 1.9, r: bak(x, z, 0, 0) }; });
/** Revak gözleri (yerel derece: kuzey 0, doğu −90): örtüler üst kat korkuluğundan, defne çelenkleri sütun aralarından sarkar */
const GOZ = [...dizi(26, (i) => -84 + 2.892 * (i + 0.5)), ...dizi(16, (i) => 8.8 + 2.8875 * (i + 0.5)), ...dizi(10, (i) => 55 + 2.936 * (i + 0.5)), ...dizi(10, (i) => 96.08 + 2.892 * (i + 0.5)), ...dizi(15, (i) => 125 + 2.96 * (i + 0.5)), ...dizi(25, (i) => 190.6 + 2.936 * (i + 0.5))];
const sus = GOZ.map((a, i) => { const m = i % 4 === 1 ? 'ortu' : i % 4 === 3 ? 'ortu-ak' : 'feston', [x, z] = cember(a + 90, m === 'feston' ? 69.5 : 69.26); return { m: `#toren-arabasi/${m}`, x, z, y: m === 'feston' ? 5.95 : 8.28, r: bak(x, z, 0, 0), ...(m === 'feston' ? { s: 0.79 } : {}) }; });

export default {
  id: 'forum-330', ad: 'Konstantin Forumu', tarih: '11 Mayıs 330', odak: [18, -2], yaricap: 62, yakinMenzil: 105, ortaMenzil: 200,
  gok: { hdr: 'yaz', gunes: { az: 126, yuk: 44, guc: 9.5, renk: '#fff0d6' }, siddet: 1, sis: { renk: '#cfdae2', uzak: 2600, tavan: 300 }, pozlama: 0.56 },
  zemin: { kare: [-120, -120, 120, 120], adim: 3, uzak: 900, buyume: 1.25, h, kat: ['kuru-toprak', 'ot', 'tas-yol'], olcek: [3.4, 3.2, 3], agirlik: (x, z) => { const n = fbm(x / 14, z / 14, 3, 8); return [0.9, 1.5 * yumusak(n, 0.5, 0.68), Math.hypot(x, z) < 88 ? 2 : 0]; } },
  yapilar: () => [
    { m: '#forum330/forum', x: 0, z: 0, y: 0, r: 90 }, { m: '#forum330/sutun', x: 0, z: 0, y: 0, r: 90 }, { m: '2/senato', x: 0, z: -97.4, y: 0, r: 0 },
    ...dizi(4, (i) => [-1, 1].map((s) => (s < 0 && i > 1 ? [] : [{ m: '2/kaldirim-sokak', x: s * (94 + i * 24), z: 0, y: 0, modul: true, lod: 'yakin' }, ...[-1, 1].map((q) => ({ m: '2/revakli-cadde', x: s * (90.2 + i * 24), z: q * 6.95, y: 0, r: q < 0 ? 0 : 180, modul: true, lod: 'yakin' }))]))),
    { m: '2/kaldirim-sokak', x: 190, z: 0, y: 0, modul: true, lod: 'yakin' }, { m: '2/kaldirim-sokak', x: -142, z: 0, y: 0, modul: true, lod: 'yakin' }, { m: '2/kaldirim-sokak', x: -166, z: 0, y: 0, modul: true, lod: 'yakin' },
    { m: '2/tetrapylon', x: 184, z: 0, y: -0.05, lod: 'orta' }, { m: '2/tetrapylon', x: -140, z: 0, y: -0.05, lod: 'orta' },
    ...dizi(3, (i) => [-1, 1].map((q) => [{ m: '%2/konut/insula-07', x: 205 + i * 23, z: q * 21, y: -0.2, r: q < 0 ? 0 : 180, modul: true, lod: 'uzak' }, { m: '%2/konut/insula-07', x: -161 - i * 23, z: q * 21, y: -0.2, r: q < 0 ? 0 : 180, modul: true, lod: 'uzak' }])),
    ...konut(),
  ],
  esya: () => [
    ...kaide, ...sus,
    ...DIREK.map(([x, z]) => ({ m: '#toren-arabasi/direk', x, z, y: D, r: f() * 90 })),
    ...dizi(44, (i) => { const [x, z] = IC[Math.floor((i / 44) * (IC.length - 1))]; return { m: '#toren-arabasi/cicek', x: x + f.ara(-2.6, 2.6), z: z + f.ara(-2.8, 2.8), y: D, r: f() * 360 }; }),
    ...[[8.6, 5], [8.6, -5], [-8.6, 5], [-8.6, -5]].map(([x, z]) => ({ m: '@2-defne', x, z, y: D, r: f() * 360, s: 1.2 })),
    ...[[7.9, 2.6], [7.9, -2.6]].map(([x, z]) => ({ m: '0/mangal-roma', x, z, y: D })),
  ],
  agac: () => [
    // Forumun yeri eski surun dışındaki mezarlıktı: revağın arkasında yaşlı serviler (temsilî)
    ...dizi(15, (i) => { const [x, z] = cember([34, 38, 41, 47, 106, 109, 113, 128, 133, 151, 157, 203, 209, 214, 236][i], 86 + f() * 12); return { m: '0/servi-olgun', x, z, r: f() * 360, s: 1.15 + f() * 0.3, dy: -0.3, lod: 'orta' }; }),
    ...serp({ alan: [-300, -300, 300, 300], n: 110, ara: 9, tohum: 4, uygun: (x, z) => { const r = Math.hypot(x, z); return r < 88 || Math.abs(z) < 26 || (Math.abs(x) < 24 && z < 0 && z > -124) || (Math.abs(x) < 18 && z > 0 && z < 96) ? 0 : r < 106 ? 0.7 : 0.25; } }).map((p) => ({ m: f.sec(['0/servi-olgun', '0/defne-agaccigi', '0/fistik-cami-olgun']), x: p.x, z: p.z, r: p.a, s: 0.75 + p.u * 0.4, dy: -0.2, lod: 'uzak' })),
  ],
  hareketli: [{ m: '#toren-arabasi/araba', ad: 'araba', x: 0, z: 0, y: 0, yol: ALAY, hiz: HIZ, dongu: 'sar', bas: W }],
  aksesuar: {
    mum: { sekil: 'mum', kemik: 'elSag' }, mizrak: { sekil: 'mizrak', kemik: 'elSag' }, kalkan: { sekil: 'uzun-kalkan', kemik: 'elSol', renk: '#7c2a24' }, tac: { sekil: 'tac', kemik: 'bas' }, ferman: { sekil: 'ferman', kemik: 'elSag' },
    sancak: { m: '#toren-arabasi/sancak', kemik: 'elSag' }, dal: { m: '#toren-arabasi/dal', kemik: 'elSag' },
  },
  kalabalik: () => {
    const alay = (ad, kim, n, sira, ileri, o = {}) => ({ ad, kim, n, sira, yol: ALAY, bas: W + ileri, hiz: HIZ, dongu: 'sar', yay: 1.2, aralik: 1.7, ...o });
    const saf = []; for (let i = 0, s = 0; i < IC.length - 1; i++) { const [a, b] = IC[i], [c, d] = IC[i + 1], L = Math.hypot(c - a, d - b); for (; s < L; s += 3.1) for (const q of i / IC.length < 0.66 ? [-1, 1] : []) { const x = a + ((c - a) * s) / L - (q * (d - b) * 4.3) / L, z = b + ((d - b) * s) / L + (q * (c - a) * 4.3) / L; if (Math.hypot(x, z) > 9.6) saf.push([x, z, der(Math.atan2((q * (d - b)) / L, (-q * (c - a)) / L)), D]); } s -= L; }
    return [
      // Alay (önden arkaya): din adamları, sancaklar, mumlu askerler, araba, senatörler, muhafızlar, defneli halk
      alay('ruhban', ['2-din-adami', '!2-kisi-tunika'], 9, 3, 25, { aralik: 2.3, yay: 1.35, aksesuar: ['mum'], oran: 0.5, tohum: 31 }),
      alay('koro', ['2-memur', '2-din-adami', '2-kadin-orta', '!2-kisi-tunika'], 10, 2, 26.2, { aralik: 2.3, yay: 1.9, aksesuar: ['mum'], oran: 0.35, tohum: 32 }),
      alay('sancaklar', '2-asker-muhafiz', 6, 3, 19.4, { aralik: 2.4, yay: 1.6, aksesuar: ['sancak'] }),
      alay('mumlu', '2-candidatus', 16, 4, 9.6, { aralik: 2.1, yay: 1.35, aksesuar: ['mum'] }),
      alay('atlar', '0-at-kir', 4, 4, 4.2, { yay: 1.0, aralik: 3, renk: '#ffffff' }),
      alay('yan-mumlu', '2-candidatus', 12, 2, -5.4, { aralik: 2.0, yay: 4.4, aksesuar: ['mum'] }),
      alay('senatorler', ['2-pagan-rahip', '2-forum-hatibi'], 24, 4, -17, { aralik: 1.9, yay: 1.3 }),
      alay('muhafizlar', ['2-asker-muhafiz'], 16, 4, -27, { aralik: 1.9, yay: 1.3, aksesuar: ['mizrak'] }),
      alay('defneli', ['2-kadin-orta', '2-zanaatkar-dukkanci', '2-kumas-saticisi', '2-memur', '!2-kisi-tunika'], 50, 5, -48, { aralik: 2.0, yay: 1.2, aksesuar: ['dal'], oran: 0.6, renk: '#ffffff' }),
      // Yol boyunca saf tutan muhafızlar
      { ad: 'saf', kim: ['2-muhafiz-nobet', '2-asker-muhafiz'], yerler: saf, yap: 'dur', aksesuar: ['mizrak'], oran: 0.8 },
      ...halk(),
      // Sütunun basamağında imparator ve yakın çevresi (temsilî)
      { ad: 'imparator', kim: '2-forum-hatibi', yerler: [[3.2, -0.2, 78, 2]], yap: 'dur', aksesuar: ['tac'], renk: '#a04a86', olcek: 1.05 },
      { ad: 'saray', kim: ['2-memur', '2-pagan-rahip', '2-din-adami', '2-senator-varlikli-kadin'], yerler: [[3.1, 1.6, 84, 2], [3.1, -2.1, 80, 2], [3.0, 3.1, 95, 2], [3.0, -3.4, 70, 2], [1.4, -3.3, 30, 2], [1.4, 3.3, 120, 2]], yap: 'dur' },
      { ad: 'basamak-muhafiz', kim: '2-candidatus', yerler: [[4.9, -3.6, 85, 0.8], [4.9, 3.6, 95, 0.8], [4.9, -1.8, 88, 0.8], [4.9, 1.8, 92, 0.8], [6.0, -5.4, 80, 0.34], [6.0, 5.4, 100, 0.34]], yap: 'dur', aksesuar: ['kalkan', 'mizrak'] },
      // Revakta ve üst katta seyredenler
      { ad: 'revak', kim: TIP.dur, yerler: seyir(60, 69.9, 72.6, REVAK, 5), yap: 'dur' },
      { ad: 'galeri', kim: ['2-memur', '2-kadin-orta', '2-pagan-rahip', '2-kumas-saticisi'], yerler: seyir(100, 70.9, 71.8, UST, 6), yap: 'dur', renk: '#f0dcc4' },
      // Senato önünde bekleyenler
      { ad: 'senato-onu', kim: ['2-pagan-rahip', '2-forum-hatibi', '2-memur'], yerler: dizi(14, (i) => [-8 + (i % 7) * 2.6 + f.ara(-0.5, 0.5), -68 + Math.floor(i / 7) * 2.2 + f.ara(-0.5, 0.5), 10 + f.ara(-25, 25), D]), yap: 'dur' },
      // Mese: iki yanda bekleyen ve yürüyenler
      { ad: 'mese-kenar', kim: [...TIP.dur, ...TIP.alkis], yerler: dizi(84, (i) => { const q = i % 2 ? 1 : -1, x = 88 + i * 1.02 + f.ara(-0.5, 0.5); return [x, q * (4.7 + f.ara(0, 1.5)), (q > 0 ? 180 : 0) + f.ara(-30, 30), 0.05]; }), yap: 'dur' },
      { ad: 'mese-revak', kim: TIP.alkis, n: 26, yol: [[84, 9.2, REVAK], [172, 9.2, REVAK]], yay: 2.2, dongu: 'gitgel', tohum: 91 },
      { ad: 'mese-revak-k', kim: TIP.dur, n: 26, yol: [[172, -9.2, REVAK], [84, -9.2, REVAK]], yay: 2.2, dongu: 'gitgel', tohum: 92 },
      { ad: 'mese-bati', kim: TIP.alkis, yerler: dizi(24, (i) => { const q = i % 2 ? 1 : -1; return [-86 - i * 1.8 + f.ara(-0.5, 0.5), q * (4.7 + f.ara(0, 1.2)), (q > 0 ? 180 : 0) + f.ara(-30, 30), 0.05]; }), yap: 'alkis' },
      // Kameranın solunda alaya koşan aileler, konuşanlar
      { ad: 'on-sol', kim: ['2-kadin-orta', '2-senator-varlikli-kadin', '2-zanaatkar-dukkanci', '2-forum-hatibi', '2-kumas-saticisi', '2-memur'], yerler: [[37.4, 14.2, -20, D], [36.5, 15.3, 60, D], [38.2, 15.8, 200, D], [31.5, 11.6, 10, D], [30.3, 12.4, 50, D], [34.6, 20.8, 10, D], [33.2, 21.4, 60, D], [26.5, 17.3, -20, D], [25.2, 16.6, 40, D], [41, 10.2, -10, D], [39.8, 9.7, 15, D], [35.6, 8.4, 5, D], [43.2, 9.6, -15, D], [29.6, 8.3, 25, D]], yap: 'dur', tohum: 95 },
      { ad: 'tak-alti', kim: ['2-zanaatkar-dukkanci', '2-kadin-orta', '2-kumas-saticisi', '2-memur', '!2-kisi-tunika'], yerler: [[72.4, 2.7, -84, D], [71.2, 2.2, -100, D], [70.4, 2.9, -80, D], [72.8, -2.6, -96, D], [71.4, -2.9, -84, D], [70.2, -2.0, -92, D], [69.0, 1.6, -88, D], [68.6, -0.6, -92, D]], yap: 'alkis', aksesuar: ['dal'], oran: 0.4, tohum: 96 },
      { ad: 'tak-gelen', kim: TIP.alkis, n: 8, yol: [[150, 1.2, YOLY], [84, 1.0, YOLY], [81, 1, D], [69, 0.4, D], [66.5, -6, D], [62, -20, D]], yay: 2.6, dongu: 'gitgel', tohum: 97 },
      { ad: 'gec-kalan', kim: [...TIP.alkis, ...TIP.dur], n: 30, yol: egri([[-58, 14], [-40, 36], [-8, 50], [26, 42], [44, 22]]).map(([x, z]) => [x, z, D]), yay: 5, dongu: 'gitgel', tohum: 93 },
    ];
  },
  hava: [
    { tur: 'duman', yerler: [[7.9, 1.0, 2.6], [7.9, 1.0, -2.6]], n: 14, boyut: [0.12, 1.5], omur: 7, hiz: 0.9, yogun: 0.35, renk: '#e8e4dc', koz: 0.3 },
    { tur: 'kus', yer: [-6, 34, -14], r: 34, n: 22, boy: 0.34 },
  ],
  bilgi: [
    { baslik: 'Porfir sütun ve tepesindeki heykel', metin: 'Mısır’dan getirilen porfir tamburlarla yükselen sütunun bugün yalnız gövdesi ayakta: Çemberlitaş. Tepesinde yüzü doğuya dönük, başında ışınlı taç taşıyan yaldızlı bir Konstantin heykeli vardı; büyük olasılıkla eski bir Apollon heykelinden uyarlanmıştı ve 1106’daki fırtınada yıkıldı. Toplam yükseklik burada 47,5 metredir; kaynaklar kesin ölçü vermez.', yer: [8.6, 3.2, 0], duzey: 'tahmin', kaynak: [{ ad: 'A. Kaldellis, “The Forum of Constantine in Constantinople”, GRBS 56 (2016)', url: 'https://grbs.library.duke.edu/index.php/grbs/article/view/15755' }, { ad: 'The Byzantine Legacy, Column of Constantine', url: 'https://www.thebyzantinelegacy.com/constantine-column' }, { ad: 'P. Magdalino, “Byzantine Constantinople: Topography and Settlement”, İstanbul Tarihi (İBB)', url: 'https://istanbultarihi.ist/389-byzantine-constantinople-topography-and-settlement' }], menzil: 30 },
    { baslik: 'Arabadaki heykel', metin: 'Bizans kroniklerine göre Konstantin, sağ elinde şehrin talih tanrıçası Tykhe’yi tutan yaldızlı ahşap bir heykelini yaptırdı. Heykel 11 Mayıs’ta ak giysili, ellerinde ak mumlar taşıyan askerlerin eşliğinde bir arabayla dolaştırılıyordu; tören sonra her yıl yinelendi. Arabanın ve atların biçimi temsilîdir.', yer: [27, 3.0, -4.2], duzey: 'tahmin', kaynak: [{ ad: 'Ioannes Malalas, Kronik 13.8; Paskalya Kroniği, 330 yılı' }, { ad: 'The Byzantine Legacy, Column of Constantine', url: 'https://www.thebyzantinelegacy.com/constantine-column' }], menzil: 30 },
    { baslik: 'Yuvarlak forum', metin: 'Tarihçi Zosimos forumun daire biçiminde olduğunu, çevresini iki katlı revakların sardığını ve karşılıklı iki mermer takın açıldığını yazar. Çapı bilinmiyor; buradaki 140 metre, doğudaki temel kalıntısının taklardan birine ait olduğu varsayımına dayanır.', yer: [40, 2.6, 20], duzey: 'tahmin', kaynak: [{ ad: 'Zosimos 2.30' }, { ad: 'A. Kaldellis, GRBS 56 (2016)', url: 'https://grbs.library.duke.edu/index.php/grbs/article/view/15755' }], menzil: 26 },
    { baslik: 'Senato', metin: 'Forumun kuzeyinde şehrin iki senato binasından biri duruyordu. Güneye, foruma açılan sundurmasındaki dört porfir sütunu 10. yüzyılda Rodoslu Konstantinos görüp yazdı. Binanın ölçüleri tahmindir.', yer: [0, 3.4, -72], duzey: 'tahmin', kaynak: [{ ad: 'A. Kaldellis, GRBS 56 (2016)', url: 'https://grbs.library.duke.edu/index.php/grbs/article/view/15755' }], menzil: 34 },
    { baslik: 'Takın Medusa’sı', metin: 'Forum takının kilit taşı olduğu düşünülen kocaman bir Medusa başı bugün İstanbul Arkeoloji Müzeleri’nde. Yerebatan Sarnıcı’ndaki iki başın da onun ikiye ayrılmış eşi olabileceği düşünülüyor.', yer: [80.5, 4.2, 0], duzey: 'tahmin', kaynak: [{ ad: 'A. Kaldellis, GRBS 56 (2016)', url: 'https://grbs.library.duke.edu/index.php/grbs/article/view/15755' }], menzil: 24 },
    { baslik: 'Mese', metin: 'Şehrin ana caddesi forumun içinden geçiyordu. Forum ile bütün uzaklıkların ölçüldüğü Milion arasındaki bölümün iki yanı revaklıydı. Bugünkü Divanyolu aşağı yukarı aynı çizgiyi izler.', yer: [96, 2.4, 0], duzey: 'belgeli', kaynak: [{ ad: 'P. Magdalino, “Byzantine Constantinople: Topography and Settlement”, İstanbul Tarihi (İBB)', url: 'https://istanbultarihi.ist/389-byzantine-constantinople-topography-and-settlement' }], menzil: 24 },
  ],
  gez: { baslangiclar:  {anitlar:  [82, 2, 268]}, baslangic: [50, 15, 262], alan: [-68, -66, 118, 66], adim: 0.36 },
  pisir: { boy: 2048, zeminYogun: 0.5 },
  cekim: {
    acilis330: { yol: [{ p: [58, 15, 30], b: [8, 6, -8], a: 48 }, { p: [54, 3.7, 12], b: [23, 11, -0.6], a: 55 }, { p: [52.5, 3.7, 13.5], b: [24, 10.4, 1], a: 55 }, { p: [48.5, 3.8, 16], b: [24, 9, 0], a: 55 }], sure: 40, gelis: 6, dar: [{ p: [58, 15, 30], b: [8, 10, -8], a: 62 }, { p: [54, 3.7, 12], b: [20, 12.6, 0], a: 66 }, { p: [50, 3.8, 15], b: [20, 11, 1], a: 66 }] },
    anitlar: { yol: [{ p: [150, 5, 1.2], b: [0, 17, 0], a: 40 }, { p: [82.6, 2.7, 1], b: [0, 21.6, -1], a: 56 }, { p: [77, 2.8, 1], b: [0, 20.4, -1], a: 56 }, { p: [68, 3.2, 1.6], b: [0, 19, -2], a: 56 }], sure: 44, gelis: 7, dar: [{ p: [150, 5, 1.2], b: [0, 17, 0], a: 50 }, { p: [83, 2.7, 1], b: [0, 20, 0], a: 62 }, { p: [70, 3.0, 1.2], b: [0, 21, -1], a: 66 }] },
  },
  ses: { kalabalik: 0.55, tezahurat: 0.45, ilahi: 0.35, at: 0.12, kus: 0.2, ruzgar: 0.15 },
  belge: {
    ozet: 'Şehrin açılış günü, 11 Mayıs 330. Kroniklerin anlattığı heykelli alay Konstantin Forumu’ndan geçiyor. Forumun daire planı, iki katlı revakları ve iki takı yazılı kaynaklardan; ölçülerin çoğu tahmindir.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'A. Kaldellis, “The Forum of Constantine in Constantinople”, GRBS 56 (2016)', url: 'https://grbs.library.duke.edu/index.php/grbs/article/view/15755' }, { ad: 'The Byzantine Legacy, Column of Constantine', url: 'https://www.thebyzantinelegacy.com/constantine-column' }, { ad: 'Livius, Constantine’s city', url: 'https://www.livius.org/articles/place/constantinople-istanbul/constantines-city/' }, { ad: 'P. Magdalino, “Byzantine Constantinople: Topography and Settlement”, İstanbul Tarihi (İBB)', url: 'https://istanbultarihi.ist/389-byzantine-constantinople-topography-and-settlement' }],
    temsili: ['Alayın meydandaki yolu ve sırası', 'Tören arabasının biçimi ve atlar', 'Konstantin’in ve maiyetinin yeri', 'Revaklardaki heykellerin kimliği', 'Bayraklar ve defne süsleri', 'Forum çevresindeki evler ve arazinin eğimi'],
  },
};
