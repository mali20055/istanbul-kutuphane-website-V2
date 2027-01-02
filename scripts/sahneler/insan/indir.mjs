// node indir.mjs <kök> <üçgen> <ağırlık,...>: pisir.py'nin yazdığı kaynaklı ağı (kök.iP, .iT, .iA) indirir, kök.iS yazar.
// Ağ konumdan kaynaklıdır (doku dikişi yok): kabuk bütün kalır, omuzda ve ayakta delik açılmaz.
import fs from 'node:fs';
import { MeshoptSimplifier as MS } from 'meshoptimizer';

await MS.ready;
const [K, hedef, agir] = process.argv.slice(2), h = +hedef * 3, A = agir.split(',').map(Number);
const oku = (u, T) => { const b = fs.readFileSync(`${K}.${u}`); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const P = oku('iP', Float32Array), T = oku('iT', Uint32Array), N = oku('iA', Float32Array);
let [ix, hata] = MS.simplifyWithAttributes(T, P, 3, N, A.length, A, null, Math.min(h, T.length), 1, ['RegularizeLight']);
if (ix.length > h * 1.1) [ix, hata] = MS.simplifyWithAttributes(ix, P, 3, N, A.length, A, null, h, 1, ['Permissive']);
fs.writeFileSync(`${K}.iS`, Buffer.from(Uint32Array.from(ix).buffer));
console.log(`  indirgeme ${T.length / 3} → ${ix.length / 3}, hata ${hata.toFixed(4)}`);
