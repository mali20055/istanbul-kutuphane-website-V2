// Köprü: sahnelerin özel betikleri duruşu 13 kemikli eski dille anlatır. Figür eski (kemik başına matris) ya da yeni (insan.ts:
// 32 kemik, dördey + kayma, ortak tablo) olsun; satır yazma, okuma ve ekleme buradan geçer. Eski figürde yazılan baytlar,
// betiklerin kendi döngüleriyle yazdıklarının aynısıdır.
import * as T from 'three';
import type { Rig, Yap } from './tipler';
import { BONES } from './pozlar';
import { EL, NO, elYaz, type Kafes, type Tablo } from './insan';
import type { ElPozu } from './klip';
import type { YeniKisi } from './parcali';

export interface TurK {
  kay: { k: string; rig: Rig };
  doku: T.DataTexture;
  satir: number;
  bir: Record<string, { value: unknown }>;
  klipler: Map<Yap, { bas: number; n: number }>;
  k2?: Kafes;
  tablo?: Tablo;
}
interface KisiK {
  kaynak: number;
  yn?: YeniKisi;
}
/** Eski kemik no → yeni kemik no (okuma ve eşya için) */
export const ESKI_YENI = [NO.pelvis, NO.spine_03, NO.head, NO.thigh_r, NO.calf_r, NO.foot_r, NO.thigh_l, NO.calf_l, NO.foot_l, NO.upperarm_r, NO.lowerarm_r, NO.upperarm_l, NO.lowerarm_l].map((v) => v!);
const esle = new WeakMap<Rig, [T.Matrix4, T.Matrix4]>();
const uzay = (r: Rig) => {
  let u = esle.get(r);
  if (!u) {
    const g = new T.Matrix4()
      .makeRotationY(((r.yon || 0) * Math.PI) / 180)
      .premultiply(new T.Matrix4().makeScale(r.H, r.H, r.H))
      .premultiply(new T.Matrix4().makeTranslation(...r.o));
    esle.set(r, (u = [g, g.clone().invert()]));
  }
  return u;
};
const m = new T.Matrix4();
/** Kişinin bir `yap` için okuduğu satırlar: eskide türün, yenide kişinin kendi klibinindir. */
export function satirlar(t: TurK, q: KisiK, yap: Yap): { bas: number; n: number } | undefined {
  if (!q.yn) return t.klipler.get(yap);
  const s = q.yn.klip.get(yap)?.[0];
  return s && { bas: s.bas, n: s.n };
}
/** 13 kemiğin boy-1 uzayındaki matrislerini satıra yazar. `yalniz`: yalnız bu eski kemikler (ötekiler kalır). */
export function satirYaz(t: TurK, satir: number, B: T.Matrix4[], yalniz?: number[]) {
  const K = t.k2;
  if (K && t.tablo) {
    const V = t.tablo.veri;
    const eski = yalniz ? Array.from({ length: 32 }, (_, b) => V.slice(t.tablo!.yer(satir, b), t.tablo!.yer(satir, b) + 8)) : null;
    K.eski(B);
    K.kumas(1 / 15);
    K.yaz(t.tablo, satir);
    if (eski) {
      const Y = new Set(yalniz!.flatMap((b) => (b === 10 ? [NO.lowerarm_r!, NO.hand_r!] : b === 12 ? [NO.lowerarm_l!, NO.hand_l!] : [ESKI_YENI[b]!])));
      eski.forEach((e, b) => !Y.has(b) && V.set(e, t.tablo!.yer(satir, b)));
    }
    t.tablo.tex.needsUpdate = true;
    return;
  }
  const veri = t.doku.image.data as unknown as Uint16Array;
  const [g, i] = uzay(t.kay.rig);
  for (let b = 0; b < BONES; b++) {
    if (yalniz && !yalniz.includes(b)) continue;
    const e = m.copy(g).multiply(B[b]!).multiply(i).elements;
    const o = (satir * BONES + b) * 12;
    for (let k = 0; k < 3; k++) for (let c = 0; c < 4; c++) veri[o + k * 4 + c] = T.DataUtils.toHalfFloat(e[c * 4 + k]!);
  }
  t.doku.needsUpdate = true;
}
/** Bir eski kemiğin o satırdaki matrisi (metre, figür uzayı). */
export function satirOku(t: TurK, satir: number, b: number, cik = new T.Matrix4()) {
  if (t.k2 && t.tablo) return t.k2.oku(t.tablo, satir, b === 10 ? NO.hand_r! : b === 12 ? NO.hand_l! : ESKI_YENI[b]!, cik);
  const veri = t.doku.image.data as unknown as Uint16Array;
  const f = T.DataUtils.fromHalfFloat;
  const o = (satir * BONES + b) * 12;
  const d = Array.from({ length: 12 }, (_, i) => f(veri[o + i]!));
  return cik.set(d[0]!, d[1]!, d[2]!, d[3]!, d[4]!, d[5]!, d[6]!, d[7]!, d[8]!, d[9]!, d[10]!, d[11]!, 0, 0, 0, 1);
}
/** Dokuya boş satır ekler; eklenen ilk satırı döndürür. */
export function satirEkle(t: TurK, n: number) {
  if (t.tablo) {
    const bas = t.tablo.ayir(n);
    t.doku = t.tablo.tex;
    t.satir = t.tablo.satir;
    return bas;
  }
  const en = BONES * 3;
  const veri = new Uint16Array((t.satir + n) * en * 4);
  veri.set(t.doku.image.data as unknown as Uint16Array);
  const tex = new T.DataTexture(veri, en, t.satir + n, T.RGBAFormat, T.HalfFloatType);
  tex.minFilter = tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;
  t.doku.dispose();
  t.doku = tex;
  const bas = t.satir;
  t.satir += n;
  t.bir.uKlip!.value = tex;
  t.bir.uSatir!.value = t.satir;
  return bas;
}
/** Yeni kişinin bir hareketinde iki eli kaydırır (m, kişi uzayı; x dışa doğru): kürek topacı, tezgâh gibi yüksekliği sahneye bağlı yerler. Kol iki kemikle yeniden çözülür. */
export function elleriKaydir(t: TurK, q: KisiK, yap: Yap, d: [number, number, number]) {
  const s = satirlar(t, q, yap);
  const K = t.k2;
  if (!q.yn || !s || !K || !t.tablo) return;
  for (let i = 0; i <= s.n; i++) {
    K.satirdan(t.tablo, s.bas + i);
    for (const yan of [0, 1] as const) {
      const b = yan ? NO.upperarm_l! : NO.upperarm_r!;
      const h = K.p[b + 2]!.clone().add(new T.Vector3(yan ? d[0] : -d[0], d[1], d[2]));
      const orta = K.p[b]!.clone().add(K.p[b + 2]!).multiplyScalar(0.5);
      K.kol(yan, h, K.q[b + 2]!.clone(), K.p[b + 1]!.clone().sub(orta));
    }
    K.yaz(t.tablo, s.bas + i);
  }
  t.tablo.tex.needsUpdate = true;
}
/** Kişinin ellerini bir duruşa getirir (yeni insanda; eskide parmak yoktur). */
export function elKoy(q: KisiK, sag: ElPozu | null, sol: ElPozu | null = null) {
  const y = q.yn;
  if (!y) return;
  y.elOnce = y.el;
  y.el = [sag ? EL[sag] : y.el[0], sol ? EL[sol] : y.el[1]];
  for (const p of y.parca) elYaz(p.tip, y.el, y.elOnce);
}
