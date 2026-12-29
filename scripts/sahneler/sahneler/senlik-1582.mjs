// Atmeydanı şenliği, Haziran–Temmuz 1582 (III. Murad'ın oğlu Mehmed'in sünnet düğünü). Eksenler ortak-hipodrom.mjs ile aynı: +Z gerçekte kuzeydoğu (Ayasofya), +X kuzeybatı (İbrahim Paşa Sarayı),
// (0, 25) Dikilitaş, (0, −12,4) Yılanlı Sütun, (0, −56) Örme Sütun. gunes.az = gerçek açı − 216. Alay kuzeyden girer, locaların ve şahnişinin önünden geçip güneye çıkar.
import { rastgele, fbm, yumusak, dizi, serp, cizgiye } from '../ortak.mjs';
const f = rastgele(1582), PI = Math.PI, der = (a) => (a * 180) / PI, rad = (a) => (a * PI) / 180, S = '#senlik-1582/';
const bak = (x, z, hx, hz) => der(Math.atan2(hx - x, hz - z));
const h = (x, z) => { const r = Math.hypot(x, z); return (fbm(x / 26, z / 26, 3, 5) - 0.5) * 0.22 * yumusak(Math.abs(x - 14), 6, 20) - yumusak(-x, 130, 620) * 34 - yumusak(-z, 150, 520) * 26 - yumusak(x, 200, 700) * 16 + (fbm(x / 70, z / 70, 3, 9) - 0.5) * 3 * yumusak(r, 170, 320); };
const egri = (P, adim = 7) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? c; for (let k = 0; k < adim; k++) { const t = k / adim, g = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); o.push([g(0), g(1)]); } } o.push(P.at(-1)); return o; };
const IZ = egri([[84, 146], [62, 146], [42, 143], [29, 134], [24.4, 118], [22.2, 96], [19.2, 74], [16.2, 54], [14, 36], [12.9, 18], [12.6, 0], [12.7, -16], [13.4, -32], [15.6, -50], [19, -74], [24, -96], [36, -110], [56, -114], [80, -114]]);
const ALAY = IZ.map(([x, z]) => [x, z, h(x, z) + 0.02]);
const boyda = (hx, hz) => { let s = 0, en = 1e9, o = 0; for (let i = 1; i < IZ.length; i++) { s += Math.hypot(IZ[i][0] - IZ[i - 1][0], IZ[i][1] - IZ[i - 1][1]); const u = Math.hypot(IZ[i][0] - hx, IZ[i][1] - hz); if (u < en) { en = u; o = s; } } return o; };
const HIZ = 0.5, W = boyda(12.6, 4) - HIZ * 9; // ağaç biçimli büyük nahıl 9. saniyede (12,6, 4)'te
const yolaBak = (x, z) => { let en = 1e9, r = 0; for (const [a, b] of IZ) { const d = Math.hypot(a - x, b - z); if (d < en) { en = d; r = bak(x, z, a, b); } } return r; };

// ---- localar (üç katlı ahşap seyir yeri): 9 modül, biraz meydana dönük
const LA = 8, LO = [39.4, 24.6], KAT = [1.15, 4.05, 6.95], ld = [-Math.sin(rad(LA)), Math.cos(rad(LA))], ln = [-Math.cos(rad(LA)), -Math.sin(rad(LA))], NL = 9;
const locaYer = (u, d) => [LO[0] + ld[0] * u - ln[0] * d, LO[1] + ld[1] * u - ln[1] * d]; // u: boyuna (m), d: önden içeri
// ---- şahnişin ve saray
const SX = 44, SZ = 8, SK = 5.6;

// ---- cambaz ipi: alay yolunun yanında, meydana paralel
const IP = [4.4, 1, 1.2];

