// Karadan yürütülen gemiler, 21’i 22 Nisan’a bağlayan gece, 1453. X doğu (Boğaz), −X batı (Haliç), Z güney (Galata, şehir). Gerçek arazi, gerçek ölçek.
// Yol: Tophane kıyısı → Galata surlarının kuzeyinden ~72 m’lik sırt → Kasımpaşa. Gemileri, çekenleri ve halatları ozel/karadan-gemiler.ts yürütür.
import fs from 'node:fs';
import { rastgele, fbm, yumusak, kar, dizi, serp, arazi, cizgiye } from '../ortak.mjs';
import { URETIM } from '../yollar.mjs';
const f = rastgele(53);
const ham = arazi(41.02912, 28.97431, 0);

// ---- yol: denetim noktalarından yumuşak eğri, 4 m aralıkla örneklenir; yükseltisi arazinin yumuşatılmış hâli
const K = [[790, 400], [730, 352], [660, 296], [580, 246], [490, 208], [400, 186], [320, 172], [240, 160], [160, 146], [80, 134], [10, 128], [-60, 132], [-130, 146], [-200, 158], [-275, 156], [-345, 134], [-410, 100], [-480, 58], [-550, 24], [-620, 0], [-700, -10], [-770, 40], [-815, 140], [-830, 260]];
const cr = (a, b, c, d, u) => [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u));
const sik = []; for (let i = 0; i < K.length - 1; i++) for (let u = 0; u < 1; u += 0.02) sik.push(cr(K[i - 1] ?? K[i], K[i], K[i + 1], K[i + 2] ?? K[i + 1], u)); sik.push(K.at(-1));
export const ADIM = 4, YOL = [sik[0]]; { let kalan = ADIM; for (let i = 1; i < sik.length; i++) { let a = sik[i - 1]; const b = sik[i]; for (;;) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < kalan) { kalan -= L; break; } const t = kalan / L; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; YOL.push(a); kalan = ADIM; } } }
const hamY = YOL.map(([x, z]) => Math.max(-6, ham(x, z)));
const YY = YOL.map((_, i) => { let t = 0, w = 0; for (let k = -14; k <= 14; k++) { const g = Math.exp(-((k / 6.5) ** 2)); t += g * hamY[Math.min(hamY.length - 1, Math.max(0, i + k))]; w += g; } return t / w; });
/** Yol boyunca s metrede yer: { x, z, y, r (gidiş yönü, derece), eg (derece, + öne iner) } ve `l` metre yana (+ kuzey) kayma */
const yer = (s, l = 0) => { const q = Math.min(YOL.length - 1.001, Math.max(0, s / ADIM)), i = Math.floor(q), u = q - i, a = YOL[i], b = YOL[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); return { x: a[0] + dx * u + (-dz / L) * l, z: a[1] + dz * u + (dx / L) * l, y: YY[i] * (1 - u) + YY[i + 1] * u, r: (Math.atan2(dx, dz) * 180) / Math.PI, eg: (-Math.atan2(YY[i + 1] - YY[i], ADIM) * 180) / Math.PI }; };
const KIYI_D = YY.findIndex((y) => y > 0.4) * ADIM, KIYI_B = (YY.length - 1 - [...YY].reverse().findIndex((y) => y > 0.25)) * ADIM;
const yola = (x, z) => cizgiye(x, z, YOL);

// ---- arazi: 30 m’lik veri yumuşatılır, üstüne ince pürüz; yolun altı düzlenir
const yum = (x, z) => (ham(x, z) * 2 + ham(x + 9, z) + ham(x - 9, z) + ham(x, z + 9) + ham(x, z - 9)) / 6;
const h = (x, z) => {
  let y = yum(x, z); const kara = yumusak(y, 0.3, 4);
  y += kara * (2.2 * (fbm(x / 46, z / 46, 3, 3) - 0.5) + 0.55 * (fbm(x / 9, z / 9, 3, 8) - 0.5));
  if (y > -1.5 && y < 0.6) y = kar(y, y > -0.2 ? 0.45 : -1.6, 0.25);
  if (x > -900 && x < 860 && z > -60 && z < 420) { const c = yola(x, z); if (c.d < 26 && c.yer < KIYI_B + 60) { const p = YY[Math.min(YY.length - 1, Math.round(c.yer / ADIM))], q = yer(c.yer).y; y = kar(q - 0.13 + (Math.abs(p - q) > 3 ? 0 : 0), y, yumusak(c.d, 5.2, 21)); } }
  return y;
};

