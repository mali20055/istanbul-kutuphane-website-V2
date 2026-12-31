// Yükselen taht, 949: elçi iki hadımın arasında girer, üç kez yere kapanır. Aslanlar kükrer, altın ağaçta kuşlar öter.
// O yere kapanmışken taht perdesi kapanır, imparator giysi değiştirir, taht tavana doğru yükselir. Sonra iner, elçi çıkar.
// Düzenek kaynakta anlatılmaz (Liutprand, Antapodosis 6.5); vida ve perde temsilîdir.
import * as T from 'three';
import type { GrupDenetim } from '../kalabalik';
import type { OzelKur } from './index';

type Kisi = GrupDenetim['kisiler'][number];
type V3 = [number, number, number];
interface Rig {
  H: number;
  o: V3;
  yon?: number;
  kalca: V3;
  ayak: V3[];
  diz: V3[];
  bas: V3;
  kol: (0 | { omuz: V3; dirsek: V3; el: V3 })[];
}
interface Tur {
  kay: { rig: Rig };
  klipler: Map<string, { bas: number; n: number }>;
  doku: T.DataTexture;
}
const P = 92; // dönem (sn)
const ACILIS = 28; // film, elçi üçüncü kez yere kapanmışken başlar
const BEMA = 1.05;
const YUKSEL = 5.35; // tahtın yükselişi (m)
const KAPI = 12.7;
const YER = -5.3; // elçinin durduğu yer (z)
const AGAC: V3 = [2.95, 0, -6.35];
/** Kuşların dallardaki yeri ve yönü (ağacın sıfırına göre; modeller/magnaura/kuslar.json) */
const KUSLAR: readonly (readonly [number, number, number, number])[] = [
  [0.959, 2.575, -0.071, 74],
  [0.65, 2.51, -0.03, 120],
  [0.875, 2.336, -0.392, 172],
  [0.987, 2.767, 0.016, 105],
  [0.261, 2.994, -0.904, 110],
  [-0.211, 2.545, -0.837, -193],
  [0.359, 2.672, -0.784, 116],
  [0.075, 2.802, -0.627, 51],
  [-0.73, 2.557, -0.289, -153],
  [-0.486, 2.698, -0.442, 61],
  [-0.59, 2.722, -0.521, 35],
  [-0.291, 2.442, -0.57, 116],
  [-0.973, 2.524, 0.099, -101],
  [-0.798, 2.433, 0.141, -5],
  [-0.658, 2.745, -0.205, -184],
  [-0.732, 2.478, -0.103, -152],
  [-0.33, 2.851, 0.97, 78],
  [-0.875, 2.683, 0.992, -2],
  [-0.395, 2.493, 1.09, 3],
  [-0.489, 2.292, 0.709, -59],
  [0.789, 2.51, 0.144, 102],
  [0.909, 2.715, 0.62, 15],
  [0.566, 2.568, 0.735, 75],
  [0.544, 3.018, 0.523, -102],
  [0.052, 3.547, 0.541, -31],
  [-0.225, 3.404, 0.518, 21],
  [-0.282, 3.505, 0.321, -48],
  [0.19, 3.419, 0.129, 118],
];
/** Ağız ve kuyruk menteşeleri, aslanın kendi ekseninde (modeller/magnaura/aslan.py) */
const CENE: V3 = [0.17, 1.7, 1.36];
const KUYRUK: V3 = [0, 1.47, -1.15];
const ASLAN = [
  { x: -3.5, y: 0.8, z: -8.5, r: (9 * Math.PI) / 180, s: 0.62 },
  { x: 3.5, y: 0.8, z: -8.5, r: (-14 * Math.PI) / 180, s: 0.62 },
] as const;

