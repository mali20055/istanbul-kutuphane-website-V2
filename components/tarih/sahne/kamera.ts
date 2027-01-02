// Kamera yönetmeni: ana uçar, varınca ağır ağır gezinir; içeri girilince yürüyüşe geçer.
import * as T from 'three';
import type { Cekim, Durak, Plan } from './tipler';

const yum = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
/** Merkezcil olmayan, uçları sabit Catmull–Rom. */
function egri(L: T.Vector3[], t: number, o: T.Vector3) {
  const n = L.length - 1;
  if (n <= 0) return o.copy(L[0]!);
  const f = Math.min(n - 1e-6, Math.max(0, t * n));
  const i = Math.floor(f);
  const u = f - i;
  const p1 = L[i]!;
  const p2 = L[i + 1]!;
  const p0 = L[i - 1] ?? p1.clone().multiplyScalar(2).sub(p2);
  const p3 = L[i + 2] ?? p2.clone().multiplyScalar(2).sub(p1);
  const u2 = u * u;
  const u3 = u2 * u;
  return o.set(
    0.5 * (2 * p1.x + (p2.x - p0.x) * u + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u2 + (3 * p1.x - p0.x - 3 * p2.x + p3.x) * u3),
    0.5 * (2 * p1.y + (p2.y - p0.y) * u + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u2 + (3 * p1.y - p0.y - 3 * p2.y + p3.y) * u3),
    0.5 * (2 * p1.z + (p2.z - p0.z) * u + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * u2 + (3 * p1.z - p0.z - 3 * p2.z + p3.z) * u3),
  );
}
const V = (p: readonly number[]) => new T.Vector3(p[0], p[1], p[2]);

export class Yonetmen {
  kam = new T.PerspectiveCamera(42, 16 / 9, 0.08, 6000);
  bak = new T.Vector3();
  private aci = 42;
  private t = 0;
  private gelis = 0;
  private bas: Durak | null = null;
  private yol: Durak[] = [];
  private sure = 40;
  private en = 16 / 9;
  private P: T.Vector3[] = [];
  private B: T.Vector3[] = [];
  /** İşaretçiyle hafif bakış kayması, -1..1 */
  kay = new T.Vector2();
  private kayS = new T.Vector2();
  /** Çekim sırasında zaman donuk mu (hareket azaltma, poster karesi). */
  sabit = false;
  /** Kesme sayacı: değişince önceki karelerle karıştırma sıfırlanır. */
  kesim = 0;
  /** Etkin planın merceği: açıklık 0 ise alan derinliği yoktur. */
  mercek = { aciklik: 0, netlik: 12 };
  /** Sahnedeki kişiler ve izlenebilen araçlar: netlik kadrajdaki kişiyi izler, boş kalan plan atlanır. */
  kaynak: { kisiler: () => readonly { x: number; y: number; z: number; olcek: number; gor: boolean }[]; izlenen: (ad: string) => { x: number; z: number; yon: number } | null } | null = null;
  private izYon = 0;
  private planlar: { sn: number; acik: number; izle?: string; D: Durak[]; P: T.Vector3[]; B: T.Vector3[] }[] = [];
  /** -1: ana çekim */
  private planNo = -1;
  private planT = 0;
  private ana = 12;

