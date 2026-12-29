// Çizim çağrısını azaltır: düz boyalı malzemeleri dokusunun ortalama rengiyle köşe rengine çevirip tek malzemede toplar (pişmiş gölge korunur).
//   node modeller/galata-koprusu/birlestir.mjs        → bu klasöre <ad>-yakin.glb
import sharp from 'sharp'; import fs from 'node:fs';
import { io, dedup, flatten, join, prune, weld } from '../../glb.mjs';
import { KOK, URETIM } from '../../yollar.mjs';
const B = `${KOK}/modeller/galata-koprusu`, S = `${URETIM}/claude/4-dersaadet-1890`;
const src = (k, l = 'yakin') => `${S}/${k}/4-${k}-${l}.glb`;
const LISTE = [
  ['vapur-b', `${B}/vapur-yakin.glb`, /^(gov|sln|crk|gvr|krk|crm|bayrak)$/],
  ['kayik', src('kayik')], ['kayik-cifte', src('kayik-cifte')], ['kayik-pazar', src('kayik-pazar')], ['kayik-mavna', src('kayik-mavna')], ['kayik-perame', src('kayik-perame')],
  ['fayton', src('fayton-ve-arabalar'), /^teker$/], ['kupa', src('fayton-ve-arabalar-kupa'), /^(teker|cam)$/], ['yuk-arabasi', src('fayton-ve-arabalar-yuk'), /^teker$/],
  ['gemi-idare', src('gemiler-idare-i-mahsusa'), /^(crk|crm|krk|sln)$/], ['gemi-posta', src('gemiler-posta', 'orta'), /^(crm|krk|sln|lumd)$/], ['gemi-brik', src('gemiler-brik'), /^crm$/], ['romorkor', src('gemiler-romorkor'), /^(krk|sln)$/],
  // Uzak yapılar tek boyada, yakındakiler yalnız büyük yüzeylerinin dokusuyla
  ['yeni-cami', src('yeni-cami', 'orta'), /^(tas|soven|kursun|revzen|kemer2|almasik)$/], ['misir', src('misir-carsisi', 'orta'), /^(tas|kursun)$/],
  ...[['suleymaniye', 'suleymaniye-camii'], ['nuruosmaniye', 'nuruosmaniye-camii'], ['ayasofya', 'ayasofya'], ['beyazit', 'beyazit-kulesi'], ['rustem', 'rustem-pasa-camii'], ['kilic-ali', 'kilic-ali-pasa-camii'], ['arap', 'arap-camii']].map(([a, k]) => [a, src(k, 'uzak')]), ['kule', src('galata-kulesi', 'orta')],
  ['dukkan', src('dukkan-sirasi', 'orta'), /^(kir|cam|mal)$/], ['odali', src('dukkan-sirasi-odali', 'orta'), /^(kir|cam)$/], ['kahve', src('dukkan7-kahve', 'orta'), /^(kir|cam)$/], ['hardal', src('ev7-hardal', 'orta'), /^(kir|cam)$/], ['cumba', src('ev7-iki-cumba', 'orta'), /^(kir|cam)$/], ['sira-ev', src('kagir-sira-ev', 'orta'), /^(kir|cam)$/], ['sergi', src('yokus9-sergi')], ['rihtim', src('rihtim-duz', 'orta'), /^(kapak|duv)$/],
  ...Array.from({ length: 12 }, (_, i) => [`k${String(i).padStart(2, '0')}`, `${B}/d${String(i).padStart(2, '0')}-${i < 5 ? 'yakin' : 'orta'}.glb`, i < 5 ? /^(kalas|kaldirim|tahta|tahta2|kir|cam)$/ : /^(kalas|kaldirim)$/]), ['iskele-b', `${B}/iskele-yakin.glb`, /^(krem|tabla|kaldirim|p2)$/],
];
const sec = process.argv.slice(2);
const dog = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
for (const [ad, f, kal] of LISTE) {
  if (sec.length && !sec.includes(ad)) continue; if (!fs.existsSync(f)) { console.warn('yok', f); continue; }
  const d = await io.read(f), kok = d.getRoot(); for (const n of kok.listNodes()) if (n.getName() === 'el-arabasi') n.dispose();
  const tek = d.createMaterial('boya').setRoughnessFactor(0.82).setMetallicFactor(0).setDoubleSided(true), buf = kok.listBuffers()[0];
  const ort = new Map();
  for (const m of kok.listMaterials()) {
    const n = m.getName(); if (m === tek || kal?.test(n) || m.getAlphaMode() !== 'OPAQUE') continue;
    let c = [1, 1, 1]; const t = m.getBaseColorTexture();
    if (t) { const { data, info } = await sharp(Buffer.from(t.getImage())).resize(64, 64, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true }); c = [0, 0, 0]; for (let i = 0; i < data.length; i += info.channels) for (let k = 0; k < 3; k++) c[k] += dog(data[i + k]); c = c.map((v) => v / 4096); }
    const b = m.getBaseColorFactor(); ort.set(m, c.map((v, i) => v * b[i]));
  }
  for (const me of kok.listMeshes()) for (const p of me.listPrimitives()) {
    const c = ort.get(p.getMaterial()); if (!c) continue; const n = p.getAttribute('POSITION').getCount(), e = p.getAttribute('COLOR_0'), o = new Float32Array(n * 3), v = [];
    for (let i = 0; i < n; i++) { if (e) e.getElement(i, v); else v[0] = v[1] = v[2] = 1; for (let k = 0; k < 3; k++) o[i * 3 + k] = Math.min(1, c[k] * v[k]); }
    p.setAttribute('COLOR_0', d.createAccessor().setType('VEC3').setArray(o).setBuffer(buf)).setMaterial(tek); for (const s of p.listSemantics()) if (/^TEXCOORD|^TANGENT/.test(s)) p.setAttribute(s, null);
  }
  for (const m of kok.listMaterials()) if (/^(kalas|kaldirim|tabla)$/.test(m.getName())) m.setBaseColorFactor([0.68, 0.655, 0.63, 1]); // yıpranmış güverte tahtası
  await d.transform(flatten(), join({ keepNamed: false }), weld(), dedup(), prune()); const y = `${B}/${ad}-yakin.glb`; await io.write(y, d);
  console.log(ad, kok.listMaterials().map((m) => m.getName()).join(' '), Math.round(fs.statSync(y).size / 1024), 'KB');
}