// ---- şehir, Galata ve surlar: gezilen 1453 dünyasının yerleşimi (istanbul-3d), sahnenin kökenine taşınır
const DUNYA = `${URETIM}/world-data/3-konstantinopolis-1453/`, G0 = (-1.296446 * Math.PI) / 180, C0 = Math.cos(G0), S0 = Math.sin(G0), OX = 1973.9987, OZ = -1867.2187;
const tasi = (x, z) => { const dx = x - OX, dn = -(z - OZ); return [dx * C0 - dn * S0, -(dx * S0 + dn * C0)]; };
const dunya = []; for (const d of fs.readdirSync(`${DUNYA}bolge`)) { if (!d.endsWith('.json')) continue; const [i, j] = d.slice(0, -5).split('_').map(Number), [cx, cz] = tasi(i * 128 + 64, j * 128 + 64); if (cx < -2400 || cx > 1300 || cz < 100 || cz > 2500) continue; const b = JSON.parse(fs.readFileSync(`${DUNYA}bolge/${d}`)), S = Object.fromEntries(b.yapilar.sutun.map((k, n) => [k, n])); for (const q of b.yapilar.satir) { const [x, z] = tasi(q[S.x], q[S.z]); dunya.push({ m: b.modeller[q[S.m]], x, z, y: q[S.y], r: q[S.yaw] - 1.3, s: q[S.s] ?? 1 }); } }
const anitlar = JSON.parse(fs.readFileSync(`${DUNYA}anitlar.json`)), AN = (anitlar.anitlar ?? anitlar).map((a) => { const [x, z] = tasi(a.konum[0], a.konum[2]); return { m: a.model, x, z, y: a.konum[1], r: a.yaw - 1.3, s: a.s ?? 1 }; });
const surMi = (m) => /galata-surlari|deniz-surlari/.test(m), anitMi = (a) => AN.some((q) => q.m === a.m && Math.hypot(q.x - a.x, q.z - a.z) < 2);
const surAdi = (m) => m.replace('claude/3-galata-surlari-', '3/galata-surlari/').replace('claude/3-deniz-surlari-', '3/deniz-surlari/');
const evler = dunya.filter((q) => !surMi(q.m) && !anitMi(q) && !/kulube|cesme|kuyu|atolye|surlar/.test(q.m));
const GEV = ['3/ev7-galata-sivali', '3/ev7-kule-ev', '3/galata-ceneviz-evi/dar', '3/galata-ceneviz-evi/badanali'], SEV = ['3/ev7-dar-gurfeli', '3/ev7-kerpic', '3/ev7-devsirme', '3/ev7-galata-sivali'];
const surlarB = dunya.filter((q) => /deniz-surlari/.test(q.m) && q.x < 500 && q.z < 1500);

// ---- yol boyu meşaleler
const mesaleler = []; for (let s = KIYI_D + 14, i = 0; s < KIYI_B - 14; s += 10.02, i++) { const l = (i % 2 ? 1 : -1) * (8 + 0.5 * f()), p = yer(s, l); mesaleler.push({ ...p, s, l, i }); }
const yakinS = (s) => (s > 600 && s < 905) || s > KIYI_B - 90;
const sirt = (s, l) => { const p = yer(s, l); return [p.x, p.z]; };
/** Kamera noktası: yolun s metresinden l yana, zeminden dy yukarı; n: yolun kotundan yukarı */
const K3 = (s, l, dy) => { const p = yer(s, l); return [p.x, h(p.x, p.z) + dy, p.z]; }, B3 = (s, l, dy) => { const p = yer(s, l); return [p.x, p.y + dy, p.z]; };
const YB = Math.floor((KIYI_B + 6 - KIYI_D) / 10);

// ---- sırtın güneyindeki durak: yağ kazanları, kösler, beyler, ırgatlar (yürünen alan)
const N = 24, ARA = 66.8, KISI = 52, BEY = sirt(842, -17), KOS = sirt(822, -12), KAZAN = [sirt(752, -13), sirt(757, -16.5)], ATES = [sirt(790, -26), sirt(716, -24), [73, 112], [-563, -30]];
const IRG = [sirt(853, -9.6), sirt(862, 10)];
const dolu = [[...BEY, 7], [...KOS, 4], ...KAZAN.map((k) => [...k, 3]), ...ATES.map((k) => [...k, 4]), ...IRG.map((k) => [...k, 5])];
const bos = (x, z, r = 0) => dolu.every(([a, b, q]) => Math.hypot(x - a, z - b) > q + r);
const asker = ['3-galata-tuccari', '4-kurt-arnavut-tasra', '3-savunucu-rum-okcu', '3-denizci-hamal'];
// Kasımpaşa kıyısı: gemi yandan görünür, arkada Haliç’in karşı yakası
const KY = [-569, -45.4], KAT = [[KY[0] - 2.5, KY[1] - 0.7, -55], [KY[0] + 2.4, KY[1] - 2.6, -20]];
// Yol boyu sancaklar: bezleri havada dalgalanır
const SANCAK = [...[646, 706, 742, 786, 812, 870, 930].map((q, i) => { const p = yer(q, i % 2 ? 10.6 : -10.6); return [p.x, p.z]; }), ...[[BEY[0] - 3.4, BEY[1] + 0.6], [BEY[0] + 3.6, BEY[1] + 0.4], [KY[0] - 3.6, KY[1] + 1.4], [KY[0] + 9, KY[1] + 6.6], [-592, -14], [-578, 34]]];
const P = (x, z, dy) => [x, h(x, z) + dy, z];

