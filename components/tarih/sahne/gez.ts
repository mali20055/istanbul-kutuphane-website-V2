// “İçeri gir”: bakış sürükleyerek, yürüyüş WASD/ok tuşları ya da ekrandaki yön alanıyla. Yürünür alan ızgarasına bağlıdır.
// “Uç”: aynı tuşlarla bakılan yöne uçulur, Boşluk yükseltir, C alçaltır; duvarları ve zemini çarpışma hacmi (hacim.ts) tutar.
import * as T from 'three';
import type { SahneOrnek } from './sahne';
import type { SahneSesi } from './ses';

export class Gezgin {
  yer = new T.Vector3();
  yon = 0;
  egim = 0;
  private hy = 0;
  private he = 0;
  private hiz = new T.Vector2();
  tus = new Set<string>();
  /** Dokunmatik yön: x sağ, y ileri (-1..1) */
  cubuk = new T.Vector2();
  private kay = 0;
  private adim = 0;
  private hedef: T.Vector3 | null = null;
  goz = 1.66;
  yavas = 1.55;
  /** yuru: yerde; uc: havada; in: havadan en yakın yürünür yere iniyor */
  kip: 'yuru' | 'uc' | 'in' = 'yuru';
  /** Ekrandaki yükselme/alçalma düğmesi: -1..1 */
  dikey = 0;
  /** Hareket azaltmada uçarken yatış olmaz. */
  sakin = false;
  private ucH = new T.Vector3();
  private yat = 0;
  private kalkis = 0;
  private inis: { p: T.Vector3; t: number; b: T.Vector3 } | null = null;
  private uzakHedef: T.Vector3 | null = null;
  private itisV = new T.Vector3();
  private tmp = new T.Vector3();
  constructor(
    private s: SahneOrnek,
    private ses: SahneSesi,
    an = '',
  ) {
    const g = s.v.gez!;
    const [x, z, r, y, e] = (g.baslangiclar?.[an] ?? g.baslangic) as [number, number, number, (number | null)?, number?];
    this.goz = g.goz ?? 1.66;
    this.yavas = g.hiz ?? 1.55;
    this.yer.set(x, s.yuru?.y(x, z) ?? y ?? s.zeminY(x, z), z);
    this.yon = this.hy = ((r + 180) * Math.PI) / 180;
    this.egim = this.he = ((e ?? 0) * Math.PI) / 180;
  }
  /** Sürükleme (piksel). */
  bak(dx: number, dy: number, k = 0.0032) {
    this.hy += dx * k;
    this.he = Math.max(-1.35, Math.min(1.35, this.he + dy * k * 0.85));
    this.hedef = null;
  }
  /** Yere dokununca oraya yürü; uçarken o yöne süzül. */
  git(p: T.Vector3) {
    if (this.kip === 'uc') this.uzakHedef = p.clone();
    else if (this.kip === 'yuru') this.hedef = p.clone();
  }
  /** Uçuş hazır mı (çarpışma hacmi kuruldu mu). */
  get ucabilir() {
    return !!this.s.hacim?.hazir;
  }
  /** Yürüyüş ile uçuş arasında geçer; olmuyorsa (hacim daha kurulmadı) false. */
  ucus(ac = this.kip === 'yuru') {
    if (ac) {
      if (!this.ucabilir || this.kip === 'uc') return false;
      if (this.kip === 'yuru') this.yer.y += this.goz;
      this.kip = 'uc';
      this.inis = null;
      this.hedef = null;
      this.ucH.set(0, 0, 0);
      // Baş hizasından biraz yükselerek havalanır
      this.kalkis = 1.15;
      return true;
    }
    if (this.kip !== 'uc') return false;
    const y = this.yakinYer();
    if (!y) return false;
    this.kip = 'in';
    this.uzakHedef = null;
    this.inis = { p: y, t: 0, b: this.yer.clone() };
    return true;
  }
  /** Altımıza en yakın yürünür yer: sarmal arama. */
  private yakinYer() {
    const Y = this.s.yuru;
    if (!Y) return null;
    for (let r = 0; r < 160; r += 0.5) {
      const n = Math.max(1, Math.round(r * 5));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const x = this.yer.x + Math.cos(a) * r;
        const z = this.yer.z + Math.sin(a) * r;
        const h = Y.y(x, z);
        if (h != null) return new T.Vector3(x, h, z);
      }
    }
    return null;
  }
  /** Doğrudan bir yere koy (deneme kareleri için). */
  koy(x: number, z: number, r = 0) {
    const y = this.s.yuru?.y(x, z);
    this.yer.set(x, y ?? this.yer.y, z);
    this.yon = this.hy = ((r + 180) * Math.PI) / 180;
  }
  /** Bir bilgi noktasına dön. */
  don(p: T.Vector3) {
    const d = p.clone().sub(this.yer);
    this.hy = Math.atan2(-d.x, -d.z);
    const f = ((this.hy - this.yon + Math.PI * 5) % (Math.PI * 2)) - Math.PI;
    this.hy = this.yon + f;
    this.he = Math.atan2(d.y - (this.kip === 'uc' ? 0 : this.goz), Math.hypot(d.x, d.z));
  }
  private gecer(x: number, z: number) {
    const h = this.s.yuru?.y(x, z);
    return h != null && Math.abs(h - this.yer.y) < 0.6 ? h : null;
  }
  private bosMu(x: number, y: number, z: number, r: number) {
    const a = this.s.hacim!.a;
    if (x < a.x0 || x > a.x1 || z < a.z0 || z > a.z1 || y > a.ust) return false;
    const su = this.s.v.deniz?.y;
    if (su !== undefined && y < su + 0.9) return false;
    return this.s.hacim!.itis(x, y, z, r, this.itisV) === Infinity;
  }
  private ucKare(dt: number, kam: T.PerspectiveCamera) {
    const k = this.tus;
    const ic = !!this.s.v.gok.ic;
    let ix = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + this.cubuk.x;
    let iy = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) + this.cubuk.y;
    const ih = Math.max(-1, Math.min(1, (k.has('Space') ? 1 : 0) - (k.has('KeyC') ? 1 : 0) + this.dikey));
    if (k.has('KeyQ')) this.hy += dt * 1.3;
    if (k.has('KeyE')) this.hy -= dt * 1.3;
    const b = Math.hypot(ix, iy);
    if (b > 1) {
      ix /= b;
      iy /= b;
    }
    if (ix || iy || ih) this.uzakHedef = null;
    this.yon += (this.hy - this.yon) * Math.min(1, dt * 9);
    this.egim += (this.he - this.egim) * Math.min(1, dt * 9);
    const H = this.s.hacim!;
    const r = ic ? 0.5 : 0.95;
    const p = this.yer;
    // Hız: kapalı yerde ağır, açıkta yükseldikçe artar
    const V = (ic ? 3.2 : 7 + Math.max(0, p.y - H.taban) * 0.12) * (k.has('ShiftLeft') || k.has('ShiftRight') ? 2.2 : 1);
    const c = Math.cos(this.yon);
    const s = Math.sin(this.yon);
    const ce = Math.cos(this.egim);
    const se = Math.sin(this.egim);
    const h = this.tmp.set((ix * c - iy * s * ce) * V, (iy * se + ih * 0.75) * V, (-ix * s - iy * c * ce) * V);
    if (this.uzakHedef) {
      h.copy(this.uzakHedef).sub(p);
      const L = h.length();
      if (L < (ic ? 1.6 : 5)) this.uzakHedef = null;
      h.multiplyScalar(Math.min(V, L * 0.8) / Math.max(L, 0.01));
    }
    if (this.kalkis > 0) {
      this.kalkis -= dt;
      h.y += (ic ? 0.9 : 1.9) * Math.min(1, this.kalkis * 2);
    }
    this.ucH.lerp(h, 1 - Math.exp(-dt * (h.lengthSq() > this.ucH.lengthSq() ? 2.1 : 2.8)));
    // Yaklaşınca yüzey yumuşakça iter: çarpıp durmaz, kenarından kayar
    const yakin = H.itis(p.x, p.y, p.z, r * 1.9, this.itisV);
    if (yakin < Infinity) {
      const n = this.itisV.length();
      if (n > 1e-4) {
        const y = this.itisV.clone().divideScalar(n);
        const iceri = this.ucH.dot(y);
        if (iceri < 0) this.ucH.addScaledVector(y, -iceri * Math.min(1, n * 1.8));
        this.ucH.addScaledVector(y, n * n * dt * 14);
      }
    }
    const A = H.a;
    const adim = Math.max(1, Math.ceil((this.ucH.length() * dt) / (r * 0.5)));
    for (let i = 0; i < adim; i++) {
      const [dx, dy, dz] = [(this.ucH.x * dt) / adim, (this.ucH.y * dt) / adim, (this.ucH.z * dt) / adim];
      // Zaten bir yüzeye değiyorsak (başlangıç, dar geçit) yarıçap küçülür ki kilitlenmesin
      const rr = Math.min(r, Math.max(H.adim * 0.9, H.itis(p.x, p.y, p.z, r, this.itisV) * 0.98));
      if (this.bosMu(p.x + dx, p.y + dy, p.z + dz, rr)) p.set(p.x + dx, p.y + dy, p.z + dz);
      else {
        if (this.bosMu(p.x + dx, p.y, p.z, rr)) p.x += dx;
        else this.ucH.x *= 0.5;
        if (this.bosMu(p.x, p.y + dy, p.z, rr)) p.y += dy;
        else this.ucH.y *= 0.5;
        if (this.bosMu(p.x, p.y, p.z + dz, rr)) p.z += dz;
        else this.ucH.z *= 0.5;
      }
    }
    // Sınıra yaklaşırken yavaşlar, görünmez duvara çarpmaz
    const kenar = ic ? 0.6 : 7;
    const frenle = (v: number, m: number) => (v > 0 && m < kenar ? v * Math.max(0, m / kenar) : v);
    this.ucH.x = frenle(this.ucH.x, A.x1 - p.x);
    this.ucH.x = -frenle(-this.ucH.x, p.x - A.x0);
    this.ucH.z = frenle(this.ucH.z, A.z1 - p.z);
    this.ucH.z = -frenle(-this.ucH.z, p.z - A.z0);
    this.ucH.y = frenle(this.ucH.y, A.ust - p.y);
    // Yana giderken ve dönerken hafifçe yatar, havada çok az salınır
    const yan = (this.ucH.x * c - this.ucH.z * s) / Math.max(V, 1);
    const hedefYat = this.sakin ? 0 : Math.max(-0.16, Math.min(0.16, -yan * 0.09 + (this.hy - this.yon) * 0.35));
    this.yat += (hedefYat - this.yat) * Math.min(1, dt * 3);
    const o = this.sakin ? 0 : 1;
    kam.position.set(p.x, p.y + Math.sin(this.s.t * 0.9) * 0.035 * o, p.z);
    kam.rotation.set(this.egim, this.yon, this.yat, 'YXZ');
    kam.updateMatrixWorld();
  }
  private inKare(dt: number, kam: T.PerspectiveCamera) {
    const i = this.inis!;
    const L = i.b.distanceTo(i.p);
    i.t += dt / Math.min(3.2, 0.9 + L * 0.06);
    const t = Math.min(1, i.t);
    const k = t * t * (3 - 2 * t);
    this.yon += (this.hy - this.yon) * Math.min(1, dt * 9);
    this.egim += (this.he - this.egim) * Math.min(1, dt * 9);
    this.yat += -this.yat * Math.min(1, dt * 4);
    // Önce yatayda yaklaşır, sonra iner: duvarın içinden geçmez
    const yx = Math.min(1, k * 1.5);
    const yy = Math.max(0, (k - 0.25) / 0.75);
    this.yer.set(i.b.x + (i.p.x - i.b.x) * yx, i.b.y + (i.p.y + this.goz - i.b.y) * yy, i.b.z + (i.p.z - i.b.z) * yx);
    kam.position.copy(this.yer);
    kam.rotation.set(this.egim, this.yon, this.yat, 'YXZ');
    kam.updateMatrixWorld();
    if (t < 1) return;
    this.yer.copy(i.p);
    this.inis = null;
    this.hiz.set(0, 0);
    this.kip = 'yuru';
  }
  kare(dt: number, kam: T.PerspectiveCamera, sars = 0) {
    if (this.kip === 'uc') return this.ucKare(dt, kam);
    if (this.kip === 'in') return this.inKare(dt, kam);
    const k = this.tus;
    let ix = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + this.cubuk.x;
    let iy = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) + this.cubuk.y;
    if (k.has('KeyQ')) this.hy += dt * 1.6;
    if (k.has('KeyE')) this.hy -= dt * 1.6;
    const kos = k.has('ShiftLeft') || k.has('ShiftRight');
    if (ix || iy) this.hedef = null;
    else if (this.hedef) {
      const dx = this.hedef.x - this.yer.x;
      const dz = this.hedef.z - this.yer.z;
      const L = Math.hypot(dx, dz);
      if (L < 0.35) this.hedef = null;
      else {
        const c = Math.cos(this.yon);
        const s = Math.sin(this.yon);
        const yv = Math.min(1, L);
        ix = ((dx * c - dz * s) / L) * yv;
        iy = ((-dx * s - dz * c) / L) * yv;
      }
    }
    const b = Math.hypot(ix, iy);
    if (b > 1) {
      ix /= b;
      iy /= b;
    }
    const V = this.yavas * (kos ? 2.1 : 1);
    this.hiz.x += (ix * V - this.hiz.x) * Math.min(1, dt * 8);
    this.hiz.y += (iy * V - this.hiz.y) * Math.min(1, dt * 8);
    this.yon += (this.hy - this.yon) * Math.min(1, dt * 14);
    this.egim += (this.he - this.egim) * Math.min(1, dt * 14);
    const c = Math.cos(this.yon);
    const s = Math.sin(this.yon);
    const dx = (this.hiz.x * c - this.hiz.y * s) * dt;
    const dz = (-this.hiz.x * s - this.hiz.y * c) * dt;
    const L = Math.hypot(dx, dz);
    if (L > 1e-5) {
      // Duvar boyunca kayar
      for (const [a, e] of [
        [dx, dz],
        [dx, 0],
        [0, dz],
      ] as const) {
        const h = this.gecer(this.yer.x + a, this.yer.z + e);
        if (h == null) continue;
        this.yer.x += a;
        this.yer.z += e;
        this.yer.y += (h - this.yer.y) * Math.min(1, dt * 12);
        this.kay += L;
        this.adim += L;
        if (this.adim > (kos ? 1.05 : 0.74)) {
          this.adim = 0;
          this.ses.adim(this.s.v.gok.ic ? 'tas' : 'toprak');
        }
        break;
      }
    }
    const v = Math.min(1, L / Math.max(dt, 1e-4) / 1.5);
    kam.position.set(this.yer.x, this.yer.y + this.goz + Math.sin(this.kay * 8.4) * 0.018 * v, this.yer.z);
    kam.rotation.set(this.egim + Math.sin(this.s.t * 33) * sars * 0.012, this.yon + Math.sin(this.s.t * 27 + 1) * sars * 0.01, 0, 'YXZ');
    kam.updateMatrixWorld();
  }
}
