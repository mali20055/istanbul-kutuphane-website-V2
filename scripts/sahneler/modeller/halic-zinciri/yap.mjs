// Haliç zinciri sahnesinin modelleri:  node yap.mjs
// 1) Zincir: dövme demir halkalar (52 × 18 cm, çubuk 5 cm; müze ölçüsü), üç metrede bir tomruk, demir çember ve kancalar.
// 2) Kentenarion kulesinin zincirsiz kopyası (zincir burada yeniden yapılır).
// 3) Gemiler: 1453 gemilerinin yelken hâli ayrılmış, az malzemeli kopyaları (gemi başına 3–5 çizim çağrısı).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import sharp from 'sharp';
import { Document } from '@gltf-transform/core';
import { io } from '../../glb.mjs'; import { URETIM } from '../../yollar.mjs'; import { rastgele, fbm } from '../../ortak.mjs';
const BURA = path.dirname(fileURLToPath(import.meta.url)), D3 = `${URETIM}/claude/3-konstantinopolis-1453`, PH = '/home/user/istanbul-donemler-referans/asset-research/ucretsiz/ortak/doku/PolyHaven';
const TAU = Math.PI * 2, srgb = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), hex = (h) => [1, 3, 5].map((i) => srgb(parseInt(h.slice(i, i + 2), 16) / 255));

// ---- dokular
function gurultu(N, frek, tohum) { // döşenebilir değer gürültüsü
  const r = rastgele(tohum), G = Float32Array.from({ length: frek * frek }, () => r()), o = new Float32Array(N * N), s = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x / N) * frek, v = (y / N) * frek, i = Math.floor(u), j = Math.floor(v), a = s(u - i), b = s(v - j), g = (p, q) => G[((q + frek) % frek) * frek + ((p + frek) % frek)]; o[y * N + x] = (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; }
  return o;
}
const kat = (N, f0, n, tohum) => { const o = new Float32Array(N * N); let t = 0; for (let k = 0; k < n; k++) { const g = gurultu(N, f0 * 2 ** k, tohum + k * 7), w = 0.55 ** k; t += w; for (let i = 0; i < o.length; i++) o[i] += g[i] * w; } return o.map((v) => v / t); };
async function pasDokusu() {
  const N = 512, a = kat(N, 4, 6, 3), b = kat(N, 9, 5, 41), c = kat(N, 40, 3, 77), im = Buffer.alloc(N * N * 3), H = new Float32Array(N * N), nr = Buffer.alloc(N * N * 3);
  const koyu = [58, 47, 41], kahve = [112, 70, 45], turuncu = [160, 92, 50], kar = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), y = (v, s, e) => { const t = Math.max(0, Math.min(1, (v - s) / (e - s))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < N * N; i++) { const pas = y(a[i], 0.36, 0.6), tur = y(b[i], 0.52, 0.72) * pas, cukur = y(c[i], 0.58, 0.8); let r = kar(kar(koyu, kahve, pas), turuncu, tur * 0.8); const l = (0.78 + 0.5 * c[i]) * (1 - 0.35 * cukur); for (let k = 0; k < 3; k++) im[i * 3 + k] = Math.min(255, r[k] * l * 1.18); H[i] = 0.5 * a[i] + 0.55 * b[i] - 0.5 * cukur + 0.35 * c[i]; }
  for (let v = 0; v < N; v++) for (let x = 0; x < N; x++) { const h = (p, q) => H[((q + N) % N) * N + ((p + N) % N)], dx = (h(x + 1, v) - h(x - 1, v)) * 3.4, dy = (h(x, v + 1) - h(x, v - 1)) * 3.4, L = Math.hypot(dx, dy, 1), i = (v * N + x) * 3; nr[i] = 127.5 - (dx / L) * 127; nr[i + 1] = 127.5 + (dy / L) * 127; nr[i + 2] = 127.5 + 127 / L; }
  const png = (d) => sharp(d, { raw: { width: N, height: N, channels: 3 } }).png().toBuffer(); return [await png(im), await png(nr)];
}
async function kesitDokusu() { // tomruğun başı: yaş halkaları, ışın çatlakları
  const N = 256, a = kat(N, 3, 4, 13), c = kat(N, 48, 2, 7), im = Buffer.alloc(N * N * 3);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, u = x / N - 0.47, v = y / N - 0.52, r = Math.hypot(u, v) + (a[i] - 0.5) * 0.05, f = Math.atan2(v, u), h = 0.5 + 0.5 * Math.sin(r * 150 + a[i] * 9), cat = Math.max(0, 1 - Math.abs(((f * 5) / Math.PI + 40 + a[i] * 0.7) % 1 - 0.5) * 60 * Math.max(0.08, r)) * (r < 0.36 ? 1 : 0), l = (0.8 + 0.22 * h) * (0.85 + 0.3 * c[i]) * (1 - 0.6 * cat) * (r > 0.43 ? 0.55 : 1); im[i * 3] = Math.min(255, 158 * l); im[i * 3 + 1] = Math.min(255, 128 * l); im[i * 3 + 2] = Math.min(255, 94 * l); }
  return [await sharp(im, { raw: { width: N, height: N, channels: 3 } }).png().toBuffer(), null];
}
const ph = async (ad, { parlak = 1, doygun = 1, kay = 0 } = {}) => [await sharp(`${PH}/${ad}/textures/${ad}_diff_1k.jpg`).modulate({ saturation: doygun }).linear(parlak, kay).jpeg({ quality: 92 }).toBuffer(), await sharp(`${PH}/${ad}/textures/${ad}_nor_gl_1k.jpg`).toBuffer()];
const ort = async (b) => (await sharp(b).stats()).channels.slice(0, 3).map((c) => srgb(c.mean / 255));

