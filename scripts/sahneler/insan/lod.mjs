// node lod.mjs [--dokusuz] <ad...>: pisir.py'nin ham dizilerinden (ARA/son/<ad>.{p,n,u,t,w,b,g,q}) dört düzeyli GLB + json + KTX2 yazar.
// Düzeyler ayrı düğümdür (y, o, u, z). Yaka ve yen çevresi büyütülmüş konumla (q) ölçülür: en son onlar kabalaşır.
// Dokular GLB'ye girmez; adları malzemenin extras alanındadır.
// Ağ ile doku aynı pişirmeden gelmeli: ikisine de aynı `yapim` damgası yazılır. node lod.mjs --denetle uymayanı söyler, 1 ile çıkar.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { Document } from '@gltf-transform/core';
import { MeshoptSimplifier as MS } from 'meshoptimizer';
import { yaz } from '../glb.mjs';
import { ktx2, ktxBitir } from '../doku.mjs';

await MS.ready;
const ARA = process.env.INSAN_ARA || '/tmp/claude-0/s/969133187272/scratchpad/insan/uretim/melez';
const CIK = new URL('../../../public/tarih/sahne/insan/', import.meta.url).pathname;
const ORTA = { giysi: 2600, oturan: 2600, baslik: 800, esya: 800 };
const dokusuz = process.argv.includes('--dokusuz');
if (process.argv.includes('--denetle')) {
  let kotu = 0;
  for (const klas of ['giysi', 'baslik', 'oturan', 'esya']) for (const f of fs.readdirSync(CIK + klas).filter((x) => x.endsWith('.json'))) {
    const j = JSON.parse(fs.readFileSync(`${CIK}${klas}/${f}`, 'utf8')), d = `${CIK}doku/${j.id}.yapim`;
    const eksik = Object.values(j.doku ?? {}).filter((x) => !fs.existsSync(`${CIK}doku/${x}.ktx2`)), y = fs.existsSync(d) ? fs.readFileSync(d, 'utf8').trim() : null;
    if (eksik.length || (j.yapim && j.yapim !== y)) { kotu++; console.log(j.id, eksik.length ? `eksik doku: ${eksik}` : `doku eski yapımdan (${y} ≠ ${j.yapim})`); }
  }
  console.log(kotu ? `${kotu} parça uyumsuz` : 'ağ ve doku damgaları uyumlu');
  process.exit(kotu ? 1 : 0);
}
const damga = [];

