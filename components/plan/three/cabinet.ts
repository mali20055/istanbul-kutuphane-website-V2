// Dolap geometrisi (K-33): bir dolabın bütün tahtaları tek geometride (tek çizim çağrısı).
// Her köşeye "gömülü ortam kapanması" işlenir: rafın içi derine doğru, tahtaların birleştiği çizgiler ve
// göz arkalığının kenarları koyulaşır. Ahşap damarı her tahtada uzun kenar boyunca akar.
import * as THREE from 'three';

type V3 = [number, number, number];
type Axis = 0 | 1 | 2;
type Sign = 1 | -1;

/** Bir yüzde, başka bir tahtanın değdiği çizgi (o çizgi koyulaşır). */
export type Contact = { normalAxis: Axis; normalSign: Sign; along: Axis; at: number };

export type Part = {
  /** Dolabın yerel koordinatında merkez ve boyut (cm). */
  c: V3;
  s: V3;
  color: THREE.Color;
  /** Derinlik ölçüsü: ön yüz z'si ve yönü (raf içi ne kadar derinse o kadar koyu). Yoksa derinlik terimi yok. */
  depth?: { zFront: number; sign: Sign; depth: number };
  contacts?: Contact[];
  /** Göz arkalığı: içe bakan yüzün dört kenarı koyulaşır. */
  framed?: boolean;
  seed: number;
};

export type Bounds = { x0: number; x1: number; y1: number };

const S = 0.01;
const DEPTH_K = 0.46;
const LINE_K = 0.34;

/** Parçaları tek BufferGeometry'de birleştirir. strength: gömülü ortam kapanmasının gücü (0–1). */
export function mergeParts(parts: Part[], bounds: Bounds, strength: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const edge: number[] = [];
  const idx: number[] = [];
  const tmp = new THREE.Color();

  for (const p of parts) {
    const lo: V3 = [p.c[0] - p.s[0] / 2, p.c[1] - p.s[1] / 2, p.c[2] - p.s[2] / 2];
    const long = (p.s[0] >= p.s[1] && p.s[0] >= p.s[2] ? 0 : p.s[1] >= p.s[2] ? 1 : 2) as Axis;
    const ox = ((p.seed % 997) / 997) * 7;
    const oy = (((p.seed >> 10) % 991) / 991) * 7;

    for (const a of [0, 1, 2] as Axis[])
      for (const sg of [1, -1] as Sign[]) {
        const b = ((a + 1) % 3) as Axis;
        const c = ((a + 2) % 3) as Axis;
        const Lb = p.s[b];
        const Lc = p.s[c];
        const at = sg > 0 ? lo[a] + p.s[a] : lo[a];
        // Dış yüzler: dolabın dışı (yan, üst) ve arkaya bakan yüzler aydınlık kalır.
        const outer =
          (a === 0 && sg > 0 && lo[0] + p.s[0] >= bounds.x1 - 0.01) ||
          (a === 0 && sg < 0 && lo[0] <= bounds.x0 + 0.01) ||
          (a === 1 && sg > 0 && lo[1] + p.s[1] >= bounds.y1 - 0.01) ||
          (a === 2 && !!p.depth && sg === -p.depth.sign);
        const facing = a === 2 && !!p.depth && sg === p.depth.sign;
        const lines = (p.contacts ?? []).filter((k) => k.normalAxis === a && k.normalSign === sg);
        const ends = !outer && !facing && (long === b || long === c);

        const breaks = (ax: Axis, L: number) => {
          const e = Math.min(3.5, L / 3);
          const set = new Set([0, e, L - e, L].map((v) => Math.round(v * 1000) / 1000));
          for (const k of lines)
            if (k.along === ax) {
              const r = k.at - lo[ax];
              if (r > 0.01 && r < L - 0.01) for (const v of [r - e, r, r + e]) if (v > 0 && v < L) set.add(Math.round(v * 1000) / 1000);
            }
          return [...set].sort((x, y) => x - y);
        };
        const ub = breaks(b, Lb);
        const vc = breaks(c, Lc);
        const base = pos.length / 3;
        // Damar yönü: tahtanın uzun ekseni bu yüzdeyse onun boyunca, değilse yüzün uzun kenarı boyunca
        const grainB = long === b || (long !== c && Lb >= Lc);

        for (const v of vc)
          for (const u of ub) {
            const P: V3 = [0, 0, 0];
            P[a] = at;
            P[b] = lo[b] + u;
            P[c] = lo[c] + v;
            pos.push(P[0] * S, P[1] * S, P[2] * S);
            const N: V3 = [0, 0, 0];
            N[a] = sg;
            nor.push(N[0], N[1], N[2]);
            const g = grainB ? u : v;
            const o = grainB ? v : u;
            uv.push(g / 120 + ox, o / 30 + oy);
            edge.push(u, v, Lb, Lc);

            let ao = 1;
            if (p.depth && !outer) {
              const t = Math.min(1, Math.max(0, (p.depth.sign * (p.depth.zFront - P[2])) / p.depth.depth));
              ao *= 1 - DEPTH_K * Math.pow(t, 1.15);
            }
            if (a === 1 && sg < 0 && !outer) ao *= 0.86; // tahtanın altı
            const onEnd = (ax: Axis, r: number, L: number) => long === ax && (r < 0.001 || r > L - 0.001);
            if (ends && (onEnd(b, u, Lb) || onEnd(c, v, Lc))) ao *= 1 - LINE_K;
            for (const k of lines) if (Math.abs(P[k.along] - k.at) < 0.002) ao *= 1 - LINE_K;
            if (p.framed && facing && (u < 0.001 || u > Lb - 0.001 || v < 0.001 || v > Lc - 0.001)) ao *= 1 - LINE_K;
            const f = 1 - strength * (1 - ao);
            tmp.copy(p.color).multiplyScalar(f);
            col.push(tmp.r, tmp.g, tmp.b);
          }

        const nu = ub.length;
        for (let j = 0; j < vc.length - 1; j++)
          for (let i = 0; i < nu - 1; i++) {
            const v00 = base + j * nu + i;
            const v10 = v00 + 1;
            const v01 = v00 + nu;
            const v11 = v01 + 1;
            if (sg > 0) idx.push(v00, v10, v11, v00, v11, v01);
            else idx.push(v00, v11, v10, v00, v01, v11);
          }
      }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('aEdge', new THREE.Float32BufferAttribute(edge, 4));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  geo.computeBoundingBox();
  return geo;
}