// ---- geometri birikimi: malzeme → köşeler (konum, normal, uv, köşe rengi)
class Ag {
  constructor() { this.g = new Map(); }
  al(m) { if (!this.g.has(m)) this.g.set(m, { P: [], N: [], U: [], C: [], I: [] }); return this.g.get(m); }
  /** Halkalardan boru: H[i][k] = {p, n}; uv: u çevre, v boy (metre) */
  tup(m, H, uvOl, renk, kapali = false) {
    const g = this.al(m), n = H[0].length, b = g.P.length / 3; let v = 0;
    const S = kapali ? [...H, H[0]] : H;
    S.forEach((h, i) => { if (i) v += Math.hypot(...[0, 1, 2].map((d) => h[0].p[d] - S[i - 1][0].p[d])); for (let k = 0; k <= n; k++) { const q = h[k % n]; g.P.push(...q.p); g.N.push(...q.n); g.U.push((k / n) * uvOl[0], v * uvOl[1]); g.C.push(...renk(q.p, i, k)); } });
    for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < n; k++) { const a = b + i * (n + 1) + k, c = a + n + 1; g.I.push(a, c, a + 1, a + 1, c, c + 1); }
  }
  disk(m, h, nor, uvOl, renk, ters = false) { const g = this.al(m), b = g.P.length / 3, n = h.length, c = [0, 1, 2].map((d) => h.reduce((a, q) => a + q.p[d], 0) / n); g.P.push(...c); g.N.push(...nor); g.U.push(0.5, 0.5); g.C.push(...renk(c)); h.forEach((q, k) => { g.P.push(...q.p); g.N.push(...nor); g.U.push(0.5 + Math.cos((k / n) * TAU) * uvOl, 0.5 + Math.sin((k / n) * TAU) * uvOl); g.C.push(...renk(q.p)); }); for (let k = 0; k < n; k++) { const p = b + 1 + k, q = b + 1 + ((k + 1) % n); g.I.push(...(ters ? [b, q, p] : [b, p, q])); } }
  async yaz(f, mats) {
    const doc = new Document(), buf = doc.createBuffer(), mesh = doc.createMesh('m'); let t = 0;
    for (const [ad, g] of this.g) {
      const M = mats[ad], m = doc.createMaterial(ad).setRoughnessFactor(M.puruz ?? 0.9).setMetallicFactor(M.metal ?? 0).setDoubleSided(!!M.iki).setBaseColorFactor([...(M.renk ?? [1, 1, 1]), 1]);
      if (M.doku) m.setBaseColorTexture(doc.createTexture(M.ad).setImage(M.doku[0]).setMimeType(M.doku[0][0] === 0x89 ? 'image/png' : 'image/jpeg'));
      if (M.doku?.[1]) m.setNormalTexture(doc.createTexture(`${M.ad}-n`).setImage(M.doku[1]).setMimeType(M.doku[1][0] === 0x89 ? 'image/png' : 'image/jpeg'));
      const ac = (a, tip) => doc.createAccessor().setArray(a).setType(tip).setBuffer(buf), n = g.P.length / 3;
      mesh.addPrimitive(doc.createPrimitive().setMaterial(m).setIndices(ac(n < 65536 ? new Uint16Array(g.I) : new Uint32Array(g.I), 'SCALAR')).setAttribute('POSITION', ac(new Float32Array(g.P), 'VEC3')).setAttribute('NORMAL', ac(new Float32Array(g.N), 'VEC3')).setAttribute('TEXCOORD_0', ac(new Float32Array(g.U), 'VEC2')).setAttribute('COLOR_0', ac(new Float32Array(g.C), 'VEC3'))); t += g.I.length / 3;
    }
    doc.createScene().addChild(doc.createNode('m').setMesh(mesh)); await io.write(`${BURA}/${f}.glb`, doc); return t;
  }
}
const ekle = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], fark = (a, b) => ekle(a, b, -1), boy = (a) => Math.hypot(...a), birim = (a) => { const l = boy(a) || 1; return a.map((v) => v / l); }, carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Beli hafif sıkılmış uzun halka (müzedeki biçim): L boy, W en, t çubuk yarıçapı */
function halka(g, p, q, rol, { t = 0.0245, W = 0.18, tasma = 0.055, n = 22, k = 8, renk, bel = 0.3 } = {}) {
  const T = birim(fark(q, p)), c = ekle(p, fark(q, p), 0.5), L = boy(fark(q, p)) + 2 * tasma; let Y = [0, 1, 0]; if (Math.abs(T[1]) > 0.95) Y = [1, 0, 0];
  const X = birim(carp(T, Y)), Z = carp(X, T), B = ekle(X.map((v) => v * Math.cos(rol)), Z, Math.sin(rol)), Nn = ekle(X.map((v) => -v * Math.sin(rol)), Z, Math.cos(rol));
  const a = L / 2 - t, w = W / 2 - t, yol = Array.from({ length: n }, (_, i) => { const f = (i / n) * TAU + 0.0001, s = Math.cos(f), e = Math.sin(f), x = a * Math.sign(s) * Math.abs(s) ** 0.72, y = w * Math.sign(e) * Math.abs(e) ** 0.62 * (1 - bel * (1 - (x / a) ** 2) ** 2); return [x, y]; });
  const H = yol.map(([x, y], i) => { const [x0, y0] = yol[(i + n - 1) % n], [x1, y1] = yol[(i + 1) % n], d = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / d, dy = (y1 - y0) / d, dis = ekle(T.map((v) => v * dy), B, -dx), m = ekle(ekle(c, T, x), B, y), kal = 1 + 0.18 * Math.abs(x / a) ** 6; return Array.from({ length: k }, (_, j) => { const f = (j / k) * TAU, no = ekle(dis.map((v) => v * Math.cos(f)), Nn, Math.sin(f)); return { p: ekle(m, no, t * kal), n: no }; }); });
  g.tup('demir', H, [0.34, 2.1], renk, true);
}
/** Yol boyunca halkalar; ardışık halkalar 90° döner. */
function zincir(g, Y, { adim = 0.42, r, rol0 = 0.7, renk, ...o }) {
  const S = [0]; for (let i = 1; i < Y.length; i++) S.push(S[i - 1] + boy(fark(Y[i], Y[i - 1]))); const L = S.at(-1), n = Math.max(1, Math.round(L / adim));
  const al = (s) => { let i = 1; while (i < S.length - 1 && S[i] < s) i++; return ekle(Y[i - 1], fark(Y[i], Y[i - 1]), (s - S[i - 1]) / (S[i] - S[i - 1])); };
  for (let i = 0; i < n; i++) { const ton = r.ara(0.72, 1.08), k = r.ara(-0.05, 0.05); halka(g, al((L * i) / n), al((L * (i + 1)) / n), rol0 + (i % 2) * Math.PI / 2 + r.ara(-0.22, 0.22), { ...o, W: r.ara(0.168, 0.19), renk: (p) => renk(p, ton, k) }); }
}
const islak = (p) => { const s = Math.max(0, Math.min(1, (0.16 - p[1]) / 0.2)); return 1 - 0.52 * s; };           // su çizgisine yakın demir koyu ve ıslak
const demirRenk = (p, ton = 1, k = 0) => { const l = ton * islak(p); return [Math.min(1, l * (1 + k)), l * (1 - k * 0.3), l * (1 - k)]; };
const kuru = (p, ton = 1, k = 0) => [Math.min(1, ton * (1 + k)), ton * (1 - k * 0.3), ton * (1 - k)];

