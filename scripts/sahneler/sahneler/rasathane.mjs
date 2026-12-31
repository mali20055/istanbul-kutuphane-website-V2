// Takiyüddin'in rasathanesi, Tophane sırtı, 12 Kasım 1577 akşamı (Ramazan 985'in ilk gecesi): kuyruklu yıldızın göründüğü akşam. İç mekân + açık teras.
// X sağ, +Z terasa ve şehre bakar. −Z pusulada 38°: gerçek yön = sahne yönü + 38°. Döşeme 0 = deniz seviyesinden 86,1 m (sırt 82,9 m; yapı alçak bir set üstünde).
// Gök (kuyruklu yıldız, Ay, gezegenler, yıldızlar) ozel/rasathane.ts'te; o akşam 17.45'in hesabıdır. Kişiler modeller/rasathane/figur.mjs'ten.
import fs from 'node:fs';
import { rastgele, fbm, yumusak, serp, dizi, arazi } from '../ortak.mjs';
import { URETIM } from '../yollar.mjs';
import { KISI } from '../modeller/rasathane/figur.mjs';
const R = '#rasathane/', f = rastgele(1577), ACI = 38, DER = Math.PI / 180, YK = 86.1, ham = arazi(41.03214, 28.97628, ACI);
const h = (x, z) => { const y = ham(x, z) - YK, u = Math.max(0, Math.hypot(Math.max(0, Math.abs(x) - 10), Math.max(0, z - 15, -9 - z))); return y + yumusak(u, 6, 60) * 1.6 * (fbm(x / 40, z / 40, 3, 5) - 0.5) + 0.25 * (fbm(x / 6, z / 6, 2, 9) - 0.5) - 0.4; };
// ---- yerleşim: gezilen dünyanın evleri ve anıtları bu sahnenin kökenine taşınır
const G0 = (-1.296446 * Math.PI) / 180, C0 = Math.cos(G0), S0 = Math.sin(G0), OX = 1973.9987, OZ = -1867.2187, C = Math.cos(ACI * DER), S = Math.sin(ACI * DER);
const tasi = (x, z) => { const dx = x - OX, dn = -(z - OZ), E = dx * C0 - dn * S0 - 165.6, N = dx * S0 + dn * C0 - 335.3; return [E * C - N * S, -E * S - N * C]; };
const W3 = `${URETIM}/world-data/3-konstantinopolis-1453/`, W4 = `${URETIM}/world-data/4-dersaadet-1890/`, gorunur = (x, z) => z > 90 && Math.abs(Math.atan2(x, z)) < 58 * DER && Math.hypot(x, z) < 3300;
const evler = []; for (const d of fs.readdirSync(`${W3}bolge`)) { if (!d.endsWith('.json')) continue; const [i, j] = d.slice(0, -5).split('_').map(Number), [cx, cz] = tasi(i * 128 + 64, j * 128 + 64); if (!gorunur(cx, cz + 90)) continue; const b = JSON.parse(fs.readFileSync(`${W3}bolge/${d}`)), K = Object.fromEntries(b.yapilar.sutun.map((k, n) => [k, n]));
  for (const q of b.yapilar.satir) { const m = b.modeller[q[K.m]]; if (/surlari|kulube|cesme|kuyu|atolye|surlar|kilise|manastir|sutun|kemer/.test(m)) continue; const [x, z] = tasi(q[K.x], q[K.z]); if (gorunur(x, z)) evler.push({ x, z, r: q[K.yaw] - 1.3 + ACI }); } }
const anit = (ad, w = W4) => { const L = JSON.parse(fs.readFileSync(`${w}anitlar.json`)), a = (L.anitlar ?? L).find((q) => q.model.endsWith(ad)), [x, z] = tasi(a.konum[0], a.konum[2]); return { m: a.model.replace(/^claude\/(\d)-/, '$1/'), x, z, y: a.konum[1] - YK, r: a.yaw - 1.3 + ACI, lod: 'uzak', modul: false }; };

