// Rum ateşi: 717 Eylül'ünde surlara doğru sürüklenen Arap gemileri. Orijin yürünen dromonun ortası; −Z pusula 13°, gemi 339°'ye bakar.
// Gemi ekseni: g(f, s) → f metre ileri, s metre sancak. Alev demeti ve yangınlar components/tarih/sahne/ozel/rum-atesi.ts içinde aynı eksenle.
// Kıyı ve sırt gerçek yükseltiden (1453 kıyısı); gemi Ahırkapı açığında, sura ~380 m.
import { rastgele, fbm, yumusak, dizi, serp, kar, icinde, cizgiye, arazi } from '../ortak.mjs';
const f = rastgele(717), ham = arazi(41.0052, 28.9905, 13), DER = 180 / Math.PI, M = '#rum-atesi/';
// Marmara ve Boğaz ağzı deniz suru, güneyden kuzeye [x, z]; kıyı noktalarından sadeleşti
const SUR = [[-655, 440], [-596, 352], [-566, 268], [-512, 166], [-452, 92], [-408, 14], [-380, -66], [-368, -150], [-360, -232], [-352, -320], [-344, -416], [-334, -500], [-350, -600], [-400, -720], [-500, -840], [-620, -930]];
const SEHIR = [...SUR, [-1700, -930], [-1700, 900], [-900, 900]];
const h = (x, z) => {
  let y = ham(x, z); const d = cizgiye(x, z, SUR).d, ic = icinde(x, z, SEHIR);
  if (!ic) { if (d < 160 && x > -760 && z > -1000) y = Math.min(y, kar(-3.4, -6, yumusak(d, 8, 60))); }
  else if (d < 70) y = kar(d < 4 ? -2.6 : 1.2, Math.max(2.5, y), yumusak(d, 8, 70));
  return y;
};
const surla = (c, m, en, ek = {}) => c.slice(1).flatMap((b, i) => { const a = c[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / en)), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; return dizi(n, (k) => ({ m, x: a[0] + ux * L * ((k + 0.5) / n), z: a[1] + uz * L * ((k + 0.5) / n), r: Math.atan2(-uz, ux) * DER + 180, sx: L / n / en, ...ek })); });

// Gemi eksenleri (k: +iskele, y: baş −, kot) → sahne. İki dromon aynı yerleşimi paylaşır.
const gemi = (ox, oz, r) => { const a = r / DER, c = Math.cos(a), s = Math.sin(a); return { p: (k, y) => [ox + c * k - s * y, oz - s * k - c * y], y: (k, y, kot, yon = 0) => [ox + c * k - s * y, oz - s * k - c * y, r + yon, kot], v: (k, y, kot) => [ox + c * k - s * y, kot, oz - s * k - c * y], r }; };
const RA = -146, A = gemi(0, 0, RA), g = (f, s) => A.p(-s, -f), gv = (f, s, y) => [g(f, s)[0], y, g(f, s)[1]];
const RB = RA + 8, B = gemi(...g(34, -78), RB);
const ZG = 1.45, ZB = 2.05, OTUR = [...dizi(18, (i) => -8.6 + 1.05 * i)].filter((y) => Math.abs(y + 1.25) > 0.6);
const HA = { p: g(34.5, -1), r: RA - 72 }, HB = { p: g(73, -76), r: RA + 118 }, H1 = gemi(...HA.p, HA.r); // yanan iki gemi

const mur = (G, on, tam) => [
  { ad: `${on}kurekci`, kim: '1-kurekci', yerler: OTUR.filter((_, i) => tam || i % 2 === 0).flatMap((y) => [[1.72, y, ZG + 0.15], [-1.72, y, ZG + 0.15]].map(([k, yy, z]) => G.y(k, yy, z, 180))), yap: 'kurek', renk: '#c7b39a' },
  { ad: `${on}sifoncu`, kim: '3-savunucu-rum-piyade', yerler: [G.y(0.08, -12.3, ZB, 0)], yap: 'tut' },
  { ad: `${on}tulumbaci`, kim: ['3-denizci-hamal', '2-denizci-hamal'], yerler: [G.y(-1.28, -10.62, ZB, 4), G.y(-0.62, -10.56, ZB, -6)], yap: 'cek' },
  { ad: `${on}korukcu`, kim: '3-tamirci', yerler: [G.y(1.42, -10.45, ZB, 2)], yap: 'is' },
];