  boyut(en: number, kx = 0, ky = 0) {
    this.en = en;
    this.kam.aspect = en;
    if (kx || ky) this.kam.setViewOffset(en * 1000, 1000, -kx * en * 1000, -ky * 1000, en * 1000, 1000);
    else this.kam.clearViewOffset();
    this.fov(this.aci);
  }
  private fov(a: number) {
    this.aci = a;
    // Dar ekranda yatay açı korunur: sahnenin yanları kesilmez
    const y = Math.tan((a * Math.PI) / 360);
    const enaz = y * Math.min(1.25, 1.45 / Math.max(0.42, this.en));
    this.kam.fov = Math.min(76, (Math.atan(this.en < 1.45 ? enaz : y) * 360) / Math.PI);
    this.kam.updateProjectionMatrix();
  }
  /** Yeni çekim. `ucus`: aynı sahnedeyiz, bulunduğumuz yerden uç; değilse ilk duraktan gel; `dogrudan`: geliş atlanır. */
  cek(c: Cekim, ucus: boolean, dogrudan = false) {
    const sec = (q: Pick<Plan, 'yol' | 'dar'>) => (this.en < 0.85 && q.dar?.length ? q.dar : q.yol);
    const D = sec(c);
    const varis = Math.min(1, D.length - 1);
    this.bas = ucus ? { p: this.kam.position.toArray() as Durak['p'], b: this.bak.toArray() as Durak['b'], a: this.aci } : D.length > 1 ? D[0]! : null;
    this.yol = D.slice(varis);
    this.P = this.yol.map((d) => V(d.p));
    this.B = this.yol.map((d) => V(d.b));
    const L = this.bas ? V(this.bas.p).distanceTo(this.P[0]!) : 0;
    this.gelis = this.bas && !this.sabit && !(dogrudan && !ucus) ? (ucus ? Math.min(4.2, 1.6 + L * 0.02) : (c.gelis ?? 4.5)) : 0;
    this.sure = c.sure ?? 36;
    this.ana = this.gelis + (c.ana ?? 12);
    this.planlar = (c.planlar ?? []).map((q) => ({ sn: q.sn, acik: q.acik ?? 0, izle: q.izle, D: sec(q), P: sec(q).map((d) => V(d.p)), B: sec(q).map((d) => V(d.b)) }));
    this.planNo = -1;
    this.planT = 0;
    this.t = 0;
    this.kare(0);
  }
  /** Çekimin hangi anda olduğu (sn). */
  get an() {
    return this.t;
  }
  /** Belirli bir plana doğrudan geç (deneme karesi ve film için); -1 ana çekim. */
  planAc(n: number, t = 0) {
    this.planNo = n < this.planlar.length ? n : -1;
    this.planT = t;
    this.netlikAt = true;
    this.kesim++;
  }
  private netlikAt = true;
  /** Plan bir arabayı izliyor: kamera, araba o karede yerini aldıktan sonra bir kez daha oturtulur. */
  get izliyor() {
    return this.planNo >= 0 && !!this.planlar[this.planNo]!.izle;
  }
  /** Kadrajda, netlik uzaklığı `d` yakınındaki kişinin uzaklığı; kimse yoksa 0. */
  private kisiUzak(p: T.Vector3, b: T.Vector3, d: number, a: number) {
    const L = this.kaynak?.kisiler();
    if (!L) return d;
    const yx = (b.x - p.x) / d, yy = (b.y - p.y) / d, yz = (b.z - p.z) / d;
    const yari = Math.tan((a * Math.PI) / 360) * Math.min(1.3, this.en) * 0.85;
    let iyi = 1.3, uz = 0;
    for (const q of L) {
      if (!q.gor) continue;
      const x = q.x - p.x, z = q.z - p.z;
      // Oturan ve eğilen de sayılır: bakış çizgisine gövdenin en yakın yüksekliği alınır
      const y = Math.min(q.y + 1.5 * q.olcek, Math.max(q.y + 0.6 * q.olcek, p.y + yy * Math.hypot(x, z))) - p.y;
      const o = x * yx + y * yy + z * yz;
      if (o < d * 0.4 || o > d * 4) continue;
      const yan = Math.sqrt(Math.max(0, x * x + y * y + z * z - o * o)) / o;
      if (yan > yari) continue;
      const puan = Math.abs(Math.log(o / d)) + yan * 0.9;
      if (puan < iyi) ((iyi = puan), (uz = o));
    }
    return uz;
  }
  /** Kişiye bakan planın kadrajı dolu mu: yürüyen kişi başka yerdeyse plan atlanır. */
  private dolu(q: { acik: number; izle?: string; D: Durak[] }) {
    if (q.izle) return !!this.kaynak?.izlenen(q.izle);
    if (!q.acik) return true;
    const p = V(q.D[0]!.p), b = V(q.D[0]!.b);
    return this.kisiUzak(p, b, p.distanceTo(b), q.D[0]!.a ?? 42) > 0;
  }
  private kurgu(dt: number) {
    if (!this.planlar.length || this.sabit) return;
    this.planT += dt;
    if (this.planT < (this.planNo < 0 ? this.ana : this.planlar[this.planNo]!.sn)) return;
    this.planT = 0;
    do this.planNo = this.planNo + 1 < this.planlar.length ? this.planNo + 1 : -1;
    while (this.planNo >= 0 && !this.dolu(this.planlar[this.planNo]!));
    this.netlikAt = true;
    // Ana çekime dönüşte geliş yinelenmez, gezinti kaldığı yerden sürer
    if (this.planNo < 0) this.ana = Math.max(6, this.ana - this.gelis);
    this.kesim++;
  }
  kare(dt: number, sars = 0) {
    this.kurgu(dt);
    const plan = this.planNo < 0 ? null : this.planlar[this.planNo]!;
    // Plan oynarken ana çekimin saati durur
    if (!plan) this.t += dt;
    const p = this.kam.position;
    const son = this.t - this.gelis;
    let a = this.yol[0]?.a ?? 42;
    const gez = () => {
      const n = this.yol.length - 1;
      if (n <= 0 || this.sabit) {
        p.copy(this.P[0]!);
        this.bak.copy(this.B[0]!);
        return;
      }
      // Bir uçtan ötekine ve geri: hız iki uçta sıfırlanır
      const s = Math.max(0, son) / this.sure;
      const u = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, (s % 2) as number) * (s % 2 > 1 ? 1 : 1));
      const w = s % 2 > 1 ? 0.5 + 0.5 * Math.cos(Math.PI * ((s % 2) - 1)) : u;
      egri(this.P, w, p);
      egri(this.B, w, this.bak);
      const f = w * n;
      const i = Math.min(n - 1, Math.floor(f));
      a = (this.yol[i]!.a ?? 42) * (1 - (f - i)) + (this.yol[i + 1]!.a ?? 42) * (f - i);
    };
    if (plan) {
      const u = Math.min(1, this.planT / plan.sn);
      const n = plan.D.length - 1;
      egri(plan.P, u, p);
      egri(plan.B, u, this.bak);
      const i = Math.min(Math.max(0, n - 1), Math.floor(u * n));
      const f = u * n - i;
      a = n > 0 ? (plan.D[i]!.a ?? 42) * (1 - f) + (plan.D[i + 1]!.a ?? 42) * f : (plan.D[0]!.a ?? 42);
      const iz = plan.izle ? this.kaynak?.izlenen(plan.izle) : null;
      if (iz) {
        // Dönüşte kamera arabanın burnuna yapışmaz, biraz geriden döner
        const fark = Math.atan2(Math.sin(iz.yon - this.izYon), Math.cos(iz.yon - this.izYon));
        this.izYon += this.netlikAt ? fark : fark * Math.min(1, dt * 5);
        const s = Math.sin(this.izYon), c = Math.cos(this.izYon);
        for (const v of [p, this.bak]) v.set(iz.x - c * v.x + s * v.z, v.y, iz.z + s * v.x + c * v.z);
      }
    } else gez();
    if (!plan && son < 0 && this.bas) {
      const k = yum(Math.max(0, this.t / this.gelis));
      const q = V(this.bas.p);
      // Uçuş hafif yaylanır: iki nokta arasında yapıların içinden geçmesin
      const h = Math.min(14, q.distanceTo(p) * 0.09) * Math.sin(Math.PI * k);
      p.lerpVectors(q, p, k);
      p.y += h;
      this.bak.lerpVectors(V(this.bas.b), this.bak, yum(Math.min(1, (this.t / this.gelis) * 1.12)));
      a = (this.bas.a ?? 42) + (a - (this.bas.a ?? 42)) * k;
    }
    this.kayS.lerp(this.kay, dt ? Math.min(1, dt * 2.2) : 0);
    const nef = this.sabit ? 0 : 1;
    const d = p.distanceTo(this.bak);
    const el = this.t + this.planT;
    const me = this.mercek;
    const kisi = plan?.acik ? this.kisiUzak(p, this.bak, d, a) : d;
    const gec = this.netlikAt || this.sabit ? 1 : Math.min(1, dt * 3.5);
    me.netlik += (Math.max(0.3, kisi || me.netlik) - me.netlik) * gec;
    me.aciklik = plan?.acik ? me.aciklik + ((kisi ? plan.acik : 0) - me.aciklik) * gec : 0;
    this.netlikAt = false;
    const sag = new T.Vector3().subVectors(this.bak, p).cross(new T.Vector3(0, 1, 0)).normalize();
    const by = this.bak.clone();
    by.addScaledVector(sag, (this.kayS.x * 0.05 + Math.sin(el * 0.31) * 0.0025 * nef) * d);
    by.y += (-this.kayS.y * 0.03 + Math.sin(el * 0.43 + 1) * 0.002 * nef) * d;
    if (sars > 0.002) {
      const t = this.t * 31;
      by.addScaledVector(sag, Math.sin(t) * sars * d * 0.012);
      by.y += Math.sin(t * 1.37 + 2) * sars * d * 0.014;
    }
    this.kam.lookAt(by);
    if (Math.abs(a - this.aci) > 0.01) this.fov(a);
    this.kam.updateMatrixWorld();
  }
  /** Serbest yürüyüşte görüş açısı. */
  yuruyus(a: number) {
    this.fov(a);
  }
}
