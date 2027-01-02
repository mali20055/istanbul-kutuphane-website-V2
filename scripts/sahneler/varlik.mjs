// Tek modeller: eşya, ağaç, hareketli araç (`esyaYap`) ve kemikli figür (`kisiYap`). Sonuç bir kez üretilir, sahneler paylaşır.
import fs from 'node:fs';
import { Document } from '@gltf-transform/core';
import { io, malzemeAyir, renkDuzelt, yaz, flatten, join, weld, simplify, prune, dedup, MeshoptSimplifier } from './glb.mjs';
import { CIKTI, URETIM, arsiv, modelYolu } from './yollar.mjs';
import { EKLEM, agirlikla } from './agirlik.mjs';
import { kolBagla } from './kolbag.mjs';
export const dosyaAdi = (ad) => ad.replace(/^@/, 'c-').replace(/^%/, 'k-').replace(/^!/, 'v-').replace(/^~/, 'a-').replace(/^#/, 'y-').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();
const kopya = async (f) => io.read(f);

/** Eşya üretim sürümü: artınca eski dosyalar ilk kullanımda yeniden yazılır. */
const SURUM = 2;
export async function esyaYap(ad, lod = 'yakin', { ucgen = 12000 } = {}) {
  const k = `${dosyaAdi(ad)}${lod === 'yakin' ? '' : '-' + lod}`, out = `${CIKTI}/esya/${k}.glb`, bil = out.replace('.glb', '.json');
  // Kaynak model sonradan yenilendiyse eski kopya kullanılmaz. Dallı ağaç ayrı paketlenir (modeller/agac/paket.mjs), buradaki kopya yalnız ölçü taşır
  if (fs.existsSync(out) && fs.existsSync(bil)) { const o = JSON.parse(fs.readFileSync(bil)); if (o.surum === SURUM && (modelYolu(ad, lod).includes('/modeller/agac/') || fs.statSync(modelYolu(ad, lod)).mtimeMs <= fs.statSync(out).mtimeMs)) return { k, ...o }; }
  const doc = await kopya(modelYolu(ad, lod)); doc.getRoot().listAnimations().forEach((a) => a.dispose()); doc.getRoot().listSkins().forEach((a) => a.dispose());
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) for (const s of p.listSemantics()) if (!/^(POSITION|NORMAL|TEXCOORD_0|COLOR_0)$/.test(s)) p.setAttribute(s, null);
  renkDuzelt(doc); await doc.transform(dedup(), flatten(), join({ keepNamed: false }), weld());
  let t = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) t += (p.getIndices()?.getCount() ?? 0) / 3;
  if (t > ucgen) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: ucgen / t, error: 0.02 }));
  // Dönüşümü köşeye işle: çalışma anında örnekleme matrisi yalnız yerleşimi taşır
  for (const n of doc.getRoot().listNodes()) if (n.getMesh()) isle(n);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION').getArray(); for (let i = 0; i < a.length; i++) { lo[i % 3] = Math.min(lo[i % 3], a[i]); hi[i % 3] = Math.max(hi[i % 3], a[i]); } }
  const enb = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  await malzemeAyir(doc, dosyaAdi(ad), { boy: enb > 1.2 ? 1024 : 512, normalBoy: enb > 0.6 ? 512 : 0 });
  const boyut = await yaz(doc, out), info = { surum: SURUM, min: lo, max: hi, kb: Math.round(boyut / 1024), atif: ad[0] === '~' ? arsiv().get(ad.slice(1)) : undefined };
  fs.writeFileSync(bil, JSON.stringify(info)); return { k, ...info };
}
function isle(n) {
  const M = n.getWorldMatrix(), P = n.getMesh(); if (M.every((v, i) => Math.abs(v - (i % 5 === 0 ? 1 : 0)) < 1e-6)) return;
  const det = M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5]);
  for (const p of P.listPrimitives()) {
    const f = (a, w) => { if (!a) return; const v = [], o = new Float32Array(a.getCount() * 3); for (let i = 0; i < a.getCount(); i++) { a.getElement(i, v); let x = 0; const r = [0, 1, 2].map((d) => M[d] * v[0] + M[4 + d] * v[1] + M[8 + d] * v[2] + (w ? M[12 + d] : 0)); if (!w) { x = Math.hypot(...r) || 1; } for (let d = 0; d < 3; d++) o[i * 3 + d] = w ? r[d] : r[d] / x; } a.setArray(o).setNormalized(false); };
    f(p.getAttribute('POSITION'), true); f(p.getAttribute('NORMAL'), false);
    if (det < 0 && p.getIndices()) { const a = p.getIndices().getArray(); for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]; }
  }
  n.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