export default {
  id: 'karadan-gemiler', ad: 'Karadan yürütülen gemiler', tarih: '22 Nisan 1453', odak: [-230, 120], yaricap: 330, yakinMenzil: 60, ortaMenzil: 240,
  gok: { hdr: 'safak', gunes: { az: 74, yuk: 5, guc: 0.9, renk: '#ff9f86' }, siddet: 0.34, pozlama: 1.35, titresim: 0.05, sis: { renk: '#2a2c3c', gunes: '#8a5254', uzak: 2300, tavan: 170 } },
  zemin: { kare: [-620, -26, 160, 196], adim: 2, buyume: 1.07, uzak: 3400, h, kat: ['camur', 'yamac', 'toprak', 'kiyi'], olcek: [3.6, 9, 3, 3.4],
    agirlik: (x, z, y) => { const c = x > -760 && x < 800 && z > -80 && z < 420 ? yola(x, z) : { d: 99 }, yol = yumusak(15 - c.d + 9 * (fbm(x / 7, z / 7, 3, 5) - 0.5), 0, 8), n = fbm(x / 14, z / 14, 3, 4); return [(1.25 - yol * 1.4) * (0.45 + n) * yumusak(y, 0.8, 2.4), (1 - yol) * 1.5 * yumusak(fbm(x / 34, z / 34, 3, 9), 0.4, 0.62) * yumusak(y, 1, 3), 0.18 + yol * 1.7 + 0.8 * yumusak(n, 0.6, 0.75), 2.6 * (1 - yumusak(y, 0.5, 1.6))]; } },
  deniz: { y: 0, dalga: 0.12, yon: 215, renk: '#0a1c28', sig: '#1f4048', berrak: 0.5 },
  yapilar: () => [
    ...dizi(YB, (i) => { const s = KIYI_D + 5 + i * 10, p = yer(s); return { m: '3/gemilerin-karadan-yurutulmesi/yol', x: p.x, y: p.y, z: p.z, r: p.r, egX: p.eg, lod: yakinS(s) ? 'yakin' : 'orta', modul: !yakinS(s) || undefined }; }).map((q) => ({ ...q, modul: q.lod === 'orta' })),
    { ...AN.find((a) => /galata-kulesi/.test(a.m)), m: '3/galata-kulesi', lod: 'orta' },
    ...dunya.filter((q) => /galata-surlari/.test(q.m)).map((q) => ({ m: surAdi(q.m), x: q.x, z: q.z, r: q.r, y: Math.min(h(q.x, q.z), h(q.x + 12 * Math.cos((q.r * Math.PI) / 180), q.z - 12 * Math.sin((q.r * Math.PI) / 180)), h(q.x - 12 * Math.cos((q.r * Math.PI) / 180), q.z + 12 * Math.sin((q.r * Math.PI) / 180))) - 0.5, lod: Math.hypot(q.x, q.z - 130) < 330 ? 'orta' : 'uzak', modul: true })),
    ...surlarB.map((q) => ({ m: surAdi(q.m), x: q.x, z: q.z, r: q.r, y: Math.max(0.3, q.y), lod: 'uzak', modul: true })),
    ...evler.filter((q) => q.x > -620 && q.x < 520 && q.z < 860 && q.z > 150 && yola(q.x, q.z).d > 22).map((q, i) => ({ m: GEV[i % 4], x: q.x, z: q.z, r: q.r, dy: -0.9, sy: 0.85 + 0.3 * f(), lod: 'uzak', modul: true })),
    ...evler.filter((q) => q.x < -560 && (q.z > 860 || q.x < -1150) && surlarB.some((w) => Math.hypot(w.x - q.x, w.z - q.z) < 520)).filter((q, i) => i % 4 !== 1).map((q, i) => ({ m: SEV[i % 4], x: q.x, z: q.z, r: q.r, y: q.y - 0.8, s: 1.15, sy: 0.95 + 0.3 * f(), lod: 'uzak', modul: true })),
    ...AN.filter((a) => /pantokrator|havariyun|valens|theodosia|pantepoptes|ayasofya$|aya-irini|hagios-theodoros|mouchliotissa|pammakaristos|kyriotissa|konstantin-sutunu|justinianos-sutunu/.test(a.m)).map((a) => ({ ...a, m: '3/' + a.m.replace('claude/3-', ''), lod: 'uzak' })),
    ...dizi(2, (i) => ({ m: '#karadan-gemiler/irgat', x: IRG[i][0], z: IRG[i][1], r: yer(857).r + (i ? 0 : 0), lod: 'yakin' })),
    { m: '3/gemilerin-karadan-yurutulmesi/makara', ...yer(846, -4.6), y: yer(846).y - 0.05, r: yer(846).r + 180 }, { m: '3/gemilerin-karadan-yurutulmesi/makara', ...yer(856, 4.6), y: yer(856).y - 0.05, r: yer(856).r + 180 },
    // Ordugâh: sırtın kuzeyinde ve güneyinde asker çadırları
    ...[[-34, 62, 160], [-52, 74, 120], [-20, 44, 175], [2, 30, 190], [24, 38, 205], [44, 24, 180], [-44, 40, 140], [70, 44, 200], [92, 58, 215], [120, 66, 190], [-6, 8, 170], [30, 4, 200]].map(([x, z, r], i) => ({ m: i % 3 === 2 ? '3/osmanli-cadiri/asker-kece' : '3/osmanli-cadiri/asker', x, z, r, dy: -0.05, lod: 'orta' })),
    { m: '3/osmanli-ordugahi/mutfak', x: -14, z: 92, r: 150, dy: -0.12, lod: 'orta' }, { m: '3/osmanli-ordugahi/golgelik', x: 112, z: 118, r: 190, dy: -0.1, lod: 'orta' }, { m: '3/osmanli-ordugahi/at-kazigi', x: 92, z: 105, r: 100, dy: -0.08, lod: 'orta' },
    ...[[52, 100, 120], [128, 176, 20], [4, 158, 60]].map(([x, z, r]) => ({ m: '3/osmanli-ordugahi/erzak', x, z, r, dy: -0.06, lod: 'orta' })),
    { m: '3/osmanli-cadiri/sipahi', x: -566, z: -7, r: 190, dy: -0.05 }, { m: '3/osmanli-cadiri/asker', x: -553, z: -14, r: 210, dy: -0.05 }, { m: '3/osmanli-cadiri/asker-kece', x: -556, z: 32, r: 100, dy: -0.05 },
    { m: '3/osmanli-cadiri/sipahi', x: BEY[0] - 13, z: BEY[1] + 9, r: 40, dy: -0.05 }, { m: '3/osmanli-cadiri/asker', x: ATES[0][0] + 9, z: ATES[0][1] + 10, r: 200, dy: -0.05 }, { m: '3/osmanli-cadiri/asker', x: ATES[1][0] + 7, z: ATES[1][1] + 10, r: 170, dy: -0.05 },
  ],
  esya: () => [
    ...mesaleler.map((p) => ({ m: '#karadan-gemiler/mesale', x: p.x, z: p.z, r: f() * 360, s: 0.95 + 0.12 * f(), lod: yakinS(p.s) ? 'yakin' : 'orta' })),
    ...KAZAN.map((k, i) => ({ m: '#karadan-gemiler/kazan', x: k[0], z: k[1], r: 70 * i })), { m: '#karadan-gemiler/kos', x: KOS[0], z: KOS[1], r: 10 },
    ...[[-2.4, -1.2], [2.2, -1.6]].map(([a, b]) => ({ m: '#karadan-gemiler/tug', x: BEY[0] + a, z: BEY[1] + b })),
    ...dizi(7, (i) => { const p = yer(700 + i * 31, -7.4 - (i % 2) * 1.2); return { m: '#karadan-gemiler/kangal', x: p.x, z: p.z, r: f() * 360 }; }),
    ...[[738, -9.5], [738, -10], [766, -9], [810, -9.4]].map(([s, l], i) => { const p = yer(s, l); return { m: '3/gemilerin-karadan-yurutulmesi/merdane', x: p.x, z: p.z, r: p.r + 84 + i * 5, dy: i === 1 ? 0.2 : 0 }; }),
    ...SANCAK.map(([x, z]) => ({ m: '#karadan-gemiler/sancak', x, z, r: 0 })),
    // Yolun kenarında yedek kütükler, arabalar, fıçılar
    ...[668, 702, 731, 779, 834, 1444].flatMap((q, k) => dizi(6, (i) => { const p = yer(q + (i % 3) * 0.5 - (i > 2 ? 0.2 : 0) - (i === 5 ? 0.3 : 0), k % 2 ? 11.6 : -12.4); return { m: '3/gemilerin-karadan-yurutulmesi/merdane', x: p.x, z: p.z, r: p.r + 90 + ((i * 37) % 7) - 3, dy: i === 5 ? 0.42 : i > 2 ? 0.21 : -0.02 }; })),
    ...[[698, 13.5, 20], [768, 12.6, 200], [822, 14.5, 170], [1452, 22, 30]].map(([q, l, a], i) => { const p = yer(q, l); return { m: i % 2 ? '!3-araba-okuz' : '!3-araba-uzun', x: p.x, z: p.z, r: p.r + a }; }),
    ...[[709, -13.4], [710.2, -13.1], [709.7, -14.4], [776, -14], [777, -13.4], [1458, 15], [1459, 15.8]].map(([q, l], i) => { const p = yer(q, l); return { m: i % 3 === 2 ? '!3-sandik' : '!3-fici-kucuk', x: p.x, z: p.z, r: i * 50 }; }),
    ...[[KY[0] - 1.6, KY[1] + 2.8], [KY[0] + 1.2, KY[1] + 3.2]].map(([x, z]) => ({ m: '#karadan-gemiler/tug', x, z })),
    ...KAZAN.map((k) => ({ m: '!3-fici', x: k[0] + 1.9, z: k[1] + 1.1, r: 0 })), ...ATES.map((k) => ({ m: '!3-ates-ocagi', x: k[0], z: k[1] })), { m: '!3-odun-yigini', x: KAZAN[0][0] - 2.6, z: KAZAN[0][1] + 2.4, r: 30 },
  ],
  agac: () => [
    ...serp({ alan: [-640, -420, 760, 700], n: 900, ara: 10, tohum: 3, uygun: (x, z) => (ham(x, z) < 3 || yola(x, z).d < 24 || (z > 200 && Math.abs(x) < 460) || Math.hypot(x - 20, z - 40) < 90 || (x > -80 && x < 270 && z > 0 && z < 250) || Math.hypot(x + 580, z + 20) < 95 ? 0 : yumusak(fbm(x / 80, z / 80, 3, 7), 0.36, 0.56)) }).map((p) => ({ m: f.sec(['0/zeytin', '0/zeytin-yasli', '0/mese', '0/servi-olgun', '0/defne-agaccigi']), x: p.x, z: p.z, r: p.a, s: 0.7 + p.u * 0.45, dy: -0.35, lod: 'uzak' })),
    // Karşı yakada evlerin arasındaki ağaçlar
    ...serp({ alan: [-2100, 380, 300, 1700], n: 620, ara: 16, tohum: 31, uygun: (x, z) => (ham(x, z) < 6 || (x > -560 && z < 560) || !surlarB.some((w) => Math.hypot(w.x - x, w.z - z) < 560) ? 0 : 0.3 + yumusak(fbm(x / 90, z / 90, 3, 12), 0.45, 0.6)) }).map((p) => ({ m: f.sec(['0/mese', '0/servi-olgun', '0/zeytin-yasli']), x: p.x, z: p.z, r: p.a, s: 0.8 + p.u * 0.5, dy: -0.5, lod: 'uzak' })),
    ...[[-543, -34], [-536, -8], [-549, 6], [-560, 62], [-540, 74], [-527, 30]].map(([x, z], i) => ({ m: ['0/zeytin', '0/servi-genc', '0/mese'][i % 3], x, z, r: i * 70, s: 0.9 + 0.1 * (i % 3), dy: -0.25, lod: 'orta' })),
    ...serp({ alan: [-90, 60, 260, 240], n: 44, ara: 9, tohum: 6, uygun: (x, z) => (yola(x, z).d < 26 || !bos(x, z, 8) || Math.hypot(x - 45, z - 108) < 26 || (x > 40 && x < 200 && z > 100 && z < 136) ? 0 : 0.6) }).map((p) => ({ m: f.sec(['0/zeytin', '0/servi-genc', '0/zeytin-genc']), x: p.x, z: p.z, r: p.a, s: 0.85 + p.u * 0.3, dy: -0.2 })),
    ...serp({ alan: [-640, -40, 230, 250], n: 150, ara: 3.4, tohum: 8, uygun: (x, z) => (ham(x, z) < 1.5 || yola(x, z).d < 11 || !bos(x, z, 2) || Math.hypot(x + 575, z + 35) < 38 || Math.hypot(x - 60, z - 112) < 24 || (x > -30 && x < 130 && z > 130 && yola(x, z).d < 24) ? 0 : 0.6) }).map((p) => ({ m: f.sec(['0/alcak-cali', '0/cali-tasli', '0/maki-kume', '0/ot-obek']), x: p.x, z: p.z, r: p.a, s: 0.7 + p.u * 0.6 })),
    ...dizi(66, (i) => { const x = 96 + (i % 11) * 6.6, z = 34 + Math.floor(i / 11) * 7.2; return { m: '0/asma-sira', x: x + 24, z, r: 4 + f() * 3, lod: 'orta' }; }).filter((q) => yola(q.x, q.z).d > 16),
  ],
  cim: () => serp({ alan: [-20, 60, 150, 200], n: 9000, ara: 0.36, tohum: 21, uygun: (x, z) => { const d = yola(x, z).d; return d < 7 || !bos(x, z) ? 0 : yumusak(d, 7, 16) * yumusak(fbm(x / 8, z / 8, 3, 4), 0.36, 0.6); } }).map((p) => ({ x: p.x, z: p.z, s: 0.8 + p.u, t: Math.floor(p.v * 4) })),
  hareketli: [
    // Asıl gemi: ozel betiği bunu 24 gemiye çoğaltır, hepsini yol boyunca birlikte yürütür
    { m: '3/gemilerin-karadan-yurutulmesi/fusta-besikte', ad: 'gemi', x: 0, y: 0, z: 0, yol: YOL.map((p, i) => [p[0], p[1], YY[i]]), hiz: 0.0001, kurek: { en: 2.72, sn: 3, aci: 13, kalk: 0.1 } },
    ...dizi(2, (i) => ({ m: '#karadan-gemiler/irgat-kol', ad: 'irgat', x: IRG[i][0], y: h(...IRG[i]), z: IRG[i][1], r: 0 })),
    ...[[-760, 150, 200, 1], [-880, 70, 150, 0], [-700, 260, 215, 0], [-930, 210, 185, 1], [-800, 330, 170, 0]].map(([x, z, r, k]) => ({ m: '3/fusta-ve-kalyata/' + (k ? 'kalyata' : 'fusta'), ad: 'demirli', x, y: 0, z, r, yuz: 1, lod: 'orta' })),
  ],
  aksesuar: { cuval: { sekil: 'cuval', kemik: 'sirt' }, kova: { sekil: 'kova', kemik: 'elSag' }, borek: { m: '#karadan-gemiler/bork', kemik: 'bas', yer: [0, -0.02, 0] }, kavuk: { m: '#karadan-gemiler/sarik', kemik: 'bas', yer: [0, -0.01, 0] }, mesale: { sekil: 'mesale', kemik: 'elSag' }, mizrak: { sekil: 'mizrak', kemik: 'elSag' }, davul: { m: '#karadan-gemiler/davul', kemik: 'govde', yer: [0, 0.02, 0.3] } },
  kalabalik: () => {
    const y0 = (n) => dizi(n, () => [0, 0, 0, -50]);
    const etraf = ([x, z], r, n, a0 = 0, a1 = 360, yon = 180) => dizi(n, (i) => { const a = a0 + ((a1 - a0) * (i + 0.3 * f())) / n, q = (a * Math.PI) / 180, R = r * (0.92 + 0.2 * f()); return [x + Math.sin(q) * R, z + Math.cos(q) * R, a + yon + f.ara(-14, 14)]; });
    return [
      // Gemilere bağlı kişiler: yerlerini ozel betiği verir
      { ad: 'ceken0', kim: ['3-galata-tuccari', '4-kurt-arnavut-tasra'], yerler: y0(N * KISI * 0.25), yap: 'cek', klipler: ['yuru', 'alkis'], tohum: 4 },
      { ad: 'ceken1', kim: ['3-savunucu-rum-okcu', '4-kurt-arnavut-tasra'], yerler: y0(N * KISI * 0.25), yap: 'cek', klipler: ['yuru', 'alkis'], aksesuar: ['kavuk'], oran: 0.45, renk: '#c3cfd8', tohum: 5 },
      { ad: 'ceken2', kim: ['3-denizci-hamal', '4-kurt-arnavut-tasra'], yerler: y0(N * KISI * 0.25), yap: 'cek', klipler: ['yuru', 'alkis'], renk: '#c9d2b4', tohum: 6 },
      { ad: 'ceken3', kim: ['3-savunucu-rum-okcu', '3-denizci-hamal'], yerler: y0(N * KISI * 0.25), yap: 'cek', klipler: ['yuru', 'alkis'], aksesuar: ['kavuk'], oran: 0.4, renk: '#d9c7a4', tohum: 7 },
      { ad: 'manda', kim: '4-manda', yerler: y0(N * 3), yap: 'yuru', tohum: 9 },
      { ad: 'davulcu', kim: ['3-savunucu-rum-okcu', '3-galata-tuccari'], yerler: y0(N), yap: 'vur', aksesuar: ['davul'], tohum: 10 },
      { ad: 'mesaleci', kim: ['4-kurt-arnavut-tasra', '3-galata-tuccari'], yerler: y0(N * 2), yap: 'tut', aksesuar: ['mesale'], tohum: 11 },
      { ad: 'tayfa', kim: ['3-denizci-hamal', '4-kurt-arnavut-tasra'], yerler: y0(N * 5), yap: 'kurek', aksesuar: ['kavuk'], oran: 0.4, tohum: 12 },
      { ad: 'reis', kim: '3-galata-tuccari', yerler: y0(N), yap: 'alkis', tohum: 13 },
      // Irgatları çevirenler
      ...dizi(2, (i) => ({ ad: `irgat${i}`, kim: asker, yerler: y0(12), yap: 'yuru', aksesuar: ['kavuk'], oran: 0.3, tohum: 20 + i })),
      // Sırttaki durak: beyler kuzeye, yola bakar
      { ad: 'bey', kim: '3-soylu-erkek', yerler: [[BEY[0], BEY[1], 186]], yap: 'dur', aksesuar: ['kavuk'], renk: '#e7c98f' },
      { ad: 'maiyet', kim: ['3-soylu-erkek', '3-galata-tuccari'], yerler: [[-1.7, -1.0, 160], [1.8, -0.8, 205], [3.0, 0.6, 215], [-3.2, 0.5, 150]].map(([a, b, r]) => [BEY[0] + a, BEY[1] + b, r]), yap: 'dur', aksesuar: ['kavuk'], renk: '#c7b7d6' },
      { ad: 'solak', kim: '3-savunucu-rum-okcu', yerler: [[-5.2, -1.2, 175], [5.2, -1.0, 188], [6.6, 0.4, 200], [-6.4, 0.6, 160]].map(([a, b, r]) => [BEY[0] + a, BEY[1] + b, r]), yap: 'dur', aksesuar: ['borek'], renk: '#b9c6e0' },
      { ad: 'kosculer', kim: ['3-galata-tuccari', '4-kurt-arnavut-tasra'], yerler: [[KOS[0] - 0.55, KOS[1] + 0.95, 180], [KOS[0] + 0.55, KOS[1] + 0.95, 180]], yap: 'vur' },
      { ad: 'yagci', kim: ['3-denizci-hamal', '4-kurt-arnavut-tasra'], yerler: KAZAN.flatMap((k, i) => [[k[0] - 1.1, k[1] + 0.5, 110 + i * 20], [k[0] + 0.6, k[1] - 1.15, -30]]), yap: 'is' },
      ...dizi(2, (i) => { const a = KAZAN[i], b = sirt(748 + i * 12, -4.9), c = sirt(728 + i * 44, -5.2); return { ad: `tasiyici${i}`, kim: '3-sarnic-sucu', n: 3, yol: [[a[0] + 1.2, a[1] - 1.6], b, c], sira: 1, aralik: 7, dongu: 'gitgel', hiz: 1.0 }; }),
      { ad: 'dinlenen', kim: ['!3-kisi-oturan'], yerler: ATES.flatMap((k, i) => etraf(k, 1.7, 4, 20 + i * 40, 300)), renk: '#c79a86' },
      { ad: 'bekleyen', kim: asker, yerler: ATES.flatMap((k, i) => etraf(k, 2.9, 5, 60 + i * 30, 330)), yap: 'dur', aksesuar: ['borek', 'kavuk'], oran: 0.5 },
      { ad: 'nobetci', kim: ['3-savunucu-rum-okcu'], yerler: dizi(16, (i) => { const s = 610 + i * 18.5, l = (i % 2 ? 1 : -1) * 9.4, p = yer(s, l); return [p.x, p.z, p.r + (l > 0 ? 90 : -90) + f.ara(-25, 25)]; }).filter(([x, z]) => bos(x, z, 0.5)), yap: 'dur', aksesuar: ['mizrak'], renk: '#b9c6e0' },
      { ad: 'seyirci', kim: asker, yerler: dizi(26, (i) => { const s = 700 + i * 7.1 + f.ara(-2, 2), l = -f.ara(8.6, 11.2), p = yer(s, l); return [p.x, p.z, p.r - 90 + f.ara(-40, 40)]; }).filter(([x, z]) => bos(x, z, 0.6)), yap: 'dur', aksesuar: ['borek', 'kavuk'], oran: 0.5, renk: '#e2d4c0' },
      // Yol boyunca yedek kütük, halat ve su taşıyanlar; öne geçen yeniçeri kolu
      { ad: 'yukcu', kim: ['4-kurt-arnavut-tasra', '3-denizci-hamal'], n: 26, yol: dizi(9, (i) => sirt(610 + i * 36, 12.6)), sira: 2, yay: 1.5, aralik: 11, dongu: 'gitgel', hiz: 1.05, aksesuar: ['cuval', 'kova'], oran: 0.8 },
      { ad: 'kol', kim: '3-savunucu-rum-okcu', n: 24, yol: dizi(9, (i) => sirt(640 + i * 40, -14.6 - (i > 3 ? 7 : 0))), sira: 2, yay: 1.1, aralik: 1.9, dongu: 'sar', hiz: 0.95, aksesuar: ['borek'], renk: '#b9c6e0' },
      { ad: 'at', kim: '0-at-kir', yerler: [...KAT, [89, 106.8, 190], [92.2, 106.6, 172], [95, 107, 200], [90.4, 102.6, 5], [BEY[0] - 9, BEY[1] + 3, 120]], yap: 'dur' },
      // Haliç kıyısında karşılayanlar
      { ad: 'kiyida', kim: asker, yerler: [...dizi(22, (i) => { const s = KIYI_B - 36 + f() * 26, l = (i % 2 ? 1 : -1) * f.ara(8.6, 15), p = yer(s, l); return [p.x, p.z, p.r + (l > 0 ? 60 : -60) + f.ara(-25, 25)]; }), ...dizi(12, (i) => [-588.5 + 1.8 * f() + (i % 3) * 1.4, -31 + i * 2.5, -50 + f.ara(-25, 25)])].filter(([x, z]) => h(x, z) > 0.35 && Math.hypot(x - KY[0], z - KY[1]) > 11), yap: 'alkis', aksesuar: ['borek', 'kavuk'], oran: 0.5 },
      { ad: 'kiyibey', kim: ['3-soylu-erkek'], yerler: [[0, 0, -32], [1.3, 1.0, -18], [-0.9, 1.9, -48], [2.2, -0.6, -36]].map(([a, b, r]) => [KY[0] + a, KY[1] + b, r]), yap: 'dur', aksesuar: ['kavuk'], renk: '#e7c98f' },
      { ad: 'kiyimuhafiz', kim: ['3-savunucu-rum-okcu'], yerler: [[4.0, 3.1, -34], [5.1, 3.8, -28], [6.1, 4.6, -40], [7.2, 5.2, -33], [8.2, 6.0, -30], [9.3, 6.6, -36]].map(([a, b, r]) => [KY[0] + a, KY[1] + b, r]), yap: 'dur', aksesuar: ['borek'], renk: '#b9c6e0' },
    ];
  },
  isikler: [
    ...mesaleler.map((p) => ({ yer: [p.x, h(p.x, p.z) + 3.15, p.z], guc: 760, renk: '#ff9444', r: 0.16 })),
    ...[...KAZAN, ...ATES].map((k) => ({ yer: [k[0], h(...k) + 0.55, k[1]], guc: 420, renk: '#ff8030', r: 0.2 })),
    ...[[-34, 52], [10, 22], [58, 34], [100, 50], [-556, -40]].map(([x, z]) => ({ yer: [x, h(x, z) + 0.7, z], guc: 420, renk: '#ff8030', r: 0.2 })),
  ],
  hava: [
    { tur: 'ates', yerler: mesaleler.map((p) => [p.x, h(p.x, p.z) + 2.86, p.z]), boy: 0.62, parlak: 3.6 },
    { tur: 'halka', yerler: mesaleler.map((p) => [p.x, h(p.x, p.z) + 3.1, p.z]), boy: 1.25, renk: '#ff9040', parlak: 0.16 },
    { tur: 'duman', yerler: mesaleler.filter((p) => p.s > 640 && p.s < 900).map((p) => [p.x, h(p.x, p.z) + 3.4, p.z]), n: 9, boyut: [0.16, 0.8], omur: 4, hiz: 1, yogun: 0.16, koz: 0.8, renk: '#6b6570', ruzgar: [-0.8, 0, 0.3] },
    { tur: 'ates', yerler: [...KAZAN, ...ATES].map((k) => [k[0], h(...k) + 0.05, k[1]]), boy: 0.75 }, { tur: 'duman', yerler: ATES.map((k) => [k[0], h(...k) + 0.8, k[1]]), n: 18, boyut: [0.3, 1.9], omur: 7, hiz: 1.1, yogun: 0.24, koz: 0.6 },
    { tur: 'ates', yerler: [[-34, 52], [10, 22], [58, 34], [100, 50], [-556, -40]].map(([x, z]) => [x, h(x, z), z]), boy: 0.8 }, { tur: 'halka', yerler: [[-34, 52], [10, 22], [58, 34], [100, 50], [-556, -40]].map(([x, z]) => [x, h(x, z) + 0.6, z]), boy: 3, parlak: 0.4 },
    { tur: 'halka', yerler: surlarB.filter((_, i) => i % 4 === 1).map((q) => [q.x + 6, Math.max(0.3, q.y) + 11.5, q.z - 6]), boy: 5, renk: '#ffb066', parlak: 0.5 },
    { tur: 'bayrak', yerler: SANCAK.filter((_, i) => i % 3 !== 2).map(([x, z]) => [x, h(x, z) + 4.35, z]), boyut: [1.9, 1.2], renkler: ['#9c2420'], aci: 200 }, { tur: 'bayrak', yerler: SANCAK.filter((_, i) => i % 3 === 2).map(([x, z]) => [x, h(x, z) + 4.35, z]), boyut: [1.9, 1.2], renkler: ['#2f6a40'], aci: 200 },
    { tur: 'kus', yer: [-640, 26, 60], r: 60, n: 10 },
  ],
  bilgi: [
    { baslik: 'Yağlanmış kızak yolu', metin: 'Gemiler tekerlekli değil, kızaklı beşiklerin üstündeydi. Yere enine döşenen kütükler yağlandı, beşikler bunların üstünde kaydı. Kütüklerin aralığı ve yolun eni sahnede tahmindir.', yer: [...((p) => [p.x, p.y + 1.3, p.z])(yer(742, -3.4))], duzey: 'tahmin', kaynak: [{ ad: 'Kritoboulos 1.42 (§173–175)', url: 'https://deremilitari.org/?p=2852' }], menzil: 20 },
    { baslik: 'Halat, makara, ırgat', metin: 'Halatlar geminin burnundan makaralara ve ırgatlara gidiyordu. Kimi yerde insanlar ve koşum hayvanları doğrudan çekti, inişte gemi arkadan tutuldu. Her gemide kaç kişinin çalıştığı yazılı değildir.', yer: [IRG[0][0], h(...IRG[0]) + 1.9, IRG[0][1]], duzey: 'tahmin', kaynak: [{ ad: 'Pears, The Destruction of the Greek Empire, s. 269–276', url: 'https://www.gutenberg.org/ebooks/58119' }], menzil: 20 },
    { baslik: 'Karada açılan yelkenler', metin: 'Tayfa gemilerin içindeydi: yelkenler açılmış, kürekçiler denizdeymiş gibi kürek çekiyor, davul ve düdük sesleri eşlik ediyordu. Kritoboulos bu görüntüyü uzun uzun anlatır.', yer: [...((p) => [p.x, p.y + 4.4, p.z])(yer(700, -6.6))], duzey: 'belgeli', kaynak: [{ ad: 'Kritoboulos 1.42 (§174–176)', url: 'https://deremilitari.org/?p=2852' }], menzil: 24 },
    { baslik: 'Hangi yoldan?', metin: 'Güzergâh kesin değil. Tophane’den Kasımpaşa’ya inen kısa yol da, Dolmabahçe’den Taksim üzerinden giden uzun yol da savunulur. Sahne kısa yolu, bugünkü arazinin yükseltisiyle gösterir; ikisi de yetmiş metreyi bulan sırtı aşar.', yer: [BEY[0] + 4, h(...BEY) + 1.7, BEY[1] - 4], duzey: 'tahmin', kaynak: [{ ad: 'Emecen, Konstantinopolis’in Son Kuşatması ve Düşüşü', url: 'https://istanbultarihi.ist/assets/uploads/pdf/konstantinopolisin-son-kusatmasi-ve-dususu-55.pdf' }, { ad: 'Capulli vd. 2023', url: 'https://www.mdpi.com/2571-9408/6/2/85' }], menzil: 18 },
    { baslik: 'Galata', metin: 'Aşağıdaki sur ve kule Ceneviz kolonisi Galata’nındır. Koloni kuşatmada tarafsız kaldığını söylüyordu; gemiler surlarının arkasındaki tepeden geçirildi.', yer: [...((q) => [q[0], h(...q) + 1.8, q[1]])(sirt(800, -30))], duzey: 'belgeli', kaynak: [{ ad: 'Kritoboulos 1.42; Pears, s. 269–276', url: 'https://www.gutenberg.org/ebooks/58119' }], menzil: 18 },
  ],
  gez: { baslangiclar:  {'gemiler-karadan': [108.5, 145.5, 98], 'gemiler-harita': [24, 135.5, 254], zonaro:  [-577, -38, -38]}, alanlar:  {zonaro:  {alan:  [-604, -64, -546, -14], kapali:  [[-569, -45.4, 5.5], [-556, -40, 1.6]]}}, baslangic: [...sirt(772, -11.5), -30, h(...sirt(772, -11.5)) + 0.3], alan: [-8, 124, 112, 184], adim: 0.25, yasak: [[...dizi(17, (i) => sirt(700 + i * 11, 40)), ...dizi(17, (i) => sirt(700 + (16 - i) * 11, -4.6))]] },
  pisir: { zeminYogun: 1.05, ortam: [-640, -60, 240, 230] },
  cekim: {
    'gemiler-karadan': { yol: [{ p: K3(752, -16, 9), b: B3(690, 0, 5), a: 44 }, { p: K3(721.5, -5.9, 2.0), b: B3(693, 0.5, 5.6), a: 46 }, { p: K3(725.5, -6.6, 2.2), b: B3(697, 0, 5.2), a: 45 }], sure: 44 },
    'gemiler-harita': { yol: [{ p: K3(822, 34, 16), b: B3(660, -10, 0), a: 44 }, { p: K3(800, 17, 6.4), b: B3(655, -4, 2), a: 42 }, { p: K3(806, 18, 6.2), b: B3(700, -60, -4), a: 46 }, { p: K3(824, 19, 5.4), b: B3(852, -110, -6), a: 46 }, { p: K3(842, 21, 5.4), b: B3(1060, -120, -4), a: 46 }], sure: 60 },
    zonaro: { poz: 2.3, yol: [{ p: P(-540, -80, 13), b: [-605, 1, 2], a: 34 }, { p: P(-556, -57, 3.1), b: [-604, 5.4, 2], a: 29 }, { p: P(-559, -55, 3.0), b: [-608, 5.2, 2], a: 29 }], sure: 44 },
  },
  ses: { ruzgar: 0.35, davul: 0.6, kalabalik: 0.6, ates: 0.35, tezahurat: 0.15, at: 0.05, deniz: 0.15 },
  belge: {
    ozet: 'Gemilerin karadan geçirildiğini kuşatmayı gören ya da görenlerden dinleyen yazarlar anlatır: yağlanmış kütükler, kızaklı beşikler, halatlar, açık yelkenler, davullar. Yolun yeri ve gemi sayısı tartışmalıdır. Arazi bugünkü yükseltiden, kıyı 1453 kıyısından alınmıştır.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'Kritoboulos 1.42 (§173–176)', url: 'https://deremilitari.org/?p=2852' }, { ad: 'Pears, The Destruction of the Greek Empire, s. 269–276', url: 'https://www.gutenberg.org/ebooks/58119' }, { ad: 'Emecen, Konstantinopolis’in Son Kuşatması ve Düşüşü', url: 'https://istanbultarihi.ist/assets/uploads/pdf/konstantinopolisin-son-kusatmasi-ve-dususu-55.pdf' }, { ad: 'Capulli vd. 2023, Heritage 6/2', url: 'https://www.mdpi.com/2571-9408/6/2/85' }],
    temsili: ['Güzergâh (Tophane–Kasımpaşa yolu seçildi)', 'Gemiler arasındaki mesafe ve çeken kişi sayısı', 'Asker giysileri: dönemin Galata ve şehir figürlerinden uyarlandı', 'Meşalelerin, ırgatların ve çadırların yeri', 'Sancakların rengi ve biçimi', 'Kıyıda ve sırtta duran beyler: kaynak kimin nerede durduğunu söylemez', 'Gök ve hava'],
  },
  ozel: 'karadan-gemiler',
};
export { yer, KIYI_B, KIYI_D, h, N, ARA, KISI };
