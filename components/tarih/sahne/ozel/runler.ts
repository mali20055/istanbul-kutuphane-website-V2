// Run yazısı: Halfdan adının son harfini (ᚿ) bıçağın ucuyla kazır, eğilip tozunu üfler; arkadaşı korkuluğa dayanmış, aşağıdaki ayini izler.
// İki figürün duruşu her karede burada hesaplanır (gövde, baş ve kollar; eller hedefe yetişir) ve kendi hareket dokularına yazılır.
import * as T from 'three';
import { BONES, poz } from '../pozlar';
import { satirYaz, elKoy, type TurK } from '../kopru';
import { NO } from '../insan';
import type { GrupDenetim } from '../kalabalik';
import type { Rig, V3 } from '../tipler';
import type { OzelKur } from './index';

type Kisi = GrupDenetim['kisiler'][number];
interface Tur {
  kay: { rig: Rig };
  klipler: Map<string, { bas: number; n: number }>;
  ciz: { mesh: T.InstancedMesh[] }[];
  doku: T.DataTexture;
  bir: Record<string, { value: unknown }>;
}
const GALERI = 12.302;
const UST = 13.52; // korkuluğun üstü
const KENAR = 16.248; // galeriye bakan kenarı
// Son harf (modeller/runler/build.py ile aynı sayılar): u okuyana göre sağa (sahnede −z), v kenardan nefe doğru (−x)
const V0 = 0.04;
const HB = 0.058;
const U = -0.415 + 0.0405 * 5;
const GOVDE = [U, V0 + HB - 0.002, U, V0 - 0.002] as const; // yukarıdan aşağıya
const DAL = [U, V0 + HB * 0.58, U + 0.0135, V0 + HB * 0.32] as const;
const T1 = 20; // gövde biter
const T2 = 29; // dal biter
const T3 = 36; // tozunu üfler, yazıya bakar; sonra çizgilerin üstünden ağır ağır geçer

const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const M4 = () => new T.Matrix4();
const tut = M4();
const E = new T.Euler();
const Q = new T.Quaternion();
const va = new T.Vector3();
const vb = new T.Vector3();
/** rest noktasında dönen, üst kemiği izleyen kemik */
const eklem = (o: T.Matrix4, ust: T.Matrix4, r: V3, rx: number, ry: number, rz: number) =>
  o
    .makeTranslation(r[0], r[1], r[2])
    .multiply(tut.makeRotationFromEuler(E.set(rx, ry, rz, 'YXZ')))
    .multiply(tut.makeTranslation(-r[0], -r[1], -r[2]))
    .premultiply(ust);
