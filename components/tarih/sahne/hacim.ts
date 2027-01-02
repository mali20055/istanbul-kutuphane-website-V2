// Uçuşun çarpışma hacmi: sahnenin duran yüzeyleri (yapı, zemin, eşya, ağaç) bir kez küplere işlenir; drone dolu küpe girmez.
// Önceden pişmiş bir dosya gerekmez: ağlar zaten bellekte durur, işleme karelere bölünür.
import * as T from 'three';
import type { SahneVeri } from './tipler';

/** Üçgen başına ayrılan küp sınırı: 24 milyon küp = 3 MB. */
const ENCOK = 24e6;

export interface UcusAlani {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  /** En yüksek uçuş (m). */
  ust: number;
}

/** Uçulacak kutu: yürünen alan ile kamera duraklarının gördüğü yer, dışarıda biraz pay ile. */
export function ucusAlani(v: SahneVeri, an = ''): UcusAlani {
  const ek = v.gez?.alanlar?.[an]?.alan;
  const a = ek ?? v.gez?.alan ?? [v.odak[0] - v.yaricap, v.odak[1] - v.yaricap, v.odak[0] + v.yaricap, v.odak[1] + v.yaricap];
  const ic = v.gok.ic;
  const k = { x0: a[0], z0: a[1], x1: a[2], z1: a[3], ust: 0 };
  const en = Math.max(a[2] - a[0], a[3] - a[1]);
  const pay = ic ? 1 : Math.min(45, Math.max(14, en * 0.3));
  const uzak = Math.max(v.yaricap * 1.3, en * 0.75);
  const [mx, mz] = [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2];
  let tepe = 0;
  for (const c of Object.values(v.cekim))
    for (const d of c.yol) {
      if (Math.hypot(d.p[0] - mx, d.p[2] - mz) > uzak) continue;
      k.x0 = Math.min(k.x0, d.p[0]);
      k.x1 = Math.max(k.x1, d.p[0]);
      k.z0 = Math.min(k.z0, d.p[2]);
      k.z1 = Math.max(k.z1, d.p[2]);
      tepe = Math.max(tepe, d.p[1]);
    }
  k.x0 -= pay;
  k.z0 -= pay;
  k.x1 += pay;
  k.z1 += pay;
  // Açık havada en az 24 m'ye çıkılır; kapalı yerde sınırı tavan koyar
  k.ust = ic ? Math.max(tepe + 1, 6) : Math.min(140, Math.max(24, tepe * 1.15));
  return k;
}