/** Bir gözlü birim: 3 m, +Z boyunca 0…3. Ortada yarı batık tomruk, üstünden geçen yedi halka, iki çember, iki kanca. */
function zincirBirimi(g, lod, tohum) {
  const r = rastgele(tohum), n = [16, 9, 6][lod], L = r.ara(2.05, 2.3), z0 = (3 - L) / 2 + r.ara(-0.05, 0.05), R = r.ara(0.25, 0.3), cy = 0.055, ex = r.ara(-0.03, 0.03), m = [9, 4, 2][lod], faz = r() * 9;
  const H = Array.from({ length: m + 1 }, (_, i) => { const s = i / m, x = ex * Math.sin(s * 5 + faz), pah = i === 0 || i === m ? 0.93 : 1; return Array.from({ length: n }, (_, k) => { const f = (k / n) * TAU + Math.PI / 2, rr = R * pah * (1 + 0.075 * (fbm(Math.cos(f) * 1.4 + faz, s * 3 + Math.sin(f) * 1.4, 3, tohum) - 0.5) * 2) * (1 - 0.05 * s); const no = [Math.cos(f), Math.sin(f), 0]; return { p: [x + no[0] * rr, cy + no[1] * rr, z0 + s * L], n: no }; }); });
  const agac = (p) => { const s = Math.max(0, Math.min(1, (0.13 - p[1]) / 0.12)), y = Math.max(0, 1 - Math.abs(p[1] - 0.015) / 0.07); return [1 - 0.62 * s - 0.1 * y, 1 - 0.6 * s, 1 - 0.68 * s - 0.12 * y]; };
  g.tup('tomruk', H.map((h) => [...h].reverse()), [1.5, 0.62], agac);
  const uc = (p) => { const s = Math.max(0, Math.min(1, (0.12 - p[1]) / 0.12)); return [1 - 0.5 * s, 0.9 - 0.45 * s, 0.74 - 0.4 * s]; };
  g.disk('kesit', H[0], [0, 0, -1], 0.42, uc, true); g.disk('kesit', H.at(-1), [0, 0, 1], 0.42, uc);
  const ust = (s) => cy + R * (1 - 0.05 * s);
  if (lod < 2) for (const s of [0.16, 0.84]) { // demir çember ve zinciri tutan kanca
    const z = z0 + s * L, k = lod ? 9 : 18, e = 0.045, rr = R * (1 - 0.05 * s) * 1.045, h = [-e, -e, e, e].map((dz, i) => Array.from({ length: k }, (_, j) => { const f = (j / k) * TAU + Math.PI / 2, no = [Math.cos(f), Math.sin(f), 0], q = i === 0 || i === 3 ? rr - 0.03 : rr; return { p: [no[0] * q, cy + no[1] * q, z + dz], n: no }; }));
    g.tup('demir', h.map((q) => [...q].reverse()), [2.4, 1.6], (p) => demirRenk(p, 0.8));
    const y = ust(s), kn = lod ? 4 : 7, yay = Array.from({ length: lod ? 5 : 11 }, (_, i) => { const f = Math.PI * (i / (lod ? 4 : 10)); return [Math.cos(f) * 0.125, y - 0.06 + Math.sin(f) ** 0.45 * 0.185, z + 0.02 * Math.sin(f * 2)]; });
    g.tup('demir', boruHalka(yay, 0.024, kn), [0.3, 1.8], (p) => demirRenk(p, 0.85));
  }
  // Zincirin yolu: tomruk arasında suya sarkar, tomruğun üstüne yatar
  const Y = [[0, -0.05, 0], [0, 0.07, z0 - 0.17], [0, ust(0) + 0.0, z0 - 0.045], [0, ust(0) + 0.045, z0 + 0.14], [0.02, ust(0.3) + 0.055, z0 + 0.6], [-0.02, ust(0.7) + 0.055, z0 + L - 0.6], [0, ust(1) + 0.045, z0 + L - 0.14], [0, ust(1) + 0.0, z0 + L + 0.045], [0, 0.07, z0 + L + 0.17], [0, -0.05, 3]];
  if (lod === 2) { const h = Y.map((q) => [0, 1, 2, 3].map((k) => { const f = (k / 4) * TAU + 0.78, no = [Math.cos(f), Math.sin(f), 0]; return { p: ekle(q, no, 0.055), n: no }; })); g.tup('demir', h.map((q) => [...q].reverse()), [0.4, 1], (p) => demirRenk(p, 0.75)); return; }
  zincir(g, Y, { r, n: lod ? 10 : 22, k: lod ? 4 : 8, renk: demirRenk, adim: 0.432 });
}
/** Noktalardan boru (asılı halka çerçeveleri) */
function boruHalka(P, t, k) {
  let U = null; return P.map((p, i) => { const T = birim(fark(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])); if (!U) U = birim(carp(T, Math.abs(T[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])); U = birim(ekle(U, T, -(U[0] * T[0] + U[1] * T[1] + U[2] * T[2]))); const V = carp(T, U); return Array.from({ length: k }, (_, j) => { const f = -(j / k) * TAU, no = ekle(U.map((v) => v * Math.cos(f)), V, Math.sin(f)); return { p: ekle(p, no, t), n: no }; }); });
}
/** Kule gözünden taş yastığın üstünden suya inen zincir. Kentenarion eksenlerinde (+Z deniz). */
function rihtimZinciri(g, lod) {
  const r = rastgele(5), Y = [[0, 2.42, 4.0], [0, 2.3, 5.1], [0, 1.98, 6.1], [0, 1.72, 7.2], [0, 1.6, 8.4], [0, 1.565, 9.1], [0, 1.56, 10.2], [0, 1.42, 10.75], [0, 0.95, 11.15], [0, 0.4, 11.6], [0, 0.0, 12.15], [0, -0.35, 12.9]];
  zincir(g, Y, { r, n: lod ? 10 : 26, k: lod ? 4 : 9, renk: (p, t, k) => { const s = Math.max(0, Math.min(1, (0.5 - p[1]) / 0.5)); return kuru(p, t * (1 - 0.5 * s), k); }, adim: 0.42 });
}
/** Rıhtımda yığılı yedek zincir */
function yigin(g, lod) {
  const r = rastgele(77), N = lod ? 34 : 58;
  for (let i = 0; i < N; i++) { const u = i / N, a = i * 2.4 + r.ara(-0.4, 0.4), R = 0.95 * Math.sqrt(1 - u) * r.ara(0.5, 1), y = 0.045 + 0.48 * u ** 1.1 + (i > 26 ? 0.03 : 0), x = Math.cos(a) * R * 1.25, z = Math.sin(a) * R, f = r() * TAU, e = i < 26 ? r.ara(-0.02, 0.02) : r.ara(-0.16, 0.16), d = [Math.cos(f) * 0.21, e, Math.sin(f) * 0.21]; const ton = r.ara(0.66, 1.05), k = r.ara(-0.06, 0.06); halka(g, ekle([x, y, z], d, -1), ekle([x, y, z], d), i < 26 ? r.ara(-0.2, 0.2) : r.ara(-0.9, 0.9), { n: lod ? 10 : 15, k: lod ? 4 : 6, renk: (p) => kuru(p, ton, k), W: r.ara(0.165, 0.2) }); }
  // yığından çıkıp yere uzanan kuyruk
  zincir(g, [[1.1, 0.12, 0.2], [1.5, 0.05, 0.35], [2.1, 0.05, 0.15], [2.7, 0.05, 0.5], [3.3, 0.05, 0.42]], { r, n: lod ? 10 : 15, k: lod ? 4 : 6, renk: (p, t, k) => kuru(p, t, k), rol0: 0.15 });
}

