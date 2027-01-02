// node lod.mjs <klasör>: ag.json + ag.bin (P f32×3, N f32×3, UV f32×2, ONEM f32×1, T u32×3) → lod.bin: düzey düzey üçgen dizini (köşeler ortak kalır).
// Önem: yüz, kulak ve ellerde köşe yerleri kendi merkezlerinden büyütülerek hata ölçüsü sıkılaştırılır.
import fs from 'node:fs';
import { MeshoptSimplifier as MS } from 'meshoptimizer';

await MS.ready;
const K = process.argv[2];
const b = JSON.parse(fs.readFileSync(`${K}/ag.json`)), ham = fs.readFileSync(`${K}/ag.bin`);
const dizi = (T, n) => { const a = new T(ham.buffer.slice(ham.byteOffset + dizi.o, ham.byteOffset + dizi.o + n * 4)); dizi.o += n * 4; return a; };
dizi.o = 0;
const P = dizi(Float32Array, b.n * 3), N = dizi(Float32Array, b.n * 3), U = dizi(Float32Array, b.n * 2), Q = dizi(Float32Array, b.n * 3), T = dizi(Uint32Array, b.t * 3);
const at = new Float32Array(b.n * 5);
for (let i = 0; i < b.n; i++) at.set([N[i * 3], N[i * 3 + 1], N[i * 3 + 2], U[i * 2], U[i * 2 + 1]], i * 5);
const cik = [], say = {};
for (const [ad, hedef] of Object.entries(b.hedef)) {
  const [o, hata] = MS.simplifyWithAttributes(T, Q, 3, at, 5, [0.3, 0.3, 0.3, 0.8, 0.8], null, hedef * 3, 1, []);
  cik.push(o); say[ad] = [o.length / 3, +hata.toFixed(5)];
}
void P;
fs.writeFileSync(`${K}/lod.bin`, Buffer.concat(cik.map((o) => Buffer.from(o.buffer, o.byteOffset, o.byteLength))));
fs.writeFileSync(`${K}/lod.json`, JSON.stringify(say));
console.log(K.split('/').pop(), JSON.stringify(say));
