// Kaya: altı kaya biçimi (kireç taşı, grovak, dere taşı, kırık öbek) yerin katmanına ve eğimine göre saçılır. Saçılım tohumludur: her açılışta
// aynı taş aynı yerdedir. Yürünen yere iri taş, yola ve insanların durduğu yere hiç taş konmaz. Tek çizim çağrısı: bütün kayalar bir BatchedMesh.
import * as T from 'three';
import { bagla, type IsikBirimleri } from './isik';
import type { SahneVeri } from './tipler';
import type { YerHam, YerHarita } from './zemin';
import type { Parca } from './yukle';
import { yuzeyEk } from './yuzey';
import type { Seviye } from '@/components/tarih3d/kalite';

const SAYI: Record<Seviye, number> = { hafif: 0, dengeli: 600, yuksek: 1500 };
/** Ayrıntı düzeyinin başladığı uzaklık (m), kaya boyu 1 m iken */
const DUZEY = [20, 48];

/** Dibi toprağa karışır, her taş biraz ayrı tonda. */
const TEPE = (v: string) =>
  ('uniform sampler2D uYer,uYerRenk;uniform vec4 uYerAlan;uniform vec2 uYerTaban;varying vec4 vKaya;\n' + v).replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
  #ifdef USE_BATCHING
  {vec4 w=batchingMatrix*vec4(transformed,1.);vec2 q=(w.xz-uYerAlan.xy)*uYerAlan.zw;vec3 r=textureLod(uYerRenk,q,0.).rgb;vKaya=vec4(r*r,(w.y-textureLod(uYer,q,0.).r-uYerTaban.x)/max(length(batchingMatrix[0].xyz),.05));}
  #endif`,
  );
const PARCA = (f: string) =>
  ('varying vec4 vKaya;\n' + f).replace(
    '#include <map_fragment>',
    `#include <map_fragment>
  {vec4 g=texture(uGur,vDunya*.23);diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,.62);diffuseColor.rgb=mix(diffuseColor.rgb,vKaya.rgb*1.4,.3)*vec3(1.03,1.,.93)*(.39+.42*g.r);diffuseColor.rgb=mix(vKaya.rgb*(.55+.4*g.a),diffuseColor.rgb,smoothstep(-.06,.16,vKaya.a+(g.g-.5)*.24));}`,
  );

export class Kaya {
  ag: T.BatchedMesh;
  private son = new T.Vector3(1e9, 0, 0);
  private duz: Uint8Array;
  constructor(
    private tur: number[][],
    public mat: T.MeshStandardMaterial,
    private yer: Float32Array,
    private cins: Uint8Array,
    koseler: [number, number],
  ) {
    const n = cins.length;
    this.ag = new T.BatchedMesh(n, koseler[0], koseler[1], mat);
    this.duz = new Uint8Array(n).fill(9);
  }
  /** Kamera bir metre yürüyünce ayrıntı düzeyi yeniden seçilir; sınırda gidip gelmesin diye kabaya geç, inceye erken döner. */
  kare(kam: T.Vector3) {
    if (this.son.distanceToSquared(kam) < 1) return;
    this.son.copy(kam);
    const { yer, duz } = this;
    for (let i = 0; i < duz.length; i++) {
      const s = Math.max(0.35, yer[i * 4 + 3]!);
      const d = Math.hypot(yer[i * 4]! - kam.x, yer[i * 4 + 1]! - kam.y, yer[i * 4 + 2]! - kam.z) / s;
      const pay = (n: number) => (duz[i]! <= n ? 1.12 : 1);
      const l = d < DUZEY[0]! * pay(0) ? 0 : d < DUZEY[1]! * pay(1) ? 1 : 2;
      if (l === duz[i]) continue;
      duz[i] = l;
      this.ag.setGeometryIdAt(i, this.tur[this.cins[i]!]![l]!);
    }
  }
}

