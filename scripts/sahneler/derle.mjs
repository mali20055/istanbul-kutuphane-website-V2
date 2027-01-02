// Sahne tarifi (sahneler/<id>.mjs) → .ara/<id>/yer.json: Blender'ın okuyacağı düz veri.
//   node derle.mjs pers-koprusu
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ARA, KOK, modelYolu } from './yollar.mjs';

const id = process.argv[2];
const S = (await import(pathToFileURL(`${KOK}/sahneler/${id}.mjs`).href)).default;
const D = `${ARA}/${id}`; fs.mkdirSync(D, { recursive: true });
const yuv = (v, n = 3) => +(+v).toFixed(n);
const odak = S.odak ?? [0, 0];
const hata = [];

// ---- zemin: içeride sık, dışarıda giderek seyrelen tek ızgara
let Z = null, h = () => S.deniz?.y ?? 0;
if (S.zemin) {
  const z = S.zemin, [x0, z0, x1, z1] = z.kare, ad = z.adim ?? 1, uz = z.uzak ?? 0;
  const eksen = (a, b) => { const n = Math.round((b - a) / ad), o = []; for (let i = 0; i <= n; i++) o.push(a + ((b - a) * i) / n); if (uz) { let s = ad, d = 0; while (d < uz) { s *= z.buyume ?? 1.22; d = Math.min(uz, d + s); o.push(b + d); o.unshift(a - d); } } return o; };
  const X = eksen(x0, x1), Y = eksen(z0, z1), kat = z.kat ?? ['toprak'];
  const n = X.length * Y.length; if (n > 400000) throw new Error(`Zemin ızgarası çok büyük: ${X.length}×${Y.length}`);
  const H = new Float32Array(n), W = new Uint8Array(n * 4);
  for (let j = 0, k = 0; j < Y.length; j++) for (let i = 0; i < X.length; i++, k++) {
    H[k] = z.h ? z.h(X[i], Y[j]) : 0; if (!Number.isFinite(H[k])) throw new Error(`zemin.h(${X[i]}, ${Y[j]}) sayı değil`);
    const w = z.agirlik ? z.agirlik(X[i], Y[j], H[k]) : [1]; const t = w.reduce((a, b) => a + Math.max(0, b), 0) || 1;
    for (let c = 0; c < 4; c++) W[k * 4 + c] = Math.round((255 * Math.max(0, w[c] ?? 0)) / t);
  }
  fs.writeFileSync(`${D}/zemin-h.bin`, Buffer.from(H.buffer)); fs.writeFileSync(`${D}/zemin-w.bin`, Buffer.from(W.buffer));
  Z = { x: X.map((v) => yuv(v)), z: Y.map((v) => yuv(v)), kat, olcek: z.olcek ?? kat.map(() => 3), deniz: z.gizle ?? false };
  const ara = (E, v) => { let a = 0, b = E.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (E[m] <= v) a = m; else b = m; } return [a, Math.min(1, Math.max(0, (v - E[a]) / (E[b] - E[a])))]; };
  // Yükseklik ağın kendisinden okunur: öğeler üçgen yüzeye tam oturur
  h = (x, zz) => { const [i, p] = ara(X, x), [j, q] = ara(Y, zz), W2 = X.length, a = H[j * W2 + i], b = H[j * W2 + i + 1], c = H[(j + 1) * W2 + i], d = H[(j + 1) * W2 + i + 1]; return p + q <= 1 ? a + (b - a) * p + (c - a) * q : d + (c - d) * (1 - p) + (b - d) * (1 - q); };
}
const cozum = (o, tur) => {
  const x = o.x ?? 0, z = o.z ?? 0, y = o.y ?? h(x, z) + (o.dy ?? 0), uzak = Math.hypot(x - odak[0], z - odak[1]);
  const lod = o.lod ?? (tur === 'yapi' ? (uzak < (S.yakinMenzil ?? 90) ? 'yakin' : uzak < (S.ortaMenzil ?? 260) ? 'orta' : 'uzak') : 'yakin');
  let yol; try { yol = modelYolu(o.m, lod); } catch (e) { hata.push(`${tur}: ${e.message}`); }
  if (![x, y, z].every(Number.isFinite)) hata.push(`${tur} ${o.m}: yer sayı değil (${x}, ${y}, ${z})`);
  return { m: o.m, lod, dosya: yol, x: yuv(x), y: yuv(y), z: yuv(z), r: yuv(o.r ?? 0, 2), s: o.s ?? 1, sx: o.sx, sy: o.sy, sz: o.sz, egX: o.egX, egZ: o.egZ, ad: o.ad, modul: o.modul, gecilir: o.gecilir, golgesiz: o.golgesiz, gizle: o.gizle, renk: o.renk, boy: o.boy, yuz: o.yuz, yol: o.yol?.map((p) => [yuv(p[0], 2), yuv(p[1], 2), yuv(p[2] ?? h(p[0], p[1]) + (o.dy ?? 0), 2)]), hiz: o.hiz, dongu: o.dongu, kurek: o.kurek, teker: o.teker, bas: o.bas };
};
const al = (v) => (typeof v === 'function' ? v(h) : v ?? []).flat(Infinity).filter(Boolean);
const yapilar = al(S.yapilar).map((o) => cozum(o, 'yapi'));
const esya = al(S.esya).map((o) => cozum(o, 'esya'));
const agac = al(S.agac).map((o) => cozum(o, 'agac'));
const hareketli = al(S.hareketli).map((o) => cozum(o, 'hareketli'));
// Tekrarlanan yapılar modül olur: bir kez pişer, tek çizim çağrısıyla çoğaltılır
const say = new Map(); for (const y of yapilar) { const k = y.m + '|' + y.lod; say.set(k, (say.get(k) ?? 0) + 1); }
for (const y of yapilar) y.modul = y.modul ?? say.get(y.m + '|' + y.lod) >= 6;
const cim = al(S.cim).map((c) => ({ x: c.x, y: yuv(c.y ?? h(c.x, c.z)), z: c.z, s: c.s ?? 1, t: c.t ?? 0 }));

