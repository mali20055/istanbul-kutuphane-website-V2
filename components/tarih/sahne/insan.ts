// Yeni insanın iskeleti ve hareket satırları. 67 kemik vardır: dokuda 32'si durur (22 gövde + 8 etek + 2 pelerin), her kemik iki
// doku noktasıdır: dünya dönüş farkı (dördey) + eklemin dinlenme yerinden kayması. 30 parmak el duruşu dokusundan, 5 yüz kemiği
// (çene, gözler, kapaklar) gölgelendiricide türetilir. Bütün kişiler TEK tabloyu okur; giysi, baş ve başlık aynı satıra bakar.
// Hareket paketi: klip.ts. Gölgelendirici: insanIsik.ts. Parçaların yüklenmesi ve çizimi: parcali.ts.
import * as T from 'three';
import type { Rig, V3, Yap } from './tipler';
import { BONES, poz } from './pozlar';
import { bacakUydur, type Dortlu, type ElPozu, type KlipBilgi, type KlipKitabi } from './klip';

export const ANA = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head', 'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r'];
const KUMAS = ['etek_ol_1', 'etek_ol_2', 'etek_or_1', 'etek_or_2', 'etek_al_1', 'etek_al_2', 'etek_ar_1', 'etek_ar_2', 'pelerin_1', 'pelerin_2'];
const PAR = ['thumb', 'index', 'middle', 'ring', 'pinky'];
const PARMAK = ['l', 'r'].flatMap((s) => PAR.flatMap((p) => [1, 2, 3].map((i) => `${p}_0${i}_${s}`)));
/** GLB'lerdeki `_KEMIK` numaralarının tek kaynağı (kopyası: scripts/sahneler/insan/kemik.json) */
export const KEMIK2 = [...ANA, ...KUMAS, ...PARMAK, 'jaw', 'eye_l', 'eye_r', 'lid_ust', 'lid_alt'];
export const NO = Object.fromEntries(KEMIK2.map((k, i) => [k, i])) as Record<string, number>;
/** Dokudaki kemik sayısı ve bir satırın doku noktası sayısı */
export const DOKU_KEMIK = 32;
export const EN2 = DOKU_KEMIK * 2;
const UST: number[] = ANA.map((k) => {
  const m = k.match(/^(.*)_([lr])$/);
  if (!m) return { pelvis: -1, spine_01: 0, spine_02: 1, spine_03: 2, neck_01: 3, head: 4 }[k]!;
  const u = { clavicle: 'spine_03', thigh: 'pelvis', upperarm: 'clavicle', lowerarm: 'upperarm', hand: 'lowerarm', calf: 'thigh', foot: 'calf', ball: 'foot' }[m[1]!]!;
  return NO[u] ?? NO[`${u}_${m[2]}`]!;
});

/** beden/<sinif>.json */
export interface Beden {
  sinif: string;
  H: number;
  kemik: string[];
  J: V3[];
  goz: number;
  tepe: number;
  /** Başlık kenarının önde oturduğu yükseklik; o yükseklikte kafatasının eni, boyu, ortasının z'si */
  alin: number;
  basEn: number;
  basBoy: number;
  basOrta?: number;
  bilek?: number;
}

const SUTUN = 4096;
/** Hareket tablosu: satır = bir karenin duruşu. 4096 satırı geçince yana yeni sütun açılır (telefon ekran kartlarının doku sınırı). */
export class Tablo {
  veri: Uint16Array;
  tex: T.DataTexture;
  satir = 0;
  private sutun: number;
  private boy: number;
  bir = { uKlip: { value: null as T.DataTexture | null }, uTab: { value: new T.Vector4() } };
  constructor(satir: number) {
    [this.sutun, this.boy] = this.olc(satir);
    this.veri = new Uint16Array(this.sutun * this.boy * EN2 * 4);
    this.tex = this.kur();
  }
  private olc(n: number): [number, number] {
    const s = Math.max(1, Math.ceil(n / (SUTUN - 400)));
    return [s, s === 1 ? Math.max(4, n) : SUTUN];
  }
  private kur() {
    const t = new T.DataTexture(this.veri, EN2 * this.sutun, this.boy, T.RGBAFormat, T.HalfFloatType);
    t.minFilter = t.magFilter = T.LinearFilter;
    t.needsUpdate = true;
    this.bir.uKlip.value = t;
    this.bir.uTab.value.set(1 / (EN2 * this.sutun), this.boy, 1 / this.boy, 0);
    return t;
  }
  /** `n` ardışık satırlık yer: bir klip iki sütuna bölünmez. */
  ayir(n: number) {
    const s = Math.floor(this.satir / this.boy);
    if (this.sutun > 1 && Math.floor((this.satir + n - 1) / this.boy) !== s) this.satir = (s + 1) * this.boy;
    const b = this.satir;
    this.satir += n;
    if (this.satir > this.sutun * this.boy) this.buyut(this.satir);
    return b;
  }
  private buyut(n: number) {
    const [es, eb, ev] = [this.sutun, this.boy, this.veri];
    [this.sutun, this.boy] = this.olc(n);
    if (this.sutun === 1) this.boy = Math.max(n, eb);
    this.veri = new Uint16Array(this.sutun * this.boy * EN2 * 4);
    for (let r = 0; r < Math.min(n, es * eb); r++) {
      const k = (((r % eb) * es + Math.floor(r / eb)) * EN2) * 4;
      this.veri.set(ev.subarray(k, k + EN2 * 4), this.yer(r, 0));
    }
    this.tex.dispose();
    this.tex = this.kur();
  }
  /** Satırın ve kemiğin dizideki yeri */
  yer(satir: number, kemik: number) {
    return ((satir % this.boy) * this.sutun + Math.floor(satir / this.boy)) * EN2 * 4 + kemik * 8;
  }
}

/** El duruşları: sıra = el dokusunun satırı */
const EL_AD: ElPozu[] = ['acik', 'gevsek', 'kavra', 'duz', 'kalem', 'isaret', 'dua', 'yumruk', 'kap'];
export const EL = Object.fromEntries(EL_AD.map((k, i) => [k, i])) as Record<ElPozu, number>;
export type KolTutus = 'dik' | 'asili' | 'tepsi' | 'omuz' | 'kucak' | 'dizde' | 'kitap' | 'baston' | 'tahta' | 'trampet' | 'tokmak' | 'ustte' | 'gazete' | 'dizgin' | 'kaldir' | 'gures' | 'nakkare';

