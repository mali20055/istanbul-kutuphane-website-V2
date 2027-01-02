// Tribünün yakın dilimleri: uzaktan blok blok çizilen hazır dilim ('taraftar-…'), kamera yaklaşınca aynı yerlerde oturan gerçek insanlara
// bırakır. İnsanların giysisi, yüzü ve rengi atama/<sahne>.json'daki 'konuk-mavi | konuk-yesil | konuk-karma' kadrosundan gelir
// (kadro-yaz.mjs yazar); parçaları sahnenin öteki oturanlarıyla ortak çizildiği için çağrı sayısı artmaz. Kadro yoksa hiçbir şey değişmez.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';

const UZAKLIK = { hafif: 0, dengeli: 19, yuksek: 23 }; // m (43°'lik karede), kameradan dilimin ortasına
const ORTA_Z = -5; // dilimin kabaca ortası, kendi uzayında

interface Dilim {
  m: T.Matrix4;
  orta: T.Vector3;
  takim: string;
  geo: T.BufferGeometry;
  kisi: ReturnType<NonNullable<NonNullable<SahneOrnek['kisi']>['yeni']>['konuk']>[] | null;
  acik: boolean;
}
/** Dilim geometrisindeki oturanların yeri (bir kez ölçülür): her kişinin uv.y'si kendi evresidir, aynı evreye düşen iki kişi uzaklıkla ayrılır. */
const yerler = new WeakMap<T.BufferGeometry, [number, number, number][]>();
function kisiYerleri(g: T.BufferGeometry) {
  let L = yerler.get(g);
  if (L) return L;
  const p = g.attributes.position!;
  const u = g.attributes.uv!;
  const G = new Map<number, { x: [number, number]; y: [number, number]; z: [number, number] }[]>();
  for (let i = 0; i < p.count; i++) {
    const k = Math.round(u.getY(i) * 2000);
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    let O = G.get(k);
    if (!O) G.set(k, (O = []));
    let q = O.find((a) => x > a.x[1] - 0.95 && x < a.x[0] + 0.95 && z > a.z[1] - 1 && z < a.z[0] + 1);
    if (!q) O.push((q = { x: [x, x], y: [y, y], z: [z, z] }));
    for (const [a, v] of [[q.x, x], [q.y, y], [q.z, z]] as const) {
      a[0] = Math.min(a[0], v);
      a[1] = Math.max(a[1], v);
    }
  }
  L = [];
  for (const O of G.values())
    for (const q of O) {
      if (q.y[1] - q.y[0] < 0.6) continue;
      const sira = Math.round((q.y[0] - 2.52) / 0.4); // ayağın bastığı basamak
      L.push([(q.x[0] + q.x[1]) / 2, 2.5 + 0.4 * sira, -(1.3 + 0.7 * sira)]);
    }
  yerler.set(g, L);
  return L;
}

export class TribunKisi {
  private L: Dilim[] = [];
  private R: number;
  private onk = new T.Frustum();
  private pm = new T.Matrix4();
  private kure = new T.Sphere(new T.Vector3(), 8);
  constructor(private s: SahneOrnek) {
    this.R = UZAKLIK[s.seviye];
    const y = s.kisi?.yeni;
    if (y && this.R && y.konukVar) y.konuklar = (k) => this.koy(k);
    else this.R = 0;
  }
  /** Dilimi yazar; dönen işlev o dilimi bu karede insanların çizip çizmediğini söyler. */
  ekle(geo: T.BufferGeometry, m: T.Matrix4, ad: string): () => boolean {
    if (!this.R) return () => false;
    const d: Dilim = { m: m.clone(), orta: new T.Vector3(0, 6, ORTA_Z).applyMatrix4(m), takim: /mavi|yesil/.exec(ad)?.[0] ?? 'karma', geo, kisi: null, acik: false };
    this.L.push(d);
    return () => d.acik;
  }
  private koy(k: T.PerspectiveCamera) {
    const b = Math.tan((k.fov * Math.PI) / 360) / 0.4;
    const y = this.s.kisi!.yeni!;
    const S = this.L.map((d) => ({ d, u: d.orta.distanceTo(k.position) * b })).filter(({ d, u }) => (d.acik = u < this.R * (d.acik ? 1.06 : 1)));
    S.sort((a, c) => a.u - c.u);
    this.onk.setFromProjectionMatrix(this.pm.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse));
    for (const { d } of S) {
      this.kure.center.copy(d.orta);
      if (!this.onk.intersectsSphere(this.kure)) continue;
      if (!d.kisi) {
        const v = new T.Vector3();
        const yon = Math.atan2(d.m.elements[8]!, d.m.elements[10]!);
        d.kisi = kisiYerleri(d.geo).map((p) => {
          v.set(...p).applyMatrix4(d.m);
          return y.konuk(d.takim, v.x, v.y, v.z, yon);
        });
      }
      if (!y.konukKoy(d.kisi, k, b)) d.acik = false; // yer kalmadı: dilim blok kalır
    }
  }
  birak() {
    const y = this.s.kisi?.yeni;
    if (y) y.konuklar = null;
    this.L = [];
  }
}