/** a→b kemiğini A→B'ye oturtur */
const uzat = (o: T.Matrix4, a: V3, b: V3, A: T.Vector3, B: T.Vector3) => {
  Q.setFromUnitVectors(va.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), vb.copy(B).sub(A).normalize());
  return o
    .makeRotationFromQuaternion(Q)
    .multiply(tut.makeTranslation(-a[0], -a[1], -a[2]))
    .premultiply(tut.makeTranslation(A.x, A.y, A.z));
};
/** Kemiği kendi ekseninde çevirir */
const cevir = (o: T.Matrix4, a: V3, b: V3, aci: number) => {
  if (!aci) return;
  va.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  o.multiply(tut.makeTranslation(...a)).multiply(tut.makeRotationAxis(va, aci)).multiply(tut.makeTranslation(-a[0], -a[1], -a[2]));
};
const uzak = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Elin kavradığı sap: figürün duruş uzayında bileğe göre ekseni (metre). Eksen serçe parmaktan başparmağa (+z) gider. */
const SAP_X = 0.023;
const SAP_Y = 0.04;
const TUTUS = 0.158; // bıçağın ucundan yumruğun ortasına
/** Açık duran sağ elin parmaklarını sapın çevresine kapatır, başparmağı üstlerine getirir. Ağ bu kişiye özel kopyalanır. */
const yumruk = (t: Tur) => {
  if ((t as unknown as TurK).k2) return;
  const r = t.kay.rig;
  const a = r.kol[0];
  if (!a) return;
  const ara = (y: number, L: readonly (readonly [number, number])[]) => {
    for (let i = 1; i < L.length; i++) if (y >= L[i]![0]) return L[i]![1] + ((L[i - 1]![1] - L[i]![1]) * (Math.min(y, L[i - 1]![0]) - L[i]![0])) / (L[i - 1]![0] - L[i]![0]);
    return L.at(-1)![1];
  };
  // Parmağın orta çizgisi ve sapa uzaklığı, bilekten parmak ucuna (mm)
  const ORTA = [[40, -11], [0, -6], [-20, 4], [-50, 9]] as const;
  const UZAK = [[40, 34], [0, 27], [-50, 21]] as const;
  const ACI: number[] = [0];
  for (let s = 1; s <= 95; s++) ACI.push(ACI[s - 1]! + 1 / ara(40 - s, UZAK));
  for (const c of t.ciz)
    for (const m of c.mesh) {
      const g = m.geometry;
      const P = g.attributes.position!;
      const N = g.attributes.normal!;
      const B = g.attributes._kemik!;
      const W = g.attributes._agirlik!;
      const p = new Float32Array(P.count * 3);
      const n = new Float32Array(P.count * 3);
      for (let i = 0; i < P.count; i++) {
        let x = P.getX(i);
        let y = P.getY(i);
        const z = P.getZ(i);
        let nx = N.getX(i);
        let ny = N.getY(i);
        const w = (B.getX(i) === 10 ? W.getX(i) : 0) + (B.getY(i) === 10 ? W.getY(i) : 0) + (B.getZ(i) === 10 ? W.getZ(i) : 0);
        const u = (x - a.el[0] * r.H) * 1000;
        const v = (y - a.el[1] * r.H) * 1000;
        if (w > 0.4 && v < 75 && v > -70 && Math.abs(z - a.el[2] * r.H) < 0.08) {
          if (u > 28) x += 0.015 * yum(75 - v, 0, 50);
          else if (v < 40) {
            const s = Math.min(94.9, 40 - v);
            const ac = ACI[Math.floor(s)]! + (ACI[Math.floor(s) + 1]! - ACI[Math.floor(s)]!) * (s % 1);
            const q = Math.max(13.4, ara(v, UZAK) - (u - ara(v, ORTA)));
            x = a.el[0] * r.H + SAP_X - (q * Math.cos(ac)) / 1000;
            y = a.el[1] * r.H + SAP_Y - (q * Math.sin(ac)) / 1000;
            [nx, ny] = [nx * Math.cos(ac) - ny * Math.sin(ac), nx * Math.sin(ac) + ny * Math.cos(ac)];
          }
        }
        p.set([x, y, z], i * 3);
        n.set([nx, ny, N.getZ(i)], i * 3);
      }
      g.setAttribute('position', new T.BufferAttribute(p, 3));
      g.setAttribute('normal', new T.BufferAttribute(n, 3));
    }
};