const Q = () => new T.Quaternion();
const V = (a?: V3) => (a ? new T.Vector3(...a) : new T.Vector3());
const X = new T.Vector3(1, 0, 0);
const cer = (y: T.Vector3, z: T.Vector3) => {
  const Y = y.clone().normalize();
  const x = Y.clone().cross(z).normalize();
  return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, Y, x.clone().cross(Y)));
};
/** Dönüşü en çok `s` radyana indirir. */
const kis = (q: T.Quaternion, s: number) => {
  if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w);
  const a = 2 * Math.acos(Math.min(1, q.w));
  return a > s ? Q().slerp(q, s / a) : q;
};
/** Sahne betiklerinin eski dili için (13 kemikli formüller): boy 1 uzayında eklem yerleri. */
export function rigKur(b: Beden): Rig {
  const H = b.H;
  const o = (k: string): V3 => b.J[NO[k]!]!.map((v) => v / H) as V3;
  const kol = (s: string) => ({ omuz: o(`upperarm_${s}`), dirsek: o(`lowerarm_${s}`), el: o(`hand_${s}`), govde: 0.1, ayrim: [0, 0] as [number, number], ust: 0 });
  return { tur: 'insan', H, o: [0, 0, 0], yon: 0, etek: 0.28, karin: 0.1, kalca: o('pelvis'), bel: o('spine_01'), bas: [0, b.J[NO.neck_01!]![1] / H + 0.05, b.J[NO.head!]![2] / H], kuyruk: [0, 0, 0], ayak: [o('foot_r'), o('foot_l')], diz: [o('calf_r'), o('calf_l')], kol: [kol('r'), kol('l')] };
}

/** Donuk oturuş: sınıf bedeninin oturan giysiye uydurulmuş duruşu (oturan/<id>.json `poz`). */
export interface Oturus {
  Q: T.Quaternion[];
  P: T.Vector3[];
  elSabit: [boolean, boolean];
}
/** [ağırlığın bindiği yan (+1 sol), kalça kayması m, boş ayağın öne gidişi m, dışa dönüşü, başın dönüşü ve eğikliği (radyan)] */
type Cesit = [number, number, number, number, number, number];
export const CESIT: Cesit[] = [
  [0, 0, 0, 0, 0, 0],
  [1, 0.034, 0.07, 0.28, 0.16, 0.05],
  [-1, 0.036, 0.045, 0.34, -0.2, -0.04],
  [1, 0.024, -0.03, 0.2, -0.13, 0.06],
];
interface KolYolu {
  w: number;
  el: T.Vector3;
  agiz: T.Vector3;
  D: T.Quaternion;
  dirsek: T.Vector3;
  diz: number;
}
/** Giysinin kesiti (m): kalçada yarı en, yarı derinlik, orta z; gövdede yarı en ve önün z'si */
export type EtekEni = [number, number, number, number, number];
/** Oturan gövdede klipten alınan oynama: kemik başına pay ve sınır (radyan). Bacak ve leğen taş gibi durur, kucak bozulmaz. */
const OYNA: Record<number, [number, number]> = { 1: [0.5, 0.09], 2: [0.6, 0.14], 3: [0.6, 0.2], 4: [0.7, 0.35], 5: [0.8, 0.6], 6: [0.6, 0.2], 7: [0.6, 0.21], 8: [0.6, 0.35], 9: [0.6, 0.5], 10: [0.6, 0.2], 11: [0.6, 0.21], 12: [0.6, 0.35], 13: [0.6, 0.5] };

