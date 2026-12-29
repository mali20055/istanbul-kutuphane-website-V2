// Kubbealtı ve saray mutfağının kişileri. Yöntem modeller/kahvehane-1555/figur.mjs'ten (aynı kod; türler, renkler, kollar ve iri sarık farklı).
// Var olan kemikli figürlerden türetilir. Ayaktakilerin gövdesi bağdaş kurmuş bir alt gövdeye oturtulur,
// fesler çıkarılıp yerine sarık konur, kaftanlar dönemin renklerine boyanır. Kollar oturuşa göre bükülür; kemikler çalışmaya devam eder.
//   node figur.mjs [--bak]   → public/tarih/sahne/kisi/<k>.glb + .json, doku/kv-*.ktx2;  tarifte KISI('okur')
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import sharp from 'sharp';
import { Document } from '@gltf-transform/core'; import { io, yaz } from '../../glb.mjs'; import { CIKTI, URETIM, modelYolu } from '../../yollar.mjs'; import { dosyaAdi, kisiYap } from '../../varlik.mjs'; import { ktx2, ktxBitir } from '../../doku.mjs'; import { agdan, doku, kareler } from '../kahvehane-1555/bak.mjs';
const BURA = path.dirname(fileURLToPath(import.meta.url)), S = 1024;
export const KISI = (ad) => `%3/${path.relative(`${URETIM}/codex/kent/3-konstantinopolis-1453`, `${BURA}/${ad}`)}`;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), { sin, cos, PI, min, max, abs, hypot, atan2 } = Math, clamp = (x, a, b) => min(b, max(a, x)), yum = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const tenMi = (c) => c[0] > c[2] * 1.32 && c[0] > c[1] * 1.12 && c[0] > 84 && c[0] < c[2] * 2.6;
/** kol: [sağ, sol] = [omuz öne, omuz dışa, dirsek, dirsek içe]; tak: sağ elle işaret etsin (kemik sırası çevrilir). kaftan(c, h, p): boyanacak mı */
const KUCAK = [[-0.42, 0.10, -0.95, 0.55], [-0.42, 0.10, -0.95, 0.55]], FINCAN = [[-0.62, 0.06, -1.62, 0.42], [-0.36, 0.12, -0.9, 0.5]], OYUN = [[-0.95, 0.02, -0.55, 0.30], [-0.40, 0.14, -1.0, 0.6]], TEPSI = [[-0.62, 0.10, -1.30, 0.10], [0, 0.03, -0.15, 0]], KAGIT = [[-0.60, 0.05, -1.25, 0.25], [-0.60, 0.05, -1.25, 0.25]];
const kahve = (c) => c[0] > c[2] * 1.08, yesil = (c, p) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2] < 105 && c[0] < c[1] * 1.12 && !(p[2] > 0.12 && p[1] > 0.95), mavi = (c) => c[2] > c[0] * 1.12, koyu = (c) => max(...c) < 120;
const FES = { '4-esnaf': { al: 0.935, kot: 0.905 }, '4-dilenci': { al: 0.862, kot: 0.818 } };
const NISAN = [[-2.0, 0.10, -0.10, 0.05], [0, 0.04, -0.2, 0]], USTUR = [[-1.30, 0.04, -0.62, 0.16], [-0.62, 0.10, -0.95, 0.35]], RUB = [[-1.10, 0.20, -1.15, 0.45], [-1.15, 0.06, -0.95, 0.42]], YAZ = [[-0.72, 0.02, -0.72, 0.36], [-0.55, 0.12, -0.95, 0.62]], UZAT = [[-1.02, 0.10, -0.38, 0.12], [-0.42, 0.12, -0.95, 0.55]], EL = [[-1.18, 0.10, -0.30, 0.0], [-0.3, 0.08, -1.1, 0.5]], ANLAT = [[-0.72, 0.16, -1.1, -0.05], [-0.62, 0.14, -1.0, 0.1]], TUT = [[-0.35, 0.06, -1.25, 0.1], [0, 0.04, -0.15, 0]];
const KEPCE = [[-1.08, 0.04, -0.72, 0.30], [-0.92, 0.06, -0.95, 0.46]], DOGRA = [[-0.62, 0.05, -1.05, 0.34], [-0.52, 0.10, -1.10, 0.5]], TASI = [[-0.62, 0.16, -1.12, 0.02], [-0.62, 0.16, -1.12, 0.02]], BAGLI = [[-0.40, 0.06, -1.20, 0.78], [-0.36, 0.06, -1.08, 0.78]];
const softa = (r, o) => ({ taban: '4-softa', kaftan: [r, kahve], etek: r, sar: 0.884, ...o }), hoca = (r, o) => ({ taban: '4-yahudi-erkek', sarik: 'ak', kaftan: [r, kahve], etek: r, ...o }), okuyan = (r, o) => ({ taban: '4-alim', kaftan: [r, yesil], etek: r, sar: 0.892, ...o }), esnaf = (r, o) => ({ taban: '4-esnaf', kaftan: [r, mavi], etek: r, ...o });
const kirmizi = (c, p) => c[0] > c[1] * 2.05 && c[0] > c[2] * 1.7 && p[1] > .86, koz = (c) => c[2] > c[0] * 0.8 && max(...c) < 120;
export const TURLER = {
  // Divan üyeleri: bağdaş kurmuş. Vezirlerin mücevvezesi tarifte aksesuar; ulemanın iri sarığı burada (sar)
  'sadrazam': hoca('#8a1d1a', { otur: 1, kol: ANLAT, tak: 1, egim: 0.02 }), 'vezir-1': hoca('#23533a', { otur: 1, kol: KUCAK, tak: 1, egim: 0.02 }), 'vezir-2': esnaf('#27407c', { ak: 1, otur: 1, kol: KUCAK, tak: 1, egim: 0.0 }), 'vezir-3': hoca('#a2742c', { otur: 1, kol: BAGLI, tak: 1, egim: 0.05 }),
  'kazasker-1': hoca('#31404f', { otur: 1, kol: KUCAK, tak: 1, sar: 0.9, buyuk: 0.62, egim: 0.02 }), 'kazasker-2': okuyan('#4c2a44', { otur: 1, sar: 0.89, buyuk: 0.55, egim: 0.05 }),
  'nisanci': softa('#2f5d58', { otur: 1, kol: YAZ, tak: 1, buyuk: 0.36, egim: 0.2 }), 'defterdar-1': okuyan('#7a3a1c', { otur: 1, buyuk: 0.34, egim: 0.09 }), 'defterdar-2': hoca('#54623a', { otur: 1, kol: ANLAT, tak: 1, sar: 0.905, egim: 0.04 }), 'defterdar-3': softa('#35467a', { otur: 1, kol: KUCAK, tak: 1, egim: 0.04 }),
  'katip-1': softa('#6b4d23', { otur: 1, kol: YAZ, tak: 1, egim: 0.26 }), 'katip-2': softa('#4a5f52', { otur: 1, kol: YAZ, tak: 1, egim: 0.24 }), 'katip-3': hoca('#6d3a32', { otur: 1, sar: 0.905, kol: YAZ, tak: 1, egim: 0.2 }), 'katip-4': okuyan('#2b4a63', { otur: 1, egim: 0.1 }),
  'sultan': hoca('#b98f3a', { otur: 1, kol: KUCAK, tak: 1, sar: 0.9, buyuk: 0.5 }),
  // Ayaktakiler
  'cavusbasi': hoca('#9a231d', { kol: TUT, tak: 1 }), 'kethuda': hoca('#285a7c', { kol: TUT, tak: 1 }), 'cavus': softa('#8a6420', { kol: BAGLI, tak: 1, sar: 0 }), 'tasiyan': softa('#54623a', { kol: TASI, tak: 1 }), 'katip-ayak': softa('#6d3a32', { kol: TASI, tak: 1 }),
  'koylu': { taban: '4-kurt-arnavut-tasra', kol: UZAT, tak: 1, egim: 0.1, kaftan: ['#5b4a34', kirmizi], ak: 1 }, 'koylu-2': { taban: '4-kurt-arnavut-tasra', kol: BAGLI, tak: 1, egim: 0.05, kaftan: ['#39465a', kirmizi], ak: 1 }, 'koylu-3': { taban: '3-zanaatkar-dukkanci', kol: BAGLI, tak: 1 },
  // Mutfak: külahları ak keçe
  'asci-kepce': { taban: '4-seyyar-satici', kol: KEPCE, tak: 1, egim: 0.1, ak: 1, kaftan: ['#5a4630', kirmizi] }, 'asci-kepce-2': { taban: '4-tulumbaci', kol: KEPCE, tak: 1, egim: 0.12, ak: 1 }, 'asci-dogra': { taban: '4-seyyar-satici', kol: DOGRA, tak: 1, egim: 0.16, ak: 1, kaftan: ['#3f5a4c', kirmizi] }, 'yamak-dogra': { taban: '4-tulumbaci', kol: DOGRA, tak: 1, egim: 0.18, ak: 1 },
  'yamak-tepsi': { taban: '4-tulumbaci', kol: TASI, tak: 1, ak: 1 }, 'asci-tepsi': { taban: '4-seyyar-satici', kol: TASI, tak: 1, ak: 1, kaftan: ['#7a5a2a', kirmizi] }, 'yamak-tepsi-2': { taban: '4-kayikci', kol: TASI, tak: 1, ak: 1 }, 'ascibasi': hoca('#6a2a22', { kol: ANLAT, tak: 1, sar: 0.905 }), 'yamak': { taban: '4-kayikci', ak: 1 }, 'asci': { taban: '4-seyyar-satici', ak: 1, kaftan: ['#34465a', kirmizi] },
};
const oku = async (id) => { await kisiYap(id); const k = dosyaAdi(id), d = await io.read(`${CIKTI}/kisi/${k}.glb`), rig = JSON.parse(fs.readFileSync(`${CIKTI}/kisi/${k}.json`)).rig, D = {};
  for (const n of d.getRoot().listNodes()) { const q = n.getMesh().listPrimitives()[0], el = (A, w) => { const c = A.getCount(), o = new Float32Array(c * w), v = []; for (let i = 0; i < c; i++) { A.getElement(i, v); for (let j = 0; j < w; j++) o[i * w + j] = v[j]; } return o; }; D[n.getName()] = { P: el(q.getAttribute('POSITION'), 3), N: el(q.getAttribute('NORMAL'), 3), U: el(q.getAttribute('TEXCOORD_0'), 2), K: el(q.getAttribute('_KEMIK'), 4), W: el(q.getAttribute('_AGIRLIK'), 4), I: Uint32Array.from(q.getIndices().getArray()) }; }
  const m = d.getRoot().listMaterials()[0]; return { id, k, rig, D, im: await doku(id), ex: m.getExtras() }; };