// ---- halk
const KAM = [[-11, -24], [-9.5, -22.4], [-8, -20.6]], GURES = [0.6, 1.4];
const ENGEL = [[0, 25, 5.2], [0, -12.4, 3], [0, -56, 5], [GURES[0], GURES[1], 5.4], [31.6, 16, 7.6]];
const yogun = (x, z) => {
  if (x < -36 || x > 36.4 || z < -92 || z > 122 || (x > 33.6 && z < 22)) return 0;
  const { d } = cizgiye(x, z, IZ); if (d < 5.1 || ENGEL.some(([a, b, r]) => Math.hypot(a - x, b - z) < r) || KAM.some(([a, b]) => Math.hypot(a - x, b - z) < 4.4) || Math.abs(z - IP[1]) < 16 && Math.abs(Math.abs(z - IP[1]) - 12.6) < 1.6 && Math.abs(x - IP[0]) < 2.6) return 0;
  const kume = yumusak(fbm(x / 6.5, z / 6.5, 3, 3), 0.46, 0.6), doguda = x < 14 && z < 40, L = locaYer(0, 0);
  if (x > 20 && z > 20 && z < 64 && x > L[0] - (z - L[1]) * 0.14 - 1.6) return 0;
  if (doguda) return d < 6.6 ? 0.9 : d < 8.6 ? 0.5 : x > -14 && z > -24 && z < 12 ? 0.07 + 0.12 * kume : 0.01 + 0.13 * kume;
  return d < 6.8 ? 0.97 : d < 10 ? 0.7 : d < 13 ? 0.35 : 0.02 + 0.12 * kume;
};
const HALK = serp({ alan: [-36, -92, 37, 122], n: 500, ara: 0.88, tohum: 15, uygun: yogun });
// Uzun kaftanlılar çoğunlukta; kırmızı, sarı, yeşil, mavi, mor (minyatürlerdeki gibi parlak)
const KAFTAN = ['!3-kisi-kaftan', '!3-kisi-soylu', '3-soylu-erkek', '3-galata-tuccari', '3-savunucu-rum-piyade'];
const HALKTAN = ['3-zanaatkar-dukkanci', '3-savunucu-rum-okcu', '4-kurt-arnavut-tasra'];
const RENK = ['#ffffff', '#ffd2c0', '#ffecb0', '#c6e6c4', '#c8d8ff', '#ffd9ae', '#ecccf0', '#ffffff'];
const SARIK = ['sarik'];
const halk = () => {
  const G = {};
  for (const p of HALK) {
    const d = cizgiye(p.x, p.z, IZ).d, yap = p.u < (d < 7 ? 0.3 : 0.1) ? 'alkis' : 'dur', k = Math.floor(p.v * 8), ad = `${yap}${k}`;
    (G[ad] ??= { ad: `halk-${ad}`, kim: k % 3 === 2 ? HALKTAN : KAFTAN, yap, renk: RENK[k], tohum: 70 + k, yerler: [], aksesuar: SARIK }).yerler.push([p.x, p.z, yolaBak(p.x, p.z) + (p.a / 360 - 0.5) * 44, h(p.x, p.z)]);
  }
  return Object.values(G);
};
const locada = () => {
  const G = {}, g = rastgele(7);
  for (let m = 0; m < NL; m++) for (let k = 0; k < 3; k++) for (const [d, dy, ne] of [[0.62, 0, 0.94], [2.35, 0.42, 0.78]]) for (let i = 0; i < 5; i++) {
    if (g() > ne) continue; const u = m * 4 + 0.45 + i * 0.78 + g.ara(-0.12, 0.12); if (Math.abs(((u + 2) % 4) - 2) < 0.2) continue;
    const [x, z] = locaYer(u, d + g.ara(-0.1, 0.12)), c = Math.floor(g() * 8), yap = d < 1 && g() < 0.22 ? 'alkis' : 'dur', ad = `${yap}${c}`;
    (G[ad] ??= { ad: `loca-${ad}`, kim: KAFTAN, yap, renk: RENK[c], tohum: 170 + c, yerler: [], aksesuar: SARIK }).yerler.push([x, z, 180 + 90 - LA + 0 * d + g.ara(-24, 20) - 360 + 0, KAT[k] + dy]);
  }
  for (const q of Object.values(G)) for (const y of q.yerler) y[2] = der(Math.atan2(ln[0], ln[1])) + (y[2] - (270 - LA - 360));
  return Object.values(G);
};

// ---- çevre
const EV = ['4/ev7-avlu', '4/ev7-hardal', '4/ev7-tas-zemin', '3/ev7-avlulu', '4/ahsap-konak'];
const evler = () => { // meydanın dört yanında mahalle, aralarında bahçe
  const g = rastgele(21), o = [];
  for (let i = -22; i <= 16; i++) for (let j = -17; j <= 26; j++) {
    const x = i * 17 + g.ara(-4, 4), z = j * 16 + g.ara(-3.5, 3.5);
    if ((x > -52 && x < 78 && z > -122 && z < 160) || (x > 40 && x < 70 && z < 60) || (x > 20 && x < 96 && z > 100 && z < 182) || Math.hypot(x + 143, z - 494) < 100 || g() < 0.34) continue;
    o.push({ m: g.sec(EV), x, z, y: h(x, z) - 0.35, r: g.sec([0, 90, 180, -90]) + g.ara(-9, 9), lod: 'uzak' });
  }
  return o;
};
const yanEv = (x, z, r, m, lod = 'orta') => ({ m, x, z, y: h(x, z) - 0.2, r, lod });
const DUV = (x, z, r, i = 0) => ({ m: '0/bahce-duvari/moloz-kiremit', x, z, y: h(x, z) - 0.15, r, modul: true, lod: 'orta' });

