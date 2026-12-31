// Kolu gövdeden ayırır: ağırlık yalnız köşenin yerine bakınca parmak ucu, elde tutulan kova ya da ele değen etek yanlış kemiğe kaçıyordu
// (kol kalkınca aralarında sivri üçgen gerilir). Burada ağın bağlantısına bakılır: koldan ve gövdeden kesin köşeler tohumdur, arası en kısa
// kesimle (en küçük kesit) ikiye ayrılır. El gövdeye geniş yüzeyle yapışıksa kol serbest sayılmaz: gövdeyle birlikte durur.
//   node kolbag.mjs [--yaz] [--klasor yol] [--cik yol] [ad ...]   hazır figürleri tarar; --yaz olmadan yalnız rapor verir
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { weigh, KEMIK } from './agirlik.mjs';
import { MeshoptSimplifier } from './glb.mjs';
const { min, max, abs, hypot, PI, cos, sin, round } = Math;
/** Bundan uzun kesim (boyun oranı): el gövdeye yapışık modellenmiş, kol serbest değil */
export const YAPISIK = 0.32;
/** Elindeki kova bacağa da değiyor: tohum elin altına, kovaya kadar uzanır */
const UZUN = new Set(['3-sarnic-sucu']);
/** Kesim uzun ama kol yine serbest: eli yalnız belindeki torbaya dayalı, sahnelerde bu elle taşıyor ve sallıyor */
const SERBEST = new Set(['2-sucu']);
/** Kolun ekseninden (omuz, dirsek, el) bu kadar yakındaki köşe kolun kendi yüzeyidir */
const KOLDA = 0.075;
/** En uzak düzeyde kesilen kolun üçgen sayısı */
const UZAK_KOL = 56;
/** Çıplak önkolu bol yenin ağzından çıkan figür: kökü (dirseğin üstüne kadar) tam kola bağlanır, uzayan önkol değil yenin kumaşı olur */
const KOKLU = new Set(['2-kadin-orta']);
const cizgi = (p, a, b) => { const d = [0, 1, 2].map((i) => b[i] - a[i]), t = min(1, max(0, d.reduce((s, v, i) => s + v * (p[i] - a[i]), 0) / (d.reduce((s, v) => s + v * v, 0) || 1))); return hypot(...d.map((v, i) => p[i] - a[i] - v * t)); };
const anahtar = (x, y, z) => `${round(x * 2e4)},${round(y * 2e4)},${round(z * 2e4)}`;

/** Dinic: kesim değeri ve kaynak yanında kalan düğümler */
function kesit(n, kenar, S, H) {
  const bas = new Int32Array(n).fill(-1), git = [], son = [], kap = [];
  const ekle = (a, b, c, d) => { git.push(b, a); kap.push(c, d); son.push(bas[a], bas[b]); bas[a] = git.length - 2; bas[b] = git.length - 1; };
  for (const [a, b, c, d] of kenar) ekle(a, b, c, d);
  const duz = new Int32Array(n), it = new Int32Array(n); let ak = 0;
  const bfs = () => { duz.fill(-1); duz[S] = 0; const q = [S]; for (let i = 0; i < q.length; i++) for (let e = bas[q[i]]; e >= 0; e = son[e]) if (kap[e] > 1e-9 && duz[git[e]] < 0) { duz[git[e]] = duz[q[i]] + 1; q.push(git[e]); } return duz[H] >= 0; };
  while (bfs()) {
    it.set(bas);
    for (;;) { // yinelemesiz derinlik araması
      const yol = []; let u = S;
      while (u !== H) { let e = it[u]; while (e >= 0 && !(kap[e] > 1e-9 && duz[git[e]] === duz[u] + 1)) e = son[e]; it[u] = e; if (e >= 0) { yol.push(e); u = git[e]; } else { if (!yol.length) break; const g = yol.pop(); u = git[g ^ 1]; it[u] = son[g]; } }
      if (u !== H) break; let f = Infinity; for (const e of yol) f = min(f, kap[e]); for (const e of yol) { kap[e] -= f; kap[e ^ 1] += f; } ak += f;
    }
  }
  return { ak, yan: duz };
}

