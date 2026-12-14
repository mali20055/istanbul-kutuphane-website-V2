// Kitap sırtları (K-33). Kitaplar InstancedMesh kutuları olarak durur; kameraya yakın gözlerde kutuların
// önüne o gözün "sırt resmi" konur: her kitap kendi renginde, yuvarlak sırt gölgesi, başlığı ve yazarı.
// Sırt resimleri tembel üretilir (yakına gelince), sınırlı sayıda tutulur, uzaklaşınca atılır.
import * as THREE from 'three';
import type { SpineInfo } from '@/lib/plan/fills';

export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Bir sırtın yüksekliği ve derinliği (cm): göz kodundan ve sırasından; sahne her kurulduğunda aynı. */
export function spineDims(code: string, i: number, avail: number, slice: number) {
  const r = hash(`${code}:${i}`);
  return { sh: Math.min(avail - 1.5, 19 + ((r >> 5) % 90) / 10), sd: Math.min(slice - 2, 15 + ((r >> 9) % 60) / 10), r };
}

/** Sırt yüzleri gözün önünden bu kadar içeride (cm): hepsi aynı düzlemde. */
export const SPINE_INSET = 1;

export type CellSpines = {
  /** Gözün iç solu (yüz koordinatı, cm), iç genişliği ve sırtların taban yüksekliği. */
  x0: number;
  width: number;
  avail: number;
  books: { fx: number; w: number; h: number; info: SpineInfo }[];
};

function luminance(hex: string) {
  const c = new THREE.Color(hex);
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; // doğrusal
}

/** Bir gözün sırt resmi. Arka plan saydam; yalnız sırtlar çizilir. */
export function drawCell(cell: CellSpines, px: number): HTMLCanvasElement {
  const scale = Math.min(px, 1024 / cell.width, 512 / cell.avail);
  const W = Math.max(8, Math.round(cell.width * scale));
  const H = Math.max(8, Math.round(cell.avail * scale));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  for (const b of cell.books) {
    const x = (b.fx - b.w / 2 - cell.x0) * scale;
    const w = b.w * scale;
    const h = b.h * scale;
    const y = H - h;
    const r = hash(`${b.info.color}${b.info.title ?? ''}${b.fx}`);
    g.fillStyle = b.info.color;
    g.fillRect(x, y, w, h);
    // Yuvarlak sırt: kenarlar koyu, sol üçte birde hafif parlaklık
    const grad = g.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, 'rgba(0,0,0,.42)');
    grad.addColorStop(0.18, 'rgba(0,0,0,.06)');
    grad.addColorStop(0.36, 'rgba(255,255,255,.10)');
    grad.addColorStop(0.62, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,.48)');
    g.fillStyle = grad;
    g.fillRect(x, y, w, h);
    const light = luminance(b.info.color) < 0.18;
    const ink = light ? 'rgba(246,236,214,.92)' : 'rgba(28,20,14,.88)';
    const accent = light ? 'rgba(214,176,96,.85)' : 'rgba(60,40,24,.6)';
    // Cilt bantları (bazı kitaplarda)
    if (r % 3 !== 0 && w > 4) {
      g.fillStyle = accent;
      const bh = Math.max(1, scale * 0.25);
      for (const fy of r % 2 ? [0.07, 0.93] : [0.1, 0.13, 0.87, 0.9]) g.fillRect(x + w * 0.08, y + h * fy, w * 0.84, bh);
    }
    // Başlık: yukarıdan aşağı okunur (sırtın uzun ekseninde)
    const title = b.info.title?.trim();
    if (title && w >= 6) {
      const fs = Math.min(w * 0.5, scale * 1.15);
      if (fs >= 5) {
        g.save();
        g.translate(x + w / 2, y + h * 0.16);
        g.rotate(Math.PI / 2);
        g.fillStyle = ink;
        g.textBaseline = 'middle';
        g.textAlign = 'left';
        g.font = `600 ${fs}px Georgia, 'Times New Roman', serif`;
        const maxLen = h * (b.info.author ? 0.52 : 0.72);
        let t = title.toLocaleUpperCase('tr-TR');
        while (t.length > 1 && g.measureText(t).width > maxLen) t = t.slice(0, -2) + '…';
        g.fillText(t, 0, 0);
        const author = b.info.author?.trim();
        if (author && h > 14 * scale) {
          g.font = `${fs * 0.78}px system-ui, sans-serif`;
          let a = author;
          const rest = h * 0.18;
          while (a.length > 1 && g.measureText(a).width > rest) a = a.slice(0, -2) + '…';
          g.globalAlpha = 0.8;
          g.fillText(a, h * 0.62, 0);
        }
        g.restore();
      }
    }
  }
  return c;
}

