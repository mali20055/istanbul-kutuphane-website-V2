// Hareket paketi okuyucusu: public/tarih/sahne/insan/hareket.{json,bin} (yazan: scripts/sahneler/insan/hareket/paket.py).
//
// DÖNÜŞ GÖSTERİMİ. Saklanan dördey kemiğin DÜNYA DÖNÜŞ FARKIDIR: D = G · G0⁻¹ (G: karedeki, G0: dinlenmedeki dünya dönüşü).
// Dinlenmede birimdir ve SOLDAN uygulanır: G = D · G0. Köşe için v' = D · (v − j0) + j. Üst kemiğin dönüşü D'nin İÇİNDEDİR;
// yerel (üst kemiğe göre) dönüş değildir, üst kemikle yeniden çarpılmaz. Bu yüzden kemik eksenlerinden ve boydan bağımsızdır;
// yeter ki dinlenme duruşu aynı olsun (beden/<sınıf>.json aynı kanonik duruşu kullanır).
// Eksenler: +Y yukarı, +Z kişinin önü, +X kişinin SOLU. Yürüyüş klipleri yerindedir; ileri hız `hiz` (m/sn) ayrıca verilir.
//
// Dosya düzeni, klip başına (ofs'tan başlayarak, hepsi küçük uçlu int16):
//   n × 22 × 3  dönüş (en küçük üç bileşen; en büyüğün sırası ilk iki sayının son bitinde)
//   n × 3       leğen kemiğinin yeri, 0,1 mm (1,72 m'lik kaynak bedende, yerden)
//   pn × 30 × 3 parmaklar, EL KEMİĞİNE GÖRE (D_parmak = D_el · L); pn çoğu klipte 1'dir
import * as T from 'three';

export type Dortlu = [number, number, number, number];
export type ElPozu = 'gevsek' | 'acik' | 'kavra' | 'yumruk' | 'kap' | 'kalem' | 'isaret' | 'dua' | 'duz';
export interface KlipKayit {
  ofs: number;
  n: number;
  pn: number;
  sn: number;
  v: [number, number, number];
  dongu: number;
  yuru: number;
  kaynak: string;
  /** yap adı (dur, is, yuru…) ya da oturuş türü */
  grup?: string;
  din?: 'islam' | 'hiristiyan' | null;
  cinsiyet?: 'e' | 'k' | null;
  /** 0 sakin, 1 olağan, 2 gürültülü */
  gerginlik?: number;
  /** Kollar eşya için serbest mi (0: klip kolları kendi işinde, 1: el duruşu ve kol IK ile değiştirilebilir) */
  kolSerbest?: number;
  gecis?: string[];
  /** Elde duran eşyanın yuvası (mizrak, kurek, kutu…) */
  nota?: string | null;
  /** [sol, sağ] el duruşu (parmak dokusu kullanan motor için) */
  el?: [ElPozu, ElPozu];
  /** Oturuş klibinde oturağın yerden yüksekliği (m, kaynak bedende); bağdaşta 0 */
  oturak?: number | null;
}
export interface HareketJson {
  kemik: string[];
  ust: number[];
  p0: [number, number, number][];
  ana: number[];
  parmak: number[];
  el: number[];
  klip: Record<string, KlipKayit>;
  elPoz?: Record<ElPozu, { l: Dortlu[]; r: Dortlu[] }>;
}
export interface KlipBilgi extends KlipKayit {
  ad: string;
  kare: number;
  gez: number;
  hiz: number;
  bas: number;
}

const K = 1 / 16383.5 / Math.SQRT2;
const A = new T.Quaternion();
const P = new T.Vector3();