/** Kesilmiş kolu birkaç on üçgene indirir: { P, N, U, K, W, I } */
function uzakKol(p, I) {
  const no = new Map(), al = [], ix = Uint32Array.from(I, (i) => { const k = [...p.P.subarray(3 * i, 3 * i + 3), ...p.U.subarray(2 * i, 2 * i + 2)].join(); let q = no.get(k); if (q === undefined) { no.set(k, (q = al.length)); al.push(i); } return q; });
  const P = Float32Array.from(al.flatMap((i) => [...p.P.subarray(3 * i, 3 * i + 3)])), at = Float32Array.from(al.flatMap((i) => [...p.N.subarray(3 * i, 3 * i + 3)]));
  const s = ix.length <= UZAK_KOL * 3 ? ix : MeshoptSimplifier.simplifyWithAttributes(ix, P, 3, at, 3, [0.02, 0.02, 0.02], null, UZAK_KOL * 3, 1, ['Permissive'])[0];
  const kul = [...new Set(s)], yer = new Map(kul.map((x, i) => [x, i])), topla = (a, n) => kul.flatMap((x) => [...a.subarray(n * al[x], n * al[x] + n)]);
  return { P: topla(p.P, 3), N: topla(p.N, 3), U: topla(p.U, 2), K: topla(p.K, 4), W: topla(p.W, 4), I: Array.from(s, (x) => yer.get(x)) };
}

/**
 * Bir figürün bütün düzeyleri. duzeyler: [[{ P, I, N, U, K, W }]] (en ince düzey başta; W 0..255). Yerinde değiştirir.
 * Döner: { rig (serbest olmayan kol null), rapor }
 */