const KAYNAK = { 0: '00-ortak', 1: '01-byzantion-mo-340', 2: '02-nova-roma-330', 3: '03-konstantinopolis-1453', 4: '04-dersaadet-1890' };
/** Kemikli figür: üç düzey (8 bin, 2 bin, 400 üçgen) tek dosyada; ağırlıklar yazılı, eklem ölçüleri extras'ta. */
export async function kisiYap(ad) {
  const id = ad.replace(/^@/, ''), k = dosyaAdi(id), out = `${CIKTI}/kisi/${k}.glb`, bil = out.replace('.glb', '.json');
  if (fs.existsSync(out) && fs.existsSync(bil)) return { k, ...JSON.parse(fs.readFileSync(bil)) };
  const rk = id[0] === '!' ? 'v11/' + id.slice(1) : id[0] === '%' ? `kent/${{ 0: 'ortak', 1: 'byzantion-340', 2: 'nova-roma-330', 3: 'konstantinopolis-1453', 4: 'dersaadet-1890' }[id[1]]}/${id.slice(3)}` : 'codex/' + id;
  const r = EKLEM[rk]; if (!r) throw new Error(`İskelet ölçüsü yok: ${rk} (eşya olarak koyulabilir)`);
  const tam = modelYolu(id[0] === '!' || id[0] === '%' ? id : '@' + id, 'yakin'), kay = `${URETIM}/codex/kaynak/${KAYNAK[id[0]]}/${id}.glb`, kaynakVar = /^\d/.test(id) && fs.existsSync(kay);
  // Yönlendirilmiş, metre ölçülü model
  const oku = async (f) => { const d = await kopya(f); d.getRoot().listAnimations().forEach((a) => a.dispose()); for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) for (const s of p.listSemantics()) if (!/^(POSITION|NORMAL|TEXCOORD_0)$/.test(s)) p.setAttribute(s, null); await d.transform(dedup(), flatten(), join({ keepNamed: false })); for (const n of d.getRoot().listNodes()) if (n.getMesh()) isle(n); return d; };
  const kutu = (d) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION').getArray(); for (let i = 0; i < a.length; i++) { lo[i % 3] = Math.min(lo[i % 3], a[i]); hi[i % 3] = Math.max(hi[i % 3], a[i]); } } return [lo, hi]; };
  const T = await oku(tam); let doc = T; const [tl, th] = kutu(T);
  if (kaynakVar) {
    const info = JSON.parse(fs.readFileSync(tam.replace(/[^/]+$/, 'info.json'))), K = await oku(kay), [kl, kh] = kutu(K), s = (th[1] - tl[1]) / (kh[1] - kl[1]), a = ((info.donus || 0) * Math.PI) / 180, c = Math.cos(a), q = Math.sin(a);
    for (const m of K.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const f = (A, b) => { if (!A) return; const o = Float32Array.from(A.getArray()); for (let i = 0; i < o.length; i += 3) { const x = o[i], z = o[i + 2]; o[i] = (c * x + q * z) * b; o[i + 1] *= b; o[i + 2] = (-q * x + c * z) * b; } A.setArray(o).setNormalized(false); }; f(p.getAttribute('POSITION'), s); f(p.getAttribute('NORMAL'), 1); }
    const [l2, h2] = kutu(K), kay2 = [0, 1, 2].map((d) => (d === 1 ? tl[1] - l2[1] : (tl[d] + th[d]) / 2 - (l2[d] + h2[d]) / 2)), sap = Math.max(Math.abs(h2[0] - l2[0] - th[0] + tl[0]), Math.abs(h2[2] - l2[2] - th[2] + tl[2]));
    if (sap < 0.06 * r.H) { for (const m of K.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const A = p.getAttribute('POSITION'), o = A.getArray(); for (let i = 0; i < o.length; i++) o[i] += kay2[i % 3]; A.setArray(o); } doc = K; } else console.warn(`  ${id}: kaynak dönüşü tutmadı (${sap.toFixed(2)} m), hazır model kullanıldı`);
  }
  await doc.transform(weld());
  await malzemeAyir(doc, k, { boy: 1024, normalBoy: 1024 });
  const son = new Document(), buf = son.createBuffer(), sahne = son.createScene();
  const kaynaklar = doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()), mats = new Map();
  for (const p of kaynaklar) { const m = p.getMaterial(); if (m && !mats.has(m)) mats.set(m, son.createMaterial(m.getName()).setExtras(m.getExtras())); }
  const toplam = kaynaklar.reduce((a, p) => a + p.getIndices().getCount() / 3, 0);
  const duzey = [];
  for (const [ad2, hedef, hataPay] of [['y', 8000, 0.01], ['o', 2000, 0.03], ['u', 420, 0.2]]) {
    const L = []; duzey.push([ad2, L]);
    for (const p of kaynaklar) {
      const P = Float32Array.from(p.getAttribute('POSITION').getArray()), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_0'), I = Uint32Array.from(p.getIndices().getArray()), n = P.length / 3, el = (A, w) => { const o = new Float32Array(n * w), v = []; if (A) for (let i = 0; i < n; i++) { A.getElement(i, v); for (let c = 0; c < w; c++) o[i * w + c] = v[c]; } return o; }, Nn = el(N, 3), Uu = el(U, 2);
      let ix = I; const oran = Math.min(1, hedef / toplam);
      if (oran < 1) { const at = new Float32Array(n * 5); for (let i = 0; i < n; i++) { at.set(Nn.subarray(i * 3, i * 3 + 3), i * 5); at.set(Uu.subarray(i * 2, i * 2 + 2), i * 5 + 3); } [ix] = MeshoptSimplifier.simplifyWithAttributes(I, P, 3, at, 5, [0.4, 0.4, 0.4, 1, 1], null, Math.floor((I.length * oran) / 3) * 3, hataPay * 4, []); if (ix.length / 3 > hedef * 1.6) [ix] = MeshoptSimplifier.simplifySloppy(I, P, 3, null, Math.floor((I.length * oran) / 3) * 3, 0.3); }
      const [harita, say] = MeshoptSimplifier.compactMesh(ix), A = (k2, w) => { const o = new Float32Array(say * w); for (let i = 0; i < n; i++) if (harita[i] !== 0xffffffff) for (let c = 0; c < w; c++) o[harita[i] * w + c] = k2[i * w + c]; return o; }, PP = A(P, 3), g = agirlikla(PP, rk);
      L.push({ P: PP, N: A(Nn, 3), U: A(Uu, 2), K: g.kemik, W: g.agirlik, I: ix, mat: mats.get(p.getMaterial()) });
    }
  }
  // Kol gövdeden ağın bağlantısına göre ayrılır (kolbag.mjs): kol kalkınca parmaktan kalçaya üçgen gerilmez
  const { rig, rapor } = kolBagla(r, duzey.map((x) => x[1]), k); if (rapor.yapisik.length) console.log(`  ${id}: kol gövdeye yapışık (${rapor.yapisik}), hareket etmez`);
  for (const [ad2, L] of duzey) {
    const mesh = son.createMesh(ad2), ac = (a, tip) => son.createAccessor().setArray(a).setType(tip).setBuffer(buf); let t = 0;
    for (const q of L) { mesh.addPrimitive(son.createPrimitive().setIndices(ac(q.P.length / 3 < 65536 ? Uint16Array.from(q.I) : q.I, 'SCALAR')).setAttribute('POSITION', ac(q.P, 'VEC3')).setAttribute('NORMAL', ac(q.N, 'VEC3')).setAttribute('TEXCOORD_0', ac(q.U, 'VEC2')).setAttribute('_KEMIK', ac(q.K, 'VEC4')).setAttribute('_AGIRLIK', ac(q.W, 'VEC4').setNormalized(true)).setMaterial(q.mat)); t += q.I.length / 3; }
    sahne.addChild(son.createNode(ad2).setMesh(mesh).setExtras({ ucgen: t }));
  }
  const boyut = await yaz(son, out), info = { rig, kolbag: 1, kb: Math.round(boyut / 1024), boy: th[1] - tl[1] }; fs.writeFileSync(bil, JSON.stringify(info)); return { k, ...info };
}
if (process.argv[1]?.endsWith('varlik.mjs')) { for (const a of process.argv.slice(2)) { const t = Date.now(); const r = await (a.startsWith('kisi:') ? kisiYap(a.slice(5)) : esyaYap(a)); console.log(a, JSON.stringify(r).slice(0, 160), Date.now() - t, 'ms'); } await (await import('./doku.mjs')).ktxBitir(); }