/** Kayaları saçar. `yurunur` yürüme ızgarasıdır: orada yalnız ayağın aşacağı taş durur. `tepe` yapıların üst yüksekliğidir (N×N, üstten harita). */
export function* kayaKur(u: IsikBirimleri, v: SahneVeri, h: YerHarita, ham: YerHam, tepe: Float32Array, P: Parca[], yurunur: (x: number, z: number) => boolean, seviye: Seviye, guc: number): Generator<void, Kaya | null> {
  const ust = Math.round(SAYI[seviye] * Math.min(1.5, guc));
  if (!ust) return null;
  // ---- uzak durulacak yerler: kameralar, insanlar, eşya, ağaç
  const uzak: [number, number, number][] = [];
  for (const c of Object.values(v.cekim)) for (const p of c.yol) uzak.push([p.p[0], p.p[2], 2.6]);
  for (const g of v.kalabalik) for (const p of g.yerler ?? []) uzak.push([p[0], p[1], 1.1]);
  for (const L of [v.esya, v.agac]) for (const o of L) for (const p of o.y) uzak.push([p[0]!, p[2]!, 1]);
  for (const o of v.hareketli) uzak.push([o.x, o.z, 2.5]);
  const [x0, z0] = [h.x - h.yari, h.z - h.yari];
  const K = 4;
  const en = Math.ceil((2 * h.yari) / K);
  const kova = new Map<number, [number, number, number][]>();
  for (const q of uzak) {
    const k = Math.floor((q[1] - z0) / K) * en + Math.floor((q[0] - x0) / K);
    (kova.get(k) ?? (kova.set(k, []), kova.get(k)!)).push(q);
  }
  const bos = (x: number, z: number, r: number) => {
    const [i, j] = [Math.floor((x - x0) / K), Math.floor((z - z0) / K)];
    for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) for (const q of kova.get((j + b) * en + i + a) ?? []) if (Math.hypot(q[0] - x, q[1] - z) < q[2] + r) return false;
    return true;
  };
  yield;
  // ---- adaylar: kaydırılmış ızgara; sıklık katmandan ve eğimden
  let t = 7919;
  const r = () => ((t = (t * 16807) % 2147483647), t / 2147483647);
  const { N } = ham;
  const adim = (2 * h.yari) / N;
  const aday: [number, number, number, number, number, number, number, number][] = [];
  const TN = Math.sqrt(tepe.length);
  const th = TN / (2 * h.yari);
  const yapili = (x: number, z: number, b: number, y: number) => {
    const [i0, i1, j0, j1] = [x - b - x0, x + b - x0, z - b - z0, z + b - z0].map((q) => Math.min(TN - 1, Math.max(0, Math.floor(q * th)))) as [number, number, number, number];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (tepe[j * TN + i]! > y) return true;
    return false;
  };
  const D = 1.7;
  const say = Math.floor((2 * h.yari) / D);
  for (let j = 0; j < say; j++) {
    for (let i = 0; i < say; i++) {
      const x = x0 + (i + r()) * D;
      const z = z0 + (j + r()) * D;
      const [a, b, c, e] = [r(), r(), r(), r()];
      const n = Math.min(N - 2, Math.max(1, Math.floor((z - z0) / adim))) * N + Math.min(N - 2, Math.max(1, Math.floor((x - x0) / adim)));
      const k = ham.kaya[n]! / 255;
      // Kayalar kümelenir: seyrek gürültü bir yerde öbek, ötede boşluk bırakır
      const ob = 0.5 + 0.5 * Math.sin(x * 0.19 + 1.7 * Math.sin(z * 0.13)) * Math.cos(z * 0.21 + 1.3 * Math.sin(x * 0.11));
      if (a > k * (0.12 + 1.5 * ob * ob) * guc || ham.H[n]! < ham.su - 0.25 || ham.A[n]! > 0.2) continue;
      const gec = yurunur(x, z);
      const boy = gec ? 0.06 + 0.15 * b * b : 0.12 + (0.2 + 1.5 * k) * Math.pow(b, 5) + 0.24 * b;
      if (!bos(x, z, boy * 0.6) || yapili(x, z, boy * 0.6 + 0.1, ham.H[n]! + 0.03)) continue;
      const cins = ham.tas[n]!;
      const no = cins === 0 ? (c < 0.48 ? 0 : c < 0.86 ? 1 : 4) : cins === 1 ? (c < 0.46 ? 2 : c < 0.88 ? 3 : 4) : cins === 2 ? (c < 0.5 && boy < 0.5 ? 4 : c < 0.72 ? 0 : 1) : c < 0.4 ? 5 : c < 0.75 ? 0 : 1;
      aday.push([x, z, ham.H[n]!, boy, no, e, (ham.H[n - 1]! - ham.H[n + 1]!) / (2 * adim), (ham.H[n - N]! - ham.H[n + N]!) / (2 * adim)]);
    }
    if (j % 24 === 23) yield;
  }
  if (aday.length < 6) return null;
  // Çok aday varsa eşit aralıkla seyreltilir, iri olanlar kalır
  const L = aday.length <= ust ? aday : aday.map((q, i) => [q, q[3] + ((i * 0.618) % 1) * 0.5] as const).sort((a, b) => b[1] - a[1]).slice(0, ust).map((q) => q[0]);
  // ---- birleşik ağ
  const geo: T.BufferGeometry[][] = Array.from({ length: 6 }, () => []);
  for (const p of P) {
    const m = /^(.+)-(\d)$/.exec(p.ad);
    const no = ['kirectasi-a', 'kirectasi-b', 'grovak-a', 'grovak-b', 'yuvarlak', 'obek'].indexOf(m?.[1] ?? '');
    if (no < 0) continue;
    const g = new T.BufferGeometry();
    for (const ad of ['position', 'normal', 'uv']) {
      const s = p.geo.getAttribute(ad)!;
      const k = s.itemSize;
      const d = new Float32Array(s.count * k);
      for (let i = 0; i < d.length; i++) d[i] = s.getComponent(Math.floor(i / k), i % k);
      g.setAttribute(ad, new T.BufferAttribute(d, k));
    }
    g.setIndex(p.geo.index);
    g.applyMatrix4(p.matris);
    g.computeBoundingBox();
    geo[no]![+m![2]!] = g;
  }
  yield;
  const hepsi = geo.flat();
  const mat = P[0]!.mat.clone();
  bagla(mat, u, { ad: 'kaya', tepe: TEPE, parca: PARCA, ...yuzeyEk(mat, { v, seviye, guc: 0.5 }) });
  const yer = new Float32Array(L.length * 4);
  const cins = new Uint8Array(L.length);
  const tur: number[][] = geo.map(() => []);
  const K1 = new Kaya(tur, mat, yer, cins, [hepsi.reduce((a, g) => a + g.getAttribute('position').count, 0), hepsi.reduce((a, g) => a + g.index!.count, 0)]);
  geo.forEach((G, n) => G.forEach((g, l) => (tur[n]![l] = K1.ag.addGeometry(g))));
  const [m, q, q2, s, p] = [new T.Matrix4(), new T.Quaternion(), new T.Quaternion(), new T.Vector3(), new T.Vector3()];
  const [Y, n3] = [new T.Vector3(0, 1, 0), new T.Vector3()];
  L.forEach(([x, z, y, boy, no, e, nx, nz], i) => {
    const bb = geo[no]![0]!.boundingBox!;
    const o = boy / Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
    n3.set(nx + Math.sin(e * 91) * 0.16, 1, nz + Math.cos(e * 57) * 0.16).normalize();
    q.setFromUnitVectors(Y, n3).multiply(q2.setFromAxisAngle(Y, e * 6.2832));
    // Kaya toprağa gömülüdür: üçte biri görünmez
    const g = no === 5 ? 0.12 : 0.24 + 0.16 * ((e * 7.7) % 1);
    p.set(x, y - bb.min.y * o - (bb.max.y - bb.min.y) * o * g - Math.min(0.9, Math.hypot(nx, nz)) * boy * 0.34, z);
    s.set(o * (0.85 + 0.3 * ((e * 3.3) % 1)), o * (no === 4 ? 0.55 : 0.8) * (1 + 0.45 * ((e * 5.9) % 1)), o);
    yer.set([x, y, z, boy], i * 4);
    cins[i] = no;
    K1.ag.addInstance(tur[no]![2]!);
    K1.ag.setMatrixAt(i, m.compose(p, q, s));
  });
  hepsi.forEach((g) => g.dispose());
  K1.ag.name = 'kaya';
  K1.ag.sortObjects = false;
  K1.ag.receiveShadow = true;
  K1.ag.userData.golgeAtar = true;
  K1.ag.computeBoundingSphere();
  K1.ag.matrixAutoUpdate = false;
  return K1;
}