// ---- gemiler
const ODUN = /^(direk|kasara|guverte|alt|kusak|ust|zift|ic-ahsap|kupeste|bodos|kurek2?|ip|demir|fener)$/, BEZ = /^(yelken|sari-bez|flama2?|tente|sacak)$/, DIK = /^(direk|kurek2?|ip)$/;
/** Gemi kopyası. at: çıkarılacak düğümler; bayrak: [x, y, z, en, boy, desen, yön]; renkler: bez malzemelerinin yeni rengi */
async function gemi(kaynak, cikti, { at, renkler = {}, bayrak = [], koyu = 1 }, D) {
  const say = [];
  for (const lod of ['yakin', 'orta', 'uzak']) {
    const d = await io.read(kaynak.replace('*', lod)), g = new Ag(), mats = { odun: { ad: 'hz-tahta', doku: D.tahta, puruz: 0.88 }, bez: { ad: 'hz-yelken', doku: D.yelken, iki: true, puruz: 0.95 } };
    for (const n of d.getRoot().listNodes()) {
      const mesh = n.getMesh(); if (!mesh || at.includes(n.getName().replace(/_\d+$/, ''))) continue; const M = n.getWorldMatrix();
      for (const p of mesh.listPrimitives()) {
        const mt = p.getMaterial(), ad = mt.getName().replace(/\.\d+$/, ''), tx = mt.getBaseColorTexture(), f = mt.getBaseColorFactor(), P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_0'), C = p.getAttribute('COLOR_0'), ix = p.getIndices().getArray();
        let kume, renk, uv = (u, v) => [u, v];
        if (ODUN.test(ad)) { kume = 'odun'; const o = await ort(Buffer.from(tx.getImage())); renk = o.map((v, i) => Math.min(1, ((v * f[i] * koyu) / D.tahtaOrt[i]) ** 1.25)); if (DIK.test(ad)) uv = (u, v) => [v, u]; }
        else if (BEZ.test(ad)) { kume = 'bez'; const o = renkler[ad] ? hex(renkler[ad]) : (await ort(Buffer.from(tx.getImage()))).map((v, i) => v * f[i]); renk = o.map((v, i) => Math.min(1, (v / D.yelkenOrt[i]) ** 1.25)); }
        else { kume = ad.replace('siper', 'kalkan'); renk = f.slice(0, 3); mats[kume] ??= { ad: `hz-${tx.getName().replace(/-r\d+$/, '')}`, doku: [Buffer.from(tx.getImage()), null], puruz: 0.9, iki: mt.getDoubleSided() }; }
        const q = g.al(kume), b = q.P.length / 3, v = [], iki = mats[kume].iki || !mt.getDoubleSided();
        for (let i = 0; i < P.getCount(); i++) {
          P.getElement(i, v); q.P.push(...[0, 1, 2].map((k) => M[k] * v[0] + M[4 + k] * v[1] + M[8 + k] * v[2] + M[12 + k])); N.getElement(i, v); q.N.push(...birim([0, 1, 2].map((k) => M[k] * v[0] + M[4 + k] * v[1] + M[8 + k] * v[2])));
          U ? U.getElement(i, v) : v.splice(0, 2, 0, 0); q.U.push(...uv(v[0], v[1])); const c = C ? (C.getElement(i, v), v.slice(0, 3)) : [1, 1, 1]; q.C.push(...renk.map((r, k) => Math.min(1, r * c[k])));
        }
        for (const i of ix) q.I.push(b + i);
        if (!iki) { const n0 = P.getCount(), b2 = q.P.length / 3; for (let i = 0; i < n0; i++) { q.P.push(...q.P.slice((b + i) * 3, (b + i) * 3 + 3)); q.N.push(...q.N.slice((b + i) * 3, (b + i) * 3 + 3).map((x) => -x)); q.U.push(...q.U.slice((b + i) * 2, (b + i) * 2 + 2)); q.C.push(...q.C.slice((b + i) * 3, (b + i) * 3 + 3)); } for (let i = 0; i < ix.length; i += 3) q.I.push(b2 + ix[i], b2 + ix[i + 2], b2 + ix[i + 1]); }
      }
    }
    for (const B of bayrak) bayrakEkle(g.al('bez'), B, D, lod);
    say.push(await g.yaz(`${cikti}-${lod}`, mats));
    if (lod === 'yakin' && process.argv.includes('--guverte')) guverte(cikti, g);
  }
  console.log(cikti, say.join(' / '), 'üçgen');
}
/** Desenli bez: köşe renkli küçük kareler (haç, dört köşeli haç, üç hilal yok: Osmanlı flamaları düz renk) */
function bayrakEkle(q, [x, y, z, en, boyu, desen, yon = 0], D, lod) {
  const NX = lod === 'yakin' ? 15 : 7, NY = lod === 'yakin' ? 11 : 5, R = { a: hex('#e6dfcf'), k: hex('#a3231c'), s: hex('#c9a13a'), b: hex('#7d1a22'), y: hex('#2f5a3a') }, c = Math.cos(yon), s = Math.sin(yon);
  const renk = (u, v) => { const ha = Math.abs(u - 0.5) < 0.1 || Math.abs(v - 0.5) < 0.14; return { ceneviz: ha ? R.k : R.a, imparator: ha ? R.s : R.b, venedik: Math.hypot((u - 0.5) * 1.3, v - 0.5) < 0.22 ? R.s : R.k, kirmizi: R.k, yesil: R.y }[desen]; };
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
    const b = q.P.length / 3, r = renk((i + 0.5) / NX, (j + 0.5) / NY).map((v, k) => Math.min(1, (v / D.yelkenOrt[k]) ** 1.25));
    for (const [a, e] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const u = (i + a) / NX, v = (j + e) / NY, w = 0.16 * en * u * Math.sin(u * 7 - v * 1.2), px = u * en, py = -v * boyu - u * u * en * 0.12, nn = birim([-0.16 * 7 * Math.cos(u * 7 - v * 1.2) * u, 0, 1]); q.P.push(x + px * c + w * s, y + py, z - px * s + w * c); q.N.push(nn[0] * c + nn[2] * s, 0, -nn[0] * s + nn[2] * c); q.U.push(u * 0.4, v * 0.3); q.C.push(...r); }
    q.I.push(b, b + 3, b + 1, b + 1, b + 3, b + 2);
  }
}
/** Güverte kotu: verilen (x, z) noktalarında yukarıdan inen ışının değdiği yatay yüzler */
function guverte(ad, g) {
  const q = g.g.get('odun'), T = q.I, P = q.P; const sor = (x, z) => { const o = []; for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [T[i], T[i + 1], T[i + 2]].map((k) => [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]]), d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-6) continue; const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d; if (u < 0 || v < 0 || u + v > 1) continue; o.push(+(u * a[1] + v * b[1] + (1 - u - v) * c[1]).toFixed(1)); } return [...new Set(o)].filter((v) => v > 0.2 && v < 14).sort((a, b) => b - a).slice(0, 4).join('|'); };
  let hi = -1e9, lo = 1e9; for (let i = 2; i < P.length; i += 3) { hi = Math.max(hi, P[i]); lo = Math.min(lo, P[i]); } console.log(ad, 'z', lo.toFixed(1), hi.toFixed(1)); for (let z = Math.floor(hi); z > lo; z -= 1) console.log(String(z).padStart(4), [-3.5, -2.5, -1.5, -0.6, 0, 0.6, 1.5, 2.5, 3.5].map((x) => sor(x, z).padEnd(16)).join(' '));
}

