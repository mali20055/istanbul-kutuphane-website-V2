// K-33: dolap geometrisi (tek geometri, gömülü ortam kapanması) ve sırt ölçüleri.
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { mergeParts, type Part } from '@/components/plan/three/cabinet';
import { spineDims } from '@/components/plan/three/spines';
import { detectTier, lower } from '@/components/plan/three/quality';

const W = new THREE.Color('#ffffff');
const depth = { zFront: 15, sign: 1 as const, depth: 30 };

describe('mergeParts', () => {
  it('her yüzün normali dışa bakar ve üçgenler dışarıdan saat yönünün tersine', () => {
    const geo = mergeParts([{ c: [0, 0, 0], s: [10, 4, 2], color: W, seed: 1 }], { x0: -50, x1: 50, y1: 100 }, 1);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const nor = geo.attributes.normal as THREE.BufferAttribute;
    const idx = geo.index!;
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const n = new THREE.Vector3();
    for (let i = 0; i < idx.count; i += 3) {
      a.fromBufferAttribute(pos, idx.getX(i));
      b.fromBufferAttribute(pos, idx.getX(i + 1));
      c.fromBufferAttribute(pos, idx.getX(i + 2));
      const face = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize();
      n.fromBufferAttribute(nor, idx.getX(i));
      expect(face.dot(n)).toBeGreaterThan(0.99);
      // Normal, kutu merkezinden dışarı
      expect(a.clone().add(b).add(c).divideScalar(3).dot(n)).toBeGreaterThan(0);
    }
  });

  it('raf içi derine doğru koyulaşır, ön kenar aydınlık kalır', () => {
    // Yatay raf tahtası: üst yüzün önü (z=15) aydınlık, arkası (z=-15) koyu
    const shelf: Part = { c: [0, 50, 0], s: [60, 1.8, 30], color: W, depth, seed: 2 };
    const geo = mergeParts([shelf], { x0: -100, x1: 100, y1: 200 }, 1);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const nor = geo.attributes.normal as THREE.BufferAttribute;
    const col = geo.attributes.color as THREE.BufferAttribute;
    let front = 0;
    let back = 1;
    for (let i = 0; i < pos.count; i++) {
      if (nor.getY(i) < 0.9) continue; // üst yüz
      const x = pos.getX(i) * 100;
      if (Math.abs(x) > 27) continue; // uçlardan uzak (ara köşeler 26,5 cm)
      const z = pos.getZ(i) * 100;
      if (z > 14.9) front = Math.max(front, col.getX(i));
      if (z < -14.9) back = Math.min(back, col.getX(i));
    }
    expect(front).toBeCloseTo(1, 2);
    expect(back).toBeLessThan(0.6);
  });

  it('başka tahtanın değdiği çizgi koyulaşır; güç 0 iken hiçbir şey koyulaşmaz', () => {
    const post: Part = { c: [0, 50, 0], s: [1.8, 100, 30], color: W, depth, contacts: [{ normalAxis: 0, normalSign: 1, along: 1, at: 40 }], seed: 3 };
    const dark = (strength: number) => {
      const geo = mergeParts([post], { x0: -100, x1: 100, y1: 200 }, strength);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const nor = geo.attributes.normal as THREE.BufferAttribute;
      const col = geo.attributes.color as THREE.BufferAttribute;
      let onLine = 1;
      let off = 0;
      for (let i = 0; i < pos.count; i++) {
        if (nor.getX(i) < 0.9 || pos.getZ(i) * 100 < 14.9) continue; // +X yüzünün ön kenarı
        const y = pos.getY(i) * 100;
        if (Math.abs(y - 40) < 0.01) onLine = Math.min(onLine, col.getX(i));
        else if (y > 43 && y < 97) off = Math.max(off, col.getX(i));
      }
      return { onLine, off };
    };
    const d = dark(1);
    expect(d.onLine).toBeLessThan(d.off - 0.2);
    const none = dark(0);
    expect(none.onLine).toBeCloseTo(1, 5);
  });

  it('kenar bilgisi her köşede yüz ölçüsünde', () => {
    const geo = mergeParts([{ c: [0, 0, 0], s: [20, 10, 4], color: W, seed: 4 }], { x0: -50, x1: 50, y1: 50 }, 1);
    const e = geo.attributes.aEdge as THREE.BufferAttribute;
    for (let i = 0; i < e.count; i++) {
      expect(e.getX(i)).toBeGreaterThanOrEqual(0);
      expect(e.getX(i)).toBeLessThanOrEqual(e.getZ(i) + 1e-6);
      expect(e.getY(i)).toBeLessThanOrEqual(e.getW(i) + 1e-6);
    }
  });
});

describe('sırt ölçüleri', () => {
  it('aynı göz ve sıra her kurulumda aynı; göze sığar', () => {
    const a = spineDims('A1-1', 3, 32, 28);
    expect(spineDims('A1-1', 3, 32, 28)).toEqual(a);
    expect(a.sh).toBeLessThanOrEqual(32 - 1.5);
    expect(a.sd).toBeLessThanOrEqual(28 - 2);
    expect(spineDims('A1-1', 4, 32, 28).r).not.toBe(a.r);
  });
});

describe('kalite seviyesi', () => {
  const gl = (gpu: string) =>
    ({
      getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }),
      getParameter: () => gpu,
    }) as unknown as WebGLRenderingContext;
  it('yazılım çizici hafif, güçlü masaüstü yüksek, seviye bir kademe düşer', () => {
    expect(detectTier(gl('Google SwiftShader'), false)).toBe('low');
    const nav = globalThis.navigator as unknown as { deviceMemory?: number } | undefined;
    if (nav) expect(['high', 'medium']).toContain(detectTier(gl('NVIDIA GeForce RTX 3060'), false));
    expect(lower('high')).toBe('medium');
    expect(lower('medium')).toBe('low');
  });
});
