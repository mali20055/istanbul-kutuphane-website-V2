// Eller aleti kavrar: parmaklar sapın çevresine kapanır, kol sapın durduğu yere uzanır (iki parçalı kol çözümü).
// Pozlar ölçüsü boya bölünmüş uzaydadır (rig); sahne kurulurken bir kez hesaplanır, karede ek yük getirmez.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import type { Rig, V3, Yap } from '../tipler';
import { BONES, poz, yerinde } from '../pozlar';
import { satirYaz } from '../kopru';
import type { Kafes } from '../insan';

interface Cizim {
  mesh: T.InstancedMesh[];
}
export interface Tur {
  kay: { k: string; rig: Rig };
  klipler: Map<Yap, { bas: number; n: number }>;
  doku: T.DataTexture;
  satir: number;
  bir: Record<string, { value: unknown }>;
  k2?: Kafes;
  ciz: Cizim[];
  aks: Map<string, Cizim>;
}
/** Bir elin kavrama yeri: sapın geçtiği nokta (g), sapın ekseni (a), parmak ucuna giden yön (f), elin dışı (d). */
export interface El {
  k: 0 | 1;
  g: T.Vector3;
  a: T.Vector3;
  f: T.Vector3;
  d: T.Vector3;
  omuz: T.Vector3;
  dirsek: T.Vector3;
}
const v3 = (p: V3) => new T.Vector3(p[0], p[1], p[2]);
const yumusak = T.MathUtils.smoothstep;

/** Sahnedeki figür türleri; `Kisi.kaynak` bu dizinin sırasıdır. */
export const turler = (s: SahneOrnek): Tur[] => (s.kisi as unknown as { turler: Tur[] } | null)?.turler ?? [];