const { sin, cos, min, max, abs, hypot, acos, PI } = Math;
const yum = (a: number, b: number, t: number) => {
  const u = min(1, max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const ara = (a: number, b: number, t: number) => a + (b - a) * t;

// ---- kemik matrisleri (boy 1'e indirilmiş iskelet uzayı; pozlar.js ile aynı düzen) ----
const KEMIK = 13;
const gm = new T.Matrix4();
const ge = new T.Euler();
const gq = new T.Quaternion();
const ga = new T.Vector3();
const gb = new T.Vector3();
function eklem(cik: T.Matrix4, ust: T.Matrix4 | null, p: V3, rx: number, ry: number, rz: number, kay: V3 = [0, 0, 0]) {
  gm.makeRotationFromEuler(ge.set(rx, ry, rz, 'YXZ'));
  cik.makeTranslation(p[0] + kay[0], p[1] + kay[1], p[2] + kay[2]).multiply(gm).multiply(gm.makeTranslation(-p[0], -p[1], -p[2]));
  if (ust) cik.premultiply(ust);
}
/** a→b doğrultusunu A→B doğrultusuna çevirir, a'yı A'ya koyar. */
function yonelt(cik: T.Matrix4, a: V3, b: V3, A: V3, B: V3) {
  ga.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  gb.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize();
  cik.makeRotationFromQuaternion(gq.setFromUnitVectors(ga, gb));
  cik.multiply(gm.makeTranslation(-a[0], -a[1], -a[2])).premultiply(gm.makeTranslation(A[0], A[1], A[2]));
}
const nokta = (m: T.Matrix4, p: V3): V3 => ga.set(p[0], p[1], p[2]).applyMatrix4(m).toArray() as V3;
const uzak = (a: V3, b: V3) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** İki parçalı uzuv: kök, uç ve bükülme yönü verilir, ortadaki eklemi bulur. Uç yetişmiyorsa geri çekilir. */
function buk(kok: V3, uc: V3, l1: number, l2: number, yon: V3): { orta: V3; uc: V3 } {
  const L = uzak(kok, uc) || 1e-6;
  const d = min(L, (l1 + l2) * 0.998);
  const u: V3 = [(uc[0] - kok[0]) / L, (uc[1] - kok[1]) / L, (uc[2] - kok[2]) / L];
  const ic = yon[0] * u[0] + yon[1] * u[1] + yon[2] * u[2];
  const n: V3 = [yon[0] - ic * u[0], yon[1] - ic * u[1], yon[2] - ic * u[2]];
  const nl = hypot(n[0], n[1], n[2]) || 1;
  const k = acos(min(1, max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const e = (i: 0 | 1 | 2) => kok[i] + u[i] * l1 * cos(k) + (n[i] / nl) * l1 * sin(k);
  return { orta: [e(0), e(1), e(2)], uc: [kok[0] + u[0] * d, kok[1] + u[1] * d, kok[2] + u[2] * d] };
}
interface Durus {
  /** kalçanın alçalması ve öne kayması */ al: number;
  one: number;
  /** leğen ve gövde eğimi, baş eğimi */ legen: number;
  govde: number;
  bas: number;
  /** topuğun kalkması (rad) */ topuk: number;
  /** ayak bileğinin öne kayması (oturan için) */ ayak: number;
  /** eller: 0 yanda, 1 göğüste, 2 yerde ileride */ el: number;
}
function durusYaz(r: Rig, d: Durus, B: T.Matrix4[]) {
  const K = r.kalca;
  eklem(B[0]!, null, K, d.legen, 0, 0, [0, -d.al, d.one]);
  eklem(B[1]!, B[0]!, [K[0], 0.58, K[2]], d.govde, 0, 0);
  eklem(B[2]!, B[1]!, r.bas, d.bas, 0, 0);
  for (const k of [0, 1] as const) {
    const s = k ? 1 : -1;
    const kal: V3 = [K[0] + s * 0.05, 0.5, K[2]];
    const diz = r.diz[k]!;
    const bil = r.ayak[k]!;
    const b = 3 + 3 * k;
    const hedef: V3 = [bil[0], 0.055 * cos(d.topuk) + 0.085 * sin(d.topuk), bil[2] + d.ayak];
    const q = buk(nokta(B[0]!, kal), hedef, uzak(kal, diz), uzak(diz, bil), [s * 0.12, 0, 1]);
    yonelt(B[b]!, kal, diz, nokta(B[0]!, kal), q.orta);
    yonelt(B[b + 1]!, diz, bil, q.orta, q.uc);
    eklem(B[b + 2]!, null, bil, d.topuk, 0, 0, [q.uc[0] - bil[0], q.uc[1] - bil[1], q.uc[2] - bil[2]]);
    const a = r.kol[k];
    const c = 9 + 2 * k;
    if (!a) {
      B[c]!.copy(B[1]!);
      B[c + 1]!.copy(B[1]!);
      continue;
    }
    const S = nokta(B[1]!, a.omuz);
    const yan: V3 = [a.omuz[0] + s * 0.05, S[1] - 0.345, S[2] + 0.03];
    const gogus: V3 = [K[0] + s * 0.03, S[1] - 0.1, S[2] + 0.17];
    const yerde: V3 = [K[0] + s * 0.1, 0.035, S[2] + 0.27];
    const e1 = min(1, d.el);
    const e2 = max(0, d.el - 1);
    const w: V3 = [0, 1, 2].map((i) => ara(ara(yan[i]!, gogus[i]!, e1), yerde[i]!, e2)) as V3;
    const q2 = buk(S, w, uzak(a.omuz, a.dirsek), uzak(a.dirsek, a.el), [s * 0.7, e2 > 0.5 ? 0.35 : -0.6, -0.35]);
    yonelt(B[c]!, a.omuz, a.dirsek, S, q2.orta);
    yonelt(B[c + 1]!, a.dirsek, a.el, q2.orta, q2.uc);
  }
}
/** Bir hareketin satırlarını kendi duruşlarımızla yeniden yazar. */
function klipYaz(t: Tur, ad: string, durus: (u: number) => Durus) {
  const k = t.klipler.get(ad);
  if (!k) return;
  const r = t.kay.rig;
  const B = Array.from({ length: KEMIK }, () => new T.Matrix4());
  const geri = new T.Matrix4().makeRotationY(((r.yon ?? 0) * PI) / 180).premultiply(new T.Matrix4().makeScale(r.H, r.H, r.H)).premultiply(new T.Matrix4().makeTranslation(...r.o));
  const ileri = geri.clone().invert();
  const m = new T.Matrix4();
  const veri = t.doku.image.data as unknown as Uint16Array;
  for (let i = 0; i <= k.n; i++) {
    durusYaz(r, durus(i / k.n), B);
    for (let b = 0; b < KEMIK; b++) {
      const e = m.copy(geri).multiply(B[b]!).multiply(ileri).elements;
      const o = ((k.bas + i) * KEMIK + b) * 12;
      for (let s = 0; s < 3; s++) for (let c = 0; c < 4; c++) veri[o + s * 4 + c] = T.DataUtils.toHalfFloat(e[c * 4 + s]!);
    }
  }
  t.doku.needsUpdate = true;
}
/** 0 ayakta, 0,5 diz üstünde, 1 alnı yerde */
const secde = (u: number): Durus => {
  const d = yum(0, 0.5, u);
  const e = yum(0.5, 1, u);
  const orta = sin(PI * min(1, u * 2));
  return { al: ara(0.006, 0.232, d) + 0.055 * e, one: ara(0, 0.2, d) - 0.1 * e, legen: 0.1 * orta + 0.62 * e, govde: 0.16 * orta + 1.33 * e, bas: 0.12 * d + 0.24 * e, topuk: 1.2 * d, ayak: 0, el: min(1, d * 1.2) + e };
};
/** Diz üstünde: başı önünden yukarı kalkar, eller iner. */
const yukariBak = (u: number): Durus => ({ al: 0.238, one: 0.2, legen: 0.02, govde: -0.1 * u, bas: 0.12 - 0.62 * u, topuk: 1.2, ayak: 0, el: 1 - 0.55 * u });
/** Tahtta oturan: dizler önde, nefes alır. */
const oturan = (u: number): Durus => ({ al: 0.185, one: 0, legen: -0.03, govde: -0.05 + 0.012 * sin(4 * PI * u), bas: 0.1 + 0.03 * sin(2 * PI * u), topuk: 0, ayak: 0.235, el: 0 });

const kur: OzelKur = (s) => {
  const parca = (ad: string) => (s.hareketli.get(ad) ?? []) as { kok: T.Object3D }[];
  const grup = (ad: string): Kisi[] => s.kisi?.gruplar.get(ad)?.kisiler ?? [];
  const turler = (s.kisi as unknown as { turler: Tur[] } | null)?.turler;
  const taht = parca('taht')[0]?.kok;
  const sol = parca('perde-sol')[0]?.kok;
  const sag = parca('perde-sag')[0]?.kok;
  const kuyruk = parca('kuyruk');
  const cene = parca('cene');
  const elci = grup('elci')[0];
  const hadim = grup('hadim');
  const imp = grup('imparator')[0];
  const imp2 = grup('imparator-2')[0];
  const logo = grup('logothetes')[0];
  if (turler) {
    const te = elci && turler[elci.kaynak];
    const ti = imp && turler[imp.kaynak];
    if (te) {
      klipYaz(te, 'dus', secde);
      klipYaz(te, 'egil', yukariBak);
    }
    if (ti) klipYaz(ti, 'tut', oturan);
  }
  const satir = (q: Kisi, ad: string, u: number) => {
    const k = turler![q.kaynak]!.klipler.get(ad)!;
    if (q.yap !== 'dua') {
      q.klip2 = [q.klip[0], q.klip[1], q.klip[2], q.klip[3]];
      q.yap = 'dua';
      q.kar = 0;
      q.karHiz = 3;
    }
    q.klip[0] = k.bas + k.n * min(0.999, max(0, u));
    q.klip[1] = q.klip[2] = q.klip[3] = 0;
  };
  const olc = [elci, ...hadim].filter(Boolean) as Kisi[];
  for (const q of olc) q.olcek = 1;
  for (const q of [imp, imp2]) if (q) { q.x = 0; q.z = -11.8; q.r = q.hr = 0; q.olcek = 1.1; q.aks = 'tac'; }
  // Kapalı örtünün altında yüz ve altın işleme seçilsin
  if (imp) imp.ton = [2.5, 2.2, 1.6];
  if (imp2) imp2.ton = [2.2, 0.74, 1.15];

  // ---- kuşlar: gövde ve iki kanat, tek çizimde çoğaltılır ----
  const yeni: T.InstancedMesh[] = [];
  const cogalt = (ad: string, n: number) => {
    const L: T.InstancedMesh[] = [];
    for (const h of parca(ad)) {
      h.kok.visible = false;
      h.kok.traverse((o) => {
        if (!(o instanceof T.Mesh)) return;
        const m = new T.InstancedMesh(o.geometry as T.BufferGeometry, o.material as T.Material, n);
        m.frustumCulled = false;
        m.castShadow = false;
        m.receiveShadow = true;
        s.kok.add(m);
        L.push(m);
        yeni.push(m);
      });
    }
    return L;
  };
  const govdeler = cogalt('kus', KUSLAR.length);
  const kanatlar = cogalt('kanat', KUSLAR.length * 2);
  const M0 = new T.Matrix4();
  const M1 = new T.Matrix4();
  const M2 = new T.Matrix4();
  const kus = (t: number, ses: number) => {
    for (let i = 0; i < KUSLAR.length; i++) {
      const [x, y, z, r] = KUSLAR[i]!;
      const f = (t * (0.11 + 0.03 * (i % 4)) + i * 0.37) % 1;
      const ot = f < 0.42 ? sin(f * 75) * sin((f / 0.42) * PI) * ses : 0; // ötüş: gövde titrer
      const don = 0.5 * (yum(0.5, 0.54, f) - yum(0.72, 0.76, f)) * (i % 2 ? 1 : -1);
      const kn = f > 0.8 && f < 0.94 ? abs(sin((f - 0.8) * 90)) * ses : 0;
      M0.makeRotationFromEuler(ge.set(-0.1 * abs(ot) - 0.12 * ses * yum(0, 0.05, f) * (1 - yum(0.38, 0.44, f)), (r * PI) / 180 + don, 0, 'YXZ'));
      M0.scale(gb.setScalar(1.45));
      M0.setPosition(AGAC[0] + x, AGAC[1] + y + 0.012, AGAC[2] + z);
      for (const g of govdeler) g.setMatrixAt(i, M0);
      for (let k = 0; k < 2; k++) {
        const y2 = k ? 1 : -1;
        M1.makeRotationFromEuler(ge.set(0.1, 0, y2 * (-1.12 + 1.35 * kn), 'YXZ'));
        if (k === 0) M1.multiply(M2.makeRotationY(PI)); // ayna yerine çevirme: aynalı örnekte yüzler ters aydınlanır
        M1.setPosition(y2 * 0.05, 0.155, -0.005);
        M2.multiplyMatrices(M0, M1);
        for (const g of kanatlar) g.setMatrixAt(i * 2 + k, M2);
      }
    }
    for (const g of yeni) g.instanceMatrix.needsUpdate = true;
  };

  // ---- aslanlar ----
  const tak = (o: T.Object3D, a: (typeof ASLAN)[number], p: V3, rx: number, ry: number, b = 1) => {
    const c = cos(a.r);
    const n = sin(a.r);
    o.position.set(a.x + (p[0] * c + p[2] * n) * a.s, a.y + p[1] * a.s, a.z + (p[2] * c - p[0] * n) * a.s);
    o.rotation.set(rx, a.r + ry, 0, 'YXZ');
    o.scale.setScalar(a.s * b);
  };
  const aslan = (t: number, guc: number) => {
    for (let i = 0; i < 2; i++) {
      const a = ASLAN[i]!;
      const u = (t * 0.78 + i * 0.43) % 1;
      const kal = u < 0.62 ? yum(0, 0.62, u) : 1 - yum(0.62, 0.74, u); // yavaş kalkar, hızla vurur
      const c = cene[i]?.kok;
      const k = kuyruk[i]?.kok;
      const ac = guc * (0.3 + 0.1 * sin(t * 2.3 + i * 2)) + guc * 0.035 * sin(t * 31 + i);
      if (c) tak(c, a, CENE, max(0, ac), 0);
      if (k) tak(k, a, KUYRUK, ara(0.02, -0.42 + 1.05 * kal, 0.15 + 0.85 * guc), 0.1 * sin(t * 1.7 + i), 1.24);
    }
  };

  // ---- olay ----
  let bas = 0; // sahne saatinin olay saatine kayması
  let son = -1;
  let tn = 0;
  let evre = -1;
  const git = (q: Kisi, x: number, z: number, hr: number, yuru: boolean) => {
    q.x = x;
    q.z = z;
    q.hr = hr;
    if (son < 0) q.r = hr;
    s.kisi!.hareket(q, yuru ? 'yuru' : 'dur', 0.35);
  };
  const olay = (t: number) => {
    // taht ve perde
    const y = YUKSEL * (yum(28.3, 37.4, t) - yum(57.6, 66.4, t));
    const kapali = yum(26.6, 27.8, t) - yum(29.4, 31, t) + yum(55.6, 56.9, t) - yum(58.6, 60.2, t);
    const yeniGiysi = t > 28.2 && t < 57.2;
    const titre = (t > 28.3 && t < 37.4) || (t > 57.6 && t < 66.4) ? 0.004 * sin(t * 41) : 0;
    if (taht) {
      taht.position.y = BEMA + y + titre;
      taht.rotation.y = 0;
    }
    const en = ara(0.17, 1, kapali);
    for (const p of [sol, sag])
      if (p) {
        p.position.y = BEMA + 0.27 + y + titre;
        p.scale.x = en;
      }
    if (imp && imp2) {
      imp.gor = !yeniGiysi;
      imp2.gor = yeniGiysi;
      imp.y = imp2.y = BEMA + 0.51 + y + titre;
    }
    // elçi ve iki hadım
    if (elci) {
      const gir = min(1, t / 15);
      const cik = max(0, (t - 68.5) / 15.5);
      const z = t < 40 ? ara(KAPI, YER, gir) : ara(YER, KAPI, min(1, cik));
      const yuruyor = t < 15 || (t > 68.5 && cik < 1);
      const yon = t < 67.6 ? PI : 0;
      // üç secde
      const s1 = 0.999 * (yum(15.8, 17.4, t) - yum(18.2, 19.6, t));
      const s2 = 0.999 * (yum(20.8, 22.2, t) - yum(23, 24.3, t));
      const s3 = yum(25.2, 27, t);
      const q = t < 20.5 ? s1 : t < 25 ? s2 : t < 48 ? s3 - 0.5 * yum(39, 40.6, t) : 0.5 + 0.5 * (yum(54, 55.4, t) - yum(63.5, 65, t)) - 0.5 * yum(65.4, 67, t);
      const bak = yum(40.7, 42, t) - yum(52.6, 53.8, t);
      elci.gor = t < 84;
      elci.y = -0.1 * max(bak, yum(0.05, 0.5, q)); // dizler ve kumaş döşemeye otursun
      if (yuruyor) git(elci, 0, z, yon, true);
      else {
        elci.x = 0;
        elci.z = z;
        elci.hr = yon;
        if (son < 0) elci.r = yon;
        if (!turler) git(elci, 0, z, yon, false);
        else if (bak > 0.002) satir(elci, 'egil', bak);
        else if (q > 0.002) satir(elci, 'dus', q);
        else s.kisi!.hareket(elci, 'dur', 0.4);
      }
      hadim.forEach((h, i) => {
        const yan = i ? 0.62 : -0.62;
        const ac = yum(14, 15.6, t) - yum(67, 68.4, t); // elçi yere kapanınca iki yana açılırlar
        h.gor = elci.gor;
        const hx = yan * (1 + 0.95 * ac);
        const hz = z + (t < 40 ? 0.18 : -0.18) + (t < 67 ? 0.55 * ac : 0);
        const ey = 0.9 * (yum(16, 17.6, t) - yum(66, 67.4, t));
        if (yuruyor || ey < 0.01 || !turler) git(h, hx, hz, yon + (yuruyor ? 0 : i ? 0.12 : -0.12), yuruyor);
        else {
          h.x = hx;
          h.z = hz;
          h.hr = yon + (i ? 0.25 : -0.25);
          if (son < 0) h.r = h.hr;
          satir(h, 'egil', 0.08 + 0.13 * ey);
        }
      });
    }
    // Logothetes imparatorun sorularını iletir
    const konus = t > 43 && t < 53;
    if (logo && s.kisi) s.kisi.hareket(logo, konus ? 'is' : 'dur', 0.6);
    const kukre = 0.95 * (yum(2.5, 4, t) - yum(13.5, 15.5, t)) + yum(24.5, 26, t) - yum(41, 43, t) + 0.7 * (yum(68, 70, t) - yum(78, 81, t));
    aslan(t, kukre);
    kus(t, max(0.35, kukre));
    const e = t < 2.5 ? 0 : t < 24.5 ? 1 : t < 28.3 ? 2 : t < 57.6 ? 3 : t < 68 ? 4 : 5;
    if (e !== evre) {
      if (evre >= 0 && son >= 0 && e > 0) s.ses?.patla(e === 3 || e === 4 ? 0.16 : 0.24);
      evre = e;
    }
  };
  return {
    an() {
      bas = -1;
    },
    kare(_dt, t) {
      if (bas === -1) {
        bas = ACILIS - t;
        son = -1;
      }
      tn = (((t + bas) % P) + P) % P;
      if (tn < son) son = -1;
      olay(tn);
      son = tn;
    },
    birak() {
      for (const m of yeni) m.dispose();
    },
  };
};
export default kur;