export default {
  id: 'senlik-1582', ozel: 'senlik-1582', ad: 'Atmeydanı şenliği', tarih: 'Haziran–Temmuz 1582', odak: [14, 0], yaricap: 60, yakinMenzil: 120, ortaMenzil: 230,
  gok: { hdr: 'yaz', gunes: { az: 246, yuk: 44, guc: 9, renk: '#ffedcf' }, siddet: 1, sis: { renk: '#c6d3dc', uzak: 1700, tavan: 260 }, pozlama: 0.56 },
  zemin: { kare: [-56, -120, 60, 150], adim: 2, uzak: 900, buyume: 1.25, h, kat: ['kuru-toprak', 'kum', 'ot', 'toprak'], olcek: [3.6, 3.2, 3.2, 3.4],
    agirlik: (x, z) => { const n = fbm(x / 11, z / 11, 3, 8), d = cizgiye(x, z, IZ).d, m = x > -42 && x < 44 && z > -112 && z < 142 ? 1 : 0; return [0.42 + 0.5 * yumusak(n, 0.5, 0.7), 0.7 + 0.7 * yumusak(7 - d, 0, 4), (m ? 0.55 * yumusak(-x, 14, 34) : 1.3) * yumusak(n, 0.46, 0.62), 0.55 + 0.9 * yumusak(1 - n, 0.46, 0.62)]; } },
  yapilar: () => [
    { m: '3/theodosius-dikilitasi', x: 0, z: 25, y: -0.7, r: 0, lod: 'yakin' }, { m: '3/yilanli-sutun', x: 0, z: -12.4, y: -0.9, r: 0, lod: 'yakin' }, { m: '3/orme-dikilitas', x: 0, z: -56, y: -0.6, r: 0, lod: 'yakin' },
    { m: S + 'saray', x: SX, z: SZ, y: 0, r: -90, lod: 'yakin' }, { m: S + 'sahnisin', x: SX, z: SZ, y: 0, r: -90, lod: 'yakin' },
    ...dizi(NL, (i) => { const [x, z] = locaYer(i * 4 + 2, 0); return { m: `${S}loca-${'ab'[i % 2]}`, x, z, y: 0, r: -90 - LA, modul: true, lod: 'yakin' }; }),
    ...[[NL * 4, 'loca-uc'], [0, 'loca-uc2']].map(([u, m]) => { const [x, z] = locaYer(u, 0); return { m: S + m, x, z, y: 0, r: -90 - LA, lod: 'yakin' }; }),
    // Meydanın doğusu: bahçe duvarı, ardında konaklar; kuzey ve güney uçta evler, köşede küçük bir mescit
    ...dizi(60, (i) => { const z = -116 + i * 4; return (z > -30 && z < -22) || (z > 58 && z < 66) ? null : DUV(-44, z, 90, i); }).filter(Boolean),
    yanEv(-58, -8, 90, '4/ahsap-konak'), yanEv(-57, 30, 90, '4/ahsap-konak'), yanEv(-54, 64, 96, '4/ev7-avlu'), yanEv(-55, 88, 88, '4/ev7-hardal'), yanEv(-56, 112, 92, '4/ahsap-konak'), yanEv(-54, -40, 90, '4/ev7-avlu'), yanEv(-55, -66, 90, '4/ev7-hardal'), yanEv(-54, -92, 86, '3/ev7-avlulu'),
    yanEv(-34, 142, 180, '4/ev7-avlu'), yanEv(-20, 144, 182, '4/ev7-hardal'), yanEv(-8, 143, 178, '4/ev7-tas-zemin'), yanEv(3, 144, 180, '4/ev7-hardal'), yanEv(13, 146, 180, '3/ev7-avlulu'),
    yanEv(56, 74, -90, '4/ev7-avlu'), yanEv(56, 90, -90, '4/ev7-hardal'), { m: '4/mahalle-mescidi', x: 54, z: 116, y: -0.1, r: -90, lod: 'orta' },
    yanEv(48, -38, -90, '4/ev7-hardal'), yanEv(49, -54, -92, '4/ev7-avlu'), yanEv(47, -72, -90, '4/ev7-tas-zemin'), yanEv(48, -90, -88, '4/ev7-hardal'), yanEv(8, -122, 0, '4/ev7-avlu'), yanEv(-8, -122, 0, '4/ev7-hardal'), yanEv(-24, -121, 0, '4/ev7-tas-zemin'), yanEv(22, -126, 0, '4/ev7-hardal'),
    ...evler(),
    { m: '4/ayasofya', x: -143, z: 494, y: h(-143, 494) + 6, r: -36, lod: 'uzak' },
  ],
  esya: () => [
    { m: S + 'ip', x: IP[0], z: IP[1], y: 0, r: 90, s: IP[2] }, { m: S + 'yaygi', x: 31.6, z: 19.2, y: 0.02, r: -60, s: 1.2 },
    
    { m: '#karadan-gemiler/kos', x: 31.2, z: 13.2, y: h(31.2, 13.2), r: -110 }, { m: '#karadan-gemiler/kos', x: 32.4, z: 14.8, y: h(32.4, 14.8), r: -110 }, { m: '#karadan-gemiler/kos', x: 24, z: 104, y: h(24, 104), r: 180 },
    ...[[-31, 4, 84], [-32, 13, 92], [-31, 24, 96], [-30, -22, 70]].map(([x, z, r]) => ({ m: S + 'golgelik', x, z, y: h(x, z), r })),
  ],
  agac: () => [
    ...[[-36, 54, 1.0], [-38, 80, 0.85], [-39, -38, 0.9], [-36, -92, 0.9], [38, -30, 0.8], [39, -64, 0.95], [36, 84, 0.85], [4, 128, 0.9]].map(([x, z, s]) => ({ m: '0/cinar-olgun', x, z, r: f() * 360, s, dy: -0.1, lod: 'orta' })),
    ...[[-50, 8], [-49.6, 20], [-50.4, 48], [-49, -24], [-50, -52], [58, 60], [60, -46], [44, 104], [47, 132], [-49, 100]].map(([x, z]) => ({ m: '0/servi-olgun', x, z, r: f() * 360, s: 0.8 + f() * 0.35, dy: -0.1, lod: 'orta' })),
    ...serp({ alan: [-380, -280, 280, 430], n: 420, ara: 8, tohum: 4, uygun: (x, z) => ((x > -48 && x < 74 && z > -118 && z < 160) || Math.hypot(x + 143, z - 494) < 90 ? 0 : 0.55) }).map((p) => ({ m: f.sec(['0/servi-olgun', '0/dut', '0/servi-olgun', '0/cinar-genc', '0/cinar-olgun']), x: p.x, z: p.z, r: p.a, s: 0.7 + p.u * 0.5, dy: -0.3, lod: 'uzak' })),
  ],
  hareketli: () => [['nahil-b', 'nahilB', 0], ['camci', 'camci', -17], ['nahil-a', 'nahilA', 20], ['hamam', 'hamam', -52], ['maket-sedye', 'sedye', -34], ['nahil-a', 'nahilC', -72], ['nahil-b', 'nahilD', -84]].map(([m, ad, i]) => ({ m: S + m, ad, x: 0, z: 0, y: 0, yol: ALAY, hiz: HIZ, dongu: 'sar', bas: W + i }))
    .concat([{ m: S + 'cami-maket', ad: 'maket', x: 0, z: 0, y: 0, yol: ALAY.map(([x, z, y]) => [x, z, y + 1.625]), hiz: HIZ, dongu: 'sar', bas: W - 34 }]),
  aksesuar: {
    ...Object.fromEntries([['sarik', 'sarik'], ['sarikP', 'sarik-y'], ['zurna', 'zurna'], ['boru', 'boru'], ['tabla', 'tabla']].map(([k, m]) => [k, { m: S + m, kemik: 'bas', yer: [0, m === 'tabla' ? 0.03 : -0.075, 0] }])),
    mucevveze: { m: S + 'mucevveze', kemik: 'bas', yer: [0, -0.02, 0], olcek: 0.86 }, bork: { m: '#karadan-gemiler/bork', kemik: 'bas', yer: [0, -0.02, 0] }, davul: { m: '#karadan-gemiler/davul', kemik: 'govde' }, nakkare: { m: S + 'nakkare', kemik: 'govde' }, denge: { m: S + 'denge', kemik: 'govde' },
    nahilEl: { m: S + 'nahil-el', kemik: 'elSag', olcek: 0.8 }, ayna: { m: S + 'ayna', kemik: 'elSag' }, kus: { m: S + 'kus', kemik: 'elSag' }, sancak: { m: '#toren-arabasi/sancak', kemik: 'elSag' }, asa: { sekil: 'asa', kemik: 'elSag' }, sopa: { sekil: 'sopa', kemik: 'elSag' },
  },
  kalabalik: () => {
    const alay = (ad, kim, n, sira, ileri, o = {}) => ({ ad, kim: [kim].flat(), n, sira, yol: ALAY, bas: W + ileri, hiz: HIZ, dongu: 'sar', yay: 1.2, aralik: 1.7, aksesuar: SARIK, ...o });
    const AL = ['3-galata-tuccari', '3-savunucu-rum-okcu'];
    const tasi = (ad, i, tohum) => [alay(`${ad}-on`, AL, 12, 4, i + 1.7, { yay: 0.62, aralik: 0.86, renk: '#ffe4dc', tohum, aksesuar: ['sarik'] }), alay(`${ad}-arka`, AL, 12, 4, i - 3.5, { yay: 0.62, aralik: 0.86, renk: '#ffe4dc', tohum: tohum + 1, aksesuar: ['sarik'] }), alay(`${ad}-ip`, AL, 4, 2, i - 2.5, { yay: 6.6, aralik: 5, renk: '#fff0c4', tohum: tohum + 2, aksesuar: ['sarik'] })];
    const lonca = (ad, i, renk, aks, tohum, kim) => [alay(`${ad}-sancak`, '3-savunucu-rum-okcu', 1, 1, i + 7.4, { renk, aksesuar: ['sancak'], tohum }), alay(ad, kim, 12, 3, i, { renk, yay: 1.35, aralik: 1.9, tohum: tohum + 1, aksesuar: aks, oran: 1 })];
    const saf = (x0, z0, x1, z1, n, r) => dizi(n, (i) => { const x = x0 + ((x1 - x0) * i) / (n - 1), z = z0 + ((z1 - z0) * i) / (n - 1); return [x, z, r + f.ara(-6, 6), h(x, z)]; });
    const yay = (cx, cz, R, a0, a1, n, hx, hz) => dizi(n, (i) => { const a = rad(a0 + ((a1 - a0) * i) / (n - 1)), x = cx + Math.sin(a) * R, z = cz + Math.cos(a) * R; return [x, z, bak(x, z, hx, hz), h(x, z)]; });
    return [
      // Alay, önden arkaya: çavuşlar, yeniçeriler, küçük nahıllar, büyük nahıllar, camcılar, mimarların cami maketi, hamamcılar, öbür loncalar
      alay('cavuslar', ['!3-kisi-kaftan', '3-soylu-erkek'], 6, 2, 53, { yay: 2.4, renk: '#d6e2ff', aksesuar: ['mucevveze'], tohum: 301 }), alay('yeniceri', ['3-savunucu-rum-okcu', '3-galata-tuccari'], 16, 4, 43, { yay: 1.15, aralik: 1.8, renk: '#ffe4dc', aksesuar: ['bork'], tohum: 302 }),
      alay('nahilci', AL, 12, 3, 29, { yay: 1.7, aralik: 2.2, renk: '#fff0c4', aksesuar: ['nahilEl'], tohum: 303 }), ...tasi('na', 20, 310), ...tasi('nb', 0, 320),
      alay('camci-at', '0-at-doru', 2, 2, -10.4, { yay: 1.3, renk: '#ffffff', aksesuar: [] }), alay('camci-yan', HALKTAN, 6, 2, -20.5, { yay: 4.2, aralik: 2.4, renk: '#fff0c4', tohum: 331 }),
      ...lonca('camcilar', -29, '#d4ecd2', ['ayna', 'sarik'], 340, ['!3-kisi-kaftan', '3-soylu-erkek']),
      alay('mimar-on', AL, 12, 6, -34 + 3.2, { yay: 0.92, aralik: 0.95, renk: '#d6e2ff', tohum: 350 }), alay('mimar-arka', AL, 12, 6, -34 - 4.1, { yay: 0.92, aralik: 0.95, renk: '#d6e2ff', tohum: 351 }),
      alay('hamam-at', '0-at-doru', 2, 2, -45.6, { yay: 1.3, renk: '#ffffff', aksesuar: [] }), alay('hamam-yan', HALKTAN, 6, 2, -55, { yay: 5.2, aralik: 2.6, renk: '#ffe0bf', tohum: 361 }), ...lonca('hamamcilar', -64.5, '#ffe0bf', ['tabla'], 362, ['3-zanaatkar-dukkanci', '4-kurt-arnavut-tasra']),
      ...tasi('nc', -72, 370), ...tasi('nd', -84, 380), ...lonca('kuscular', -98, '#f0d8f2', ['kus'], 390, ['!3-kisi-kaftan', '3-soylu-erkek']), ...lonca('helvacilar', -110, '#ffd6c6', ['tabla'], 395, ['3-zanaatkar-dukkanci', '4-kurt-arnavut-tasra']),
      // Arabaların üstündekiler (olay betiği taşır)
      { ad: 'ustalar', kim: ['4-kurt-arnavut-tasra', '3-zanaatkar-dukkanci'], yerler: [[0, 150, 0, -8], [0, 150, 0, -8]], yap: 'is', renk: '#ffe2b0', aksesuar: ['sarik'], tohum: 401 },
      { ad: 'tellak', kim: ['4-tulumbaci', '3-zanaatkar-dukkanci'], yerler: [[0, 150, 0, -8], [0, 150, 0, -8]], yap: 'is', renk: '#ffffff', aksesuar: ['sarik'], tohum: 402 },
      { ad: 'cambaz', kim: ['3-savunucu-rum-okcu'], yerler: [[IP[0], IP[1], 0, 6.8 * IP[2]]], yap: 'yuru', hiz: 0.45, klipler: ['dur'], renk: '#ff8a70', aksesuar: ['denge'], olcek: 1.06, tohum: 403 },
      { ad: 'cambaz-iki', kim: ['3-zanaatkar-dukkanci'], yerler: [[IP[0], IP[1] - 10.3 * IP[2], 0, 6.82 * IP[2]]], yap: 'dur', renk: '#fff0c4', aksesuar: ['sarik'], tohum: 404 },
      // Şahnişin: iç oğlanları ve ağalar; sarayın setinde seyredenler
      { ad: 'padisah', kim: ['!3-kisi-oturan'], yerler: [[SX - 4.2, SZ, -90, SK + 0.02]], yap: 'dur', renk: '#ffe4dc', aksesuar: ['sarikP'], tohum: 409 },
      { ad: 'agalar', kim: ['!3-kisi-kaftan', '3-soylu-erkek'], yerler: [[SX - 3.6, SZ - 2.5, -80, SK + 0.03], [SX - 3.4, SZ + 2.4, -100, SK + 0.03], [SX - 1.6, SZ - 1.5, -84, SK + 0.03], [SX - 1.6, SZ + 1.4, -98, SK + 0.03], [SX - 4.9, SZ - 2.7, -70, SK + 0.03]], yap: 'dur', renk: '#ffe4dc', aksesuar: ['mucevveze'], tohum: 410 },
      { ad: 'set', kim: ['!3-kisi-kaftan', '3-soylu-erkek'], yerler: dizi(22, (i) => [SX + 0.8 + f() * 0.7, i < 9 ? SZ - 31 + i * 3 + f() : SZ + 4.6 + (i - 9) * 1.1 + f() * 0.4, -90 + f.ara(-24, 24), 6.02]), yap: 'dur', renk: '#f3e6c8', aksesuar: ['mucevveze', 'sarik'], tohum: 411 },
      // Meydanı açık tutan yeniçeriler
      { ad: 'muhafiz', kim: ['3-savunucu-rum-okcu', '3-galata-tuccari', '3-savunucu-rum-piyade'], yerler: [...saf(34.6, -2, 34.6, 7.4, 6, -90), ...saf(35.4, 21, 31.4, 57, 13, 262)], yap: 'dur', renk: '#ffe4dc', aksesuar: ['bork'], tohum: 412 },
      // Mehter: şahnişinle locaların arasında yarım halka
      { ad: 'zurnaci', kim: ['!3-kisi-kaftan'], yerler: yay(30.4, 15.6, 4.6, 20, 84, 6, 22, 12), yap: 'tut', renk: '#ffd6c6', aksesuar: ['zurna'], tohum: 420 }, { ad: 'borucu', kim: ['3-galata-tuccari'], yerler: yay(30.4, 15.6, 5.9, 24, 70, 4, 22, 12), yap: 'tut', renk: '#d6e2ff', aksesuar: ['boru'], tohum: 421 },
      { ad: 'davulcu', kim: ['3-savunucu-rum-okcu', '3-galata-tuccari'], yerler: yay(30.4, 15.6, 3.4, -10, 70, 5, 22, 12), yap: 'vur', renk: '#fff0c4', aksesuar: ['davul'], tohum: 422 }, { ad: 'nakkareci', kim: ['3-savunucu-rum-piyade'], yerler: yay(30.4, 15.6, 3.2, 96, 176, 5, 22, 12), yap: 'vur', renk: '#d4ecd2', aksesuar: ['nakkare'], tohum: 423 },
      { ad: 'koscu', kim: ['4-kurt-arnavut-tasra'], yerler: [[32.1, 12.6, -70, h(32, 12.6)], [33.4, 14.4, -80, h(33, 14)], [24, 105.2, 180, h(24, 105)]], yap: 'vur', renk: '#ffe0bf', aksesuar: ['sarik'], tohum: 424 },
      // Güreş: iki çift, çevrelerinde halka
      { ad: 'pehlivan', kim: ['4-tulumbaci'], yerler: [[0, 0.42, 180], [0, -0.42, 0], [2.3, 1.7, 215], [1.8, 0.98, 35]].map(([x, z, r]) => [GURES[0] + x, GURES[1] + z, r, h(GURES[0], GURES[1])]), yap: 'tut', klipler: ['cek'], renk: '#d9b48a', tohum: 430 },
      { ad: 'halka', kim: ['4-dilenci'], yerler: yay(...GURES, 4.3, 120, 300, 8, ...GURES), yap: 'dur', renk: '#f3e6c8', aksesuar: ['sarik'], tohum: 431 },
      { ad: 'halka-ayak', kim: [...KAFTAN, ...HALKTAN], yerler: [...yay(...GURES, 5.5, 190, 345, 10, ...GURES), ...[[-4.6, -15.2], [-3.5, -15.9], [-0.6, -17.4], [0.5, -16.9], [-7.4, -11.6], [1.8, -18.8]].map(([x, z]) => [x, z, bak(x, z, 13, z + 16), h(x, z)])], yap: 'dur', klipler: ['alkis'], renk: '#ffffff', aksesuar: SARIK, tohum: 432 },
      // Kadınlar: meydanın doğu yanında, sayebanların önünde
      { ad: 'kadinlar', kim: ['4-musluman-kadin-ferace', '!4-kisi-ferace'], yerler: serp({ alan: [-30, -4, -16, 34], n: 30, ara: 1.2, tohum: 8, uygun: (x, z) => yumusak(fbm(x / 5, z / 5, 3, 2), 0.42, 0.56) }).map((p) => [p.x, p.z, bak(p.x, p.z, 15, p.z + 4) + (p.a / 360 - 0.5) * 60, h(p.x, p.z)]), yap: 'dur', tohum: 433 },
      { ad: 'satici', kim: ['3-zanaatkar-dukkanci'], yerler: [[-9, 4, 70], [-8, -26, 40], [-12, 38, 120], [6, -42, 60]].map(([x, z, r]) => [x, z, r, h(x, z)]), yap: 'dur', aksesuar: ['tabla'], tohum: 434 },
      { ad: 'gezen', kim: [...KAFTAN, ...HALKTAN], n: 16, yol: [[-24, -70, 0], [-20, -34, 0], [-14, 0, 0], [-15, 44, 0], [-10, 90, 0], [-12, 118, 0]], yay: 4, dongu: 'gitgel', renk: '#f3e6c8', aksesuar: SARIK, tohum: 435 },
      ...halk(), ...locada(),
    ];
  },
  hava: [
    { tur: 'duman', ad: 'ocak', yer: [0, 3.3, 0], n: 26, boyut: [0.12, 1.1], omur: 5, hiz: 0.9, yogun: 0.5, koz: 0.1, renk: '#8d8880', ruzgar: [-0.35, 0, -0.2] },
    { tur: 'duman', yerler: [[-58, 12, -8], [56, 9.6, 90], [-20, 9.4, 144]], n: 12, boyut: [0.4, 3.4], omur: 12, hiz: 0.9, yogun: 0.22, koz: 0, renk: '#b7b3ab', ruzgar: [-0.8, 0, -0.4] },
    { tur: 'kus', yer: [10, 26, 40], n: 26, boyut: [40, 14], hiz: 6 },
  ],
  bilgi: [
    { baslik: 'Padişahın şahnişini', metin: 'III. Murad düğünü, İbrahim Paşa Sarayı’na meydana bakacak biçimde eklenen köşkten izledi. Köşkten bir şey kalmadı. Buradaki yapı Sûrnâme-i Hümâyun’un minyatürlerindeki sivri külahlı, çini kaplı köşke bakılarak kuruldu.', yer: [SX - 5, 6.6, SZ], duzey: 'tahmin', kaynak: [{ ad: 'A. T. Demirbaş, “Atmeydanı: The Stage of Sound and Power”, MSGSÜ Sosyal Bilimler 24, 2021', url: 'https://dergipark.org.tr/tr/download/article-file/2395996' }], menzil: 34 },
    { baslik: 'Üç katlı seyir yeri', metin: 'Devlet büyükleri ve yabancı elçiler için sarayın yanına üç katlı ahşap bir seyir yeri yapıldı. Minyatürlerde katları dolduran sarıklı kalabalık her sahnede karşımıza çıkar.', yer: [...((q) => [q[0], 5, q[1]])(locaYer(10, -0.4))], duzey: 'tahmin', kaynak: [{ ad: 'Demirbaş 2021 (M. İpşirli’den)', url: 'https://dergipark.org.tr/tr/download/article-file/2395996' }], menzil: 26 },
    { baslik: 'Yürüyen dükkânlar', metin: 'Loncalar meydandan işliklerini arabalara kurarak geçti: camcılar ocağın başında, hamamcılar tekerlekli bir hamamın içinde çalışıyordu. Mimarlar Süleymaniye’nin bir maketini taşıdı.', yer: [8.6, 2.2, 14], duzey: 'belgeli', kaynak: [{ ad: 'Demirbaş 2021 (Sûrnâme-i Hümâyun minyatürleri)', url: 'https://dergipark.org.tr/tr/download/article-file/2395996' }, { ad: 'B. Ayaz Buladı, “A Study On The Handicrafts Featured In The Surnâme-i Humayun Of Murad III”, 2025', url: 'https://www.ozguryayinlari.com/site/catalog/book/1129/chapter/4614' }], menzil: 20 },
    { baslik: 'Nahıllar', metin: 'Nahıl, düğünlerde bereketi simgeleyen süslü bir ağaçtı: iskeletine balmumundan çiçek ve meyve dizilirdi. İngiliz papaz John Covel, 1675’teki şenlikte en büyüklerini yüzden çok kişinin taşıdığını, dört iple dik tutulduğunu yazar.', yer: [8.4, 2.4, -20], duzey: 'belgeli', kaynak: [{ ad: 'Demirbaş 2021', url: 'https://dergipark.org.tr/tr/download/article-file/2395996' }, { ad: 'John Covel’in günlüğü, 1675 (Early Voyages and Travels in the Levant, 1893)', url: 'https://www.gutenberg.org/files/61660/61660-h/61660-h.htm' }], menzil: 16 },
    { baslik: 'Mehter', metin: 'Elçilik eczacısı Reinhold Lubenau, bu yıllarda dört büyük kös, sekiz çift nakkare, on boru ve ondan çok zurnadan kurulu bir mehteri anlatır. Şenlikte takım sabahtan geceye kadar çaldı.', yer: [30.4, 2.2, 15.6], duzey: 'belgeli', kaynak: [{ ad: 'Demirbaş 2021', url: 'https://dergipark.org.tr/tr/download/article-file/2395996' }], menzil: 14 },
    { baslik: 'Üç başlı yılan', metin: 'Delfi’den getirilen tunç sütunun üç yılan başı 1582’de yerindeydi; Sûrnâme’de alayların arkasında görünür. Başlar 1700’de koptu. Birinin üst çenesi bugün Arkeoloji Müzesi’ndedir.', yer: [0, 3.2, -12.4], duzey: 'belgeli', kaynak: [{ ad: 'TDV İslâm Ansiklopedisi, “Atmeydanı”', url: 'https://islamansiklopedisi.org.tr/atmeydani' }], menzil: 14 },
  ],
  gez: { baslangic: [-7.6, -19.6, 46], alan: [-34, -80, 36, 96], adim: 0.3 },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.8 },
  cekim: { senlik: { yol: [{ p: [-22, 18, -64], b: [-7, 6, 24], a: 46 }, { p: [-10.8, 3.4, -23.8], b: [12.6, 5.8, 3], a: 37 }, { p: [-9.6, 3.3, -22.4], b: [12.8, 5.7, 3.4], a: 37 }, { p: [-7.8, 3.1, -20.4], b: [13.2, 5.5, 5], a: 38 }], sure: 34, gelis: 6, dar: [{ p: [-20, 16, -58], b: [0, 6, 20], a: 52 }, { p: [-10.4, 3.4, -23.4], b: [12.6, 6.4, 1], a: 52 }, { p: [-7.6, 3.1, -20.2], b: [13, 6.2, 3], a: 54 }], olay: 0 } },
  ses: { ruzgar: 0.12, kalabalik: 0.8, tezahurat: 0.25, davul: 0.7, kus: 0.2 },
  belge: { ozet: 'Şenlik, esnaf alayları, nahıllar, şahnişin ve üç katlı seyir yeri belgelidir; hepsi Sûrnâme-i Hümâyun’un minyatürlerinde görülür. Yapıların meydandaki tam yeri ve ölçüleri tahmindir.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'A. T. Demirbaş, “Atmeydanı: The Stage of Sound and Power”, MSGSÜ Sosyal Bilimler Dergisi 24, 2021, s. 681–699', url: 'https://dergipark.org.tr/tr/download/article-file/2395996' }, { ad: 'TDV İslâm Ansiklopedisi, “Atmeydanı”', url: 'https://islamansiklopedisi.org.tr/atmeydani' }, { ad: 'B. Ayaz Buladı, “A Study On The Handicrafts Featured In The Surnâme-i Humayun Of Murad III”, Özgür Yayınları, 2025', url: 'https://www.ozguryayinlari.com/site/catalog/book/1129/chapter/4614' }, { ad: 'İntizâmî, Sûrnâme-i Hümâyun (Topkapı Sarayı, H. 1344); N. Atasoy, 1582 Surname-i Hümayun: Düğün Kitabı, 1997' }],
    temsili: ['Şahnişinin, locaların ve saray cephesinin ölçüsü ve tam yeri', 'Alaydaki sıra ve kişi sayısı', 'Arabaların ve nahılların ayrıntısı', 'Cambaz ipinin yeri', 'Kişilerin giysileri ve yüzleri (güreşçiler dâhil)', 'Ayasofya’nın görünen hâli (1890 modeli)', 'Çevredeki evler ve bahçeler'] },
};