interface Durus {
  egim: number;
  don: number;
  yan: number;
  bas: [number, number, number];
  /** Sağ ve sol el: dünyada yer */
  el: [T.Vector3, T.Vector3];
  /** Dirseğin kaçtığı yön (figürün kendi ekseninde: x sola, y yukarı, z öne) */
  dirsek: [T.Vector3, T.Vector3];
  /** Ön kolun kendi ekseninde dönüşü (avuç yere baksın) */
  burgu: [number, number];
  /** Sağ el bir sap tutuyor: ucun dünyadaki yeri ve sapın istenen yönü (uçtan ele) */
  sap?: { uc: T.Vector3; yon: T.Vector3 };
}
/** Bir figürün duruşunu kendi hareket dokusunun iki satırına yazar. */
class Oyuncu {
  B = Array.from({ length: BONES }, M4);
  ileri = M4();
  geri = M4();
  m = M4();
  S = new T.Vector3();
  H = new T.Vector3();
  D = new T.Vector3();
  u = new T.Vector3();
  h = new T.Vector3();
  constructor(
    public q: Kisi,
    public t: Tur,
    sag: 'kavra' | 'duz',
  ) {
    const r = t.kay.rig;
    this.ileri.makeRotationY(((r.yon || 0) * Math.PI) / 180).premultiply(tut.makeScale(r.H, r.H, r.H)).premultiply(tut.makeTranslation(...r.o));
    this.geri.copy(this.ileri).invert();
    q.olcek = 1;
    elKoy(q as never, sag, 'duz');
    q.kar = 1;
    q.karHiz = 0;
    t.bir.uBakar!.value = 0;
    const k = t.klipler.get('tut')!;
    q.klip.splice(0, 4, k.bas, 1, 0, 0);
  }
  /** Dünyadaki nokta → figürün birim uzayı */
  iceri(v: T.Vector3) {
    const { q } = this;
    const x = v.x - q.x;
    const z = v.z - q.z;
    const c = Math.cos(q.r);
    const n = Math.sin(q.r);
    return v.set(x * c - z * n, v.y - q.y, x * n + z * c).applyMatrix4(this.geri);
  }
  /** Elin birim uzaydaki hedefine kolu uzatır (dirsek `dirsek` yönüne kaçar) */
  kol(k: 0 | 1, H: T.Vector3, dirsek: T.Vector3, burgu: number) {
    const { B } = this;
    const a = this.t.kay.rig.kol[k];
    if (!a) return;
    const S = this.S.set(...a.omuz).applyMatrix4(B[1]!);
    const l1 = uzak(a.omuz, a.dirsek);
    const l2 = uzak(a.dirsek, a.el);
    const u = this.u.copy(H).sub(S);
    let L = u.length();
    u.divideScalar(L);
    const enc = (l1 + l2) * 0.995;
    if (L > enc) {
      L = enc;
      H.copy(S).addScaledVector(u, L);
    }
    const ca = Math.min(1, Math.max(-1, (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L)));
    const h = this.h.copy(dirsek).addScaledVector(u, -dirsek.dot(u)).normalize();
    const D = this.D.copy(S).addScaledVector(u, l1 * ca).addScaledVector(h, l1 * Math.sqrt(1 - ca * ca));
    // Bileğin dönüşü iki kemiğe bölünür: hepsi ön kolda kalırsa dirsek burkulup yırtılır
    cevir(uzat(B[9 + 2 * k]!, a.omuz, a.dirsek, S, D), a.omuz, a.dirsek, burgu * 0.4);
    cevir(uzat(B[10 + 2 * k]!, a.dirsek, a.el, D, H), a.dirsek, a.el, burgu);
  }
  /** Yumruğun içindeki sapın ortası ve yönü (birim uzay) */
  tutus = new T.Vector3();
  eksen = new T.Vector3();
  private olcum() {
    const r = this.t.kay.rig;
    const a = r.kol[0];
    if (!a) return;
    const e = a.el;
    this.tutus.set(e[0] + SAP_X / r.H, e[1] + SAP_Y / r.H, e[2]).applyMatrix4(this.B[10]!);
    this.eksen.set(0, 0, 1).transformDirection(this.B[10]!);
  }
  /** Kolu, avuçtaki sapın ucu istenen noktaya değecek biçimde kurar: sap elden ayrılmaz, el sapa göre döner */
  kavra(s: { uc: T.Vector3; yon: T.Vector3 }, dirsek: T.Vector3, burgu: number) {
    const a = this.t.kay.rig.kol[0];
    if (!a) return;
    const { H } = this;
    const uc = this.iceri(this.uc.copy(s.uc));
    const c = Math.cos(this.q.r);
    const n = Math.sin(this.q.r);
    const yon = this.yon.set(s.yon.x * c - s.yon.z * n, s.yon.y, s.yon.x * n + s.yon.z * c);
    const boy = TUTUS / this.t.kay.rig.H;
    const H0 = this.H0.set(0, 0, 0).add(uc).addScaledVector(yon, boy);
    for (let i = 0; i < 20; i++) {
      this.kol(0, H.copy(H0), dirsek, burgu);
      this.olcum();
      // Ön kolun ekseninde dönüş: sap istenen yöne en yakın düşsün
      const f = va.set(a.el[0] - a.dirsek[0], a.el[1] - a.dirsek[1], a.el[2] - a.dirsek[2]).transformDirection(this.B[10]!);
      const x = vb.copy(yon).addScaledVector(f, -yon.dot(f));
      const e = this.D.copy(this.eksen).addScaledVector(f, -this.eksen.dot(f));
      burgu += Math.atan2(this.S.crossVectors(e, x).dot(f), e.dot(x));
      // Yarım adım: ön kolun yönü elin yeriyle değiştiğinden tam adım salınır
      H0.addScaledVector(uc, 0.5).addScaledVector(this.eksen, boy * 0.5).addScaledVector(this.tutus, -0.5);
    }
    this.kol(0, H.copy(H0), dirsek, burgu);
    this.olcum();
  }
  uc = new T.Vector3();
  yon = new T.Vector3();
  H0 = new T.Vector3();
  /** Sapı elde duran nesneyi (ucu sıfırda, sapı +y) yumruğa oturtur */
  tasi(o: T.Object3D) {
    const { q } = this;
    const e = this.yeni?.e ?? this.eksen;
    const c = Math.cos(q.r);
    const n = Math.sin(q.r);
    const p = (this.yeni?.o ?? this.tutus.applyMatrix4(this.ileri)).addScaledVector(e, -TUTUS);
    o.position.set(q.x + p.x * c + p.z * n, q.y + p.y, q.z - p.x * n + p.z * c);
    o.quaternion.setFromUnitVectors(va.set(0, 1, 0), vb.set(e.x * c + e.z * n, e.y, -e.x * n + e.z * c));
  }
  yaz(t: number, d: Durus) {
    const { q, B } = this;
    const r = this.t.kay.rig;
    poz(r, 'tut', (t / 9) % 1, B);
    eklem(B[1]!, B[0]!, [r.kalca[0], 0.56, r.kalca[2]], d.egim, d.don, d.yan);
    eklem(B[2]!, B[1]!, r.bas, d.bas[0], d.bas[1], d.bas[2]);
    for (const k of [0, 1] as const) this.kol(k, this.iceri(this.H.copy(d.el[k])), d.dirsek[k], d.burgu[k]);
    if (d.sap && r.kol[0]) this.kavra(d.sap, d.dirsek[0], d.burgu[0]);
    const bas = this.t.klipler.get('tut')!.bas;
    satirYaz(this.t as unknown as TurK, bas, B);
    satirYaz(this.t as unknown as TurK, bas + 1, B);
    if (d.sap) this.yeniKavra(d.sap, bas);
  }
  /** Yeni insanın avucu başka yerdedir: sap onun avcundan geçsin, ucu yine çizgide kalsın diye kolu kendi iskeletinde yeniden kurulur. */
  private yeniKavra(s: { uc: T.Vector3; yon: T.Vector3 }, bas: number) {
    const { k2: K, tablo } = this.t as unknown as TurK;
    if (!K || !tablo) return;
    const { q } = this;
    const g = K.tutus[0]!;
    const el = NO.hand_r!;
    const ters = Q.setFromAxisAngle(va.set(0, 1, 0), -q.r).clone();
    const uc = s.uc.clone().sub(va.set(q.x, q.y, q.z)).applyQuaternion(ters).divideScalar(q.olcek);
    const yon = s.yon.clone().applyQuaternion(ters);
    // Avuç aşağı ve içe, parmaklar ileri: kalem gibi değil, kama gibi tutar
    const ileri = new T.Vector3(0.62, -0.5, 0.6);
    ileri.addScaledVector(yon, -ileri.dot(yon)).normalize();
    const cer = (a: T.Vector3, b: T.Vector3) => {
      const y = b.clone().addScaledVector(a, -b.dot(a)).normalize();
      return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(a, y, a.clone().cross(y)));
    };
    const D = cer(yon, ileri).multiply(cer(g.sap, g.ileri).invert());
    const avuc = uc.clone().addScaledVector(yon, TUTUS / q.olcek);
    const bilek = avuc.clone().sub(g.o.clone().sub(K.J[el]!).applyQuaternion(D));
    K.kol(0, bilek, D, new T.Vector3(-1, -0.35, -0.2));
    for (const k of [0, 1]) K.yaz(tablo, bas + k);
    // Kol yetişmediyse sap yine elde kalır
    avuc.copy(g.o).sub(K.J[el]!).applyQuaternion(D).add(K.p[el]!);
    this.yeni = { o: avuc.multiplyScalar(q.olcek), e: yon.clone() };
  }
  private yeni: { o: T.Vector3; e: T.Vector3 } | null = null;
}