export class Hacim {
  private d: Uint8Array;
  readonly en: number;
  readonly boy: number;
  readonly kat: number;
  readonly adim: number;
  readonly taban: number;
  hazir = false;
  constructor(
    public a: UcusAlani,
    taban: number,
    ic: boolean,
  ) {
    this.taban = taban;
    const [X, Y, Z] = [a.x1 - a.x0, a.ust + 3 - taban, a.z1 - a.z0];
    this.adim = Math.max(ic ? 0.16 : 0.35, Math.cbrt((X * Y * Z) / ENCOK));
    this.en = Math.ceil(X / this.adim) + 1;
    this.boy = Math.ceil(Z / this.adim) + 1;
    this.kat = Math.ceil(Y / this.adim) + 1;
    this.d = new Uint8Array(Math.ceil((this.en * this.boy * this.kat) / 8));
  }
  private isaret(i: number, k: number, j: number) {
    if (i < 0 || j < 0 || k < 0 || i >= this.en || j >= this.boy || k >= this.kat) return;
    const n = (k * this.boy + j) * this.en + i;
    this.d[n >> 3]! |= 1 << (n & 7);
  }
  private dolu(i: number, k: number, j: number) {
    if (i < 0 || j < 0 || k < 0 || i >= this.en || j >= this.boy || k >= this.kat) return false;
    const n = (k * this.boy + j) * this.en + i;
    return (this.d[n >> 3]! & (1 << (n & 7))) !== 0;
  }
  doluMu(x: number, y: number, z: number) {
    const c = this.adim;
    return this.dolu(Math.round((x - this.a.x0) / c), Math.round((y - this.taban) / c), Math.round((z - this.a.z0) / c));
  }
  /** Duran ağları işler; her dilimde en çok birkaç bin üçgen. Ağacın yalnız gövdesi ve kalın dalları engeldir, yaprağı değil. */
  *isle(kok: T.Object3D): Generator<unknown> {
    const P = new Float32Array(9);
    const M = new T.Matrix4();
    const I = new T.Matrix4();
    const c = this.adim;
    const { x0, z0, x1, z1, ust } = this.a;
    const taban = this.taban;
    const kutu = new T.Box3(new T.Vector3(x0 - c, taban - c, z0 - c), new T.Vector3(x1 + c, ust + 4, z1 + c));
    const kure = new T.Sphere();
    const L: T.Mesh[] = [];
    kok.traverse((x) => {
      if ((x as T.Mesh).isMesh && x.userData.golgeAtar !== undefined && x.name !== 'cim' && !x.name.startsWith('agac:')) L.push(x as T.Mesh);
    });
    let say = 0;
    for (const o of L) {
      const g = o.geometry;
      const p = g.getAttribute('position');
      const ix = g.index;
      if (!p) continue;
      if (!g.boundingSphere) g.computeBoundingSphere();
      const N = (ix ? ix.count : p.count) - 2;
      // Köşeler bir kez açılır (sıkıştırılmış öznitelikler tek tek okununca yavaştır)
      const V = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        V[i * 3] = p.getX(i);
        V[i * 3 + 1] = p.getY(i);
        V[i * 3 + 2] = p.getZ(i);
      }
      yield;
      const im = (o as T.InstancedMesh).isInstancedMesh ? (o as T.InstancedMesh) : null;
      for (let n = 0; n < (im ? im.count : 1); n++) {
        M.copy(o.matrixWorld);
        if (im) {
          im.getMatrixAt(n, I);
          M.multiply(I);
        }
        if (!kutu.intersectsSphere(kure.copy(g.boundingSphere!).applyMatrix4(M))) continue;
        const e = M.elements;
        for (let t = 0; t < N; t += 3) {
          if (++say % 6000 === 0) yield;
          for (let q = 0; q < 3; q++) {
            const s = (ix ? ix.getX(t + q) : t + q) * 3;
            const [a, b, d] = [V[s]!, V[s + 1]!, V[s + 2]!];
            P[q * 3] = e[0]! * a + e[4]! * b + e[8]! * d + e[12]!;
            P[q * 3 + 1] = e[1]! * a + e[5]! * b + e[9]! * d + e[13]!;
            P[q * 3 + 2] = e[2]! * a + e[6]! * b + e[10]! * d + e[14]!;
          }
          const ax = P[0]!, ay = P[1]!, az = P[2]!, bx = P[3]!, by = P[4]!, bz = P[5]!, cx = P[6]!, cy = P[7]!, cz = P[8]!;
          if (Math.max(ax, bx, cx) < x0 || Math.min(ax, bx, cx) > x1 || Math.max(az, bz, cz) < z0 || Math.min(az, bz, cz) > z1 || Math.min(ay, by, cy) > ust + 3 || Math.max(ay, by, cy) < taban) continue;
          const u = Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az), Math.hypot(cx - bx, cy - by, cz - bz));
          const k = Math.min(900, Math.ceil(u / (c * 0.8)));
          for (let i = 0; i <= k; i++) {
            const f = k ? i / k : 0;
            for (let j = 0; j <= k - i; j++) {
              const h = k ? j / k : 0;
              const w = 1 - f - h;
              this.isaret(Math.round((ax * w + bx * f + cx * h - x0) / c), Math.round((ay * w + by * f + cy * h - taban) / c), Math.round((az * w + bz * f + cz * h - z0) / c));
            }
          }
          if (k > 60) {
            say += (k * k) >> 1;
            if (k > 110) yield;
          }
        }
      }
    }
    this.hazir = true;
  }
  /** Yarıçapın içindeki dolu küplerin itişi (0: boş). `o` yönü alır; dönen değer doluluğun en yakın uzaklığıdır. */
  itis(x: number, y: number, z: number, r: number, o: T.Vector3) {
    o.set(0, 0, 0);
    const c = this.adim;
    const k = Math.ceil(r / c);
    const i0 = Math.round((x - this.a.x0) / c);
    const j0 = Math.round((z - this.a.z0) / c);
    const k0 = Math.round((y - this.taban) / c);
    let enaz = Infinity;
    for (let b = -k; b <= k; b++)
      for (let j = -k; j <= k; j++)
        for (let i = -k; i <= k; i++) {
          if (!this.dolu(i0 + i, k0 + b, j0 + j)) continue;
          const dx = x - (this.a.x0 + (i0 + i) * c);
          const dy = y - (this.taban + (k0 + b) * c);
          const dz = z - (this.a.z0 + (j0 + j) * c);
          const d = Math.hypot(dx, dy, dz);
          if (d > r) continue;
          enaz = Math.min(enaz, d);
          const g = (1 - d / r) ** 2 / Math.max(d, 0.02);
          o.x += dx * g;
          o.y += dy * g;
          o.z += dz * g;
        }
    if (enaz < Infinity && o.lengthSq() > 1e-9) o.normalize().multiplyScalar(1 - enaz / r);
    return enaz;
  }
  /** Işının ilk dolu küpe uzaklığı (yoksa `enCok`). */
  isin(p: T.Vector3, y: T.Vector3, enCok: number) {
    for (let t = this.adim * 2; t < enCok; t += this.adim * 0.7) if (this.doluMu(p.x + y.x * t, p.y + y.y * t, p.z + y.z * t)) return t;
    return enCok;
  }
}