/** Eli `r` (m) yarıçaplı sapın çevresine kapatır. Kol serbest değilse null. */
export function kavra(t: Tur, k: 0 | 1, r: number): El | null {
  const R = t.kay.rig;
  const K = R.kol?.[k];
  if (!K) return null;
  if (t.k2) {
    // Yeni figürün eli parmaklıdır: kapanma el duruşundan gelir, burada yalnız tutuş çerçevesi verilir
    const q = t.k2.tutus[k];
    return { k, g: q.o.clone().divideScalar(R.H), a: q.sap.clone(), f: q.ileri.clone(), d: q.avuc.clone().negate(), omuz: v3(K.omuz), dirsek: v3(K.dirsek) };
  }
  const el = v3(K.el);
  const dirsek = v3(K.dirsek);
  const f = el.clone().sub(dirsek).normalize();
  const a = new T.Vector3(0, 0, 1).addScaledVector(f, -f.z).normalize();
  const d = new T.Vector3().crossVectors(a, f).normalize();
  if (d.x * (k ? 1 : -1) < 0) d.negate();
  const ry = r / R.H;
  const kemik = 10 + 2 * k;
  const p = new T.Vector3();
  const n = new T.Vector3();
  const q0 = yerinde(R, [0, 0, 0]);
  /** Elin bütün köşeleri (boya bölünmüş). */
  const gez = (di: number, fn: (i: number, g: T.BufferGeometry) => void) => {
    for (const m of t.ciz[di]!.mesh) {
      const g = m.geometry;
      const B = g.getAttribute('_kemik')!;
      const W = g.getAttribute('_agirlik')!;
      const P = g.getAttribute('position')!;
      const N = g.getAttribute('normal')!;
      for (let i = 0; i < P.count; i++) {
        if (B.getX(i) !== kemik || W.getX(i) < 0.5) continue;
        p.fromBufferAttribute(P, i).sub(q0).divideScalar(R.H).sub(el);
        n.fromBufferAttribute(N, i);
        if (p.dot(f) > -0.03) fn(i, g);
      }
    }
  };
  // Avuç içi: elin dış yarısında içe bakan yüzler
  const ic: number[] = [];
  gez(0, () => {
    if (Math.abs(p.dot(f)) < 0.018 && n.dot(d) < -0.45 && p.dot(d) > -0.006) ic.push(p.dot(d));
  });
  ic.sort((x, y) => x - y);
  const avuc = ic.length > 2 ? ic[ic.length >> 1]! : 0.006;
  const g = el.clone().addScaledVector(d, Math.min(0.012, avuc) - ry);
  const kay = g.clone().sub(el);
  t.ciz.forEach((_, di) => {
    const yeni = new Map<T.BufferGeometry, { P: Float32Array; N: Float32Array }>();
    gez(di, (i, geo) => {
      let y = yeni.get(geo);
      if (!y) {
        const kop = (ad: string) => {
          const A = geo.getAttribute(ad)!;
          const F = new Float32Array(A.count * 3);
          for (let j = 0; j < A.count; j++) F.set([A.getX(j), A.getY(j), A.getZ(j)], j * 3);
          return F;
        };
        y = { P: kop('position'), N: kop('normal') };
        yeni.set(geo, y);
      }
      p.sub(kay);
      const u = p.dot(d);
      const w = p.dot(f);
      const z = p.dot(a);
      const aci = Math.atan2(w, u); // 0 avuç yanı, 90° parmak ucu yönü
      if (w <= 0 || aci > 2.35) return;
      const ro = Math.hypot(u, w);
      const e = yumusak(aci, 0.15, 1.05);
      const nr = (n.dot(d) * u + n.dot(f) * w) / (ro || 1);
      const aci2 = aci * (1 + 0.72 * e);
      const ro2 = T.MathUtils.lerp(Math.max(ro, ry), ry + 0.0008 + 0.0052 * (1 + nr), e);
      p.set(0, 0, 0)
        .addScaledVector(d, ro2 * Math.cos(aci2))
        .addScaledVector(f, ro2 * Math.sin(aci2))
        .addScaledVector(a, z)
        .add(g)
        .multiplyScalar(R.H)
        .add(q0);
      y.P.set([p.x, p.y, p.z], i * 3);
      // Yüz yönü aynı açı kadar döner
      const nu = n.dot(d);
      const nw = n.dot(f);
      const na = n.dot(a);
      const c = Math.cos(aci2 - aci);
      const s = Math.sin(aci2 - aci);
      n.set(0, 0, 0)
        .addScaledVector(d, nu * c - nw * s)
        .addScaledVector(f, nu * s + nw * c)
        .addScaledVector(a, na)
        .normalize();
      y.N.set([n.x, n.y, n.z], i * 3);
    });
    for (const [geo, y] of yeni) {
      geo.setAttribute('position', new T.BufferAttribute(y.P, 3));
      geo.setAttribute('normal', new T.BufferAttribute(y.N, 3));
    }
  });
  return { k, g, a, f, d, omuz: v3(K.omuz), dirsek };
}

/** Aletin sapını avuca oturtur. `yer`: sapın tutulan noktası (alet ölçüsünde, m), `ters`: aletin başı −y ucunda. */
export function aletTut(t: Tur, ad: string, e: El, yer: number, ters = false) {
  const R = t.kay.rig;
  const K = R.kol[e.k];
  if (!K) return;
  if (t.k2) {
    // Alet zaten yumruğun içinde: sap boyunca tutulan noktaya kaydır, gerekirse baş aşağı çevir
    const c = t.k2.tutus[e.k];
    const M = new T.Matrix4().makeTranslation(c.o.x, c.o.y, c.o.z);
    if (ters) M.multiply(new T.Matrix4().makeRotationAxis(c.ileri, Math.PI));
    M.multiply(new T.Matrix4().makeTranslation(-c.o.x - c.sap.x * yer, -c.o.y - c.sap.y * yer, -c.o.z - c.sap.z * yer));
    for (const m of t.aks.get(ad)?.mesh ?? []) m.geometry.applyMatrix4(M);
    return;
  }
  const eski = yerinde(R, K.el);
  const g = yerinde(R, [e.g.x, e.g.y, e.g.z]);
  const y = e.a.clone().multiplyScalar(ters ? -1 : 1);
  const z = new T.Vector3().crossVectors(e.f, y);
  const M = new T.Matrix4()
    .makeBasis(e.f, y, z)
    .setPosition(g)
    .multiply(new T.Matrix4().makeTranslation(-eski.x, -eski.y - yer, -eski.z));
  for (const m of t.aks.get(ad)?.mesh ?? []) m.geometry.applyMatrix4(M);
}

