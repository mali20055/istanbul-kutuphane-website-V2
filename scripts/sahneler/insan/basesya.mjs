// Başa konan sahne eşyaları (sarık, mücevveze, kasket, taç, zurna...) başa oturuyor mu: 41 sahnenin bütün kişi × eşya çiftlerini ölçer, hiçbir şey yazmaz.
//   node scripts/sahneler/insan/basesya.mjs [--hepsi]     (--hepsi: kusursuzları da yazar)
// bosluk: eşyanın en alt noktası başın tepesinin kaç cm üstünde (artı = havada). tasan: eşyanın kapladığı yükseklikte başın eşyadan dışarı çıkan payı.
import fs from 'node:fs';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import * as T from 'three';
import { yerinde } from '../../../components/tarih/sahne/pozlar.js';

const K = new URL('../../../public/tarih/sahne/', import.meta.url).pathname;
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const bellek = new Map();
/** glb'nin (ilk düzey) köşeleri, sahne çatısında */
async function nokta(f, yalniz) {
  if (bellek.has(f)) return bellek.get(f);
  let P = null;
  if (fs.existsSync(f)) {
    P = [];
    const d = await io.read(f);
    for (const n of d.getRoot().listNodes()) {
      if (!n.getMesh() || (yalniz && n.getName() !== yalniz)) continue;
      const M = new T.Matrix4().fromArray(n.getWorldMatrix());
      for (const p of n.getMesh().listPrimitives()) {
        const a = p.getAttribute('POSITION');
        for (let i = 0; i < a.getCount(); i++) P.push(new T.Vector3().fromArray(a.getElement(i, [])).applyMatrix4(M));
      }
    }
  }
  bellek.set(f, P);
  return P;
}
const derece = (v) => new T.Matrix4().makeRotationFromEuler(new T.Euler(...(v ?? [0, 0, 0]).map((x) => (x * Math.PI) / 180)));
const kur = (yer, A, ol) => new T.Matrix4().makeTranslation(...yer).multiply(new T.Matrix4().makeTranslation(...(A.yer ?? [0, 0, 0]))).multiply(derece(A.don)).multiply(new T.Matrix4().makeScale(ol, ol, ol));
/** baş: köşeler, tepe; eşya: köşeler */
function olc(bas, esya, goz = null) {
  const tepe = Math.max(...bas.map((p) => p.y));
  const alt = Math.min(...esya.map((p) => p.y));
  const ust = Math.max(...esya.map((p) => p.y));
  const m = new T.Vector3();
  const ust_ = bas.filter((p) => p.y > tepe - 0.1);
  for (const p of ust_) m.add(p);
  m.divideScalar(ust_.length);
  // açı diliminde eşyanın en geniş yeri, başın o dilimde dışarı taşan köşeleri
  const R = new Float32Array(24);
  const d = (p) => Math.floor(((Math.atan2(p.x - m.x, p.z - m.z) / (2 * Math.PI) + 1) % 1) * 24);
  for (const p of esya) R[d(p)] = Math.max(R[d(p)], Math.hypot(p.x - m.x, p.z - m.z));
  const ic = bas.filter((p) => p.y > alt + 0.01);
  const tasan = ic.filter((p) => p.y > ust + 0.004 || Math.hypot(p.x - m.x, p.z - m.z) > R[d(p)] + 0.004).length / Math.max(ic.length, 1);
  const on = goz && esya.filter((p) => p.z > m.z + 0.06 && Math.abs(p.x) < 0.05); // alındaki kenar, gözün kaç cm üstünde
  return { on: on?.length ? (Math.min(...on.map((p) => p.y)) - goz) * 100 : null, bosluk: (alt - tepe) * 100, tasan: tasan * 100, yuk: (ust - tepe) * 100, kay: Math.hypot(...['x', 'z'].map((k) => (Math.min(...esya.map((p) => p[k])) + Math.max(...esya.map((p) => p[k]))) / 2 - m[k])) * 100 };
}
const TUR = /zurna|boru|tabla|kosum/; // ağızda ya da başın üstünde taşınan, at koşumu: başlık değil
const tac = () => { const p = []; for (let i = 0; i < 48; i++) for (const y of [-0.037, 0.037]) p.push(new T.Vector3(Math.sin((i / 48) * 6.2832) * 0.11, y, Math.cos((i / 48) * 6.2832) * 0.11)); return p; };
const tacBas = () => { const p = []; for (let i = 0; i < 48; i++) for (const y of [-0.054, -0.002, 0.03]) p.push(new T.Vector3(Math.sin((i / 48) * 6.2832) * (y > 0 ? 0.04 : 0.104), y, Math.cos((i / 48) * 6.2832) * (y > 0 ? 0.04 : 0.124))); return p; };
const BAS_YER = JSON.parse(fs.readFileSync(new URL('../../../components/tarih/sahne/basYeri.json', import.meta.url)));
let n = 0, kotu = 0;
for (const s of fs.readdirSync(K).sort()) {
  const f = path.join(K, s, 'sahne.json');
  if (!fs.existsSync(f)) continue;
  const J = JSON.parse(fs.readFileSync(f));
  const at = path.join(K, 'insan/atama', `${s}.json`);
  const G = fs.existsSync(at) ? JSON.parse(fs.readFileSync(at)).gruplar : {};
  const gor = new Set();
  const yaz = (kim, a, o, say) => {
    n++;
    const sorun = o.bosluk > -1 ? 'HAVADA' : o.on != null && o.on < 1.5 ? 'GÖZÜ ÖRTÜYOR' : o.on > 8 ? 'YÜKSEK' : o.tasan > 30 && !/^tac$|tepelik/.test(a) ? 'GÖMÜLÜ' : o.kay > 5 ? 'KAYIK' : '';
    if (sorun) kotu++;
    if (sorun || process.argv.includes('--hepsi')) console.log(`${s.padEnd(22)} ${a.padEnd(12)} ${kim.padEnd(34)} ${String(say).padStart(4)} kişi  alt ${o.bosluk.toFixed(1)} cm  üst ${o.yuk.toFixed(1)} cm${o.on == null ? '' : `  göz üstü ${o.on.toFixed(1)} cm`}  taşan %${o.tasan.toFixed(0)}  kayık ${o.kay.toFixed(1)} cm  ${sorun}`);
  };
  for (const g of J.kalabalik ?? []) {
    const yeni = new Map((G[g.ad]?.kisi ?? []).filter((k) => k.el?.bas).map((k) => [`${k.b}|${k.el.bas}`, k]));
    for (const k of yeni.values()) {
      if (!J.aksesuar?.[k.el.bas]) continue; // atamanın kendi başlığı (börk, fes, tiara) kodla çizilir, podyumda bakılır
      const a = k.el.bas, A = { ...J.aksesuar[a], ...(BAS_YER[J.aksesuar[a].k] ?? {}) }, bj = JSON.parse(fs.readFileSync(path.join(K, 'insan/bas', `${k.b}.json`)));
      const E = A.sekil ? tacBas() : await nokta(path.join(K, 'esya', `${A.k}.glb`)), B = await nokta(path.join(K, 'insan/bas', `${k.b}.glb`), 'y');
      if (!E || !B) { console.log(s, a, 'model yok'); continue; }
      const bd = JSON.parse(fs.readFileSync(path.join(K, 'insan/beden', `${bj.sinif ?? 'erkek'}.json`))), M = kur([0, bd.tepe, bd.basOrta], A, ((A.olcek ?? 1) * (bd.basEn + 0.012)) / 0.155); // motor: parcali.ts aksGeo
      yaz(`${k.b} (yeni)`, a, olc(B, E.map((p) => p.clone().applyMatrix4(M)), bj.goz ?? bd.goz), G[g.ad].kisi.filter((q) => q.b === k.b).length);
    }
    if ((G[g.ad]?.kisi ?? []).length) continue;
    for (const a of (g.aksesuar ?? []).filter((x) => x && J.aksesuar?.[x]?.kemik === 'bas' && !TUR.test(x)))
      for (const kim of g.kim) {
        if (gor.has(`${kim}|${a}`)) continue;
        gor.add(`${kim}|${a}`);
        const A = J.aksesuar[a], rj = JSON.parse(fs.readFileSync(path.join(K, 'kisi', `${kim}.json`))), r = rj.rig;
        if (r.tur !== 'insan' || !r.bas) continue;
        const E = A.sekil ? tac() : await nokta(path.join(K, 'esya', `${A.k}.glb`)), B = await nokta(path.join(K, 'kisi', `${kim}.glb`), 'y');
        if (!E || !B) { console.log(s, a, kim, 'model yok'); continue; }
        const p = yerinde(r, [r.bas[0], 0.995, r.bas[2]]);
        const M = new T.Matrix4().makeTranslation(p.x, p.y, p.z).multiply(new T.Matrix4().makeRotationY(((r.yon || 0) * Math.PI) / 180)).multiply(kur([0, 0, 0], A, A.olcek ?? 1));
        const c = yerinde(r, r.bas);
        const H = B.filter((q) => q.y > c.y + 0.06 && Math.hypot(q.x - c.x, q.z - c.z) < 0.2);
        if (H.length) yaz(kim, a, olc(H, E.map((q) => q.clone().applyMatrix4(M))), (g.n ?? g.yerler?.length ?? 0));
      }
  }
}
console.log(`${n} çift ölçüldü, ${kotu} sorunlu`);