export function kolBagla(rig0, duzeyler, ad = '') {
  const rapor = { yapisik: [], kol: [], gergin: 0 }; if (rig0.tur !== 'insan' || rig0.otur || !rig0.kol?.some(Boolean)) return { rig: rig0, rapor };
  const rig = structuredClone(rig0), a0 = (-(rig.yon || 0) * PI) / 180, co = cos(a0), si = sin(a0), nokta = (P, i) => { const u = P[3 * i] - rig.o[0], v = P[3 * i + 2] - rig.o[2]; return [(u * co + v * si) / rig.H, (P[3 * i + 1] - rig.o[1]) / rig.H, (v * co - u * si) / rig.H]; };
  // En ince düzey: aynı yerdeki köşeler tek düğüm (doku dikişi ve malzeme sınırı ağı bölmesin)
  const no = new Map(), Q = [], agr = [], ucg = [];
  for (const p of duzeyler[0]) { const kok = new Int32Array(p.P.length / 3); for (let i = 0; i < kok.length; i++) { const k = anahtar(p.P[3 * i], p.P[3 * i + 1], p.P[3 * i + 2]); let q = no.get(k); if (q === undefined) { no.set(k, (q = Q.length)); Q.push(nokta(p.P, i)); const w = new Float32Array(KEMIK); for (let c = 0; c < 4; c++) w[p.K[4 * i + c]] += p.W[4 * i + c] / 255; agr.push(w); } kok[i] = q; } for (let i = 0; i < p.I.length; i += 3) { const t = [kok[p.I[i]], kok[p.I[i + 1]], kok[p.I[i + 2]]]; if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) ucg.push(t); } }
  const kolda = (q, k) => min(cizgi(q, rig.kol[k].omuz, rig.kol[k].dirsek), cizgi(q, rig.kol[k].dirsek, rig.kol[k].el));
  const n = Q.length, etiket = new Int8Array(n), bolge = new Uint8Array(n), kenarlar = new Map();
  for (const t of ucg) { const A = Q[t[0]], B = Q[t[1]], C = Q[t[2]], u = [0, 1, 2].map((i) => B[i] - A[i]), v = [0, 1, 2].map((i) => C[i] - A[i]), al = hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
    for (let k = 0; k < 3; k++) { const x = t[k], y = t[(k + 1) % 3], m = min(x, y) * n + max(x, y), L = hypot(...Q[x].map((q, i) => q - Q[y][i])); kenarlar.set(m, (kenarlar.get(m) ?? 0) + (0.33 * al) / max(L, 1e-5)); } } // kenarın karşı genişliği: kesimin uzunluğu
  for (const k of [0, 1]) {
    const a = rig.kol[k]; if (!a) continue;
    const s = k ? 1 : -1, tepe = min(a.ust, a.dirsek[1] + 0.05), boy = hypot(...a.el.map((v, i) => v - a.dirsek[i])), uc = a.dirsek.map((v, i) => v + ((a.el[i] - v) * min(boy * 1.25, UZUN.has(ad) ? 1 : 0.19)) / boy) /* parmak ucu; kimi ölçüde el etek hizasında kalmış */, ic = [], sira = new Int32Array(n).fill(-1);
    for (let i = 0; i < n; i++) if (Q[i][1] < tepe) { sira[i] = ic.length; ic.push(i); }
    const m = ic.length, tur = new Int8Array(m), uz = new Float32Array(m);
    ic.forEach((q, i) => {
      const p = Q[q], u = (p[0] - rig.kalca[0]) * s, kn = a.ayrim[0] + a.ayrim[1] * min(p[1], a.ust), d = cizgi(p, a.dirsek, uc); uz[i] = d;
      if (d < 0.045 && u > kn + 0.004) tur[i] = 1;
      else if (u < kn * 0.62 && d > 0.05) tur[i] = -1;
    });
    if (rig.esya) ic.forEach((q, i) => { const p = Q[q]; if ((p[0] > rig.kalca[0] ? 1 : 0) === k && rig.esya.some(([x0, x1, z0, z1, y0, y1]) => p[0] > x0 && p[0] < x1 && p[2] > z0 && p[2] < z1 && p[1] >= y0 - 0.05 && p[1] < y1)) tur[i] = 1; });
    const E = [], ustK = new Float32Array(m), ustG = new Float32Array(m); for (const [key, c] of kenarlar) { const y = key % n, x = (key - y) / n; if (sira[x] >= 0 && sira[y] >= 0) E.push([sira[x], sira[y], c, c]); else for (const [i, o] of [[x, y], [y, x]]) if (sira[i] >= 0) { const v = agr[o][9 + 2 * k] + agr[o][10 + 2 * k]; ustK[sira[i]] += c * v; ustG[sira[i]] += c * (1 - v); } } // yukarıdaki komşunun ağırlığı: geniş yen kolla, pelerin gövdeyle iner
    // Ayrık parçalar (kova, şemsiye): tohumu yoksa yakın olduğu yana gider
    const par = new Int32Array(m).map((_, i) => i), bul = (x) => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; }; for (const [x, y] of E) par[bul(x)] = bul(y);
    const P = new Map(); for (let i = 0; i < m; i++) { const r = bul(i); (P.get(r) ?? P.set(r, []).get(r)).push(i); }
    const kolT = [], govT = []; for (let i = 0; i < m; i++) { if (tur[i] === 1) kolT.push(i); else if (tur[i] === -1) govT.push(i); }
    const enYakin = (L, T) => { let d = 9; for (const x of L) for (const y of T) d = min(d, hypot(...Q[ic[x]].map((v, i) => v - Q[ic[y]][i]))); return d; };
    for (const L of P.values()) { if (L.some((i) => tur[i] || ustK[i] + ustG[i] > 0)) continue; const orn = L.filter((_, i) => i % max(1, (L.length / 60) | 0) === 0), dk = enYakin(orn, kolT), dg = enYakin(orn, govT); if (dk < 0.05 && dk < dg) for (const i of L) tur[i] = 1; else tur[L[0]] = -1; }
    for (let i = 0; i < m; i++) if (tur[i]) E.push(tur[i] === 1 ? [m, i, 1e3, 0] : [i, m + 1, 1e3, 0]); else { if (ustK[i]) E.push([m, i, ustK[i], 0]); if (ustG[i]) E.push([i, m + 1, ustG[i], 0]); }
    const { ak, yan } = kesit(m + 2, E, m, m + 1);
    rapor.kol.push([k ? 'sol' : 'sag', +ak.toFixed(3)]);
    if (ak > YAPISIK && !SERBEST.has(ad)) { rapor.yapisik.push(k ? 'sol' : 'sag'); rig.kol[k] = null; continue; }
    // Kola ana parçadan ayrı düşmüş ama gövdeye değen kırıntı (elin arkasındaki etek kıvrımı) gövdede kalır
    const p2 = new Int32Array(m).map((_, i) => i), b2 = (x) => { while (p2[x] !== x) x = p2[x] = p2[p2[x]]; return x; }, deg = new Set(), say = new Map(); for (const [x, y] of E) if (x < m && y < m && yan[x] >= 0 && yan[y] >= 0) p2[b2(x)] = b2(y);
    for (const [x, y] of E) if (x < m && y < m && yan[x] >= 0 !== yan[y] >= 0) deg.add(b2(yan[x] >= 0 ? x : y)); for (let i = 0; i < m; i++) if (yan[i] >= 0) say.set(b2(i), (say.get(b2(i)) ?? 0) + 1);
    const enCok = max(0, ...say.values()); for (let i = 0; i < m; i++) if (yan[i] >= 0 && deg.has(b2(i)) && say.get(b2(i)) < enCok * 0.5 && !ustK[i]) yan[i] = -1;
    for (let i = 0; i < m; i++) { if (yan[i] >= 0) etiket[ic[i]] = 1 + k; bolge[ic[i]] |= 1 << k; }
  }
  // Köşe → yeni ağırlık (yan: 0 gövde, 1 sağ kol, 2 sol kol)
  const kisit = [0, 1, 2, 3].map((b) => ({ ...rig, esya: undefined, kol: rig.kol.map((a, k) => ((b >> k) & 1 ? null : a)) })), w = new Float32Array(KEMIK);
  const yaz = (p, j, W) => { const b = [...W.keys()].sort((x, y) => W[y] - W[x]).slice(0, 3), t = b.reduce((x, y) => x + W[y], 0) || 1; let k = 255; for (let c = 2; c >= 0; c--) { const v = c ? round((255 * W[b[c]]) / t) : k; p.K[4 * j + c] = b[c]; p.W[4 * j + c] = v; k -= v; } p.K[4 * j + 3] = 0; p.W[4 * j + 3] = 0; };
  const agirlik = (Qi, yan2, b = 3) => { // b: hangi kollar bu köşeye ait değil (iki kolun bölgesi farklı yükseklikte biter)
    if (yan2) { const k = yan2 - 1, low = 1 - min(1, max(0, (Qi[1] - rig.kol[k].dirsek[1] + 0.035) / 0.065)), l = low * low * (3 - 2 * low); w.fill(0); w[9 + 2 * k] = 1 - l; w[10 + 2 * k] = l; } else weigh(kisit[b], ...Qi, w);
    return w;
  };
  for (const D of duzeyler) for (const [sira, p] of D.entries()) {
    p.kol = [];
    const m = p.P.length / 3, id = Array(m).fill(0), degisen = new Set();
    if (rapor.yapisik.length) for (let i = 0; i < m; i++) { let t = 0; for (let c = 0; c < 4; c++) { const b = p.K[4 * i + c]; if (b >= 9 && !rig.kol[(b - 9) >> 1]) t += p.W[4 * i + c]; } if (t) { weigh(rig, ...nokta(p.P, i), w); yaz(p, i, w); } }
    for (let i = 0; i < m; i++) { const q = no.get(anahtar(p.P[3 * i], p.P[3 * i + 1], p.P[3 * i + 2])); if (q !== undefined) { id[i] = q; continue; } const r = nokta(p.P, i); let d = 9, y = 0; for (let j = 0; j < n; j++) { const c = Q[j], e = (c[0] - r[0]) ** 2 + (c[1] - r[1]) ** 2 + (c[2] - r[2]) ** 2; if (e < d) { d = e; y = j; } } id[i] = y; } // kaba düzey kaynaktan ayrıca sadeleşti: köşe yoksa en yakını
    for (let i = 0; i < m; i++) { const q = id[i], z = bolge[q], e = etiket[q]; if (!z) continue; let ka = 0; for (let c = 0; c < 4; c++) { const b = (p.K[4 * i + c] - 9) >> 1; if (b >= 0 && (e ? b === e - 1 : (z >> b) & 1)) ka += p.W[4 * i + c]; } if (e ? ka < 250 : ka > 5) { yaz(p, i, agirlik(nokta(p.P, i), e, z)); degisen.add(i); } }
    if (KOKLU.has(ad)) for (const k of [0, 1]) { const a = rig.kol[k]; if (a) for (let i = 0; i < m; i++) { const q = nokta(p.P, i); if (q[1] < a.dirsek[1] - 0.02 && etiket[id[i]] !== k + 1 || q[1] > a.dirsek[1] + 0.13) continue; const t = min(1, max(0, (cizgi(q, a.omuz, a.dirsek) - 0.045) / 0.075)), f = (1 - t * t * (3 - 2 * t)) * min(1, (a.dirsek[1] + 0.13 - q[1]) / 0.06), o = new Float32Array(KEMIK); if (f < 0.02) continue;
      for (let c = 0; c < 4; c++) o[p.K[4 * i + c]] += p.W[4 * i + c] / 255; const kol = agirlik(q, k + 1); for (let b = 0; b < KEMIK; b++) o[b] += (kol[b] - o[b]) * f; yaz(p, i, o); degisen.add(i); } }
    rapor.gergin += degisen.size;
    // Kesimin üstündeki üçgen iki yana da kopyalanır: el kalkınca arada zar gerilmez, iki yanın yüzeyi tam kalır. Karşı yanın köşesi kendi
    // yanına en çok PAY kadar uzanır; kaba düzeyde elle etek arasını dolduran iri üçgen böylece havada kanat gibi asılı kalmaz.
    for (const y of [1, 2]) { if (!rig.kol[y - 1]) continue;
    const ek = [], yeni = { P: [], N: [], U: [], K: [], W: [] }; let say = p.P.length / 3; const kapak = [], I2 = [], PAY = (D === duzeyler[2] ? 0.035 : 0.015) * rig.H;
    const es = (t, e, v2, c) => { const i = t[c], ken = t.filter((_, x) => e[x] === v2), g = { K: [0, 0, 0, 0], W: [0, 0, 0, 0] }, d = [0, 1, 2].map((x) => p.P[3 * i + x] - ken.reduce((s, q) => s + p.P[3 * q + x], 0) / ken.length), f = min(1, PAY / max(hypot(...d), 1e-6)), Q3 = [0, 1, 2].map((x) => p.P[3 * i + x] - d[x] * (1 - f)); yeni.P.push(...Q3); yeni.N.push(...p.N.subarray(3 * i, 3 * i + 3));
      for (const x of [0, 1]) { const o = ken.reduce((s, q) => s + p.U[2 * q + x], 0) / ken.length, v = o + (p.U[2 * i + x] - o) * f; yeni.U.push(p.U instanceof Float32Array ? v : round(v)); } yaz(g, 0, agirlik(nokta(Q3, 0), v2, bolge[id[i]] | (1 << (y - 1)))); yeni.K.push(...g.K); yeni.W.push(...g.W); id.push(id[i]); return say++; };
    const kolU = [], kolE = [], kolK = [], dolu = (i) => { let v = 0; for (let c = 0; c < 4; c++) if ((p.K[4 * i + c] - 7) >> 1 === y) v += p.W[4 * i + c]; return v; };
    for (let f = 0; f < p.I.length; f += 3) {
      const t = [p.I[f], p.I[f + 1], p.I[f + 2]], elde = (i) => p.K[4 * i] === 8 + 2 * y && p.W[4 * i] > 128; if (!t.some((i) => etiket[id[i]] === y || elde(i))) { I2.push(...t); if (t.some((i) => dolu(i) >= 60 && p.P[3 * i + 1] < rig.o[1] + (rig.kol[y - 1].dirsek[1] + 0.2) * rig.H) && t.every((i) => kolda(nokta(p.P, i), y - 1) < KOLDA + 0.01)) kolU.push(...t); continue; }
      const e = t.map((i) => (etiket[id[i]] === y ? y : (bolge[id[i]] >> (y - 1)) & 1 ? 0 : -1));
      // Bölgenin üstündeki köşe: önkola bağlı bir köşeyle aynı üçgendeyse, bu kola hiç bağlı değilse ve kolun kendisinden uzaksa gövde sayılır
      // (kaba düzeyde olur). Kolun üstündeyse koldur: yenin ağzında ağırlığın yarısı göğüstedir, orası kesilince önkol kökünden kopuyordu
      if (e.includes(-1)) { const el = t.some(elde); t.forEach((i, c) => { if (e[c] < 0) e[c] = el && kolda(nokta(p.P, i), y - 1) > KOLDA && [0, 1, 2].reduce((v, b) => v + ((p.K[4 * i + b] - 7) >> 1 === y ? p.W[4 * i + b] : 0), 0) < 128 ? 0 : y; }); }
      if (e[0] === e[1] && e[1] === e[2]) { if (e[0] === y) kolE.push(...t); else I2.push(...t); continue; }
      for (const v of new Set(e)) { const u = t.map((i, c) => (e[c] === v ? i : es(t, e, v, c))); (v ? kolK : ek).push(...u); const c = e.indexOf(v); if (e.lastIndexOf(v) === c) kapak.push({ v, i: t[c], a: t[(c + 1) % 3], b: t[(c + 2) % 3] }); }
    }
    // Elin değdiği yerde yüzey yoktu: kesimin ağzı iki yanda da ortadan yelpazeyle kapanır (el kalkınca torbada ya da avuçta delik kalmaz)
    for (const v of [0, y]) {
      const L = kapak.filter((q) => q.v === v), ana = new Map(), kk = (x) => id[x], kok = (x) => { while (ana.get(x) !== x) x = ana.get(x); return x; }; for (const q of L) for (const x of [q.a, q.b]) if (!ana.has(kk(x))) ana.set(kk(x), kk(x)); for (const q of L) ana.set(kok(kk(q.a)), kok(kk(q.b)));
      const G = new Map(); for (const q of L) { const r = kok(kk(q.a)); (G.get(r) ?? G.set(r, []).get(r)).push(q); }
      for (const g of G.values()) {
        const pl = (x) => p.P.subarray(3 * x, 3 * x + 3), o = [0, 1, 2].map((d) => g.reduce((s, q) => s + pl(q.a)[d] + pl(q.b)[d], 0) / (2 * g.length)); if (g.length < 3 || g.some((q) => [q.a, q.b].some((x) => hypot(...o.map((d, j) => d - pl(x)[j])) > 0.05 * rig.H || hypot(...[0, 1, 2].map((j) => pl(q.i)[j] - pl(x)[j])) > 0.025 * rig.H))) continue;
        for (const q of g) for (const P3 of [pl(q.b), pl(q.a), o]) { const w4 = { K: [0, 0, 0, 0], W: [0, 0, 0, 0] }; yaz(w4, 0, agirlik(nokta(P3, 0), v, bolge[id[q.i]] | (1 << (y - 1)))); yeni.P.push(...P3); yeni.N.push(...p.N.subarray(3 * q.i, 3 * q.i + 3)); yeni.U.push(...p.U.subarray(2 * q.i, 2 * q.i + 2)); yeni.K.push(...w4.K); yeni.W.push(...w4.W); id.push(id[q.i]); (v ? kolK : ek).push(say++); }
        rapor.kapak = (rapor.kapak ?? 0) + 1;
      }
    }
    // En uzak düzeyde el, etek ve kol tek iri üçgende birleşmiş: kesilince geriye kopuk kırıntı kalıyordu. Kol orada orta düzeyin kesilmiş
    // kolundan ayrıca sadeleşir; dirseğin biraz üstünden başlar ki uzak düzeyin omzuyla arası açılmasın
    const parca = [...kolU, ...kolE]; if (D !== duzeyler[2]) p.kol[y] = parca;
    const kay = D === duzeyler[2] && kolK.length ? duzeyler[1][sira] : null;
    if (kay?.kol[y]?.length) { const S = uzakKol(kay, kay.kol[y]); ek.push(...S.I.map((i) => i + say)); say += S.P.length / 3; for (const a of ['P', 'N', 'U', 'K', 'W']) yeni[a].push(...S[a]); for (let i = 0; i < S.P.length / 3; i++) id.push(id[0]); rapor.uzakKol = (rapor.uzakKol ?? 0) + S.I.length / 3; }
    else { I2.push(...kolE); ek.push(...kolK); }
    if (ek.length) { p.I = Uint32Array.from([...I2, ...ek]); for (const [a, T] of [['P', Float32Array], ['N', p.N.constructor], ['U', p.U.constructor], ['K', Uint8Array], ['W', Uint8Array]]) { const o = new T(p[a].length + yeni[a].length); o.set(p[a]); o.set(yeni[a], p[a].length); p[a] = o; } rapor.kopya = (rapor.kopya ?? 0) + ek.length / 3; }
    }
    if (p.P.length / 3 < 65536) p.I = Uint16Array.from(p.I);
  }
  return { rig, rapor };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { io } = await import('./glb.mjs'), { CIKTI } = await import('./yollar.mjs'), av = process.argv.slice(2), al = (a) => { const i = av.indexOf(a); return i < 0 ? null : av.splice(i, 2)[1]; };
  const D = al('--klasor') ?? `${CIKTI}/kisi`, C = al('--cik') ?? D, yazilsin = av.includes('--yaz'), adlar = av.filter((a) => a[0] !== '-'), R = {}; fs.mkdirSync(C, { recursive: true });
  for (const f of fs.readdirSync(D).filter((x) => x.endsWith('.glb') && (!adlar.length || adlar.includes(x.slice(0, -4))))) {
    const k = f.slice(0, -4), bil = JSON.parse(fs.readFileSync(`${D}/${k}.json`)); if (bil.kolbag || bil.rig.kol?.some((a) => a?.govde === 1) /* kolu bükülmüş türev: figur.mjs yeniden üretir */ || bil.rig.tur !== 'insan' || bil.rig.otur || !bil.rig.kol?.some(Boolean)) continue;
    const doc = await io.read(`${D}/${f}`), buf = doc.getRoot().listBuffers()[0], prim = [], duzey = ['y', 'o', 'u'].map((d) => { const m = doc.getRoot().listNodes().find((x) => x.getName() === d)?.getMesh(); return (m?.listPrimitives() ?? []).map((p) => { const A = (s) => p.getAttribute(s).getArray(), o = { P: Float32Array.from(A('POSITION')), N: A('NORMAL'), U: A('TEXCOORD_0'), K: Uint8Array.from(A('_KEMIK')), W: Uint8Array.from(A('_AGIRLIK')), I: p.getIndices().getArray() }; prim.push([p, o]); return o; }); });
    const { rig, rapor } = kolBagla(bil.rig, duzey, k); R[k] = rapor;
    if (!yazilsin) continue;
    const eski = new Set();
    for (const [p, o] of prim) for (const [s, a] of [['POSITION', o.P], ['NORMAL', o.N], ['TEXCOORD_0', o.U], ['_KEMIK', o.K], ['_AGIRLIK', o.W], [null, o.I]]) { const e = s ? p.getAttribute(s) : p.getIndices(), y = doc.createAccessor().setType(e.getType()).setArray(a).setNormalized(e.getNormalized()).setBuffer(buf); eski.add(e); if (s) p.setAttribute(s, y); else p.setIndices(y); }
    for (const e of eski) e.dispose();
    const g = path.join(C, `${k}.glb`), gy = `${g}.${process.pid}.yeni`; fs.writeFileSync(gy, await io.writeBinary(doc)); fs.writeFileSync(`${C}/${k}.json.${process.pid}`, JSON.stringify({ ...bil, rig, kb: round(fs.statSync(gy).size / 1024), kolbag: 1 })); fs.renameSync(gy, g); fs.renameSync(`${C}/${k}.json.${process.pid}`, `${C}/${k}.json`);
  }
  for (const [k, r] of Object.entries(R).sort((a, b) => max(...b[1].kol.map((x) => x[1])) - max(...a[1].kol.map((x) => x[1])))) console.log(k.slice(-44).padEnd(44), r.kol.map((x) => x.join(' ')).join(' · ').padEnd(24), `köşe ${r.gergin} kopya ${r.kopya ?? 0} kapak ${r.kapak ?? 0} uzak kol ${r.uzakKol ?? 0}`, r.yapisik.length ? 'YAPIŞIK ' + r.yapisik : '');
}
