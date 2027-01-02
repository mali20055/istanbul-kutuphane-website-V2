// node coz.mjs <ad...>: özgün arşiv GLB'sini (KAYNAK/<dönem>/<ad>.glb) kesim için ham dizilere ve dokularına ayırır → INSAN_ARA/ham/.
// Özgün model ve ham hâli depoya ya da public'e kopyalanmaz.
import fs from 'node:fs';
import { io } from '../glb.mjs';

const KAYNAK = process.env.INSAN_KAYNAK || '/home/user/istanbul-3d/production/codex/kaynak';
const HAM = `${process.env.INSAN_ARA || '/tmp/claude-0/s/969133187272/scratchpad/insan/uretim/melez'}/ham`;
const DONEM = { 1: '01-byzantion-mo-340', 2: '02-nova-roma-330', 3: '03-konstantinopolis-1453', 4: '04-dersaadet-1890' };
fs.mkdirSync(HAM, { recursive: true });

const dizi = (A, k) => {
  const o = new Float32Array(A.getCount() * k), v = [];
  for (let i = 0; i < A.getCount(); i++) { A.getElement(i, v); for (let j = 0; j < k; j++) o[i * k + j] = v[j]; }
  return o;
};
const donustur = (A, M, konum) => {
  for (let i = 0; i < A.length; i += 3) {
    const [x, y, z] = [A[i], A[i + 1], A[i + 2]];
    for (let k = 0; k < 3; k++) A[i + k] = M[k] * x + M[4 + k] * y + M[8 + k] * z + (konum ? M[12 + k] : 0);
  }
  return A;
};
for (const ad of process.argv.slice(2)) {
  const d = await io.read(`${KAYNAK}/${DONEM[ad[0]]}/${ad}.glb`);
  const n = d.getRoot().listNodes().find((x) => x.getMesh()), p = n.getMesh().listPrimitives()[0], m = p.getMaterial(), M = n.getWorldMatrix();
  const yaz = (u, x) => fs.writeFileSync(`${HAM}/${ad}.${u}`, Buffer.from(x.buffer, x.byteOffset, x.byteLength));
  yaz('p', donustur(dizi(p.getAttribute('POSITION'), 3), M, true));
  yaz('n', donustur(dizi(p.getAttribute('NORMAL'), 3), M, false));
  yaz('u', dizi(p.getAttribute('TEXCOORD_0'), 2));
  yaz('i', Uint32Array.from(p.getIndices().getArray()));
  for (const [u, t] of [['renk', m.getBaseColorTexture()], ['normal', m.getNormalTexture()], ['mr', m.getMetallicRoughnessTexture()]]) fs.writeFileSync(`${HAM}/${ad}-${u}.jpg`, t.getImage());
  console.log(ad, p.getAttribute('POSITION').getCount(), 'köşe', p.getIndices().getCount() / 3, 'üçgen', m.getBaseColorTexture().getSize().join('x'));
}
