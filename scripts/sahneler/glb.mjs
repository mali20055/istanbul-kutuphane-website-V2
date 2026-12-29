// GLB okuma/yazma ortakları: dokular ortak kitaplığa (public/tarih/sahne/doku) KTX2 olarak ayrılır, GLB yalnız geometri taşır.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, flatten, join, prune, weld, simplify, reorder, quantize } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { ktx2 } from './doku.mjs';
import { ARA, CIKTI } from './yollar.mjs';
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
export const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
export { MeshoptSimplifier, dedup, flatten, join, prune, weld, simplify, reorder, quantize };
const temiz = (s) => s.replace(/[^a-zA-Z0-9-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();

/** Malzemenin dokularını ortak kitaplığa yazar, tanımını extras'a koyar ve dokuları GLB'den çıkarır. */
export async function malzemeAyir(doc, onek, { boy = 1024, normalBoy = 512, puruzsuz = true } = {}) {
  for (const m of doc.getRoot().listMaterials()) {
    const e = { renk: m.getBaseColorFactor().slice(0, 3), puruz: m.getRoughnessFactor(), metal: m.getMetallicFactor(), ikiyuz: m.getDoubleSided(), ad: m.getName() };
    const isle = async (t, tur, b) => {
      if (!t) return null;
      const ham = t.getImage(), h = crypto.createHash('sha1').update(ham).digest('hex').slice(0, 8), n = temiz(t.getName() || ''), ad = /^(model|image|texture|base|normal|$)/i.test(n) || n.length < 5 ? `${onek}-${tur[0]}-${h}` : n;
      await ktx2(Buffer.from(ham), `${CIKTI}/doku/${ad}.ktx2`, { tur, boy: b }); return ad;
    };
    const alfa = m.getAlphaMode();
    if (alfa !== 'OPAQUE') e.alfa = alfa === 'MASK' ? m.getAlphaCutoff() || 0.5 : m.getBaseColorTexture() ? 'saydam' : m.getBaseColorFactor()[3];
    e.doku = await isle(m.getBaseColorTexture(), alfa === 'OPAQUE' ? 'renk' : 'alfa', boy);
    if (m.getMetallicRoughnessTexture()) { e.puruz = 0.92; e.metal = 0; }
    e.normal = m.getNormalScale() > 0 && normalBoy ? await isle(m.getNormalTexture(), 'normal', normalBoy) : null;
    const g = m.getEmissiveFactor(); if (g[0] + g[1] + g[2] > 0.001) { const k = m.getExtension('KHR_materials_emissive_strength')?.getEmissiveStrength?.() ?? 1; e.isik = g.map((v) => v * k); }
    m.setExtras(e).setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null);
    for (const x of m.listExtensions()) m.setExtension(x.extensionName, null);
  }
  await doc.transform(prune({ keepExtras: true, keepAttributes: true }));
}
/** Meshopt sıkıştırmasıyla yaz. konum=true: konumlar 16 bite indirilir (düğüm dönüşümü taşır). */
export async function yaz(doc, f, { konum = false } = {}) {
  await doc.transform(reorder({ encoder: MeshoptEncoder }), quantize({ pattern: konum ? /^(POSITION|NORMAL|TEXCOORD_1|COLOR_0)$/ : /^(NORMAL|TEXCOORD_1|COLOR_0)$/, quantizePosition: 15, quantizeNormal: 8, quantizeTexcoord: 16, quantizeColor: 8 }));
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  fs.mkdirSync(f.replace(/[^/]+$/, ''), { recursive: true }); const g = `${f}.${process.pid}.yeni`; fs.writeFileSync(g, await io.writeBinary(doc)); fs.renameSync(g, f); return fs.statSync(f).size;
}
export const araYol = (id) => `${ARA}/${id}`;

/** Köşe rengi: dokulu yüzeyde yumuşatılır (ışık zaten karartıyor), dokusuzda aynen kalır; hep 3 bileşen. */
export function renkDuzelt(doc) {
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
    const c = p.getAttribute('COLOR_0'); if (!c) continue; const n = c.getCount(), o = new Float32Array(n * 3), v = [], us = p.getMaterial()?.getBaseColorTexture() ? 0.8 : 1; let az = 1;
    for (let i = 0; i < n; i++) { c.getElement(i, v); for (let j = 0; j < 3; j++) { o[i * 3 + j] = Math.min(1, v[j]) ** us; az = Math.min(az, o[i * 3 + j]); } }
    p.setAttribute('COLOR_0', az > 0.97 ? null : doc.createAccessor().setType('VEC3').setArray(o).setBuffer(doc.getRoot().listBuffers()[0]));
  }
}