export default {
  id: 'rum-atesi', ad: 'Rum ateşi', tarih: '717–718 kuşatması dolayları', odak: [-4, 0], yaricap: 26, yakinMenzil: 40, ortaMenzil: 130,
  gok: { hdr: 'gunbatimi', gunes: { az: 250, yuk: 8, guc: 5.2, renk: '#ffb070' }, siddet: 0.8, sis: { renk: '#c9a184', uzak: 2600, tavan: 300 }, pozlama: 0.6 },
  zemin: { kare: [-1060, -760, -300, 460], adim: 16, uzak: 3200, buyume: 1.22, h, kat: ['cayir', 'kuru-toprak', 'kiyi', 'orman'], olcek: [6, 5, 4, 9],
    agirlik: (x, z, y) => { const n = fbm(x / 60, z / 60, 4, 4), b = fbm(x / 170, z / 170, 3, 12); return [0.8 * yumusak(y, 1.5, 4), 0.3 + 0.9 * yumusak(n, 0.45, 0.7), 2.2 * (1 - yumusak(y, 0.8, 2.4)), 1.4 * yumusak(b, 0.45, 0.6) * yumusak(y, 5, 16)]; } },
  deniz: { y: 0, dalga: 0.14, yon: 205, tur: 'bogaz', yansima: true, govde: [[A, RA], [B, RB]].map(([G, r]) => ({ x: +G.p(0, -0.55)[0].toFixed(2), z: +G.p(0, -0.55)[1].toFixed(2), r, boy: 28.6, en: 5.2, hiz: 1.1, kurek: [7.7, 2.5] })) },
  yapilar: () => [
    { m: M + 'dromon', x: 0, y: 0, z: 0, r: RA }, { m: M + 'sifon', x: A.p(0, -13.6)[0], y: ZB, z: A.p(0, -13.6)[1], r: RA },
    { m: M + 'dromon-kurekli', x: B.p(0, 0)[0], y: 0, z: B.p(0, 0)[1], r: RB, lod: 'orta' }, { m: M + 'sifon', x: B.p(0, -13.6)[0], y: ZB, z: B.p(0, -13.6)[1], r: RB, lod: 'orta' },
    // Yarı batmış gemi: su hattında, yana yatık
    { m: M + 'arap-yanik', x: g(112, -14)[0], y: -1.5, z: g(112, -14)[1], r: RA + 60, egZ: 13, lod: 'orta' },
    // Şehir: deniz suru, sırttaki büyük yapılar (tek uzak model), evler
    ...surla(SUR, '3/deniz-surlari/marmara', 48, { y: -0.03 }).map((o) => ({ ...o, lod: 'uzak', modul: true })),
    { m: M + 'kent', x: -944, y: 45, z: -170, r: 0, lod: 'yakin' },
    ...serp({ alan: [-1050, -900, -350, 520], n: 420, ara: 20, tohum: 4, uygun: (x, z) => (icinde(x, z, SEHIR) && cizgiye(x, z, SUR).d > 26 && Math.hypot(x + 944, z + 170) > 62 && Math.hypot(x + 876, z + 323) > 46 && Math.hypot(x + 1033, z + 70) > 24 && !(x < -640 && x > -1030 && z > 55 && z < 345) ? 0.45 + 0.5 * yumusak(fbm(x / 120, z / 120, 3, 2), 0.35, 0.6) : 0) }).map((p) => ({ m: ['3/ev-iki-katli-gurfeli/balkonlu', '3/ev-tek-katli-yigma/avlulu', '2/domus'][Math.floor(p.u * 3)], x: p.x, z: p.z, r: 90 + (p.v - 0.5) * 70, s: 1.05 + p.v * 0.25, dy: -1, lod: 'uzak' })),
  ],
  esya: () => {
    const e = (m, k, y, z, o = {}) => { const [x, zz] = A.p(k, y); return { m, x, z: zz, y: z, ...o }; };
    return [
      e(M + 'halat', 0.62, 8.9, ZG, { r: 40 }), e(M + 'halat', 0.72, -9.1, ZG, { r: 200, s: 0.85 }), e('1/amfora-ve-ticaret-herakleia', -0.9, -9.5, ZG, { r: 20, s: 0.9 }), e('1/amfora-ve-ticaret-korinth', -1.25, -9.35, ZG, { r: 80, s: 0.9 }), e('1/amfora-ve-ticaret-herakleia', -1.05, -9.05, ZG, { r: 150, s: 0.9 }),
      e('0/fici', 2.05, 9.4, ZG, { r: 12, s: 0.8 }), e('0/fici', -2.0, 9.55, ZG, { r: 70, s: 0.8 }),
    ];
  },
  agac: () => serp({ alan: [-1000, -900, -360, 460], n: 260, ara: 15, tohum: 9, uygun: (x, z) => (icinde(x, z, SEHIR) && cizgiye(x, z, SUR).d > 34 && Math.hypot(x + 944, z + 170) > 80 ? yumusak(fbm(x / 90, z / 90, 3, 15), 0.45, 0.6) : 0) }).map((p) => ({ m: f.sec(['0/servi-olgun', '0/fistik-cami-olgun', '0/mese']), x: p.x, z: p.z, r: p.a, s: 0.7 + p.u * 0.5, dy: -0.5, lod: 'uzak' })),
  hareketli: [
    { m: M + 'kurekler', ad: 'kurek', x: 0, y: 0, z: 0, r: RA, kurek: { en: 2.95, sn: 2.5, aci: 9, kalk: 0.12 } },
    { m: M + 'arap-yanik', ad: 'yanan', x: HA.p[0], y: -0.1, z: HA.p[1], r: HA.r, yuz: 1 },
    { m: M + 'arap-yanik', ad: 'yanan', x: HB.p[0], y: -0.2, z: HB.p[1], r: HB.r, yuz: 1 },
    ...[[14, -188, 40, -30], [92, -196, 150, 20], [215, -62, 205, 40], [250, 30, 260, 60]].map(([f, s, r, d]) => { const p = g(f, s), q = g(f + 50, s + d * 0.4); return { m: M + 'arap', ad: 'arap', x: p[0], y: 0, z: p[1], r: RA + r, yuz: 1, yol: [[p[0], p[1], 0], [q[0], q[1], 0]], hiz: 0.32, dongu: 'gitgel' }; }),
    { m: M + 'dromon-kurekli', ad: 'dromon', x: g(-18, -128)[0], y: 0, z: g(-18, -128)[1], r: RA + 14, yuz: 0.7, kurek: { en: 2.95, sn: 2.7, aci: 16, kalk: 0.13 } },
  ],
  aksesuar: { mizrak: { sekil: 'mizrak', kemik: 'elSag' }, yay: { sekil: 'yay', kemik: 'elSol' }, kalkan: { sekil: 'kalkan', kemik: 'elSol', renk: '#7a2a20' } },
  kalabalik: () => [
    ...mur(A, '', true), ...mur(B, 'b', false),
    { ad: 'subay', kim: '2-asker-muhafiz', yerler: [A.y(0.35, -9.55, ZG + 0.02, 8)], yap: 'dur' },
    { ad: 'okcu', kim: '3-savunucu-rum-okcu', yerler: [A.y(2.0, -9.5, ZG, 18), A.y(-1.95, -9.7, ZG, -8), A.y(0.95, -13.3, ZB, 25)], yap: 'nisan', aksesuar: ['yay'], oran: 1 },
    { ad: 'asker', kim: ['3-savunucu-rum-piyade', '3-savunucu-rum-okcu'], yerler: [A.y(-0.78, -6.9, ZG, 6), A.y(0.74, 9.7, ZG, -10), A.y(-1.35, 10.95, ZB, 20)], yap: 'dur', aksesuar: ['mizrak', 'kalkan'], oran: 1 },
    { ad: 'dumenci', kim: ['3-denizci-hamal', '2-denizci-hamal'], yerler: [A.y(1.15, 11.05, ZB, -20), A.y(-1.0, 11.6, ZB, 20)], yap: 'tut' },
    { ad: 'kaptan', kim: '2-asker-muhafiz', yerler: [A.y(0.1, 11.3, ZB, 0)], yap: 'dur', renk: '#d9b0a0' },
    { ad: 'basomu', kim: '3-savunucu-rum-piyade', yerler: [B.y(0.9, -9.5, ZG, 0), B.y(-1.4, -9.6, ZG, 0), B.y(0, 9.6, ZG, 0), B.y(0.2, 11.2, ZB, 0)], yap: 'dur' },
    // Yanan geminin güvertesinde ve suda (yarı bellerine kadar) mürettebat
    { ad: 'yananlar', kim: ['2-denizci-hamal', '3-denizci-hamal', '2-sucu', '2-insaat-iscisi'], yerler: [[1.6, 7.6, 1.9, 200], [-1.0, 9.2, 2.1, 170], [1.2, 5.4, 1.8, 230], [-0.4, 10.6, 2.3, 180], [1.5, -5.2, 1.8, 150]].map(([k, y, z, yon]) => H1.y(k, y, z, yon)), yap: 'alkis' },
    { ad: 'yuzenler', kim: ['2-denizci-hamal', '3-denizci-hamal', '1-kole'], yerler: [[27.4, 9.5, -1.3, 170], [24.6, 12.2, -1.36, 200], [28.6, 13.6, -1.32, 150], [22.4, 6.2, -1.35, 185], [61, -70, -1.3, 180], [57, -66, -1.35, 160]].map(([f, s, y, yon]) => [...g(f, s), RA + yon, y]), yap: 'alkis' },
  ],
  isikler: [
    { yer: gv(30.5, 0.5, 4.5), guc: 7000, renk: '#ff7a2a', r: 2.2 }, { yer: gv(69, -76, 6), guc: 9000, renk: '#ff7a2a', r: 3 }, { yer: A.v(1.02, -12.18, ZB + 0.3), guc: 40, renk: '#ff6a20', r: 0.2 },
  ],
  hava: [
    { tur: 'ates', ad: 'ocak', yerler: [A.v(1.02, -12.18, ZB + 0.22), A.v(1.12, -12.05, ZB + 0.2), A.v(0.9, -12.1, ZB + 0.2)], boy: 0.26 },
    { tur: 'duman', ad: 'duman1', yerler: [H1.v(0, -5, 5), H1.v(0, 1, 5), H1.v(0.4, 5, 7)], n: 26, boyut: [1.2, 11], omur: 13, hiz: 2.6, yogun: 0.72, koz: 0.9, renk: '#191614', ruzgar: [-0.7, 0, -2.7] },
    { tur: 'duman', ad: 'duman2', yerler: [gv(73, -78, 6), gv(74, -72, 6)], n: 26, boyut: [1.8, 15], omur: 16, hiz: 2.8, yogun: 0.7, koz: 0.9, renk: '#1b1816', ruzgar: [-0.8, 0, -2.6] },
    { tur: 'duman', ad: 'duman3', yerler: [gv(112, -14, 3)], n: 34, boyut: [1.8, 17], omur: 18, hiz: 2.6, yogun: 0.7, koz: 0.6, renk: '#1d1a18', ruzgar: [-0.8, 0, -2.7] },
    { tur: 'ok', nereden: [...gv(11, -2, 3.2), ...gv(10, 2, 3.6)], nereye: [...gv(33, -9, 2.4), ...gv(37, 9, 3.4)], n: 5, kavis: 3.4, omur: 1.3, ara: 6 },
    { tur: 'bayrak', yerler: [A.v(0, -1.6, 13.9)], boyut: [2.6, 0.7], renkler: ['#8a231c', '#c79a3e'], desen: 'serit', aci: 20 },
    { tur: 'kus', yer: gv(40, -120, 34), r: 90, n: 12 },
  ],
  bilgi: [
    { baslik: 'Sifon', metin: 'Yanıcı sıvı kapalı bir kapta ısıtılır, tulumbayla basınç altında bu bronz borudan püskürtülürdü. Borunun, kabın ve tulumbanın biçimi bilinmiyor; buradaki düzenek, çağdaş bir denemeden ve Wolfenbüttel yazmasındaki ocak, kap ve boru tarifinden yola çıkan bir canlandırma.', yer: A.v(0, -12.9, ZB + 1.45), duzey: 'temsili', kaynak: [{ ad: 'J. Haldon, “Greek fire revisited”, 2006' }, { ad: 'Pryor ve Jeffreys, The Age of the ΔΡΟΜΩΝ, 2006' }], menzil: 11 },
    { baslik: 'Suda sönmeyen ateş', metin: 'Karışımın ne olduğu hâlâ bilinmiyor; devlet sırrı olarak saklandı ve zamanla unutuldu. Bugünkü tahminler ham petrol ve reçineye dayanır. Haldon’un denemesinde alev yaklaşık 15 metreye ulaştı, sesi gök gürültüsüne benziyordu.', yer: gv(26, 4, 2), duzey: 'tahmin', kaynak: [{ ad: 'J. Haldon, “Greek fire revisited”, 2006' }], menzil: 32 },
    { baslik: 'Sürüklenen gemiler', metin: 'Theophanes’e göre 717 Eylül’ünde Arap donanmasının arkada kalan yirmi ağır gemisi rüzgâr dönünce surlara doğru sürüklendi. Bizans gemileri üstlerine Rum ateşiyle gitti; kimisi yanarak battı, kimisi Adalar’a kadar sürüklendi.', yer: gv(38, -4, 6.5), duzey: 'belgeli', kaynak: [{ ad: 'Theophanes Confessor, Chronographia, AM 6209' }], menzil: 40 },
    { baslik: 'Dromon', metin: '“Koşucu” demektir. Bizans donanmasının iki kat kürekli savaş gemisiydi; yaklaşık 30 metre boyunda, 5 metre enindeydi. Alt kattaki kürekçiler güvertenin altında oturur, küpeşteye asılan kalkanlar üst kattakileri korurdu.', yer: A.v(0, 3.4, ZG + 1.4), duzey: 'tahmin', kaynak: [{ ad: 'Pryor ve Jeffreys, The Age of the ΔΡΟΜΩΝ, 2006' }], menzil: 9 },
    { baslik: 'Şehrin deniz surları', metin: 'Karşıda Marmara surları, sırtta Ayasofya görünür. Theophanes’e göre o gece İmparator Leon Haliç’in zincirini gizlice geri çektirdi; bunu tuzak sanan donanma içeri girmedi, kuşatma ertesi yıl sona erdi.', yer: A.v(-0.6, 8.6, ZG + 1.6), duzey: 'belgeli', kaynak: [{ ad: 'Theophanes Confessor, Chronographia, AM 6209' }], menzil: 9 },
  ],
  gez: { baslangic: [...g(7.4, 0), RA + 6, ZG], alan: [-13, -16, 11, 14], adim: 0.2, tavan: 4.2 },
  pisir: { zeminYogun: 0.5 },
  cekim: {
    'rum-atesi': { yol: [{ p: gv(-24, 26, 10), b: gv(26, -14, 2), a: 38 }, { p: gv(7.5, 12.5, 4.6), b: gv(23, -3.2, 3.4), a: 42 }, { p: gv(9, 12.2, 4.3), b: gv(24, -2.4, 3.4), a: 42 }, { p: gv(11, 12.6, 4.4), b: gv(26, -2, 3.4), a: 42 }], sure: 34, gelis: 6,
      dar: [{ p: gv(-20, 24, 10), b: gv(24, -10, 2), a: 50 }, { p: gv(5, 15.5, 5.4), b: gv(21.5, -2, 4.6), a: 60 }] },
  },
  ses: { ates: 0.7, deniz: 0.5, dalga: 0.5, kurek: 0.5, kalabalik: 0.35, ruzgar: 0.3 },
  belge: { ozet: 'Anlatının çerçevesi Theophanes’ten: 717–718 kuşatmasında surlara doğru sürüklenen gemiler Rum ateşiyle yakıldı. Silahın kendisi ve gemiler, yazılı kaynaklardan ve çağdaş denemelerden çıkarılmış canlandırmalardır.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'Theophanes Confessor, Chronographia, AM 6209–6210 (çev. Mango ve Scott, 1997)' }, { ad: 'J. H. Pryor ve E. M. Jeffreys, The Age of the ΔΡΟΜΩΝ, 2006' }, { ad: 'J. Haldon, “Greek fire revisited: recent and current research”, 2006' }, { ad: 'Madrid Skylitzes, 12. yüzyıl, vr. 34v' }],
    temsili: ['Sifonun, kabın ve tulumbanın biçimi', 'Dromonun ve Arap gemilerinin ayrıntıları, kalkan desenleri', 'Giysi ve silahlar (daha geç dönem modellerinden uyarlandı)', 'Gemilerin yeri, sayısı ve günün saati', 'Şehirdeki evler; Ayasofya ve surlar sonraki yüzyılların onarımlarıyla görünür'] },
  ozel: 'rum-atesi',
};