// 1577'de şehir 1453'tekinden kat kat kalabalıktı: her evin yanına iki üç ev daha
// terastan görünmeyen (sırtın ardında kalan) evler konmaz
const acik = (x, z) => { const y1 = ham(x, z) - YK + 9; for (let k = 0.03; k < 0.98; k += 0.03) if (ham(x * k, z * k) - YK > 2.2 + (y1 - 2.2) * k) return false; return true; };
const SEHIR = evler.flatMap((q, i) => dizi(3, (k) => ({ x: q.x + (k ? f.ara(-34, 34) : 0), z: q.z + (k ? f.ara(-34, 34) : 0), r: q.r + (k ? f.sec([0, 90, 180, -90]) + f.ara(-9, 9) : 0) }))).filter((q) => ham(q.x, q.z) > 2.5 && (q.z > 420 || Math.abs(q.x) > 150)).filter((q) => f() < (Math.hypot(q.x, q.z) < 1200 ? 0.62 : 0.34) && acik(q.x, q.z));
const EV = ['3/ev7-dar-gurfeli', '3/ev-iki-katli-gurfeli/terasli'], GEV = ['3/ev7-galata-sivali', '3/galata-ceneviz-evi/badanali'];
// 1,3 km'den öte seyrelir, kalan ev biraz genişler. Terasın hiçbir yerinden görünmeyen ev (öndeki evlerin ve tepenin ardı) konmaz; yerler 0,5 m, dönüş 7,5° adımla yuvarlanır: sahne.json küçülür, görüntü aynı kalır
const EVB = { '3/ev7-dar-gurfeli': [2.5, 6.6], '3/ev-iki-katli-gurfeli/terasli': [3.7, 6.9], '3/ev7-galata-sivali': [2.4, 13.9], '3/galata-ceneviz-evi/badanali': [4.2, 9.3] }, yv = (v, a) => Math.round(v / a) * a;
let SEC = null;
const sehir = (h) => (SEC ??= (() => {
  const L = SEHIR.map((q, i) => { const m = (q.z < 900 ? GEV : EV)[i % 2], x = yv(q.x, 0.5), z = yv(q.z, 0.5); return { m, x, z, y: yv(h(x, z) - 0.9, 0.25), r: yv(q.r, 7.5), sy: yv(0.9 + 0.35 * f(), 0.0625), lod: 'uzak', modul: true }; }).filter((q, i) => { const d = Math.hypot(q.x, q.z); if (d < 1300) return true; q.sx = 1.25; q.sz = 1.25; return (i * 0.618034) % 1 < (d < 2000 ? 0.82 : 0.7); }), gor = new Set();
  const N = 2100, DB = (126 / N) * DER, A0 = -63 * DER, ADIM = 15;
  for (const [gx, gz] of [[-8.9, 14.4], [0, 14.4], [8.9, 14.4], [-6, 0], [6, 0]]) {
    const ufuk = new Float64Array(N).fill(-9), S2 = L.map((q) => ({ q, d: Math.hypot(q.x - gx, q.z - gz), a: Math.atan2(q.x - gx, q.z - gz) })).sort((a, b) => a.d - b.d);
    for (let d = ADIM, i = 0; d < 3400 && i < S2.length; d += ADIM) {
      const son = []; for (; i < S2.length && S2[i].d < d; i++) { let say = 0; const { q, d: u, a } = S2[i], [yar, boy] = EVB[q.m], w = (yar * 1.5 * (q.sx ?? 1)) / u, t = (q.y + boy * q.sy * 0.7 - 2.1) / u, b0 = Math.max(0, Math.floor((a - w - A0) / DB)), b1 = Math.min(N - 1, Math.floor((a + w - A0) / DB));
        for (let b = b0; b <= b1; b++) if (t > ufuk[b]) say++;
        if (say > (b1 - b0) * 0.4) gor.add(q);
        son.push([Math.ceil((a - (yar * 0.85) / u - A0) / DB), Math.floor((a + (yar * 0.85) / u - A0) / DB) - 1, (q.y + boy * q.sy * 0.62 - 2.1) / u]); }
      for (const [b0, b1, t] of son) for (let b = Math.max(0, b0); b <= b1 && b < N; b++) if (t > ufuk[b]) ufuk[b] = t;
      for (let b = 0; b < N; b++) { const a = A0 + (b + 0.5) * DB, t = (h(gx + Math.sin(a) * d, gz + Math.cos(a) * d) - 2.3) / d; if (t > ufuk[b]) ufuk[b] = t; }
    } }
  return L.filter((q) => gor.has(q));
})());
const isik = (h) => sehir(h).filter((q) => Math.hypot(q.x, q.z) > 480).filter((q, i, L) => i % Math.ceil(L.length / 190) === 0).map((q) => [q.x, q.y + 5.5, q.z]);
// yan yamaçlar: terastan doğuya ve batıya bakınca çıplak kalmasın (şehrin ve kuyruklu yıldızın önü açık kalır; batıda 0–11 m şeridi boş: ortam ışığı ızgarasının kenarındaki fener orada ağacı boyuyor)
const yan = (x, z) => { const a = Math.abs(Math.atan2(x, z)) / DER, d = Math.hypot(x, z), n = fbm(x / 70, z / 70, 3, 21); return a < 60 || a > 128 || d < 48 || ham(x, z) < 6 || (x < 0 && z > 0 && z < 11) ? 0 : 0.10 + yumusak(n, 0.42, 0.62) * 0.9; };
const YAMAC = [...serp({ alan: [-420, -230, 420, 220], n: 190, ara: 7, tohum: 71, uygun: yan }), ...serp({ alan: [-1100, -500, 1100, 560], n: 170, ara: 13, tohum: 72, uygun: (x, z) => (Math.hypot(x, z) < 300 ? 0 : yan(x, z)) })];
const TASLAR = serp({ alan: [-130, 24, 130, 330], n: 200, ara: 9, tohum: 5, uygun: (x, z) => (Math.abs(x + 6 - z * 0.16) < 20 + z * 0.10 ? 0 : 0.7) });
// ---- oda ve teras
const MASA = [-0.6, -2.8], MY = 0.48, KURE = [-4.75, -1.25], HALKA = [-3.75, 6.7], HK = 3.02, SAAT = [-5.95, -2.85], TAK = [-0.95, -0.92];
const LAMBA = [[0.35, -2.8], [3.4, -2.5], [-2.9, -3.0], [-1.9, -1.0], [-5.0, -1.4], [-4.4, -6.0], [5.4, -4.5], [-0.9, -6.4]], TAV = 5.9, AL = 2.79; // tavandan sarkan kandiller; alevin tavandan uzaklığı
const MUM = [[0.30, 0.10], [-2.05, 0.38], [2.15, 0.10]].map(([x, y]) => [MASA[0] + x, MY + 0.49, MASA[1] - y]);
const SAMDAN = [[-5.6, -5.0], [5.9, -4.0]], FENER = [[-0.9, 9.0], [-8.2, 5.6], [5.1, 4.6], [2.0, 9.5], [-7.6, 12.6], [-4.9, 3.1]], KATIP = [1.15, 8.2];
const g = (ad, kim, yerler, yap = 'is', o = {}) => ({ ad, kim: [].concat(kim).map((k) => KISI(k)), yerler, yap, tohum: 40 + ad.length * 7, ...o });
const bak = (x, z, [a, b]) => (Math.atan2(a - x, b - z) * 180) / Math.PI, KY = [-26.6, 96.4]; // kuyruklu yıldızın yönünde uzak nokta
const DURAN = [[-2.95, -1.62], [-1.0, -1.6], [0.75, -1.62], [2.75, -2.9], [-1.95, -4.02], [-0.1, -4.05], [3.6, -0.95], TAK, [0.25, -0.62], [-4.05, -0.62], [-5.55, -0.55], [1.2, 2.5], [0.05, 3.25], KATIP, [-6.1, 4.7], [-3.05, -5.25], [-4.35, -6.2], [5.7, 5.9], [7.7, 6.1], [-4.7, 11.7]].map(([x, z]) => [x, z, 0.36]);
const alev = [...LAMBA.map(([x, z]) => [x, TAV - AL, z]), ...MUM, ...SAMDAN.map(([x, z]) => [x, 1.46, z]), ...FENER.map(([x, z]) => [x, 1.73, z])];
export default {
  id: 'rasathane', ad: 'Takiyüddin’in rasathanesi', tarih: '12 Kasım 1577', odak: [-0.5, -1], yaricap: 15, yakinMenzil: 45, ortaMenzil: 130, ozel: 'rasathane',
  gok: { hdr: 'gece', gunes: { az: 62, yuk: 44, guc: 0.42, renk: '#9db4ea' }, siddet: 0.115, pozlama: 1.55, ic: true, titresim: 0.04, yansima: 0.55, sis: { renk: '#1c2438', gunes: '#4a3a3c', uzak: 5200, tavan: 0 } },
  zemin: { kare: [-26, 16, 26, 60], adim: 3, buyume: 1.12, uzak: 3400, h, kat: ['toprak', 'ot', 'cayir', 'yamac'], olcek: [3, 3.4, 4, 9], agirlik: (x, z) => { const n = fbm(x / 22, z / 22, 3, 4); return [0.4 + yumusak(n, 0.5, 0.7), 0.9, yumusak(n, 0.35, 0.55), 0.3]; } },
  deniz: { y: -YK, dalga: 0.1, yon: 210, renk: '#0b1626', sig: '#14283a', berrak: 0.5, boyut: 5200 },
  yapilar: (h) => [
    { m: R + 'oda', x: 0, z: 0, y: 0, lod: 'yakin', modul: false }, { m: R + 'dis', x: 0, z: 0, y: 0, lod: 'yakin', modul: false }, { m: R + 'teras', x: 0, z: 0, y: 0, lod: 'yakin', modul: false },
    // kuzey duvarı minyatürdeki gibi: badem dalı panosu, yanında kitap rafları; batıda uzun raf ve saat, doğuda kapı ve raf
    ...[[-1.7, 1.02], [1.35, 1.02], [4.4, 1.02]].map(([x, y]) => ({ m: R + 'raf-2', x, y, z: -7.78, r: 0, lod: 'yakin', modul: false })),
    { m: R + 'raf-3', x: -6.58, y: 0.07, z: -5.35, r: 90, lod: 'yakin', modul: false }, { m: R + 'raf-2', x: 6.58, y: 1.02, z: -3.35, r: -90, lod: 'yakin', modul: false },
    { m: R + 'saat', x: SAAT[0], y: 0, z: SAAT[1], r: 90, lod: 'yakin', modul: false }, { m: R + 'masa', x: MASA[0], y: 0, z: MASA[1], lod: 'yakin', modul: false }, { m: R + 'kure', x: KURE[0], y: 0, z: KURE[1], r: 38, lod: 'yakin', modul: false },
    ...[[-2.2, -2.8, 90], [0.9, -2.8, 90], [3.9, -4.9, 84]].map(([x, z, r]) => ({ m: R + 'hali', x, y: 0, z, r, gecilir: true, lod: 'yakin', modul: false })), { m: R + 'cekmece', x: 4.5, y: 0.01, z: -1.5, r: -58, lod: 'yakin', modul: false }, { m: R + 'cekmece', x: KATIP[0] - 0.95, y: 0.005, z: KATIP[1] + 0.05, r: 90, lod: 'yakin', modul: false }, { m: R + 'hali', x: -3.4, y: 0, z: -6.05, r: 4, gecilir: true, lod: 'yakin', modul: false },
    // teras
    { m: R + 'iskele', x: HALKA[0], y: 0, z: HALKA[1], lod: 'yakin', modul: false }, { m: R + 'libne', x: 7.0, y: 0, z: 8.4, r: 142, lod: 'yakin', modul: false }, { m: R + 'subeteyn', x: -7.3, y: 0, z: 3.3, r: 142, lod: 'yakin', modul: false }, { m: R + 'semt', x: -3.4, y: 0, z: 12.6, r: 0, lod: 'yakin', modul: false },
    // şehir: yerleri gerçek (yükselti Copernicus GLO-30), 1577'de ayakta olan büyük yapılar
    ...['4-suleymaniye-camii', '4-sehzade-camii', '4-fatih-camii', '4-ayasofya', '4-topkapi-adalet-kulesi'].map((a) => anit(a)), anit('3-galata-kulesi', W3),
    ...sehir(h),
    // sırttaki komşular: bağ evleri
    ...[['3/ev-tek-katli-yigma/avlulu', -46, 74, 150], ['3/ev-iki-katli-gurfeli/balkonlu', 34, 58, 190], ['3/ev-tek-katli-yigma/sokak', 52, 92, 170], ['3/ev-iki-katli-gurfeli/terasli', -78, 118, 130], ['3/ev-tek-katli-yigma/avlulu', 24, 128, 200]].map(([m, x, z, r]) => ({ m, x, z, r, dy: -0.4, lod: 'orta', modul: false })),
  ],
  esya: () => [
    { m: R + 'masa-ustu', x: MASA[0], y: MY + 0.002, z: MASA[1], r: 0 }, ...LAMBA.map(([x, z], i) => ({ m: R + 'kandil', x, y: TAV, z, r: i * 50, golgesiz: true })), ...SAMDAN.map(([x, z]) => ({ m: R + 'ayakli-samdan', x, y: 0, z })), ...FENER.map(([x, z], i) => ({ m: R + 'fener-dikme', x, y: 0, z, r: i * 40, golgesiz: true })),
    ...[[-2.95, -1.62], [-1.0, -1.6], [0.75, -1.62], [2.75, -2.9], [-1.95, -4.02], [-0.1, -4.05], [3.6, -0.95], KATIP, [-3.05, -5.25], [-4.35, -6.2]].map(([x, z], i) => ({ m: R + (i % 2 ? 'minder-b' : 'minder-a'), x, y: 0.004, z, r: i * 7 - 10 })),
    { m: R + 'yer-kagit', x: 3.9, y: 0.014, z: -4.95, r: 20 }, { m: R + 'yer-kagit', x: -3.2, y: 0.014, z: -6.25, r: 200 }, { m: R + 'buyuk-pergel', x: -5.55, y: 0, z: -6.95, r: 40 },
  ],
  agac: () => [
    ...TASLAR.slice(0, 46).map((p) => ({ m: f.sec(['0/servi-olgun', '0/mese', '0/zeytin', '0/servi-genc', '0/defne-agac'].slice(0, 4)), x: p.x, z: p.z, r: p.a, s: 0.7 + p.u * 0.35, dy: -0.2, lod: 'orta' })),
    ...dizi(70, (i) => ({ m: '0/asma-sira', x: -30 + (i % 7) * 7 + (i / 7) * 0.8, z: 26 + Math.floor(i / 7) * 5.4, r: 4 + f() * 3, lod: 'orta' })),
    ...serp({ alan: [-1500, 1300, 1500, 2800], n: 260, ara: 24, tohum: 31, uygun: (x, z) => (ham(x, z) < 6 ? 0 : 0.5) }).map((p) => ({ m: f.sec(['0/mese', '0/servi-olgun']), x: p.x, z: p.z, r: p.a, s: 0.8 + p.u * 0.5, dy: -0.5, lod: 'uzak' })),
    ...YAMAC.map((p) => { const d = Math.hypot(p.x, p.z), yak = d < 260; return { m: p.u < 0.3 ? '0/alcak-cali' : p.u < 0.62 && yak ? '0/zeytin' : p.u < 0.86 ? '0/mese' : '0/servi-olgun', x: p.x, z: p.z, r: p.a, s: 0.55 + ((p.u * 7.3) % 1) * 0.4 + (p.u < 0.3 ? 0.8 : 0), dy: -0.25, lod: yak && p.u >= 0.3 ? 'orta' : 'uzak' }; }),
  ],
  hareketli: [
    { m: R + 'halka-ic', ad: 'halka-ic', x: HALKA[0], y: HK, z: HALKA[1] }, { m: R + 'ibre', ad: 'ibre', x: SAAT[0] + 0.27, y: 1.05, z: SAAT[1] - 0.15, r: 90 },
  ],
  aksesuar: {
    usturlap: { m: R + 'usturlap-el', kemik: 'elSag', yer: [0, -0.04, 0.04] }, rubu: { m: R + 'rubu-el', kemik: 'elSag', yer: [0.02, 0.06, 0.05] }, pergel: { m: R + 'pergel-el', kemik: 'elSag', yer: [0, -0.02, 0.05] }, kalem: { m: R + 'kalem-el', kemik: 'elSag', yer: [0, 0, 0.05], don: [25, 0, 0] },
    fener: { sekil: 'fener', kemik: 'elSag' }, kitap: { sekil: 'kitap', kemik: 'elSol' },
  },
  kalabalik: () => [
    // Uzun masanın çevresi
    g('m1', 's-uzanan', [[-2.95, -1.62, 176, 0.1]]), g('m2', 's-katip', [[-1.0, -1.6, 184, 0.1]], 'is', { aksesuar: ['kalem'] }), g('m3', 's-rub', [[0.75, -1.62, 196, 0.1]], 'is', { aksesuar: ['rubu'] }), g('m4', 's-anlatan', [[2.75, -2.9, 268, 0.1]]),
    g('m5', 's-okur', [[-1.95, -4.02, 8, 0.1]], 'dur'), g('m6', 's-pergel', [[-0.1, -4.05, -6, 0.1]], 'is', { aksesuar: ['pergel'] }), g('m7', 's-dinleyen', [[3.6, -0.95, 128, 0.1]], 'is', { aksesuar: ['kalem'] }),
    // Takiyüddin usturlabı kaldırır; yanındaki kitaptan okur
    g('takiyuddin', 'a-usturlap', [[TAK[0], TAK[1], 40, 0]], 'is', { aksesuar: ['usturlap'] }), g('okuyan', 'a-okur', [[0.25, -0.62, 262, 0]], 'dur'),
    // Yer küresinin başındakiler
    g('kure', 'a-kure', [[-4.05, -0.62, 228, 0]]), g('kure2', 'a-anlatan', [[-5.55, -0.55, 128, 0]]),
    // Teras: kuyruklu yıldızı gösteren, halkalı kürede çalışan beş kişi (manzumede her alette beş kişi)
    g('gosteren', 'a-gosteren', [[1.2, 2.5, bak(1.2, 2.5, KY), 0]], 'dur'), g('soran', 'a-genc', [[0.05, 3.25, 62, 0]]),
    g('halka1', 'a-gozcu', [[-1.62, 6.3, -78, 0]], 'is', { aksesuar: ['rubu'] }), g('halka2', 'a-ayarci', [[-5.55, 4.45, 38, 0]]), g('halka3', 'a-kure', [[-2.2, 9.35, 212, 0]]), g('halka4', 's-katip', [[KATIP[0], KATIP[1], 270, 0.1]], 'is', { renk: '#a9b6c9', aksesuar: ['kalem'] }), g('subeteyn', 'a-gosteren', [[-6.1, 4.7, 212, 0]], 'dur', { renk: '#e2c79a' }),
    g('yer1', 's-dinleyen', [[-3.05, -5.25, 184, 0.1]], 'is', { renk: '#b9c4a4' }), g('yer2', 's-pergel', [[-4.35, -6.2, 92, 0.1]], 'is', { renk: '#9fb3d0', aksesuar: ['pergel'] }),
    { ad: 'fenerci', kim: [KISI('a-fener')], n: 1, yol: [[3.1, 1.6], [3.0, 5.6], [2.9, 8.6], [2.75, 10.5], [0.4, 11.3]], yay: 0, dongu: 'gitgel', hiz: 0.6, aksesuar: ['fener'], tohum: 8 },
    g('libne1', 'a-gozcu', [[5.7, 5.9, 22, 0]], 'is', { renk: '#efe0cc' }), g('libne2', 'a-ayarci', [[7.7, 6.1, -14, 0]], 'is', { renk: '#dfe6da' }), g('semt1', 'a-genc', [[-4.7, 11.7, 55, 0]], 'is', { renk: '#e6dccb' }),
    // Odanın dibi: rafa kitap götüren
    { ad: 'kitapci', kim: [KISI('a-genc')], n: 1, yol: [[4.9, -6.6], [2.6, -6.75], [-0.9, -6.75]], yay: 0, dongu: 'gitgel', hiz: 0.55, renk: '#dfe6d2', aksesuar: ['kitap'], tohum: 19 },
  ],
  isikler: [
    ...LAMBA.map(([x, z]) => ({ yer: [x, TAV - AL + 0.12, z], guc: 62, renk: '#ffb572', r: 0.10 })), ...MUM.map((p) => ({ yer: [p[0], p[1] + 0.08, p[2]], guc: 15, renk: '#ffae66', r: 0.04 })), ...SAMDAN.map(([x, z]) => ({ yer: [x, 1.55, z], guc: 30, renk: '#ffb069', r: 0.05 })),
    ...FENER.map(([x, z]) => ({ yer: [x, 1.78, z], guc: 58, renk: '#ffb066', r: 0.10 })), ...[[-2.8, 4.9, -4.6], [2.8, 4.9, -4.6]].map((yer) => ({ yer, guc: 70, renk: '#ffcf9a', r: 0.9 })),
  ],
  hava: (h) => [
    { tur: 'ates', yerler: alev, boy: 0.10 }, { tur: 'halka', yerler: alev.map(([x, y, z]) => [x, y + 0.05, z]), boy: 0.55, renk: '#ffa858', parlak: 0.2 },
    { tur: 'halka', yerler: isik(h), boy: 6, renk: '#ffb469', parlak: 0.55 }, { tur: 'toz', kutu: [-6, 0.4, -7.4, 6, 4.4, -0.2], n: 220, boy: 0.005, renk: '#ffd9a4' },
    { tur: 'duman', yerler: [[-46, h(-46, 74) + 6, 74], [34, h(34, 58) + 8.5, 58]], n: 12, boyut: [0.4, 3.4], omur: 12, hiz: 0.7, yogun: 0.16, renk: '#7d8294', ruzgar: [0.5, 0, 0.1] },
  ],
  bilgi: [
    { baslik: 'Kuyruklu yıldız', yer: [0.8, 2.5, 2.8], menzil: 18, duzey: 'belgeli', metin: 'Saray şairi Alâeddin Mansur, yıldızın Ramazan’ın ilk gecesinde, 12 Kasım 1577’de göründüğünü ve kırk gün kaldığını yazar. Takiyüddin bunu İran seferi için iyiye yordu. Gökte yıldızın, hilalin, Satürn’ün ve öbür yıldızların yeri o akşamın hesabıdır.', kaynak: [{ ad: 'Aydın Sayılı, “Alâuddin al-Mansur’s Poems on the Istanbul Observatory”, Belleten 20 (1956)', url: 'https://belleten.gov.tr/tam-metin-pdf/1224/eng' }, { ad: 'NASA/JPL Small-Body Database, C/1577 V1', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=C%2F1577%20V1' }] },
    { baslik: 'Halkalı küre', yer: [HALKA[0] + 0.9, 3.4, HALKA[1] - 2.4], menzil: 18, duzey: 'belgeli', metin: 'Zâtü’l-halak, iç içe halkalarla yıldızların enlem ve boylamını ölçen aletti. Rasathanenin ilk aleti oydu; minyatürde ahşap bir iskelet içinde, başında beş kişiyle çizilidir. Manzume de her alette beş kişinin çalıştığını söyler: gözlemciler, bir kâtip, bir yardımcı.', kaynak: [{ ad: 'Aydın Sayılı, Belleten 20 (1956), beyit 87–92', url: 'https://belleten.gov.tr/tam-metin-pdf/1224/eng' }, { ad: 'Şehinşahnâme, İÜ Nadir Eserler Kütüphanesi F.1404' }] },
    { baslik: 'Saniyeyi gösteren saat', yer: [SAAT[0] + 0.4, 2.35, SAAT[1]], menzil: 12, duzey: 'belgeli', metin: 'Takiyüddin gözlemlerinde kadranı dakikayı ve saniyeyi de gösteren mekanik bir saat kullandı. Yıldızların bir noktadan geçiş anını kaydederek yerlerini daha kesin buluyordu. Saatin buradaki biçimi, minyatürdeki masa saatinden yola çıkan bir tahmindir.', kaynak: [{ ad: 'Sevim Tekeli, 16’ncı Asırda Osmanlılarda Saat ve Takiyüddin’in “Mekanik Saat Konstrüksiyonuna Dair En Parlak Yıldızlar” Adlı Eseri (1966)' }, { ad: 'İhsan Fazlıoğlu, “Taqi al-Din”, Biographical Encyclopedia of Astronomers', url: 'https://islamsci.mcgill.ca/RASI/BEA/Taqi_al-Din_BEA.htm' }] },
    { baslik: 'Minyatürdeki masa', yer: [MASA[0] + 0.2, 1.5, MASA[1]], menzil: 12, duzey: 'belgeli', metin: 'Usturlap, rub’u tahtası, pergel, kum saati, gönyeler ve kitaplar 1581 tarihli Şehinşahnâme’deki minyatürden alındı. Resimde mavi duvarlı, altıgen döşemeli bir odada, uzun bir masanın çevresinde çalışan kalabalık bir topluluk görünür. Manzume, Takiyüddin’in hizmetinde on beş bilim adamı olduğunu yazar.', kaynak: [{ ad: 'Şehinşahnâme, İÜ Nadir Eserler Kütüphanesi F.1404 (1581)', url: 'https://commons.wikimedia.org/wiki/File:Taqi_al_din.jpg' }] },
    { baslik: 'Yer küresi', yer: [KURE[0] + 0.2, 2.1, KURE[1] + 0.1], menzil: 11, duzey: 'belgeli', metin: 'Minyatürün önünde Afrika, Avrupa ve Asya’yı gösteren büyük bir yer küresi durur. Avrupalı yazarlar da rasathanede yer ve gök küreleri bulunduğunu yazmıştır.', kaynak: [{ ad: 'Aydın Sayılı, Belleten 20 (1956), s. 441', url: 'https://belleten.gov.tr/tam-metin-pdf/1224/eng' }] },
    { baslik: 'Duvar kadranı', yer: [6.4, 3.0, 7.2], menzil: 16, duzey: 'tahmin', metin: 'Libne, tam kuzey güney doğrultusunda örülmüş bir duvardaki dereceli çeyrek yaydı; Güneş’in ve yıldızların en yüksek noktasındaki açısını verirdi. Rasathane 22 Ocak 1580’de aletleriyle birlikte yıktırıldı, bugüne hiçbiri kalmadı.', kaynak: [{ ad: 'TDV İslâm Ansiklopedisi, “Takıyyüddin er-Râsıd”', url: 'https://islamansiklopedisi.org.tr/takiyyuddin-er-rasid' }, { ad: 'Aydın Sayılı, The Observatory in Islam (1960)' }] },
  ],
  gez: { baslangic: [3.6, -5.6, -14, 0], alan: [-8.9, -7.3, 8.9, 14.5], adim: 0.2, tavan: 2.6,
    // masanın ve çekmecelerin üstüne çıkılmaz; halkalı kürenin, fenerlerin, şamdanların ve duran kişilerin içinden geçilmez
    yasak: [[[-3.65, -3.55], [2.5, -3.55], [2.5, -2.05], [-3.65, -2.05]], [[-1.7, 5.9], [0.4, 5.9], [0.4, 8.2], [-1.7, 8.2]], ...[[4.5, -1.5, 0.75], [KATIP[0] - 0.95, KATIP[1] + 0.05, 0.6], [...HALKA, 2.8], ...[...FENER, ...SAMDAN].map((q) => [...q, 0.28]), ...DURAN].map(([x, z, r]) => dizi(10, (k) => [x + r * Math.cos((k * Math.PI) / 5), z + r * Math.sin((k * Math.PI) / 5)]))] },
  pisir: { boy: 3072, ornek: 14, zeminYogun: 0.35 },
  cekim: {
    rasathane: { yol: [{ p: [5.4, 2.4, -6.9], b: [-1.2, 1.75, 0.6], a: 54 }, { p: [2.35, 1.5, -6.25], b: [0.95, 2.35, 3.7], a: 54 }, { p: [1.85, 1.62, -5.3], b: [0.40, 2.72, 5.0], a: 48 }], sure: 38, gelis: 6,
      dar: [{ p: [2.9, 1.9, -6.8], b: [0.6, 2.2, 2.4], a: 64 }, { p: [1.95, 1.55, -5.9], b: [-0.25, 2.5, 3.2], a: 60 }] },
  },
  ses: { ruzgar: 0.18, ates: 0.12, kalabalik: 0.1, yanki: 0.1, makine: 0 },
  belge: {
    ozet: 'Kişiler, el aletleri, raflar, masa ve renkler Şehinşahnâme’deki 1581 minyatüründen; büyük aletlerin listesi Alâeddin Mansur’un manzumesinden alındı. Gökyüzü o akşamın hesabıdır. Yapıdan iz kalmadı: odanın planı, kemerleri ve terası temsilîdir.',
    duzey: 'tahmin',
    kaynaklar: [
      { ad: 'Şehinşahnâme, İÜ Nadir Eserler Kütüphanesi F.1404 (1581)', url: 'https://commons.wikimedia.org/wiki/File:Taqi_al_din.jpg' }, { ad: 'Aydın Sayılı, “Alâuddin al-Mansur’s Poems on the Istanbul Observatory”, Belleten 20 (1956)', url: 'https://belleten.gov.tr/tam-metin-pdf/1224/eng' }, { ad: 'Aydın Sayılı, The Observatory in Islam (1960)' },
      { ad: 'TDV İslâm Ansiklopedisi, “Takıyyüddin er-Râsıd”', url: 'https://islamansiklopedisi.org.tr/takiyyuddin-er-rasid' }, { ad: 'NASA/JPL Small-Body Database, C/1577 V1', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=C%2F1577%20V1' }, { ad: 'Yıldız kataloğu: d3-celestial (Hipparcos)', url: 'https://github.com/ofrohn/d3-celestial' },
    ],
    temsili: ['Odanın planı, kemerleri, tavanı ve terası; yapının Tophane sırtındaki kesin yeri bilinmiyor', 'Büyük aletlerin ölçüsü ve terastaki dizilişi', 'Saatin biçimi', 'Kişilerin yüzü, yeri ve hangisinin Takiyüddin olduğu', 'Şehirdeki evler; camiler ve Topkapı’daki Adalet Kulesi 1890’daki biçimiyle (Fatih Camii o tarihte ilk yapısındaydı, kulenin bugünkü taş köşkü 19. yüzyılda yapıldı)', 'Kuyruğun parlaklığı ve eğrisi'],
  },
};