const bellek = new Map(), al = (id) => bellek.get(id) ?? bellek.set(id, oku(id)).get(id);
/** Doku pikselini gövdedeki yeriyle yeniden boyar */
async function boya({ D: { y: { P, U, I } }, im }, renk) {
  const out = Buffer.from(im.d), bul = await sharp(im.d, { raw: { width: S, height: S, channels: 3 } }).blur(22).raw().toBuffer(), yap = new Uint8Array(S * S);
  for (let t = 0; t < I.length; t += 3) { const [A, B, C] = [0, 1, 2].map((j) => { const i = I[t + j]; return [U[i * 2] * S, U[i * 2 + 1] * S, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; }), d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (abs(d) < 1e-9) continue; const pay = 2.2 / Math.sqrt(abs(d));
    for (let y = Math.floor(min(A[1], B[1], C[1]) - 2); y <= max(A[1], B[1], C[1]) + 2; y++) for (let x = Math.floor(min(A[0], B[0], C[0]) - 2); x <= max(A[0], B[0], C[0]) + 2; x++) { const w0 = ((B[1] - C[1]) * (x + .5 - C[0]) + (C[0] - B[0]) * (y + .5 - C[1])) / d, w1 = ((C[1] - A[1]) * (x + .5 - C[0]) + (A[0] - C[0]) * (y + .5 - C[1])) / d, w2 = 1 - w0 - w1, m = min(w0, w1, w2); if (m < -pay) continue; const i = ((y + S) % S) * S + ((x + S) % S); if (yap[i] === 2 || (yap[i] === 1 && m < 0)) continue; yap[i] = m >= 0 ? 2 : 1;
      const c = [im.d[i * 3], im.d[i * 3 + 1], im.d[i * 3 + 2]], L = clamp((.3 * c[0] + .59 * c[1] + .11 * c[2] + 6) / (.3 * bul[i * 3] + .59 * bul[i * 3 + 1] + .11 * bul[i * 3 + 2] + 6), .45, 1.7), o = renk([2, 3, 4].map((f) => A[f] * w0 + B[f] * w1 + C[f] * w2), c, L); if (o) for (let j = 0; j < 3; j++) out[i * 3 + j] = clamp(o[j], 0, 255); } }
  return { s: S, d: out };
}
const kumas = (x, L, k = 1) => hex(x).map((v) => v * (0.42 + 0.58 * L) * k);
const dokuYaz = async (ad, im) => { const png = await sharp(im.d, { raw: { width: S, height: S, channels: 3 } }).png().toBuffer(), h = [...png].reduce((s, v) => (s * 31 + v) >>> 0, 7).toString(16), dk = `kb-${ad}-${h}`; await ktx2(png, `${CIKTI}/doku/${dk}.ktx2`, { tur: 'renk', boy: S }); return dk; };
// ---- matris (3 × 4)
const donus = (rx, ry, rz) => { const [a, b, c, d, e, f] = [cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz)]; const X = [1, 0, 0, 0, a, -b, 0, b, a], Y = [c, 0, d, 0, 1, 0, -d, 0, c], Z = [e, -f, 0, f, e, 0, 0, 0, 1], m = (p, q) => [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => p[i * 3] * q[j] + p[i * 3 + 1] * q[3 + j] + p[i * 3 + 2] * q[6 + j])); return m(m(Y, X), Z); };
const uyg = (R, p, m) => { const v = [0, 1, 2].map((i) => p[i] - m[i]); return [0, 1, 2].map((i) => R[i * 3] * v[0] + R[i * 3 + 1] * v[1] + R[i * 3 + 2] * v[2] + m[i]); }, dn = (R, n) => [0, 1, 2].map((i) => R[i * 3] * n[0] + R[i * 3 + 1] * n[1] + R[i * 3 + 2] * n[2]);
const suz = (g, tut) => { const I = []; for (let t = 0; t < g.I.length; t += 3) if (tut(g.I[t], g.I[t + 1], g.I[t + 2])) I.push(g.I[t], g.I[t + 1], g.I[t + 2]); const h = new Map(), o = { P: [], N: [], U: [], K: [], W: [], I: [] }; for (const i of I) { if (!h.has(i)) { h.set(i, h.size); for (const [k, w] of [['P', 3], ['N', 3], ['U', 2], ['K', 4], ['W', 4]]) for (let c = 0; c < w; c++) o[k].push(g[k][i * w + c]); } o.I.push(h.get(i)); } return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === 'I' ? Uint32Array.from(v) : Float32Array.from(v)])); };
const kopya = (g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.slice()]));
const agirlik = (g, i, L) => { const m = {}; for (const [k, w] of L) if (w > 0.003) m[k] = (m[k] ?? 0) + w; const s = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 4), t = s.reduce((a, q) => a + q[1], 0) || 1; for (let c = 0; c < 4; c++) { g.K[i * 4 + c] = s[c] ? +s[c][0] : 0; g.W[i * 4 + c] = s[c] ? s[c][1] / t : 0; } };
/** Elin eteğe değdiği yerde iki tarafı bağlayan üçgenler kol kalkınca kama gibi uzuyordu: üçgeni köşeleriyle kopyalayıp tek tarafa bağlar. */
const ayir = (g, r) => { const kol = (i) => { const a = [0, 0]; for (let c = 0; c < 4; c++) if (g.K[i * 4 + c] > 8) a[g.K[i * 4 + c] > 10 ? 1 : 0] += g.W[i * 4 + c]; return a; }, bol = g.W.some((v) => v > 1.01) ? 255 : 1, E = { P: [], N: [], U: [], K: [], W: [] }, I = Array.from(g.I); let n = g.P.length / 3;
  for (let t = 0; t < I.length; t += 3) { const q = [I[t], I[t + 1], I[t + 2]], a = q.map((i) => { const [x, y] = kol(i); return max(x, y) / bol; }), k = g.P[q[0] * 3] < r.o[0] ? 0 : 1, y = (g.P[q[0] * 3 + 1] + g.P[q[1] * 3 + 1] + g.P[q[2] * 3 + 1]) / 3; if (max(...a) - min(...a) < .5 || !r.kol[k] || y > (r.kol[k].dirsek[1] - .02) * r.H + r.o[1]) continue;
    const kay = q[a.filter((v) => v > .5).length > 1 ? a.indexOf(max(...a)) : a.indexOf(min(...a))]; for (let j = 0; j < 3; j++) { for (const [f, w, i] of [['P', 3, q[j]], ['N', 3, q[j]], ['U', 2, q[j]], ['K', 4, kay], ['W', 4, kay]]) for (let c = 0; c < w; c++) E[f].push(g[f][i * w + c]); I[t + j] = n++; } }
  if (!E.P.length) return g; const o = { ...g, I: g.I.constructor === Uint16Array && n < 65535 ? Uint16Array.from(I) : Uint32Array.from(I) }; for (const f of Object.keys(E)) { const b = new g[f].constructor(g[f].length + E[f].length); if (Array.isArray(b)) { o[f] = [...g[f], ...E[f]]; continue; } b.set(g[f]); b.set(E[f], g[f].length); o[f] = b; } return o; };
