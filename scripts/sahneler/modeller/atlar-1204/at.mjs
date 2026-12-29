// San Marco atları (1204, yaldızlı): ortak kır at modelinin kaynağından duruş verilerek türetilir.
//   node at.mjs   → at-a / at-b / at-c / at-d  (a, c: sağ ön ayak; b, d: aynadaki eşi; baş dönüşü değişir)
// Kaynak duruş: bir ön ayak kalkık, boyun dik, baş yana dönük, yele kısa, kuyruk toplu, boyunda tasma. Yüzey: aşınmış yaldız, altında bakır.
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import sharp from 'sharp'; import { Document } from '@gltf-transform/core';
import { io, MeshoptSimplifier } from '../../glb.mjs'; import { URETIM } from '../../yollar.mjs'; import { fbm } from '../../ortak.mjs';
const BURA = path.dirname(fileURLToPath(import.meta.url)), DR = Math.PI / 180, yum = (v, a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, OLC = 2.68;
const K = await io.read(`${URETIM}/codex/kaynak/00-ortak/0-at-kir.glb`), Q = K.getRoot().listMeshes()[0].listPrimitives()[0], N0 = Q.getAttribute('POSITION').getCount(), P0 = [], U0 = [], v = [];
for (let i = 0; i < N0; i++) { Q.getAttribute('POSITION').getElement(i, v); P0.push([...v]); Q.getAttribute('TEXCOORD_0').getElement(i, v); U0.push(v.slice(0, 2)); }
const I0 = [...Q.getIndices().getArray()], S = 1024, im = await sharp(Buffer.from(K.getRoot().listMaterials()[0].getBaseColorTexture().getImage())).resize(S, S).removeAlpha().greyscale().raw().toBuffer(), bul = await sharp(im, { raw: { width: S, height: S, channels: 1 } }).blur(18).raw().toBuffer();
/** (x, y) düzleminde c çevresinde a derece döndür (pozitif: burnu yukarı) */
const don = (p, c, a) => { const s = Math.sin(a * DR), k = Math.cos(a * DR), x = p[0] - c[0], y = p[1] - c[1]; p[0] = c[0] + x * k - y * s; p[1] = c[1] + x * s + y * k; };
const yan = (p, c, a) => { const s = Math.sin(a * DR), k = Math.cos(a * DR), x = p[0] - c[0], z = p[2]; p[0] = c[0] + x * k - z * s; p[2] = x * s + z * k; };
function poz(q, { bas, boyun, kalk }) {
  const p = [...q], [x, y, z] = q;
  if (x < -0.392 && Math.abs(z) < 0.056 && !(y < 0.33 && Math.abs(z) > 0.043 && x > -0.415)) { // kuyruk: kısa, kalın, geriye kavisli
    const t = yum(0.575 - y, 0, 0.51), m = -0.448; p[1] = 0.575 - (0.575 - y) * 0.50; p[0] = m + (x - m) * (1.0 - 0.35 * t) + 0.02 - 0.075 * Math.sin(Math.PI * Math.min(1, t * 1.05)) - 0.0 * t; p[2] = z * (0.95 - 0.3 * t); return p; }
  if (z > 0.008 && x > 0.05 && y < 0.44) { // kalkan ön ayak: dirsek, diz, bilek
    const w = yum(0.425 - y, 0, 0.10) * yum(x, 0.05, 0.095), wd = yum(0.225 - y, -0.012, 0.03), wb = yum(0.085 - y, -0.01, 0.022), a = 66 * w * kalk;
    const D = [0.135, 0.205], B = [0.118, 0.072], E = [0.165, 0.365]; // önce bilek ve diz (yerel), sonra dirsek
    don(p, B, -38 * wb * kalk); don(p, D, -104 * wd * kalk); don(p, E, a); if (w > 0) p[1] += 0.01 * w; }
  else if (z < -0.008 && x > 0.06 && x < 0.22 && y < 0.33) don(p, [0.14, 0.36], -5 * yum(0.35 - y, 0, 0.08));
  if (x < -0.12 && y < 0.36 && x > -0.41) { const w = yum(0.38 - y, 0, 0.12), a = z > 0 ? -7 : 11; don(p, [-0.29, 0.43], a * w); if (z < 0) p[1] += 0.006 * w; }
  const g = yum((x - 0.10) * 0.8 + (y - 0.5) * 0.6, -0.01, 0.125) * yum(y, 0.40, 0.52);        // boyun: dikleşir ve yana döner
  if (g > 0) { const b = yum((x - 0.335) * 0.9 + (y - 0.70) * 0.18, -0.03, 0.045); don(p, [0.385, 0.715], -40 * b); yan(p, [0.36], bas * b); don(p, [0.165, 0.535], 30 * g); yan(p, [0.17], boyun * g); }
  return p;
}
/** Tasma: boynun kesitinden geçen kuşak (duruştan önce kurulur, boyunla birlikte döner) */
function tasma() {
  const ek = [0.79, 0.61], c = [0.215, 0.585], o = { P: [], I: [] }, K2 = [], n = 40;
  const L = P0.filter((p) => p[1] > 0.42 && p[0] > 0.02 && Math.abs((p[0] - c[0]) * ek[0] + (p[1] - c[1]) * ek[1]) < 0.02).map((p) => [(p[0] - c[0]) * -ek[1] + (p[1] - c[1]) * ek[0], p[2]]);
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, d = [Math.cos(a), Math.sin(a)]; K2.push([a, Math.max(...L.map((q) => q[0] * d[0] + q[1] * d[1]))]); }
  const R = K2.map(([a, h], i) => { const k = (h + K2[(i + 1) % n][1] + K2[(i + n - 1) % n][1]) / 3; return [Math.cos(a) * k * 0.985, Math.sin(a) * k * 0.985]; });
  const PR = [[-0.017, -0.004], [-0.017, 0.004], [-0.010, 0.007], [0.010, 0.007], [0.017, 0.004], [0.017, -0.004]];
  for (const [s, d] of PR) for (const [u, z] of R) { const l = Math.hypot(u, z), e = 1 + d / l; o.P.push([c[0] + ek[0] * s - ek[1] * u * e, c[1] + ek[1] * s + ek[0] * u * e, z * e]); }
  for (let j = 0; j < PR.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n), d = a + n, e = b + n; o.I.push(a, d, b, b, d, e); }
  return o;
}
const TASMA = false, T0 = TASMA ? tasma() : { P: [], I: [] };  // tasmalar sökülüp taşınırken takıldı; 1204'te carceres üstünde yoktu
async function doku() { // yaldız: üstte parlak altın, çukurda ve altta bakır, akıntı izleri; ışığı mimarî değil malzeme verir
  const out = Buffer.alloc(S * S * 3, 120), dol = new Uint8Array(S * S), altin = [226, 178, 88], koyu = [150, 98, 46], yesil = [104, 116, 88], kar = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
  for (let t = 0; t < I0.length; t += 3) {
    const [A, B, C] = [0, 1, 2].map((j) => ({ u: U0[I0[t + j]].map((q) => q * S), p: P0[I0[t + j]] })), d = (B.u[1] - C.u[1]) * (A.u[0] - C.u[0]) + (C.u[0] - B.u[0]) * (A.u[1] - C.u[1]); if (Math.abs(d) < 1e-9) continue; const pay = 2.4 / Math.sqrt(Math.abs(d));
    for (let y = Math.floor(Math.min(A.u[1], B.u[1], C.u[1]) - 2); y <= Math.max(A.u[1], B.u[1], C.u[1]) + 2; y++) for (let x = Math.floor(Math.min(A.u[0], B.u[0], C.u[0]) - 2); x <= Math.max(A.u[0], B.u[0], C.u[0]) + 2; x++) {
      const a = ((B.u[1] - C.u[1]) * (x + 0.5 - C.u[0]) + (C.u[0] - B.u[0]) * (y + 0.5 - C.u[1])) / d, b = ((C.u[1] - A.u[1]) * (x + 0.5 - C.u[0]) + (A.u[0] - C.u[0]) * (y + 0.5 - C.u[1])) / d, c = 1 - a - b, m = Math.min(a, b, c); if (m < -pay) continue; const i = ((y + S) % S) * S + ((x + S) % S); if (dol[i] === 2 || (dol[i] && m < 0)) continue; dol[i] = m >= 0 ? 2 : 1;
      const p = [0, 1, 2].map((j) => A.p[j] * a + B.p[j] * b + C.p[j] * c), L = im[i] / Math.max(12, bul[i]), n1 = fbm(p[0] * 14 + 3, p[1] * 14 + p[2] * 11, 4, 3), n2 = fbm(p[0] * 60, p[1] * 7 + p[2] * 40, 3, 8), cizik = fbm(p[0] * 150 + p[1] * 40, p[2] * 150, 2, 9);
      let r = kar(altin, koyu, 0.75 * yum(n1, 0.52, 0.74) + 0.35 * yum(1 - L, 0.04, 0.35)); r = kar(r, yesil, 0.5 * yum(n2, 0.60, 0.78)); r = kar(r, [246, 208, 122], 0.35 * yum(cizik, 0.6, 0.8)); const k = 0.80 + 0.22 * Math.min(1.3, L); for (let j = 0; j < 3; j++) out[i * 3 + j] = Math.min(255, r[j] * k);
    }
  }
  return sharp(out, { raw: { width: S, height: S, channels: 3 } }).jpeg({ quality: 93 }).toBuffer();
}
const dk = await doku(), nor = Buffer.from(K.getRoot().listMaterials()[0].getNormalTexture().getImage());
async function yazAt(ad, ayar, ayna) {
  const P = P0.map((p) => poz(p, ayar)), tP = T0.P.map((p) => poz(p, ayar)), hepsi = [...P, ...tP], U = [...U0, ...T0.P.map((p, i) => [0.5 + 0.02 * Math.cos(i), 0.5 + 0.02 * Math.sin(i)])], tI = T0.I.map((i) => i + N0);
  let lo = 1e9; hepsi.forEach((p) => { lo = Math.min(lo, p[1]); });
  const F = new Float32Array(hepsi.length * 3), UV = new Float32Array(U.flat()); hepsi.forEach((p, i) => { F.set([(ayna ? -1 : 1) * -p[2] * OLC, (p[1] - lo) * OLC, p[0] * OLC], i * 3); }); // burun +Z
  const ters = ayna, fix = (L) => { const o = Uint32Array.from(L); if (ters) for (let i = 0; i < o.length; i += 3) [o[i], o[i + 1]] = [o[i + 1], o[i]]; return o; };
  const An = fix(I0), Tn = fix(tI), nr = new Float32Array(F.length), es = new Map(), an = hepsi.map((_, i) => { const k = (i < N0 ? P0[i] : T0.P[i - N0]).map((q) => Math.round(q * 20000)).join() + (i < N0 ? 'a' : 't' + i); if (!es.has(k)) es.set(k, i); return es.get(k); });
  for (const L of [An, Tn]) for (let t = 0; t < L.length; t += 3) { const [a, b, c] = [L[t], L[t + 1], L[t + 2]].map((i) => i * 3), e = [0, 1, 2].map((j) => F[b + j] - F[a + j]), f = [0, 1, 2].map((j) => F[c + j] - F[a + j]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const i of [L[t], L[t + 1], L[t + 2]]) for (let j = 0; j < 3; j++) nr[an[i] * 3 + j] += n[j]; }
  for (let i = 0; i < hepsi.length; i++) { const k = an[i] * 3, l = Math.hypot(nr[k], nr[k + 1], nr[k + 2]) || 1; if (an[i] === i) for (let j = 0; j < 3; j++) nr[k + j] /= l; else for (let j = 0; j < 3; j++) nr[i * 3 + j] = nr[k + j]; }
  const say = [];
  for (const [lod, hedef] of [['yakin', 13000], ['orta', 3000], ['uzak', 600]]) {
    const doc = new Document(), buf = doc.createBuffer(), mesh = doc.createMesh('at'), ac = (a, t) => doc.createAccessor().setArray(a).setType(t).setBuffer(buf);
    const M = doc.createMaterial('yaldizli-at').setRoughnessFactor(0.36).setMetallicFactor(0.82).setDoubleSided(true).setBaseColorTexture(doc.createTexture('at-yaldiz-1204').setImage(dk).setMimeType('image/jpeg')).setNormalTexture(doc.createTexture('at-yaldiz-1204-n').setImage(nor).setMimeType('image/jpeg')), M2 = doc.createMaterial('at-tasma').setRoughnessFactor(0.55).setMetallicFactor(0.6).setBaseColorFactor([0.23, 0.2, 0.11, 1]);
    let t = 0; for (const [L, mt] of [[An, M], [Tn, M2]]) {
      let ix = L; if (mt === M && L.length / 3 > hedef) [ix] = MeshoptSimplifier.simplify(L, F, 3, hedef * 3, 0.05); if (mt === M2 && (lod === 'uzak' || !TASMA)) continue;
      const h = new Map(), y = []; const I = Uint32Array.from(ix, (i) => { if (!h.has(i)) { h.set(i, y.length); y.push(i); } return h.get(i); }), sec = (A, w) => { const o = new Float32Array(y.length * w); y.forEach((i, j) => { for (let c = 0; c < w; c++) o[j * w + c] = A[i * w + c]; }); return o; };
      mesh.addPrimitive(doc.createPrimitive().setMaterial(mt).setIndices(ac(I, 'SCALAR')).setAttribute('POSITION', ac(sec(F, 3), 'VEC3')).setAttribute('NORMAL', ac(sec(nr, 3), 'VEC3')).setAttribute('TEXCOORD_0', ac(sec(UV, 2), 'VEC2'))); t += I.length / 3;
    }
    doc.createScene().addChild(doc.createNode('at').setMesh(mesh)); await io.write(`${BURA}/${ad}-${lod}.glb`, doc); say.push(t);
  }
  let hi = [-1e9, -1e9, -1e9], l2 = [1e9, 1e9, 1e9]; for (let i = 0; i < F.length; i++) { hi[i % 3] = Math.max(hi[i % 3], F[i]); l2[i % 3] = Math.min(l2[i % 3], F[i]); } console.log(ad, say.join(' / '), 'kutu', l2.map((q) => q.toFixed(2)).join(','), hi.map((q) => q.toFixed(2)).join(','));
}
await MeshoptSimplifier.ready;
await yazAt('at-a', { bas: 16, boyun: 17, kalk: 1 }, false); await yazAt('at-b', { bas: 16, boyun: 17, kalk: 1 }, true);
await yazAt('at-c', { bas: -10, boyun: -12, kalk: 0.9 }, false); await yazAt('at-d', { bas: -10, boyun: -12, kalk: 0.9 }, true);
process.exit(0);