const S = new T.Vector3();
const E = new T.Vector3();
const u = new T.Vector3();
const va = new T.Vector3();
const vb = new T.Vector3();
const qs = new T.Quaternion();
const qu = new T.Quaternion();
const ql = new T.Quaternion();
const m4 = new T.Matrix4();
const kur = (B: T.Matrix4, q: T.Quaternion, bas: T.Vector3, son: T.Vector3) => B.makeRotationFromQuaternion(q).multiply(m4.makeTranslation(-bas.x, -bas.y, -bas.z)).premultiply(m4.makeTranslation(son.x, son.y, son.z));

/** Eli P noktasına götürür, sapı D doğrultusuna yatırır. `dirsek`: dirseğin çekildiği yön. Sapın gerçek doğrultusunu döndürür. */
export function uzan(B: T.Matrix4[], e: El, P: T.Vector3, D: T.Vector3, dirsek: T.Vector3, serbest = 0): T.Vector3 {
  const l1 = e.omuz.distanceTo(e.dirsek);
  const l2 = e.dirsek.distanceTo(e.g);
  S.copy(e.omuz).applyMatrix4(B[1]!);
  qs.setFromRotationMatrix(B[1]!);
  u.copy(P).sub(S);
  const uz = Math.min(u.length(), (l1 + l2) * 0.998);
  u.normalize();
  const c = T.MathUtils.clamp((l1 * l1 + uz * uz - l2 * l2) / (2 * l1 * uz), -1, 1);
  const n = dirsek.clone().addScaledVector(u, -dirsek.dot(u)).normalize();
  const yan = new T.Vector3().crossVectors(u, n);
  // Dirsek, sap avuca dik gelsin diye verilen yönün iki yanına biraz açılabilir
  let en = Infinity;
  const secim = new T.Vector3();
  const N = serbest > 0 ? 24 : 0;
  for (let i = -N; i <= N; i++) {
    const w = N ? (i / N) * serbest : 0;
    va.copy(n).multiplyScalar(Math.cos(w)).addScaledVector(yan, Math.sin(w));
    E.copy(S).addScaledVector(u, l1 * c).addScaledVector(va, l1 * Math.sqrt(1 - c * c));
    vb.copy(S).addScaledVector(u, uz).sub(E).normalize();
    const bedel = Math.abs(vb.dot(D)) + 0.12 * w * w;
    if (bedel < en) {
      en = bedel;
      secim.copy(E);
    }
  }
  E.copy(secim);
  // Üst kol
  va.copy(e.dirsek).sub(e.omuz).normalize().applyQuaternion(qs);
  vb.copy(E).sub(S).normalize();
  qu.setFromUnitVectors(va, vb).multiply(qs);
  kur(B[9 + 2 * e.k]!, qu, e.omuz, S);
  // Ön kol: önce doğrultu, sonra bilekten burulma
  va.copy(e.g).sub(e.dirsek).normalize().applyQuaternion(qu);
  vb.copy(S).addScaledVector(u, uz).sub(E).normalize();
  ql.setFromUnitVectors(va, vb).multiply(qu);
  va.copy(e.a).applyQuaternion(ql).addScaledVector(vb, -va.dot(vb)).normalize();
  const h = D.clone().addScaledVector(vb, -D.dot(vb)).normalize();
  const bur = T.MathUtils.clamp(Math.atan2(new T.Vector3().crossVectors(va, h).dot(vb), va.dot(h)), -1.7, 1.7);
  ql.premultiply(qu.setFromAxisAngle(vb, bur));
  kur(B[10 + 2 * e.k]!, ql, e.dirsek, E);
  return e.a.clone().applyQuaternion(ql);
}

/** Bir hareketin satırlarını yeni pozla yazar: `fn(an, B)` kemik matrislerini doldurur. */
export function hareketYaz(t: Tur, yap: Yap, fn: (an: number, B: T.Matrix4[]) => void) {
  const q = t.klipler.get(yap);
  if (!q) return;
  const B = Array.from({ length: BONES }, () => new T.Matrix4());
  for (let i = 0; i <= q.n; i++) {
    fn((i % q.n) / q.n, B);
    satirYaz(t, q.bas + i, B);
  }
}
export { poz };