/** Bir beden sınıfının iskeleti: satır yazıcısı, el duruşları, tutuş yerleri. */
export class Kafes {
  J: T.Vector3[];
  q = Array.from({ length: DOKU_KEMIK }, Q);
  p = Array.from({ length: DOKU_KEMIK }, () => new T.Vector3());
  /** tutuş: avuç ortası, sapın ekseni (başparmağa doğru), parmakların yönü — dinlenme uzayında [sağ, sol] */
  tutus: { o: T.Vector3; sap: T.Vector3; ileri: T.Vector3; avuc: T.Vector3 }[];
  rig: Rig;
  private sal = { a: new Float32Array(10), h: new Float32Array(10) };
  private onceki: T.Quaternion[] = [];
  constructor(public beden: Beden) {
    const ad = new Map(beden.kemik.map((k, i) => [k, i]));
    this.J = KEMIK2.map((k) => V(beden.J[ad.get(k) ?? 0]));
    this.rig = rigKur({ ...beden, J: this.J.map((v) => v.toArray()) });
    const k = beden.H / 1.72;
    this.tutus = ['r', 'l'].map((s) => {
      const el = this.J[NO[`hand_${s}`]!]!.clone();
      const orta = this.J[NO[`middle_01_${s}`]!]!;
      const sap = this.J[NO[`index_01_${s}`]!]!.clone().sub(this.J[NO[`pinky_01_${s}`]!]!).normalize();
      const ileri = orta.clone().sub(el).normalize();
      const avuc = sap.clone().cross(ileri).multiplyScalar(s === 'l' ? -1 : 1).normalize();
      return { o: el.lerp(orta, 0.92).addScaledVector(avuc, 0.03 * k), sap, ileri, avuc };
    });
  }
  /** İleri kinematik: dönüşlerden eklem yerleri. */
  ac(kok: T.Vector3) {
    const { q, p, J } = this;
    p[0]!.copy(J[0]!).add(kok);
    for (let b = 1; b < 22; b++) p[b]!.copy(J[b]!).sub(J[UST[b]!]!).applyQuaternion(q[UST[b]!]!).add(p[UST[b]!]!);
  }
  /** İki kemikli kol: bilek `h`ye gider, el `D` dönüşünü alır, dirsek `kutup` yönüne bakar. */
  kol(yan: 0 | 1, h: T.Vector3, D: T.Quaternion, kutup: T.Vector3) {
    this.uzuv(yan ? 7 : 11, h, D, kutup);
    this.burk(yan);
  }
  /** Üç kemikli zincir (kol ya da bacak): uç `h`ye gider. */
  uzuv(b: number, h: T.Vector3, D: T.Quaternion, kutup: T.Vector3) {
    const { J, p, q } = this;
    const a = p[b]!;
    const l1 = J[b]!.distanceTo(J[b + 1]!);
    const l2 = J[b + 1]!.distanceTo(J[b + 2]!);
    const u = h.clone().sub(a);
    const d = Math.min(u.length(), (l1 + l2) * 0.995);
    u.normalize();
    const n = kutup.clone().addScaledVector(u, -kutup.dot(u)).normalize();
    const c = T.MathUtils.clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
    const dir = a.clone().addScaledVector(u, l1 * c).addScaledVector(n, l1 * Math.sqrt(1 - c * c));
    const bilek = a.clone().addScaledVector(u, d);
    // Dinlenmedeki dirsek düzlemi yeni düzleme taşınır: kol kendi ekseninde burkulmaz
    const d1 = J[b + 1]!.clone().sub(J[b]!);
    const d2 = J[b + 2]!.clone().sub(J[b + 1]!);
    const e1 = dir.clone().sub(a);
    const e2 = bilek.clone().sub(dir);
    const kut0 = d1.clone().cross(d2);
    const kut1 = e1.clone().cross(e2);
    q[b]!.copy(cer(e1, kut1)).multiply(cer(d1, kut0).invert());
    q[b + 1]!.copy(cer(e2, kut1)).multiply(cer(d2, kut0).invert());
    q[b + 2]!.copy(D);
    p[b + 1]!.copy(dir);
    p[b + 2]!.copy(bilek);
  }
  /** Bilek burulmasının yarısını ön kola verir. */
  burk(yan: 0 | 1) {
    const b = yan ? 8 : 12;
    const d = this.J[b + 1]!.clone().sub(this.J[b]!).normalize();
    const f = this.q[b]!.clone().invert().multiply(this.q[b + 1]!);
    if (f.w < 0) f.set(-f.x, -f.y, -f.z, -f.w);
    this.q[b]!.multiply(Q().setFromAxisAngle(d, Math.atan2(f.x * d.x + f.y * d.y + f.z * d.z, f.w)));
  }
  /** Sarkan el geniş kaftanın içine girmez: elips kesitli eteğin kenarına kadar yana açılır (kol kendi düzleminde döner). */
  private kolAc(yan: 0 | 1, e: EtekEni) {
    const b = yan ? 7 : 11;
    const s = yan ? 1 : -1;
    const don = Q().setFromAxisAngle(new T.Vector3(0, 1, 0), new T.Euler().setFromQuaternion(this.q[0]!, 'YXZ').y);
    const w = this.p[b + 2]!.clone().sub(this.p[0]!).applyQuaternion(don.clone().invert());
    const H = this.rig.H;
    const z = (w.z - e[2]) / (e[1] + 0.03);
    const x = s * w.x;
    if (Math.abs(z) >= 1) return;
    // Önde kavuşan, belde duran el yerinde kalır: yalnız yanda sarkan el açılır
    const { smoothstep } = T.MathUtils;
    const pay = smoothstep(w.y, -0.36 * H, -0.26 * H) * (1 - smoothstep(w.y, 0.02 * H, 0.09 * H)) * smoothstep(x, 0.06, 0.15) * (1 - smoothstep(Math.abs(z), 0.65, 1));
    const sinir = (e[0] + 0.03) * Math.sqrt(1 - z * z);
    if (pay <= 0 || x >= sinir) return;
    w.x = s * (x + (sinir - x) * pay);
    const h = w.applyQuaternion(don).add(this.p[0]!);
    const kutup = this.p[b + 1]!.clone().sub(this.p[b]!.clone().add(this.p[b + 2]!).multiplyScalar(0.5));
    kutup.addScaledVector(V([s * 0.3, 0, -0.95]).applyQuaternion(don), 0.03);
    this.uzuv(b, h, this.q[b + 2]!.clone(), kutup);
  }
  /** Önde kavuşan, tutan el kalın kaftanın önüne çıkar: giysinin dinlenme duruşundaki gövde kesitiyle karşılaştırılır. */
  private onAc(yan: 0 | 1, e: EtekEni) {
    const b = yan ? 7 : 11;
    const s = yan ? 1 : -1;
    const k = this.rig.H / 1.72;
    const g = this.q[2]!;
    const w = this.p[b + 2]!.clone().sub(this.p[2]!).applyQuaternion(g.clone().invert()).add(this.J[2]!);
    const u = w.x / (e[3] + 0.03);
    if (Math.abs(u) >= 1 || w.z < 0.03) return;
    const { smoothstep } = T.MathUtils;
    const sinir = e[4] * Math.sqrt(1 - u * u) + 0.055 * k;
    const pay = smoothstep(w.y, 0.86 * k, 0.96 * k) * (1 - smoothstep(w.y, 1.36 * k, 1.46 * k)) * smoothstep(w.z, 0.03, 0.09);
    if (pay <= 0 || w.z >= sinir) return;
    w.z += (sinir - w.z) * pay;
    const h = w.sub(this.J[2]!).applyQuaternion(g).add(this.p[2]!);
    const kutup = this.p[b + 1]!.clone().sub(this.p[b]!.clone().add(this.p[b + 2]!).multiplyScalar(0.5));
    kutup.addScaledVector(V([s * 0.6, 0, 0.5]).applyQuaternion(g), 0.06 * pay);
    this.uzuv(b, h, this.q[b + 2]!.clone(), kutup);
  }
  /** Elin tuttuğu şeye göre kol duruşu (gövde uzayında, boya göre). */
  tut(yan: 0 | 1, ne: KolTutus, nefes: number, vurus = 0) {
    const s = yan ? 1 : -1;
    const H = this.rig.H;
    const t = this.tutus[yan]!;
    const g = this.q[3]!;
    const om = this.p[yan ? 7 : 11]!;
    const yer = (x: number, y: number, z: number) => V([s * x * H, y * H, z * H]).applyQuaternion(g).add(om);
    const don = (sap: V3, ileri: V3) => cer(V(sap), V(ileri)).multiply(cer(t.sap, t.ileri).invert());
    let D: T.Quaternion;
    let avuc: T.Vector3;
    if (ne === 'tahta') {
      // Bağdaşta, önündeki oyun tahtasına uzanan el: taşın üstünde durur, yavaşça yanındakine geçer
      const b = yan ? 9 : 13;
      const e = new T.Euler().setFromQuaternion(this.q[0]!, 'YXZ');
      const y = Q().setFromAxisAngle(new T.Vector3(0, 1, 0), e.y);
      const a = nefes / 0.002;
      const hedef = V([s * 0.05 + 0.05 * a, 0.0 + 0.025 * (1 - a * a), 0.43 + 0.02 * a]).applyQuaternion(y).add(this.p[0]!);
      const D = y.multiply(don([-s * 0.95, 0.1, 0.2], [s * 0.1, -0.42, 1]));
      this.kol(yan, hedef.sub(t.o.clone().sub(this.J[b]!).applyQuaternion(D)), D, V([s * 0.9, -0.35, -0.4]).applyQuaternion(g));
      return;
    }
    if (ne === 'dizde') {
      const dz = this.p[yan ? 15 : 19]!;
      const ust = this.p[yan ? 14 : 18]!;
      const y = dz.clone().lerp(ust, 0.22);
      y.y += 0.085 * (H / 1.75);
      D = don([-s * 0.9, 0.15, 0.3], [s * 0.15, -0.25, 1]);
      const b2 = yan ? 9 : 13;
      this.kol(yan, y.sub(t.o.clone().sub(this.J[b2]!).applyQuaternion(D)), D, V([s * 0.9, -0.5, -0.5]).applyQuaternion(g));
      return;
    }
    if (ne === 'dik') [D, avuc] = [don([s * 0.03, 1, 0.05], [-s * 0.35, 0, 1]), yer(0.045, -0.155 + nefes, 0.185)];
    else if (ne === 'asili') [D, avuc] = [don([0, 0.1, 1], [s * 0.06, -1, 0.05]), yer(0.095, -0.335 + nefes, 0.03)];
    else if (ne === 'tepsi') [D, avuc] = [don([s * 0.2, 0.1, 1], [-s * 1, 0.05, 0.25]), yer(-0.03, -0.19 + nefes, 0.2)];
    else if (ne === 'trampet') {
      // Çubuk davulun derisine iner, kalkar; iki el sırayla
      const c = (vurus + yan * 0.5) % 1;
      const l = Math.pow(0.5 - 0.5 * Math.cos(c * Math.PI * 2), 0.8);
      [D, avuc] = [don([-s * 0.34, -0.3 + 0.55 * l, 1], [-s * 0.8, -0.6, 0]), yer(-0.015, -0.2 + 0.022 * l, 0.125)];
    } else if (ne === 'nakkare') {
      // Kuşağa asılı çift davul: eller derinin üstünde, çubuklar sırayla iner
      const l = Math.pow(0.5 - 0.5 * Math.cos(((vurus + yan * 0.5) % 1) * Math.PI * 2), 0.8);
      [D, avuc] = [don([-s * 0.22, -0.32 + 0.6 * l, 1], [-s * 0.8, -0.6, 0]), yer(0, -0.07 + 0.03 * l, 0.19)];
    } else if (ne === 'tokmak') {
      // Göğse asılı büyük davul: tokmaklar iki yandan sırayla iner
      const l = Math.pow(0.5 - 0.5 * Math.cos(((vurus + yan * 0.5) % 1) * Math.PI * 2), 0.8);
      [D, avuc] = [don([-s * (1 - 0.62 * l), 0.12, 0.3 + 0.5 * l], [s * 0.15, 0.1, 1]), yer(0.17 + 0.03 * l, -0.16 + 0.015 * l, 0.1 + 0.01 * l)];
    } else if (ne === 'ustte') [D, avuc] = [don([-s, 0, 0.12], [0.05 * s, 1, 0.25]), yer(-0.03, 0.27 + nefes, 0.03)];
    else if (ne === 'dizgin') [D, avuc] = [don([-s * 0.12, 1, 0.3], [-s * 0.3, -0.12, 1]), yer(-0.055, -0.25 + nefes * 2, 0.3)];
    else if (ne === 'gures') {
      // Elense: sağ el rakibin ensesinde, sol el pazısında; ikisi de ara ara yoklar
      const yok = 0.008 * Math.sin(vurus * Math.PI * 2);
      [D, avuc] = yan ? [don([-s * 0.25, -0.1, 1], [-s * 0.9, -0.35, 0.1]), yer(0.03, -0.1 + nefes, 0.37 + yok)] : [don([-s * 0.5, -0.1, 1], [-s * 0.35, -0.9, 0]), yer(-0.03, 0.07 + nefes, 0.42 - yok)];
    } else if (ne === 'kaldir') [D, avuc] = [don([-s, 0.1, 0.1], [0, 1, 0.3]), yer(0.1, 0.33 + nefes * 2, 0.12)];
    else if (ne === 'gazete') [D, avuc] = [don([-s * 0.25, 0.45, 1], [-s, 0.1, -0.1]), yer(0.1, -0.24 + nefes, 0.27)];
    else if (ne === 'baston') [D, avuc] = [don([0, 1, 0.12], [-s * 0.25, -0.15, 1]), yer(0.055, -0.32 + nefes, 0.13)];
    else if (ne === 'kitap') {
      // Avuç kitabın sırtının altında, sayfalar okuyana bakar
      const n = new T.Vector3(0, 0.8, -0.6);
      const i = new T.Vector3(-s * 0.6, 0.35, 0.7);
      [D, avuc] = [don(n.clone().cross(i).multiplyScalar(s).toArray() as V3, i.toArray() as V3), yer(-0.095, -0.165 + nefes, 0.2)];
    } else if (ne === 'omuz') [D, avuc] = [don([-s * 0.2, 1, -0.5], [-s * 0.3, 0.4, 1]), yer(0.03, -0.05 + nefes, 0.13)];
    else [D, avuc] = [don([0, 1, 0.35], [-s * 0.45, 0.65, 1]), yer(-0.085, -0.13 + nefes, 0.155)];
    // avuç ortası hedefte: bilek = hedef − dönmüş kayma
    const b = yan ? 9 : 13;
    const bilek = avuc.sub(t.o.clone().sub(this.J[b]!).applyQuaternion(D));
    this.kol(yan, bilek, D, V([s * 0.55, -1, -0.35]).applyQuaternion(g));
  }
  /** Eski 13 kemikli pozu (boy 1 uzayında matris) yeni kemiklere dağıtır: sahne betiklerinin yazdığı duruşlar aynen çalışır. */
  eski(B: T.Matrix4[]) {
    const H = this.rig.H;
    const s = new T.Vector3();
    const L = B.map((m) => {
      const q = Q();
      const p = new T.Vector3();
      m.decompose(p, q, s);
      return { q, p: p.multiplyScalar(H) };
    });
    const ES = [0, [0, 1, 0.5], 1, 1, [1, 2, 0.45], 2, 1, 11, 12, 12, 1, 9, 10, 10, 6, 7, 8, 8, 3, 4, 5, 5] as const;
    for (let b = 0; b < 22; b++) {
      const e = ES[b]!;
      if (typeof e === 'number') {
        this.q[b]!.copy(L[e]!.q);
        this.p[b]!.copy(this.J[b]!).applyQuaternion(L[e]!.q).add(L[e]!.p);
      } else {
        this.q[b]!.copy(L[e[0]]!.q).slerp(L[e[1]]!.q, e[2]);
        const a = this.J[b]!.clone().applyQuaternion(L[e[0]]!.q).add(L[e[0]]!.p);
        this.p[b]!.copy(this.J[b]!).applyQuaternion(L[e[1]]!.q).add(L[e[1]]!.p).lerp(a, 1 - e[2]);
      }
    }
  }
  /** Etek panelleri ve pelerin: yay + sönüm; öne giden uyluk paneli iter, arkada bacağa yaslanır. Döngüde iki kez koşturulur. */
  kumas(dt: number, sifirla = false, hiz = 0) {
    const { q, p, J, sal } = this;
    if (sifirla) {
      sal.a.fill(0);
      sal.h.fill(0);
    }
    const e = new T.Euler().setFromQuaternion(q[0]!, 'YXZ');
    const don = Q().setFromAxisAngle(new T.Vector3(0, 1, 0), e.y);
    const ters = don.clone().invert();
    // Yere düşen ya da uzanan gövdede etek sarkmaz, bacağa yapışır
    const dik = new T.Vector3(0, 1, 0).applyQuaternion(q[0]!).y;
    const yat = 1 - T.MathUtils.smoothstep(dik, 0.25, 0.7);
    for (let k = 0; k < 4; k++) {
      const on = k < 2;
      const sol = k % 2 === 0;
      const ub = sol ? 14 : 18;
      const uyluk = p[ub + 1]!.clone().sub(p[ub]!).applyQuaternion(ters);
      const baldir = p[ub + 2]!.clone().sub(p[ub]!).applyQuaternion(ters);
      const a1 = Math.atan2(uyluk.z, -uyluk.y);
      const a2 = Math.atan2(baldir.z, -baldir.y);
      const B = 22 + k * 2;
      for (let j = 0; j < 2; j++) {
        const i = k * 2 + j;
        const yay = j ? 38 : 70;
        for (let n = 0; n < 4; n++) {
          const h = dt / 4;
          sal.h[i] = (sal.h[i]! - yay * sal.a[i]! * h) * Math.exp(-(j ? 4 : 7) * h);
          sal.a[i] = sal.a[i]! + sal.h[i]! * h;
          const sinir = j ? a2 * 0.95 : a1 * 0.9;
          if (on ? sal.a[i]! < sinir : sal.a[i]! > sinir) {
            sal.a[i] = sinir;
            sal.h[i] = on ? Math.max(0, sal.h[i]!) : Math.min(0, sal.h[i]!);
          }
        }
        q[B + j]!.copy(don).multiply(Q().setFromAxisAngle(X, -sal.a[i]!));
        if (yat > 0) q[B + j]!.slerp(j ? Q().copy(q[14]!).slerp(q[18]!, sol ? 0.25 : 0.75) : Q().copy(q[14]!).slerp(q[18]!, 0.5).slerp(q[0]!, 0.3), yat);
      }
      p[B]!.copy(J[B]!).sub(J[0]!).applyQuaternion(q[0]!).add(p[0]!);
      p[B + 1]!.copy(J[B + 1]!).sub(J[B]!).applyQuaternion(q[B]!).add(p[B]!);
    }
    // Pelerin sırttan sarkar: yürürken geride kalır, sırt eğilince onunla gider, sırta girmez
    const sirt = q[3]!.clone().premultiply(ters);
    const egim = Math.max(-0.1, new T.Euler().setFromQuaternion(sirt, 'YXZ').x);
    for (const [b, j] of [
      [30, 8],
      [31, 9],
    ] as const) {
      const hed = b === 30 ? Math.max(egim * 0.8, 0.05) + hiz * 0.07 : hiz * 0.14 + 0.02;
      for (let n = 0; n < 4; n++) {
        const h = dt / 4;
        sal.h[j] = (sal.h[j]! + (b === 30 ? 60 : 22) * (hed - sal.a[j]!) * h) * Math.exp(-(b === 30 ? 6 : 3) * h);
        sal.a[j] = sal.a[j]! + sal.h[j]! * h;
      }
      q[b]!.copy(don).multiply(Q().setFromAxisAngle(X, sal.a[j]!));
      if (yat > 0) q[b]!.slerp(q[3]!, yat);
      const u = b === 30 ? 3 : 30;
      p[b]!.copy(J[b]!).sub(J[u]!).applyQuaternion(q[u]!).add(p[u]!);
    }
  }
  /** Duruşu tablonun bir satırına yazar. */
  yaz(t: Tablo, satir: number, ilk = false) {
    const h = T.DataUtils.toHalfFloat;
    for (let b = 0; b < DOKU_KEMIK; b++) {
      const q = this.q[b]!;
      const e = this.onceki[b];
      if (!ilk && e && q.dot(e) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      if (ilk && q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      this.onceki[b] = (e ?? Q()).copy(q);
      const o = t.yer(satir, b);
      const p = this.p[b]!;
      const j = this.J[b]!;
      t.veri[o] = h(q.x);
      t.veri[o + 1] = h(q.y);
      t.veri[o + 2] = h(q.z);
      t.veri[o + 3] = h(q.w);
      t.veri[o + 4] = h(p.x - j.x);
      t.veri[o + 5] = h(p.y - j.y);
      t.veri[o + 6] = h(p.z - j.z);
    }
  }
  /** Tablodan bir kemiğin matrisi (dizgin, zincir, el yeri okuyan sahneler için). */
  oku(t: Tablo, satir: number, b: number, m = new T.Matrix4()) {
    const f = T.DataUtils.fromHalfFloat;
    const o = t.yer(satir, b);
    const v = t.veri;
    const q = new T.Quaternion(f(v[o]!), f(v[o + 1]!), f(v[o + 2]!), f(v[o + 3]!)).normalize();
    const d = V([f(v[o + 4]!), f(v[o + 5]!), f(v[o + 6]!)]).add(this.J[b]!);
    return m.compose(d, q, new T.Vector3(1, 1, 1)).multiply(new T.Matrix4().makeTranslation(-this.J[b]!.x, -this.J[b]!.y, -this.J[b]!.z));
  }
  /** Satırdaki duruşu geri okur: üstüne küçük bir düzeltme yapılıp aynı satıra yazılabilir. */
  satirdan(t: Tablo, satir: number) {
    const f = T.DataUtils.fromHalfFloat;
    for (let b = 0; b < DOKU_KEMIK; b++) {
      const o = t.yer(satir, b);
      const v = t.veri;
      this.q[b]!.set(f(v[o]!), f(v[o + 1]!), f(v[o + 2]!), f(v[o + 3]!)).normalize();
      this.p[b]!.set(f(v[o + 4]!), f(v[o + 5]!), f(v[o + 6]!)).add(this.J[b]!);
    }
  }
  /** Klibin satır sayısı eksi bir (son satır ilkinin aynısıdır, geçiş kesintisiz olur). */
  static boy(k: KlipBilgi) {
    return k.dongu ? k.n : k.n - 1;
  }
  /** Duruş çeşidi: ağırlık bir bacağa biner, kalça ve omuz ters yana eğilir, öbür ayak öne ve dışa açılır, baş başka yere bakar. */
  private salin([yan, kay, on, disa, bas, egik]: Cesit) {
    const { q, p } = this;
    const k = this.rig.H / 1.72;
    const yon = new T.Euler().setFromQuaternion(q[0]!, 'YXZ').y;
    const don = Q().setFromAxisAngle(new T.Vector3(0, 1, 0), yon);
    const ek = (x: number, y: number, z: number) => don.clone().multiply(Q().setFromEuler(new T.Euler(x, y, z, 'YXZ'))).multiply(don.clone().invert());
    const ayak = [16, 20].map((b) => ({ p: p[b]!.clone(), q: q[b]!.clone(), diz: p[b - 1]!.clone().sub(p[b - 2]!.clone().add(p[b]!).multiplyScalar(0.5)) }));
    const bos = yan > 0 ? 1 : 0; // ağırlık taşımayan bacak (0 sol, 1 sağ)
    const s = bos ? -1 : 1;
    ayak[bos]!.p.add(V([s * 0.025 * k, 0, on * k]).applyQuaternion(don));
    const dq = ek(0, s * disa, 0);
    ayak[bos]!.q.premultiply(dq);
    ayak[bos]!.diz.applyQuaternion(dq);
    const kalca = ek(0, -yan * 0.05, -yan * 0.06);
    const gogus = ek(0, yan * 0.05, yan * 0.045);
    q[0]!.premultiply(kalca);
    for (const b of [2, 3, 6, 10]) q[b]!.premultiply(gogus);
    for (const b of [4, 5]) q[b]!.premultiply(ek(0, bas * (b === 4 ? 0.4 : 1), egik * (b === 4 ? 0.5 : 1)));
    const kok = p[0]!.clone().sub(this.J[0]!).add(V([yan * kay * k, -0.008 * k, 0]).applyQuaternion(don));
    this.ac(kok);
    for (const i of [0, 1] as const) {
      const b = i ? 18 : 14;
      const d = ayak[i]!.diz;
      if (d.lengthSq() < 1e-5) d.set(0, 0, 1).applyQuaternion(ayak[i]!.q);
      this.uzuv(b, ayak[i]!.p, ayak[i]!.q, d);
      q[b + 3]!.copy(ayak[i]!.q);
      p[b + 3]!.copy(this.J[b + 3]!).sub(this.J[b + 2]!).applyQuaternion(ayak[i]!.q).add(p[b + 2]!);
    }
  }
  /** Ayakta ve yürürken: klibin bütün satırları. `sag`/`sol`: elindeki şeye göre kol. Dönen değer: yerdeki hız (m/sn, ölçek 1). */
  *pisir(kit: KlipKitabi, k: KlipBilgi, t: Tablo, satir: number, sag: KolTutus | null = null, sol: KolTutus | null = null, etek: EtekEni | null = null, cesit = 0): Generator<void, number> {
    const n = Kafes.boy(k);
    const oran = this.J[0]!.y / kit.j.kalca;
    const kok = new T.Vector3();
    const dt = k.sn / n;
    const hiz = k.gez ? k.hiz * oran : 0;
    for (let gec = k.dongu ? 0 : 1; gec < 2; gec++)
      for (let i = 0; i <= n; i++) {
        kit.oku(k, i, this.q, kok);
        this.ac(kok.multiplyScalar(oran));
        bacakUydur(this.q, this.p, this.J, kit.ref, oran);
        if (cesit) this.salin(CESIT[cesit % CESIT.length]!);
        const nefes = 0.002 * Math.sin((i / n) * Math.PI * 2);
        const vurus = (i / n) * Math.max(1, Math.round(k.sn * 1.5));
        if (sag) this.tut(0, sag, nefes, vurus);
        else if (etek) this.kolAc(0, etek);
        if (sol) this.tut(1, sol, nefes, vurus);
        else if (etek) this.kolAc(1, etek);
        if (etek) for (const yan of [0, 1] as const) this.onAc(yan, etek);
        this.kumas(dt, !gec && !i, hiz);
        if (gec) this.yaz(t, satir + i, i === 0);
        if (i % 16 === 15) yield;
      }
    return hiz;
  }
  /**
   * Oturan: bacak ve leğen giysinin kendi oturuşunda kalır; belden yukarısı klibin ortalamasından sapma kadar oynar. İki takım satır
   * yazar: `satir` sınıfın dinlenme duruşuna göre (baş, eller, başlık), `satir + n + 1` oturan giysinin kendi duruşuna göre.
   */
  *pisirOturan(kit: KlipKitabi, k: KlipBilgi, t: Tablo, satir: number, d: Oturus, kafes: Kafes, tutan: [KolTutus | null, KolTutus | null] = [null, null]): Generator<void> {
    const n = Kafes.boy(k);
    const O = kafes; // J'si oturuştaki eklem yerleri olan iskelet
    const kok = new T.Vector3();
    const kq = Array.from({ length: 22 }, Q);
    const ort = Array.from({ length: 22 }, () => new T.Vector4());
    const q0: T.Quaternion[] = [];
    for (let i = 0; i < n; i++) {
      kit.oku(k, i, kq, kok);
      kq.forEach((q, b) => {
        q0[b] ??= q.clone();
        const s = q.dot(q0[b]!) < 0 ? -1 : 1;
        const o = ort[b]!;
        o.set(o.x + q.x * s, o.y + q.y * s, o.z + q.z * s, o.w + q.w * s);
      });
    }
    const ters = ort.map((o) => new T.Quaternion(o.x, o.y, o.z, o.w).normalize().invert());
    // Kollar: el dizde duruyorsa giysinin kendi dizine oturur; kalkınca klibin gövdeye göre gerçek duruşuna geçer
    const kl = Array.from({ length: n + 1 }, () => [null, null] as [KolYolu | null, KolYolu | null]);
    for (let i = 0; i <= n; i++) {
      kit.oku(k, i, kq, kok);
      for (const yan of [0, 1] as const) kl[i]![yan] = this.kolYolu(yan, kq, tutan[yan ? 1 : 0], 0.006 * Math.sin((i / n) * Math.PI * 2 * Math.max(1, Math.round(k.sn / 4))));
    }
    const din = ([0, 1] as const).map((yan) => {
      const L = kl.map((q) => q[yan]!.diz).sort((a, b) => a - b);
      return L[Math.floor(L.length * 0.1)]!;
    });
    for (let i = 0; i <= n; i++) {
      kit.oku(k, i, kq, kok);
      for (let b = 0; b < 22; b++) {
        const oy = OYNA[b];
        O.q[b]!.identity();
        if (oy) O.q[b]!.copy(kis(Q().slerp(kq[b]!.multiply(ters[b]!), oy[0]), oy[1]));
      }
      // Oyun tahtasına uzanan gövdesiyle de eğilir
      const uzanan = tutan.indexOf('tahta');
      if (uzanan >= 0)
        for (let b = 1; b < 14; b++) O.q[b]!.premultiply(Q().setFromAxisAngle(new T.Vector3(1, 0, 0), b === 1 ? 0.1 : b === 4 ? 0.2 : b === 5 ? 0.12 : 0.27));
      O.ac(kok.set(0, 0, 0));
      for (const yan of [0, 1] as const) {
        const b = yan ? 7 : 11;
        const a = kl[i]![yan]!;
        // Klipte el hep dizdeyse din küçüktür; kucakta iş gören el (tespih, kalem) hep klibindir
        const serbest = d.elSabit[yan] && !tutan[yan] && !(k.nota && /kahve|ic$/.test(k.ad)) ? Math.max(T.MathUtils.smoothstep(din[yan]!, 0.1, 0.16), T.MathUtils.smoothstep(a.diz - din[yan]!, 0.03, 0.12)) : 1;
        const gogus = Q().copy(O.q[3]!).multiply(d.Q[3]!);
        const basQ = Q().copy(O.q[5]!).multiply(d.Q[5]!);
        const dirsek = O.J[b + 1]!.clone().sub(O.J[b]!.clone().add(O.J[b + 2]!).multiplyScalar(0.5));
        const el = O.J[b + 2]!.clone();
        const D = Q();
        if (serbest > 0) {
          const h = a.el.clone().applyQuaternion(gogus).add(O.p[b]!);
          // Ağza giden el omza göre değil kişinin kendi ağzına göre durur
          h.lerp(a.agiz.clone().applyQuaternion(basQ).add(O.p[5]!), a.w);
          h.y = Math.max(h.y, O.J[b + 2]!.y - 0.015);
          el.lerp(h, serbest);
          if (uzanan >= 0 && uzanan === (yan ? 1 : 0)) {
            const a2 = Math.sin((i / n) * Math.PI * 2);
            h.set((yan ? 1 : -1) * 0.07 + 0.045 * a2, 0.145 + 0.02 * (1 - a2 * a2), O.p[0]!.z + 0.5 + 0.02 * a2);
            el.copy(h);
          }
          // Dizden kalkan el düz çizgide gövdenin içinden geçmez
          el.z += 0.03 * Math.sin(Math.PI * serbest);
          D.slerp(gogus.clone().multiply(a.D).multiply(d.Q[b + 2]!.clone().invert()), serbest);
          dirsek.lerp(a.dirsek.clone().applyQuaternion(gogus), serbest);
        }
        O.uzuv(b, el, D, dirsek);
        // Burulmanın yarısı ön kola: yen ağzı bilekte sıkılmaz
        const ek = O.J[b + 2]!.clone().sub(O.J[b + 1]!).normalize();
        const f = O.q[b + 1]!.clone().invert().multiply(O.q[b + 2]!);
        if (f.w < 0) f.set(-f.x, -f.y, -f.z, -f.w);
        O.q[b + 1]!.multiply(Q().setFromAxisAngle(ek, Math.atan2(f.x * ek.x + f.y * ek.y + f.z * ek.z, f.w)));
      }
      for (let b = 22; b < DOKU_KEMIK; b++) {
        const u = b < 30 ? 0 : 3;
        O.q[b]!.copy(O.q[u]!);
        O.p[b]!.copy(O.J[b]!).sub(O.J[u]!).applyQuaternion(O.q[u]!).add(O.p[u]!);
      }
      O.yaz(t, satir + n + 1 + i, i === 0);
      for (let b = 0; b < DOKU_KEMIK; b++) {
        this.q[b]!.copy(O.q[b]!).multiply(d.Q[b]!);
        this.p[b]!.copy(O.p[b]!);
      }
      this.yaz(t, satir + i, i === 0);
      if (i % 24 === 23) yield;
    }
  }
  /** Klipteki kolun yolu: bilek omuza göre (göğsün çatısında) ve başa göre, elin dönüşü, dirseğin yönü, ağza yakınlık, dizden uzaklık. */
  private kolYolu(yan: 0 | 1, kq: T.Quaternion[], ne: KolTutus | null = null, nefes = 0): KolYolu {
    for (let b = 0; b < 22; b++) this.q[b]!.copy(kq[b]!);
    this.ac(new T.Vector3());
    if (ne) this.tut(yan, ne, nefes);
    const b = yan ? 7 : 11;
    const [om, dr, el] = [this.p[b]!, this.p[b + 1]!, this.p[b + 2]!];
    const gt = this.q[3]!.clone().invert();
    const u = el.distanceTo(this.p[5]!) / this.rig.H;
    // dizden uzaklık: bileğin uyluk ve baldır kemiğine en yakın yeri
    let diz = 9;
    const t = yan ? 14 : 18;
    for (const [i, j] of [[t, t + 1], [t + 1, t + 2]] as const) {
      const [A, B] = [this.p[i]!, this.p[j]!];
      const v = B.clone().sub(A);
      const s = T.MathUtils.clamp(el.clone().sub(A).dot(v) / v.lengthSq(), 0, 1);
      diz = Math.min(diz, el.distanceTo(A.clone().addScaledVector(v, s)) - 0.09);
    }
    return {
      w: 1 - T.MathUtils.smoothstep(u, 0.165, 0.3),
      el: el.clone().sub(om).applyQuaternion(gt),
      agiz: el.clone().sub(this.p[5]!).applyQuaternion(this.q[5]!.clone().invert()),
      D: gt.clone().multiply(this.q[b + 2]!),
      dirsek: dr.clone().sub(om.clone().add(el).multiplyScalar(0.5)).applyQuaternion(gt),
      diz,
    };
  }
  /** Eski formüllü hareket (paket eksikse son çare). */
  *pisirEski(yap: Yap, n: number, bir: boolean, sn: number, t: Tablo, satir: number): Generator<void> {
    const B = Array.from({ length: BONES }, () => new T.Matrix4());
    for (let gec = bir ? 1 : 0; gec < 2; gec++)
      for (let i = 0; i <= n; i++) {
        poz(this.rig, yap, bir ? i / n : (i % n) / n, B);
        this.eski(B);
        this.kumas(sn / n, !gec && !i);
        if (gec) this.yaz(t, satir + i, i === 0);
        if (i % 12 === 11) yield;
      }
  }
  /** El duruşları dokusu: satır = duruş, sütun = 30 parmak kemiği × 2 (ele göre dönüş, kayma). */
  eller(kit: KlipKitabi | null) {
    const P = kit?.j.elPoz;
    const sira = new Map((kit?.parmakAd ?? PARMAK).map((a, i) => [a, i % 15]));
    const v = new Float32Array(60 * EL_AD.length * 4);
    EL_AD.forEach((ad, r) => {
      for (const s of ['l', 'r'] as const)
        for (const p of PAR) {
          const yer = new T.Vector3();
          const ust = Q();
          for (let i = 0; i < 3; i++) {
            const k = `${p}_0${i + 1}_${s}`;
            const b = NO[k]!;
            const d: Dortlu = P?.[ad]?.[s]?.[sira.get(k)!] ?? [0, 0, 0, 1];
            if (i) yer.add(this.J[b]!.clone().sub(this.J[b - 1]!).applyQuaternion(ust));
            else yer.copy(this.J[b]!);
            ust.set(...d);
            v.set([...d, yer.x - this.J[b]!.x, yer.y - this.J[b]!.y, yer.z - this.J[b]!.z, 0], (r * 60 + (b - 32) * 2) * 4);
          }
        }
    });
    const d = new T.DataTexture(v, 60, EL_AD.length, T.RGBAFormat, T.FloatType);
    d.needsUpdate = true;
    return d;
  }
}

/** Kişi başına çeşitlilik, 128 bit: üç kumaş rengi, ten, saç, eller, konuşma, tohum. Renk yoksa (null) kumaş özgün kalır. */
export interface Kimlik {
  renk: (string | null)[];
  /** 0 (açık) .. 1 (koyu): ten_paleti T1–T5 */
  ten: number;
  sac: string;
  el: [number, number];
  konus: boolean;
  tohum: number;
}
const C = new T.Color();
export function kimlik(o: Kimlik, cik = new Uint32Array(4)) {
  const b8 = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
  const hex = (s: string | null | undefined) => (s ? C.set(s).getHex(T.SRGBColorSpace) : 0);
  const sc = hex(o.sac);
  const c3 = hex(o.renk[2]);
  const k565 = (c: number) => (((c >> 19) & 31) << 11) | (((c >> 10) & 63) << 5) | ((c >> 3) & 31);
  cik[0] = ((b8(o.ten) << 24) | hex(o.renk[0])) >>> 0;
  cik[1] = (((o.tohum & 255) << 24) | hex(o.renk[1])) >>> 0;
  cik[2] = ((k565(sc) << 16) | k565(c3)) >>> 0;
  cik[3] = ((o.renk[0] ? 1 : 0) | (o.renk[1] ? 2 : 0) | (o.renk[2] ? 4 : 0) | (o.konus ? 8 : 0)) >>> 0;
  elYaz(cik, o.el, o.el);
  return cik;
}
/** Eldeki duruş [sağ, sol] ve geçişte karışılacak önceki duruş */
export function elYaz(tip: Uint32Array, el: [number, number], once: [number, number]) {
  tip[3] = ((tip[3]! & 0xffff) | (el[0] << 16) | (el[1] << 20) | (once[0] << 24) | (once[1] << 28)) >>> 0;
}
export const elOku = (tip: Uint32Array): [number, number] => [(tip[3]! >>> 16) & 15, (tip[3]! >>> 20) & 15];

/** Eşyanın elde nasıl tutulduğu: kol duruşu + el duruşu + dik kalıp kalmayacağı. */
export interface TutusSinifi {
  kol: KolTutus | null;
  el: number;
  /** Eşya elin eğimini izlemez: figür uzayında dik durur (x sol, y yukarı, z ön), yalnız yeri eldedir */
  dik: boolean;
  /** direk: alt ucu yere değer; asili: kulpu yumruktadır; ustunde: avucun üstünde durur */
  yer?: 'direk' | 'baston' | 'asili' | 'ustunde' | 'icinde';
}
export function tutusSinifi(ad: string, kemik: string): TutusSinifi {
  if (kemik !== 'elSag' && kemik !== 'elSol') return { kol: null, el: EL.gevsek, dik: false };
  if (/baget/.test(ad)) return { kol: 'trampet', el: EL.kavra, dik: false };
  if (/tokmak-(sag|sol)/.test(ad)) return { kol: 'tokmak', el: EL.kavra, dik: false };
  if (/kova|bavul|canta|fener|sepet|fanus|cuval|kandil/.test(ad)) return { kol: 'asili', el: EL.kavra, dik: true, yer: 'asili' };
  if (/tepsi|ortu|defter/.test(ad)) return { kol: 'tepsi', el: EL.duz, dik: true, yer: 'ustunde' };
  if (/kitap/.test(ad)) return { kol: 'kitap', el: EL.duz, dik: true };
  if (/mum|semsiye/.test(ad)) return { kol: 'dik', el: EL.kavra, dik: true };
  if (/fincan/.test(ad)) return { kol: 'kucak', el: EL.kap, dik: true, yer: 'icinde' };
  if (/baston/.test(ad)) return { kol: 'baston', el: EL.kavra, dik: true, yer: 'baston' };
  if (/mizrak|sancak|flama|vexillum|signum|harbe|(^|[ -])asa\b/.test(ad)) return { kol: 'dik', el: EL.kavra, dik: true, yer: 'direk' };
  if (/kalem|pergel|firca|arzuhal|tomar|ferman|celenk|gazel/.test(ad)) return { kol: 'kucak', el: EL.kalem, dik: false };
  if (/tufek/.test(ad)) return { kol: 'omuz', el: EL.kavra, dik: false };
  return { kol: 'dik', el: EL.kavra, dik: false };
}
