// Cevahir Bedesteni'nin kabuğu ve kapı önü sokakları, hazır modellerden kesilir (kaynak depo değişmez).
//   node modeller/bedesten/kes.mjs            → modeller/bedesten/{kabuk,sokak-d,sokak-g,sokak-k}-{yakin,orta,uzak}.glb
// kabuk: hazır kabukta yüksek pencereler ışıldayan levhayla kapalıdır, güneş giremez; levhalar çıkarılır (cam ayrı eşya).
import { io, prune } from '../../glb.mjs';
const R = '/home/user/istanbul-3d/production/claude/4-dersaadet-1890', D = import.meta.dirname, L = ['yakin', 'orta', 'uzak'];
/** Sınır: glTF ekseninde [x0, x1, z0, z1]; köşelerinin ortası dışarıda kalan üçgen atılır. */
async function kes(kaynaklar, ad, sinir, at = () => false) {
  for (const l of L) {
    let doc = null;
    for (const [mk, id] of kaynaklar) {
      const d = await io.read(`${R}/${mk}/${id}/${`4-${mk}-${id}`}-${l}.glb`);
      for (const n of d.getRoot().listNodes()) for (const p of n.getMesh()?.listPrimitives() ?? []) {
        if (at(p.getMaterial().getName())) { p.dispose(); continue; }
        if (!sinir) continue;
        const ix = p.getIndices(), A = p.getAttribute('POSITION'), o = [], q = [[], [], []];
        for (let i = 0; i < ix.getCount(); i += 3) {
          for (let k = 0; k < 3; k++) A.getElement(ix.getScalar(i + k), q[k]);
          const x = (q[0][0] + q[1][0] + q[2][0]) / 3, z = (q[0][2] + q[1][2] + q[2][2]) / 3;
          if (x > sinir[0] && x < sinir[1] && z > sinir[2] && z < sinir[3]) for (let k = 0; k < 3; k++) o.push(ix.getScalar(i + k));
        }
        if (!o.length) { p.dispose(); continue; }
        // Kullanılmayan köşeleri at
        const yeni = new Map(), I = o.map((v) => { if (!yeni.has(v)) yeni.set(v, yeni.size); return yeni.get(v); }), b = d.getRoot().listBuffers()[0];
        for (const s of p.listSemantics()) {
          const a = p.getAttribute(s), e = a.getElementSize(), v = [], T = new Float32Array(yeni.size * e);
          for (const [e0, n0] of yeni) { a.getElement(e0, v); for (let k = 0; k < e; k++) T[n0 * e + k] = v[k]; }
          p.setAttribute(s, d.createAccessor().setType(a.getType()).setArray(T).setBuffer(b));
        }
        p.setIndices(d.createAccessor().setType('SCALAR').setArray(new Uint32Array(I)).setBuffer(b));
      }
      for (const m of d.getRoot().listMeshes()) if (!m.listPrimitives().length) m.dispose();
      await d.transform(prune({ keepExtras: true }));
      doc = d;
    }
    let u = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) u += p.getIndices().getCount() / 3;
    await io.write(`${D}/${ad}-${l}.glb`, doc); console.log(ad, l, u, 'üçgen');
  }
}
await kes([['bedesten-ic', 'cevahir']], 'kabuk', null, (m) => m === 'isik');
await kes([['kapalicarsi-ic', 'd-2']], 'sokak-d', [-74, -50, -12, 11.5]);
await kes([['kapalicarsi-ic', 'd']], 'sokak-d2', [-74, -50, -8, 16]);
await kes([['kapalicarsi-ic', 'a']], 'sokak-g', [-44, -10, -26, -8]);
await kes([['kapalicarsi-ic', 'c']], 'sokak-k', [-44, -10, 17, 42]);
