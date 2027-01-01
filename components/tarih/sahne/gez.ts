// “İçeri gir”: bakış sürükleyerek, yürüyüş WASD/ok tuşları ya da ekrandaki yön alanıyla. Yürünür alan ızgarasına bağlıdır.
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
  /** Yere dokununca oraya yürü. */
  git(p: T.Vector3) {
    this.hedef = p.clone();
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
    this.he = Math.atan2(d.y - this.goz, Math.hypot(d.x, d.z));
  }
  private gecer(x: number, z: number) {
    const h = this.s.yuru?.y(x, z);
    return h != null && Math.abs(h - this.yer.y) < 0.6 ? h : null;
  }
  kare(dt: number, kam: T.PerspectiveCamera, sars = 0) {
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