const pas = await pasDokusu(), tomruk = await ph('pine_bark', { doygun: 0.55, parlak: 1.05 }), tahta = await ph('wood_planks', { doygun: 0.5, parlak: 1.25, kay: 26 });
const oku = async (f, m) => { const d = await io.read(f); const x = d.getRoot().listMaterials().find((q) => q.getName() === m); return [Buffer.from(x.getBaseColorTexture().getImage()), x.getNormalTexture() ? Buffer.from(x.getNormalTexture().getImage()) : null]; };
const yelken = await oku(`${D3}/karaka/3-karaka-yakin.glb`, 'yelken'); const D = { tahta, tahtaOrt: await ort(tahta[0]), yelken, yelkenOrt: (await ort(yelken[0])).map((v) => v * 1.02) };
const ZM = { demir: { ad: 'hz-pas', doku: pas, puruz: 0.62, metal: 0.25, renk: [1.05, 1, 0.95] }, tomruk: { ad: 'hz-tomruk', doku: tomruk, puruz: 0.8 }, kesit: { ad: 'hz-kesit', doku: await kesitDokusu(), puruz: 0.9 } };
const LOD = ['yakin', 'orta', 'uzak'], ist = process.argv.slice(2).filter((a) => a[0] !== '-');
const is = async (ad, f) => { if (!ist.length || ist.some((i) => ad.startsWith(i))) await f(); };
await is('zincir', async () => {
  for (const [v, t] of [['a', 11], ['b', 29]]) { const s = []; for (const l of [0, 1, 2]) { const g = new Ag(); zincirBirimi(g, l, t); s.push(await g.yaz(`zincir-${v}-${LOD[l]}`, ZM)); } console.log(`zincir-${v}`, s.join(' / ')); }
  for (const [ad, f] of [['zincir-rihtim', rihtimZinciri], ['zincir-yigin', yigin]]) { const s = []; for (const l of [0, 1]) { const g = new Ag(); f(g, l); s.push(await g.yaz(`${ad}-${LOD[l]}`, ZM)); } console.log(ad, s.join(' / ')); }
});
await is('kentenarion', async () => { for (const l of LOD) { const d = await io.read(`${D3}/halic-zinciri/kentenarion/3-halic-zinciri-kentenarion-${l}.glb`); for (const n of d.getRoot().listNodes()) if (n.getName() === 'zincir') n.dispose(); else if (n.getName() === 'zincir-yuvasi') { const t = d.getRoot().listMaterials().find((m) => /^sur-tas/.test(m.getName())); if (t) n.getMesh().listPrimitives().forEach((p) => p.setMaterial(t)); } await io.write(`${BURA}/kentenarion-${l}.glb`, d); } console.log('kentenarion'); });
const K = `${D3}/karaka/3-karaka-*.glb`, V = `${D3}/karaka/nave/3-karaka-nave-*.glb`, G = `${D3}/kadirga/3-kadirga-*.glb`, F = `${D3}/fusta-ve-kalyata/fusta/3-fusta-ve-kalyata-fusta-*.glb`, W = `${D3}/venedik-kadirgasi/3-venedik-kadirgasi-*.glb`;
await is('karaka', async () => {
  await gemi(K, 'karaka-seyir', { at: ['yelken-sarili'], bayrak: [[0, 13.6, -13.2, 3, 1.9, 'ceneviz', 1.9]] }, D);
  await gemi(K, 'karaka-demir', { at: ['yelken-acik'], bayrak: [[0, 13.6, -13.2, 3, 1.9, 'ceneviz', 1.9]] }, D);
});
await is('nave', async () => {
  await gemi(V, 'nave-seyir', { at: ['yelken-sarili'], renkler: { flama: '#7d1a22' }, bayrak: [[0, 11.4, -8.6, 2.6, 1.7, 'imparator', 1.9]] }, D);
  await gemi(V, 'nave-demir', { at: ['yelken-acik'], bayrak: [[0, 11.4, -8.6, 2.6, 1.7, 'ceneviz', 1.9]] }, D);
});
await is('venedik', () => gemi(W, 'venedik-demir', { at: ['yelken-acik'], bayrak: [] }, D));
await is('kadirga', () => gemi(G, 'kadirga-kurek', { at: ['yelken-acik'], koyu: 1.05 }, D));
await is('fusta', () => gemi(F, 'fusta-kurek', { at: ['yelken-acik'], koyu: 1.05 }, D));