for (const ad of process.argv.slice(2).filter((a) => !a.startsWith('--'))) {
  const K = `${ARA}/son/${ad}`;
  const b = JSON.parse(fs.readFileSync(`${K}.json`, 'utf8'));
  const oku = (u, T) => { const h = fs.readFileSync(`${K}.${u}`); return new T(h.buffer.slice(h.byteOffset, h.byteOffset + h.length)); };
  const P = oku('p', Float32Array), N = oku('n', Float32Array), U = oku('u', Float32Array), T = oku('t', Uint32Array), W = oku('w', Uint8Array), B = oku('b', Uint8Array), G = oku('g', Uint8Array), Q = oku('q', Float32Array);
  const n = P.length / 3, tur = b.tur;
  // nitelikler: normal, doku, bölge; konum yakada ve yende büyütülmüştür (q)
  const at = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) at.set([N[i * 3], N[i * 3 + 1], N[i * 3 + 2], U[i * 2], U[i * 2 + 1], G[i * 4]], i * 6);
  const doc = new Document(), buf = doc.createBuffer(), sc = doc.createScene();
  const m = doc.createMaterial(ad).setDoubleSided(true).setExtras({ renk: [1, 1, 1], puruz: 1, metal: 0, ikiyuz: true, ad, tur: tur === 'oturan' ? 'giysi' : tur, doku: `${ad}-renk`, normal: `${ad}-normal`, maske: `${ad}-maske`, bolge: b.renk0 && Object.keys(b.renk0).length ? `${ad}-bolge` : null });
  const say = {};
  for (const d of ['y', 'o', 'u', 'z']) {
    // y, u, z pişirmeden kendi adalarıyla gelir; o, y'nin atlasını kullanır ve ondan indirilir
    const [i0, i1] = b.duzey[d] ?? b.duzey.y;
    if (d !== 'o' && !b.duzey[d]) continue;
    let ix = T.slice(i0 * 3, i1 * 3), hata = 0;
    const h = d === 'o' ? ORTA[tur] : 1e9;
    for (const bayrak of [[], ['Permissive']]) {
      if (ix.length <= h * 3 * 1.1) break;
      [ix, hata] = MS.simplifyWithAttributes(ix, Q, 3, at, 6, [0.15, 0.15, 0.15, 0.35, 0.35, 0.3], null, h * 3, 1, bayrak);
    }
    const es = new Map(), kos = [], iy = new Uint32Array(ix.length);
    for (let i = 0; i < ix.length; i++) { const v = ix[i]; if (!es.has(v)) { es.set(v, kos.length); kos.push(v); } iy[i] = es.get(v); }
    const al = (A, k, K2) => { const o = new K2(kos.length * k); for (let i = 0; i < kos.length; i++) for (let j = 0; j < k; j++) o[i * k + j] = A[kos[i] * k + j]; return o; };
    const ek = (t, A, nn = false) => doc.createAccessor().setType(t).setArray(A).setNormalized(nn).setBuffer(buf);
    const p = doc.createPrimitive().setMaterial(m).setIndices(ek('SCALAR', kos.length < 65536 ? new Uint16Array(iy) : iy))
      .setAttribute('POSITION', ek('VEC3', al(P, 3, Float32Array))).setAttribute('NORMAL', ek('VEC3', al(N, 3, Float32Array))).setAttribute('TEXCOORD_0', ek('VEC2', al(U, 2, Float32Array)))
      .setAttribute('_KEMIK', ek('VEC4', al(B, 4, Uint8Array))).setAttribute('_AGIRLIK', ek('VEC4', al(W, 4, Uint8Array), true)).setAttribute('_BOLGE', ek('VEC4', al(G, 4, Uint8Array)));
    sc.addChild(doc.createNode(d).setMesh(doc.createMesh(d).addPrimitive(p)));
    say[d] = `${ix.length / 3} (${hata.toFixed(4)})`;
  }
  const klas = tur, yapim = createHash('sha1').update(Buffer.from(U.buffer)).update(Buffer.from(T.buffer)).digest('hex').slice(0, 10);
  const boyut = await yaz(doc, `${CIK}${klas}/${ad}.glb`, { konum: true });
  const { duzey: _d, ekstra, ...j } = b;
  fs.writeFileSync(`${CIK}${klas}/${ad}.json`, JSON.stringify({ id: ad, yapim, ...j, ...ekstra, doku: { renk: `${ad}-renk`, normal: `${ad}-normal`, maske: `${ad}-maske`, ...(b.renk0 && Object.keys(b.renk0).length ? { bolge: `${ad}-bolge` } : {}) } }));
  console.log(ad, JSON.stringify(say), `${(boyut / 1024).toFixed(0)} KB`);
  if (!dokusuz) {
    fs.mkdirSync(`${CIK}doku`, { recursive: true });
    const D = `${ARA}/doku/${ad}-`, buyuk = tur === 'giysi' || tur === 'oturan';
    for (const t of ['renk', 'normal', 'maske', 'bolge']) { const c = `${CIK}doku/${ad}-${t}.ktx2`, g = `${D}${t}.png`; if (fs.existsSync(c) && fs.existsSync(g) && fs.statSync(g).mtimeMs > fs.statSync(c).mtimeMs) fs.rmSync(c); }
    await Promise.all([
      ktx2(`${D}renk.png`, `${CIK}doku/${ad}-renk.ktx2`, { tur: 'renk', boy: buyuk ? 2048 : 1024, kalite: buyuk ? 150 : 170 }),
      ktx2(`${D}normal.png`, `${CIK}doku/${ad}-normal.ktx2`, { tur: 'normal', boy: buyuk ? 1024 : 512 }),
      ktx2(`${D}maske.png`, `${CIK}doku/${ad}-maske.ktx2`, { tur: 'duz', boy: buyuk ? 1024 : 512 }),
      ...(b.renk0 && Object.keys(b.renk0).length ? [ktx2(`${D}bolge.png`, `${CIK}doku/${ad}-bolge.ktx2`, { tur: 'bolge', boy: 512 })] : []),
    ]);
    damga.push({ ad, yapim, png: `${D}renk.png`, an: fs.statSync(`${D}renk.png`).mtimeMs });
  }
}
if (!dokusuz) await ktxBitir();
// sıkıştırma kuyrukta beklerken kaynağı değişen doku damga almaz: --denetle yakalar
for (const d of damga) if (fs.statSync(d.png).mtimeMs === d.an) fs.writeFileSync(`${CIK}doku/${d.ad}.yapim`, `${d.yapim}\n`);