const kalabalik = al(S.kalabalik).map((g, i) => {
  const o = { ...g, ad: g.ad ?? `grup${i}` };
  o.kim = [].concat(g.kim);
  if (o.yol) o.yol = o.yol.map(([x, z, y]) => [yuv(x, 2), yuv(z, 2), yuv(y ?? h(x, z), 2)]);
  if (o.yerler) o.yerler = o.yerler.map(([x, z, r = 0, y]) => [yuv(x, 2), yuv(z, 2), yuv(r, 1), yuv(y ?? h(x, z), 2)]);
  if (!o.yol && !o.yerler && !o.alan) hata.push(`kalabalık ${o.ad}: yol, yerler ya da alan gerekir`);
  for (const k of o.kim) { try { modelYolu(/^[!%]/.test(k) ? k : '@' + k.replace(/^@/, ''), 'yakin'); } catch (e) { hata.push(e.message); } }
  return o;
});
const bilgi = al(S.bilgi).map((b) => ({ ...b, yer: b.yer.length === 2 ? [b.yer[0], yuv(h(b.yer[0], b.yer[1]) + 1.7), b.yer[1]] : b.yer }));
for (const b of bilgi) if (!['belgeli', 'tahmin', 'temsili'].includes(b.duzey) || !b.kaynak?.length || !b.metin) hata.push(`bilgi “${b.baslik}”: metin, düzey ve kaynak gerekir`);
const nokta = (p) => (p.length === 2 ? [p[0], yuv(h(p[0], p[1])), p[1]] : p.map((v) => yuv(v)));
const hava = al(S.hava).map((o) => { const q = { ...o }; if (q.yer) q.yer = nokta(q.yer); if (q.yerler) q.yerler = q.yerler.map(nokta); if (!q.yer && !q.yerler && !q.kutu && !q.nereden && q.tur !== 'yagmur') hata.push(`hava ${q.tur}: yer gerekir`); return q; });
if (hata.length) { console.error('HATA\n - ' + [...new Set(hata)].join('\n - ')); process.exit(1); }

const out = { id, odak, yaricap: S.yaricap ?? 40, hucre: S.hucre ?? 90, gok: S.gok, deniz: S.deniz ?? null, zemin: Z, yapilar, esya, agac, hareketli, cim, kalabalik, bilgi, gez: S.gez ?? null, pisir: S.pisir ?? {}, cekim: S.cekim, ses: S.ses ?? {}, belge: S.belge, ad: S.ad, tarih: S.tarih, ozel: S.ozel ?? null, isikler: al(S.isikler).map((q) => ({ ...q, yer: nokta(q.yer) })), hava, aksesuar: S.aksesuar ?? {}, yipranma: S.yipranma, yer: S.yer };
fs.writeFileSync(`${D}/yer.json`, JSON.stringify(out));
console.log(`${id}: yapı ${yapilar.length} (${yapilar.filter((y) => y.modul).length} modül), eşya ${esya.length}, ağaç ${agac.length}, hareketli ${hareketli.length}, çim ${cim.length}, kalabalık ${kalabalik.reduce((a, g) => a + (g.yerler?.length ?? g.n ?? 0), 0)} kişi, bilgi ${bilgi.length}${Z ? `, zemin ${Z.x.length}×${Z.z.length}` : ''}`);