async function yap(ad, T) {
  const A = await al(T.taban), B = T.otur ? await al('4-dilenci') : null, C = T.bas ? await al(T.bas) : null, r = structuredClone(A.rig), H = r.H, fes = FES[T.taban], met = (p) => [r.o[0] + p[0] * H, r.o[1] + p[1] * H, r.o[2] + p[2] * H], nor = (p) => [0, 1, 2].map((i) => (p[i] - r.o[i]) / H);
  const eller = r.kol?.filter(Boolean).map((q) => met(q.el)) ?? [], elIci = (p) => eller.some((q) => abs(p[0]) > abs(q[0]) - .05 && hypot(p[0] - q[0], p[1] - q[1] + .085, p[2] - q[2]) < 0.075), elde = (p) => eller.some((q) => abs(p[0]) > abs(q[0]) - .06 && hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.14), beyaz = (L) => [214, 205, 186].map((v) => v * (.5 + .5 * L));
  const imA = await boya(A, (p, c, L) => { const h = p[1] / H; if (T.ak && h > 0.885 && (c[0] > c[1] * 2.5 || (h > .955 && c[0] > c[1] * 1.6))) return beyaz(clamp(L * 1.05, .6, 1.35)); if (T.sarik && h > (p[2] > r.bas[2] * H + .02 ? 0.932 : 0.905) && max(...c) < 130) return beyaz(L); if (fes && C && h > fes.al - .06 && c[0] > c[1] * 2.1) return beyaz(L); if (T.bagdas && p[1] < 0.42 && p[1] > 0.2 && p[2] > 0.08 && abs(p[0]) < .1 && c[0] > c[2] * 2.2) return [176 * L, 168 * L, 150 * L]; if (T.kaftan && h < (T.bagdas ? 0.75 : 0.845) && h > (T.bagdas ? 0 : .085) && !(elde(p) && tenMi(c)) && !elIci(p) && !(T.bagdas && tenMi(c)) && !(tenMi(c) && h > .795 && p[2] > met(r.bas)[2] - .03 && hypot(p[0] - met(r.bas)[0], p[2] - met(r.bas)[2] - .045) < .09) && T.kaftan[1](c, p)) return kumas(T.kaftan[0], L); return null; });
  const katman = [{ ad: 'ust', im: imA, normal: A.ex.normal, D: {} }];
  // Kol ve gövde dönüşleri
  const oturak = (r.kalca?.[1] ?? 0) * H - 0.115, bel = r.kalca ? met([r.kalca[0], 0.53, r.kalca[2]]) : null, G = donus(T.egim ?? 0, 0, 0), kolM = T.kol && r.kol[0] && r.kol[1] ? [0, 1].map((k) => { const a = r.kol[k], s = k ? 1 : -1, om = met(a.omuz), di = met(a.dirsek), el = met(a.el), now = atan2(abs(a.el[0] - a.omuz[0]), a.omuz[1] - a.el[1]), q = T.kol[k], R1a = donus(0, 0, -s * (now - .06) * .9), R1b = donus(q[0], 0, s * q[1]), R1 = [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => R1b[i * 3] * R1a[j] + R1b[i * 3 + 1] * R1a[3 + j] + R1b[i * 3 + 2] * R1a[6 + j])), di2 = uyg(R1, di, om), Rd = donus(q[2], 0, 0), Ri = donus(0, -s * q[3], 0), alt = (p, yon) => { const f = yon ? (R, v) => dn(R, v) : null; if (yon) return f(R1, f(Ri, f(Rd, p))); return uyg(R1, uyg(Ri, uyg(Rd, p, di), di), om); }; return { om, ust: (p, yon) => (yon ? dn(R1, p) : uyg(R1, p, om)), alt, di2, el2: alt(el) }; }) : null;
  for (const lod of ['y', 'o', 'u']) {
    let g = r.kol?.[0] ? ayir(kopya(A.D[lod]), r) : kopya(A.D[lod]);
    if (T.sar) { const cx = r.o[0] + r.bas[0] * H, cz = r.o[2] + r.bas[2] * H, y0 = T.sar * H; for (let i = 0; i < g.P.length / 3; i++) { const y = g.P[i * 3 + 1], z = g.P[i * 3 + 2], t = y0 + (z > cz + .05 ? .022 : 0); if (y > t && abs(g.P[i * 3] - cx) < .2) { const q = (T.buyuk ?? 0.27) * yum(y, t, t + .05); g.P[i * 3] = cx + (g.P[i * 3] - cx) * (1 + q); g.P[i * 3 + 2] = cz + (z - cz) * (1 + q); g.P[i * 3 + 1] = t + (y - t) * (1 + q * 1.1); } } }
    if (fes && C) g = suz(g, (a, b, c) => [a, b, c].some((i) => g.P[i * 3 + 1] < fes.al * H));
    if (fes && C) for (let i = 0; i < g.P.length / 3; i++) if (g.P[i * 3 + 1] > (fes.al + .012) * H) g.P[i * 3 + 1] = (fes.al + .012) * H;
    if (T.otur) { const kolda = (i) => { let w = 0; for (let c = 0; c < 4; c++) if (g.K[i * 4 + c] > 8) w += g.W[i * 4 + c]; return w; }, kes = oturak + (lod === 'u' ? 0 : 0.05); g = suz(g, (a, b, c) => [a, b, c].every((i) => g.P[i * 3 + 1] > kes || kolda(i) > 0.45)); }
    if (T.otur || kolM) {
      for (let i = 0; i < g.P.length / 3; i++) {
        let p = [0, 1, 2].map((c) => g.P[i * 3 + c]), n = [0, 1, 2].map((c) => g.N[i * 3 + c]); const L = [0, 1, 2, 3].map((c) => [g.K[i * 4 + c], g.W[i * 4 + c]]);
        if (kolM) { let P = [0, 0, 0], N = [0, 0, 0]; for (const [k, w] of L) { const q = k > 8 ? kolM[k > 10 ? 1 : 0] : null, f = !q ? (v) => v : k % 2 ? q.ust : q.alt, a = f(p), b = q ? f(n, true) : n; for (let c = 0; c < 3; c++) { P[c] += a[c] * w; N[c] += b[c] * w; } } p = P; n = N; }
        p = uyg(G, p, bel); n = dn(G, n); g.P.set(p, i * 3); g.N.set(n, i * 3);
        agirlik(g, i, L.map(([k, w]) => [k < 9 ? (k > 2 && T.otur ? 0 : k) : T.tak ? (k > 10 ? k - 2 : k + 2) : k, w]));
      }
    }
    if (T.otur) {
      // Alt gövde: bağdaş kurmuş bacaklar. Kol, tas ve gövde uyluk yüzeyine indirilir.
      const b = kopya(B.D[lod]), s = 0.93, dz = bel[2] + 0.075;
      for (let i = 0; i < b.P.length / 3; i++) { let [x, y, z] = [0, 1, 2].map((c) => b.P[i * 3 + c]); const tav = 0.285 + 0.075 * yum(-z, -0.12, 0.06) * (1 - yum(abs(x), 0.18, 0.34)) - 0.10 * yum(abs(x), 0.30, 0.52) - 0.05 * yum(z, 0.30, 0.46) - 0.12 * yum(-z, 0.16, 0.30); if (y > tav) { const f = y - tav; y = tav + 0.012 * min(1, f * 4); b.N.set([x * .5, .85, .15], i * 3); if (z < -0.02 && f > .05) { x *= 0.8; z = z * 0.75; } }
        b.P.set([bel[0] + x * s, oturak + y * s, dz + z * s], i * 3); const u = yum(y, 0.2, 0.34) * (1 - yum(hypot(x, z + .05), .12, .3)) * .8; agirlik(b, i, [[5, 1 - u], [0, u]]); }
      (katman[1] ??= { ad: 'alt', normal: B.ex.normal, D: {}, im: await boya(B, (p, c, L) => kumas(p[1] < 0.15 && p[2] > 0.13 && abs(p[0]) < 0.3 ? '#3d342b' : T.etek, clamp(L, .6, 1.4))) }).D[lod] = b;
    }
    katman[0].D[lod] = g;
    if (C) { // sarık: öbür figürün başından
      const c = C.D[lod === 'u' ? 'o' : lod], h = C.rig.H, y0 = (T.bas === '4-alim' ? .892 : .884) * h, piks = (i) => { const u = clamp(Math.floor(c.U[i * 2] * S), 0, S - 1), v = clamp(Math.floor(c.U[i * 2 + 1] * S), 0, S - 1); return [0, 1, 2].map((j) => C.im.d[(v * S + u) * 3 + j]); };
      const t = suz(c, (a, b, d) => [a, b, d].every((i) => c.P[i * 3 + 1] > y0 && (c.P[i * 3 + 1] > y0 + .05 || !tenMi(piks(i))))), cb = [C.rig.o[0] + C.rig.bas[0] * h, 0, C.rig.o[2] + C.rig.bas[2] * h], hb = met([r.bas[0], 0, r.bas[2]]), sc = 1.24, kot = fes.kot * H;
      for (let i = 0; i < t.P.length / 3; i++) { let p = [hb[0] + (t.P[i * 3] - cb[0]) * sc * 1.03, kot + (t.P[i * 3 + 1] - y0) * sc, hb[2] + (t.P[i * 3 + 2] - cb[2]) * sc * 1.03 + (T.bagdas ? -.005 : -.004)], n = [0, 1, 2].map((q) => t.N[i * 3 + q]); if (T.otur) { p = uyg(G, p, bel); n = dn(G, n); } t.P.set(p, i * 3); t.N.set(n, i * 3); agirlik(t, i, [[2, 1]]); }
      (katman[T.otur ? 2 : 1] ??= { ad: 'sarik', im: C.im, normal: C.ex.normal, doku: C.ex.doku, D: {} }).D[lod] = t;
    }
  }
  if (T.otur) { // iskelet oturuşa göre: oturulan yer y = 0
    const N2 = (p) => nor(uyg(G, met(p), bel)); r.bas = N2(r.bas); if (kolM) { const q = [0, 1].map((k) => ({ omuz: nor(uyg(G, kolM[k].om, bel)), dirsek: nor(uyg(G, kolM[k].di2, bel)), el: nor(uyg(G, kolM[k].el2, bel)), ayrim: r.kol[k].ayrim, ust: r.kol[k].ust, govde: 1 })); r.kol = T.tak ? [q[1], q[0]] : q; } else r.kol = [0, 0];
    r.dur = 1; r.o = [r.o[0] - bel[0], r.o[1] - oturak, r.o[2] - bel[2]]; for (const k of katman) for (const g of Object.values(k.D)) for (let i = 0; i < g.P.length; i += 3) { g.P[i] -= bel[0]; g.P[i + 1] -= oturak; g.P[i + 2] -= bel[2]; }
  }
  else if (kolM) { const q = [0, 1].map((k) => ({ omuz: nor(kolM[k].om), dirsek: nor(kolM[k].di2), el: nor(kolM[k].el2), ayrim: r.kol[k].ayrim, ust: r.kol[k].ust, govde: 1 })); r.kol = T.tak ? [q[1], q[0]] : q; r.agir = 1; }
  // Yaz
  const son = new Document(), buf = son.createBuffer(), sh = son.createScene(), ac = (a, t) => son.createAccessor().setArray(a).setType(t).setBuffer(buf); let boy = 0;
  for (const k of katman) { const dk = k.doku ?? (await dokuYaz(`${ad}-${k.ad}`, k.im)); k.m = son.createMaterial(`${ad}-${k.ad}`).setExtras({ renk: [1, 1, 1], puruz: 0.92, metal: 0, ikiyuz: k.ad === 'sarik', ad: `${ad}-${k.ad}`, doku: dk, normal: k.normal }); }
  for (const lod of ['y', 'o', 'u']) { const mesh = son.createMesh(lod); let t = 0; for (const k of katman) { const g = k.D[lod]; if (!g || !g.I.length) continue; const Ki = Uint8Array.from(g.K), Wi = new Uint8Array(g.W.length); for (let i = 0; i < Wi.length; i += 4) { let top = 0; for (let c = 1; c < 4; c++) top += Wi[i + c] = Math.round(g.W[i + c] * 255); Wi[i] = 255 - top; } mesh.addPrimitive(son.createPrimitive().setIndices(ac(Uint16Array.from(g.I), 'SCALAR')).setAttribute('POSITION', ac(g.P, 'VEC3')).setAttribute('NORMAL', ac(g.N, 'VEC3')).setAttribute('TEXCOORD_0', ac(g.U, 'VEC2')).setAttribute('_KEMIK', ac(Ki, 'VEC4')).setAttribute('_AGIRLIK', ac(Wi, 'VEC4').setNormalized(true)).setMaterial(k.m)); t += g.I.length / 3; if (lod === 'y') for (let i = 1; i < g.P.length; i += 3) boy = max(boy, g.P[i]); } sh.addChild(son.createNode(lod).setMesh(mesh).setExtras({ ucgen: t })); }
  const k = dosyaAdi(KISI(ad)), kb = await yaz(son, `${CIKTI}/kisi/${k}.glb`); fs.writeFileSync(`${CIKTI}/kisi/${k}.json`, JSON.stringify({ rig: r, kb: Math.round(kb / 1024), boy })); if (!fs.existsSync(`${BURA}/${ad}.glb`)) fs.copyFileSync(modelYolu('@' + T.taban, 'uzak'), `${BURA}/${ad}.glb`);
  return { kat: katman.map((q) => ({ ...q.D.y, im: q.im })), boy, r };
}
if (process.argv[1]?.endsWith('figur.mjs')) {
  const sec = process.argv.slice(2).filter((a) => a[0] !== '-'), K = [];
  for (const [ad, T] of Object.entries(TURLER)) { if (sec.length && !sec.includes(ad)) continue; const o = await yap(ad, T); console.log(ad, o.boy.toFixed(2), KISI(ad).split('/').pop(), dosyaAdi(KISI(ad)).slice(-24)); if (process.argv.includes('--bak')) K.push(await kareler(o.kat, 200, 187, 372)); }
  if (K.length) await sharp({ create: { width: 1500, height: Math.ceil(K.length / 2) * 374, channels: 3, background: '#fff' } }).composite(K.map((b, i) => ({ input: b, left: (i % 2) * 751, top: Math.floor(i / 2) * 374 }))).jpeg({ quality: 86 }).toFile('/tmp/claude-0/s/969133187272/scratchpad/kb/figur.jpg');
  await ktxBitir(); process.exit(0);
}