const kur: OzelKur = (s) => {
  let halfdan: Oyuncu | null = null;
  let arkadas: Oyuncu | null = null;
  const bicak = () => s.hareketli.get('bicak')?.[0]?.kok;
  // Kazınan harf: oyuğun aydınlık ve gölgeli yüzü, uç ilerledikçe açılır
  const N = 24;
  const serit = (P: readonly [number, number, number, number]) => {
    const g = new T.BufferGeometry();
    const p: number[] = [];
    const c: number[] = [];
    const dx = P[2] - P[0];
    const dy = P[3] - P[1];
    const L = Math.hypot(dx, dy);
    const nx = -dy / L;
    const ny = dx / L;
    // Işık okuyana göre sol alttan gelir: ona bakan yüz aydınlık
    const isik = nx * 0.84 + ny * 0.46 > 0 ? 0 : 1;
    const nokta = (i: number, yan: number): V3 => {
      const f = i / N;
      const w = 0.003 * (0.62 + 0.38 * Math.sin(Math.PI * Math.min(1, f * 0.86 + 0.12))) * (1 + 0.1 * Math.sin(i * 2.3)) * yan;
      return [KENAR - (P[1] + dy * f + ny * w), UST + 0.0007, -(P[0] + dx * f + nx * w)];
    };
    for (let i = 0; i < N; i++)
      for (const y of [0, 1]) {
        const k = y ? -1 : 1;
        const a = nokta(i, k);
        const b = nokta(i + 1, k);
        const A = nokta(i, 0);
        const B = nokta(i + 1, 0);
        p.push(...a, ...A, ...B, ...a, ...B, ...b);
        for (let j = 0; j < 6; j++) c.push(...(y === isik ? [1, 0.965, 0.9, 0.92] : [0.05, 0.042, 0.034, 0.86]));
      }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 4));
    const m = new T.Mesh(g, mat);
    m.renderOrder = 4;
    m.frustumCulled = false;
    s.kok.add(m);
    return m;
  };
  const mat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide });
  const govde = serit(GOVDE);
  const dal = serit(DAL);
  let t0 = 0;

  const uc = new T.Vector3();
  const sap = new T.Vector3(0.08, 0.95, -0.3).normalize(); // bıçağın ucundan yumruğa
  const V = () => new T.Vector3();
  const H: Durus = { egim: 0.5, don: 0, yan: 0, bas: [0.4, 0, 0], el: [V(), V()], dirsek: [V().set(-0.9, -0.25, 0), V().set(0.35, -0.3, -0.9)], burgu: [0, 0], sap: { uc, yon: sap } };
  const A: Durus = { egim: 0.42, don: 0, yan: 0, bas: [0.1, 0, 0], el: [V(), V()], dirsek: [V().set(-1, -0.1, 0.2), V().set(0.9, -0.2, -0.7)], burgu: [1.4, 0] };
  const yer = (P: readonly [number, number, number, number], f: number) => uc.set(KENAR - (P[1] + (P[3] - P[1]) * f), UST, -(P[0] + (P[2] - P[0]) * f));

  return {
    kur() {
      const K = s.kisi;
      if (!K) return;
      const turler = (K as unknown as { turler: Tur[] }).turler;
      const al = (ad: string) => {
        const q = K.gruplar.get(ad)?.kisiler[0];
        const t = q && turler[q.kaynak];
        if (!q || !t || !t.klipler.has('tut')) return null;
        q.y = GALERI;
        return new Oyuncu(q, t, ad === 'halfdan' ? 'kavra' : 'duz');
      };
      halfdan = al('halfdan');
      arkadas = al('arkadas');
      if (halfdan) yumruk(halfdan.t);
    },
    an() {
      t0 = s.t;
    },
    kare(_dt: number, t: number) {
      const u = Math.max(0, t - t0);
      // Bıçak: çizgiyi hep uzak uçtan kendine doğru çeker, kalkar, başa döner; her çekişte biraz daha iner
      const vur = 1.5;
      const f = (u / vur) % 1;
      const cek = yum(f, 0.08, 0.66);
      const kalk = yum(f, 0.66, 0.74) * (1 - yum(f, 0.94, 1));
      const iler = u < T1 ? 0.12 + 0.88 * yum(u, 0, T1 - 1) : 1;
      const ilerD = u < T1 ? 0 : yum(u, T1 + 0.6, T2 - 1);
      const sil = yum(u, T2, T2 + 1.2) * (1 - yum(u, T3 - 1.4, T3));
      const dalda = (u > T1 && u < T2) || (u > T3 && Math.floor(u / vur) % 7 > 4);
      const son = u > T3 ? 1 : dalda ? Math.max(0.1, ilerD) : iler;
      yer(dalda ? DAL : GOVDE, (f < 0.8 ? cek : 1 - yum(f, 0.72, 0.98)) * son);
      govde.geometry.setDrawRange(0, Math.round(N * iler) * 12);
      dal.geometry.setDrawRange(0, Math.round(N * ilerD) * 12);
      dal.visible = ilerD > 0;
      const bask = Math.sin(Math.PI * Math.min(1, f / 0.7));
      uc.y += 0.0012 + 0.016 * kalk + 0.03 * sil;
      // Üflerken bıçaklı el yüzün önünden sağa ve ileri çekilir (geri çekilse dirsek katlanıp yırtılır)
      uc.x -= 0.1 * sil;
      uc.z -= 0.13 * sil;
      const nefes = Math.sin(t * 1.45);
      if (halfdan) {
        // Sağ elin yerini bıçağın ucu belirler (kavra); buradaki yalnız başlangıçtır
        H.el[0].copy(uc).addScaledVector(sap, TUTUS);
        // Sol el kılıcın kabzasında (kın bu kola bağlı, kol kalkarsa kın da kalkar)
        H.el[1].set(16.53, 13.09 + 0.004 * nefes, 0.53);
        H.egim = 0.34 + 0.012 * nefes + 0.03 * bask * (1 - sil) + 0.13 * sil;
        H.don = 0.1 - 0.02 * cek + 0.14 * sil;
        H.yan = 0.03;
        H.bas[0] = 0.46 - 0.16 * sil + 0.02 * Math.sin(t * 0.7);
        H.bas[1] = 0.1 + 0.06 * Math.sin(t * 0.43) + 0.1 * sil;
        H.bas[2] = 0.08 + 0.05 * sil;
        halfdan.yaz(t, H);
        const b = bicak();
        if (b) halfdan.tasi(b);
      }
      if (arkadas) {
        // Sağ kolu korkulukta, sol eli kemerinde; aşağıya, sunağa doğru bakar; arada başını çevirip yazıya göz atar
        const p = (t + 6) % 19;
        const goz = yum(p, 8.6, 9.5) * (1 - yum(p, 12.4, 13.6));
        A.el[0].set(16.12, UST + 0.055, -0.8 + 0.004 * nefes);
        A.el[1].set(16.52, UST - 0.33 + 0.004 * nefes, -0.42);
        A.egim = 0.4 + 0.012 * Math.sin(t * 1.3 + 1);
        A.don = -0.14 + 0.2 * goz + 0.02 * Math.sin(t * 0.31);
        A.yan = -0.02;
        A.bas[0] = 0.02 + 0.22 * goz + 0.02 * Math.sin(t * 0.9);
        A.bas[1] = -0.42 + 1.2 * goz + 0.1 * Math.sin(t * 0.37) * (1 - goz);
        A.bas[2] = 0.05 * goz;
        arkadas.yaz(t + 4, A);
      }
    },
    birak() {
      for (const m of [govde, dal]) {
        m.removeFromParent();
        m.geometry.dispose();
      }
      mat.dispose();
    },
  };
};
export default kur;
