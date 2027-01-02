// node yaz.mjs <klasör> <çıktı.glb>: parca.json + parca.bin → düzeyleri (y, o, u) taşıyan GLB. Resim yok; doku adları malzemenin extras'ında.
// parca.json: { malzeme:{ten:{...extras}, kil:{...}}, parca:[{dugum:'y', malzeme:'ten', n, t}] }; bin sırası: P f32×3, N f32×3, UV f32×2, KEMIK u8×4, AGIRLIK u8×4, BOLGE u8×4, T u32×3
import fs from 'node:fs';
import { Document } from '@gltf-transform/core';
import { yaz } from '../../glb.mjs';

const [K, cikti] = process.argv.slice(2);
const b = JSON.parse(fs.readFileSync(`${K}/parca.json`)), ham = fs.readFileSync(`${K}/parca.bin`);
let o = 0;
const al = (T, n) => { const u = n * T.BYTES_PER_ELEMENT, a = new T(ham.buffer.slice(ham.byteOffset + o, ham.byteOffset + o + u)); o += u; return a; };
const d = new Document(), tampon = d.createBuffer(), sahne = d.createScene('bas'), M = {}, D = {};
for (const [ad, e] of Object.entries(b.malzeme)) { M[ad] = d.createMaterial(ad).setRoughnessFactor(e.puruz).setMetallicFactor(0).setDoubleSided(!!e.ikiyuz).setExtras({ ...e, ad }); if (e.alfa) M[ad].setAlphaMode('MASK').setAlphaCutoff(e.alfa); }
const oz = (tip, a, nor = false) => d.createAccessor().setType(tip).setArray(a).setNormalized(nor).setBuffer(tampon);
for (const q of b.parca) {
  const p = d.createPrimitive().setMaterial(M[q.malzeme])
    .setAttribute('POSITION', oz('VEC3', al(Float32Array, q.n * 3))).setAttribute('NORMAL', oz('VEC3', al(Float32Array, q.n * 3))).setAttribute('TEXCOORD_0', oz('VEC2', al(Float32Array, q.n * 2)))
    .setAttribute('_KEMIK', oz('VEC4', al(Uint8Array, q.n * 4))).setAttribute('_AGIRLIK', oz('VEC4', al(Uint8Array, q.n * 4), true)).setAttribute('_BOLGE', oz('VEC4', al(Uint8Array, q.n * 4)));
  const T = al(Uint32Array, q.t * 3); p.setIndices(oz('SCALAR', q.n < 65535 ? new Uint16Array(T) : T));
  if (!D[q.dugum]) { D[q.dugum] = d.createMesh(q.dugum); sahne.addChild(d.createNode(q.dugum).setMesh(D[q.dugum])); }
  D[q.dugum].addPrimitive(p);
}
console.log(cikti.split('/').pop(), Math.round((await yaz(d, cikti, { konum: true })) / 1024), 'KB');