/** Sırt resmi düzlemi: gözün iç genişliği × kullanılabilir yükseklik. */
export type DecalSlot = {
  key: string;
  /** İmza: göz içeriği değişince resim yeniden çizilir. */
  sig: string;
  g: THREE.Group;
  /** Gözün yerel merkezi (dolap grubunda, metre) ve yönü. */
  center: THREE.Vector3;
  sign: number;
  w: number;
  h: number;
  cell: CellSpines;
};

type Entry = { tex: THREE.CanvasTexture; mat: THREE.MeshStandardMaterial; sig: string; used: number; mesh: THREE.Mesh | null };

/** Yakındaki gözlerin sırt resimlerini üretir ve tutar. */
export class SpineDecals {
  private cache = new Map<string, Entry>();
  private slots: DecalSlot[] = [];
  private plane = new THREE.PlaneGeometry(1, 1);
  private last = new THREE.Vector3(1e9, 0, 0);
  private lastDir = new THREE.Vector3();
  private dirty = true;
  private frustum = new THREE.Frustum();
  private m = new THREE.Matrix4();
  private tick = 0;

  constructor(
    private px: number,
    private dist: number,
    private cap: number,
    private aniso: number,
  ) {
    this.plane.userData.shared = true;
  }

  /** Sahne yeniden kurulunca: önceki düzlemler eski gruplarla gider, dokular kalır. */
  setSlots(slots: DecalSlot[]) {
    for (const e of this.cache.values()) {
      e.mesh?.parent?.remove(e.mesh);
      e.mesh = null;
    }
    this.slots = slots;
    this.dirty = true;
  }

  /** Kare başında çağrılır. Yeni sırt resmi eklediyse true (bir kare daha çizilmeli). */
  update(camera: THREE.Camera): boolean {
    camera.updateMatrixWorld();
    const pos = camera.getWorldPosition(new THREE.Vector3());
    const dir = camera.getWorldDirection(new THREE.Vector3());
    if (!this.dirty && pos.distanceTo(this.last) < 0.08 && dir.angleTo(this.lastDir) < 0.05) return false;
    this.tick++;
    this.m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.m);
    const near: { s: DecalSlot; d: number }[] = [];
    const wp = new THREE.Vector3();
    const sphere = new THREE.Sphere();
    for (const s of this.slots) {
      if (!s.g.visible) continue;
      wp.copy(s.center).applyMatrix4(s.g.matrixWorld);
      const d = wp.distanceTo(pos);
      if (d > this.dist) continue;
      sphere.set(wp, Math.max(s.w, s.h) * 0.75);
      if (!this.frustum.intersectsSphere(sphere)) continue;
      // Gözün arkasından bakılıyorsa sırtlar görünmez
      const n = new THREE.Vector3(0, 0, s.sign).transformDirection(s.g.matrixWorld);
      if (n.dot(wp.clone().sub(pos)) > 0) continue;
      near.push({ s, d });
    }
    near.sort((a, b) => a.d - b.d);
    let made = 0;
    let more = false;
    const want = new Set<string>();
    for (const { s } of near.slice(0, this.cap)) {
      want.add(s.key);
      let e = this.cache.get(s.key);
      if (!e || e.sig !== s.sig) {
        if (made >= 4) {
          more = true;
          continue;
        }
        if (e) this.drop(s.key);
        const tex = new THREE.CanvasTexture(drawCell(s.cell, this.px));
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = this.aniso;
        const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 0.74, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
        mat.userData.shared = true; // sahne yeniden kurulurken atılmasın: bu sınıf yönetir
        e = { tex, mat, sig: s.sig, used: this.tick, mesh: null };
        this.cache.set(s.key, e);
        made++;
      }
      e.used = this.tick;
      if (!e.mesh || e.mesh.parent !== s.g) {
        const mesh = new THREE.Mesh(this.plane, e.mat);
        mesh.position.copy(s.center);
        mesh.scale.set(s.w, s.h, 1);
        if (s.sign < 0) mesh.rotation.y = Math.PI;
        mesh.receiveShadow = true;
        mesh.userData.noAO = true;
        s.g.add(mesh);
        e.mesh = mesh;
      }
    }
    // Sınırı aşan ve artık uzak olanlar atılır
    if (this.cache.size > this.cap) {
      const old = [...this.cache.entries()].filter(([k]) => !want.has(k)).sort((a, b) => a[1].used - b[1].used);
      for (const [k] of old.slice(0, this.cache.size - this.cap)) this.drop(k);
    }
    if (!more) {
      this.dirty = false;
      this.last.copy(pos);
      this.lastDir.copy(dir);
    }
    return made > 0 || more;
  }

  private drop(key: string) {
    const e = this.cache.get(key);
    if (!e) return;
    e.mesh?.parent?.remove(e.mesh);
    e.tex.dispose();
    e.mat.dispose();
    this.cache.delete(key);
  }

  dispose() {
    for (const k of [...this.cache.keys()]) this.drop(k);
    this.plane.dispose();
  }
}