export class KlipKitabi {
  klip = new Map<string, KlipBilgi>();
  /** 22 ana kemiğin adı; sırası insan.ts ANA ile aynıdır (yüklenirken denetlenir) */
  ana: string[];
  /** Kaynak bedenin 22 ana ekleminin dinlenme yeri (metre) */
  ref: T.Vector3[];
  /** 30 parmak kemiği adı; el duruşlarının ve `parmak()` çıktısının sırası */
  parmakAd: string[];
  j: { fps: number; kalca: number; klipler: KlipBilgi[]; elPoz?: HareketJson['elPoz'] };
  private d: DataView;
  constructor(json: HareketJson, veri: ArrayBuffer) {
    this.d = new DataView(veri);
    this.ana = json.ana.map((i) => json.kemik[i]!);
    this.ref = json.ana.map((i) => new T.Vector3(...json.p0[i]!));
    this.parmakAd = json.parmak.map((i) => json.kemik[i]!);
    const klipler = Object.entries(json.klip).map(([ad, k]) => ({ ...k, ad, kare: k.n, gez: k.yuru, hiz: k.v[2], bas: k.ofs }));
    for (const k of klipler) this.klip.set(k.ad, k);
    this.j = { fps: 30, kalca: this.ref[0]!.y, klipler, elPoz: json.elPoz };
  }
  private coz(o: number, q: T.Quaternion) {
    let a = this.d.getInt16(o, true);
    let b = this.d.getInt16(o + 2, true);
    let c = this.d.getInt16(o + 4, true);
    const e = (a & 1) | ((b & 1) << 1);
    a = (a >> 1) * K;
    b = (b >> 1) * K;
    c = (c >> 1) * K;
    const w = Math.sqrt(Math.max(0, 1 - a * a - b * b - c * c));
    if (e === 0) q.set(w, a, b, c);
    else if (e === 1) q.set(a, w, b, c);
    else if (e === 2) q.set(a, b, w, c);
    else q.set(a, b, c, w);
    return q;
  }
  private kalca(k: KlipBilgi, i: number, p: T.Vector3) {
    const o = k.ofs + k.n * 132 + i * 6;
    return p.set(this.d.getInt16(o, true), this.d.getInt16(o + 2, true), this.d.getInt16(o + 4, true)).multiplyScalar(1e-4);
  }
  private ara(k: KlipBilgi, kare: number): [number, number, number] {
    const n = k.n;
    const f = k.dongu ? ((kare % n) + n) % n : Math.min(n - 1, Math.max(0, kare));
    const i = Math.floor(f);
    return [i, k.dongu ? (i + 1) % n : Math.min(n - 1, i + 1), f - i];
  }
  /**
   * Bir karenin 22 dönüşü (`q`, ANA sırasında, dünya farkı) ve leğenin dinlenme yerinden kayması (`p`, kaynak bedenin metresi;
   * hedefte `bacakBoyu / kaynakBacakBoyu` ya da `J[0].y / j.kalca` ile çarpılır). `kare` kesirli olabilir; döngü kendi üstüne kapanır.
   */
  oku(k: KlipBilgi, kare: number, q: T.Quaternion[], p: T.Vector3) {
    const [i, j, w] = this.ara(k, kare);
    for (let b = 0; b < 22; b++) {
      this.coz(k.ofs + (i * 22 + b) * 6, q[b]!);
      if (w > 1e-4) q[b]!.slerp(this.coz(k.ofs + (j * 22 + b) * 6, A), w);
    }
    this.kalca(k, i, p);
    if (w > 1e-4) p.lerp(this.kalca(k, j, P), w);
    p.sub(this.ref[0]!);
  }
  /** Saniyeye göre okuma (kliplerin kare hızı birbirinden farklıdır). */
  okuSn(k: KlipBilgi, sn: number, q: T.Quaternion[], p: T.Vector3) {
    this.oku(k, k.dongu ? (sn / k.sn) * k.n : (sn / k.sn) * (k.n - 1), q, p);
  }
  /** Klibin kendi parmakları: 30 dördey, el kemiğine göre (D_parmak = D_el · L). */
  parmak(k: KlipBilgi, kare: number, q: T.Quaternion[]) {
    const f = Math.min(k.pn - 1, Math.round((kare / k.n) * k.pn) % k.pn);
    for (let b = 0; b < 30; b++) this.coz(k.ofs + k.n * 138 + (f * 30 + b) * 6, q[b]!);
  }
}
/** Kemik boyları kaynaktan farklı bedende ayakları kaynağın (oranlı) yerine oturtur: iki kemikli ters kinematik. Yürüyüşte
 * ayak kaymasını ve yere gömülmeyi önler. `q`, `p`: 22 ana kemiğin dünya farkı ve yeri (ileri kinematikten sonra); `J` hedefin,
 * `ref` kaynağın dinlenme eklemleri. `oran` = hedef bacak boyu / kaynak bacak boyu. Yalnız 14..21 (bacak) değişir. */
export function bacakUydur(q: T.Quaternion[], p: T.Vector3[], J: T.Vector3[], ref: T.Vector3[], oran: number) {
  const of = (X: T.Vector3[], i: number, u: number) => X[i]!.clone().sub(X[u]!).applyQuaternion(q[u]!);
  const kokRef = p[0]!.clone().divideScalar(oran);
  for (const t of [14, 18]) {
    const [c, a, b] = [t + 1, t + 2, t + 3];
    const ayakRef = kokRef.clone().add(of(ref, t, 0)).add(of(ref, c, t)).add(of(ref, a, c));
    const g = ayakRef.clone().multiplyScalar(oran);
    g.y = (ayakRef.y - ref[a]!.y) * oran + J[a]!.y;
    // Topuk kalkıkken parmak kökü yere göre hesaplanır
    const tR = of(ref, b, a);
    const tJ = of(J, b, a);
    if (ayakRef.y + tR.y < ref[b]!.y + 0.06 && tR.y < ref[b]!.y - ref[a]!.y - 0.01) g.y = (ayakRef.y + tR.y - ref[b]!.y) * oran + J[b]!.y - tJ.y;
    const h = p[0]!.clone().add(of(J, t, 0));
    const u1 = of(J, c, t);
    const u2 = of(J, a, c);
    const [l1, l2] = [u1.length(), u2.length()];
    const d = g.clone().sub(h);
    const m = Math.min(d.length(), (l1 + l2) * 0.9995);
    d.normalize();
    const kut = u1.clone().addScaledVector(d, -u1.dot(d));
    if (kut.lengthSq() < 1e-8) kut.set(0, 0, 1).applyQuaternion(q[a]!).addScaledVector(d, -d.z);
    kut.normalize();
    const ca = T.MathUtils.clamp((l1 * l1 + m * m - l2 * l2) / (2 * l1 * m), -1, 1);
    const k1 = d.clone().multiplyScalar(l1 * ca).addScaledVector(kut, l1 * Math.sqrt(1 - ca * ca));
    const k2 = d.clone().multiplyScalar(m).sub(k1);
    q[t]!.premultiply(A.setFromUnitVectors(u1.normalize(), k1.clone().normalize()));
    q[c]!.premultiply(A.setFromUnitVectors(u2.normalize(), k2.clone().normalize()));
    p[t]!.copy(h);
    p[c]!.copy(h).add(k1);
    p[a]!.copy(p[c]!).add(k2);
    p[b]!.copy(p[a]!).add(tJ);
  }
}
export async function klipKitabiYukle(kok = '/tarih/sahne/insan/') {
  const [j, b] = await Promise.all([fetch(`${kok}hareket.json`).then((r) => r.json() as Promise<HareketJson>), fetch(`${kok}hareket.bin`).then((r) => r.arrayBuffer())]);
  return new KlipKitabi(j, b);
}
