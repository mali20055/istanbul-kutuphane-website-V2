// Plan verisinden 3D sahne (K-30, K-33). Saf kurulum: React yok, kare döngüsü yok.
import * as THREE from 'three';
import { layoutFace, planCells, type CellBox, type Face, type Plan } from '@/lib/plan/model';
import type { CellFill } from '@/lib/plan/fills';
import { mergeParts, type Contact, type Part } from './cabinet';
import type { Kit } from './materials';
import { hash, spineDims, SPINE_INSET, type CellSpines, type DecalSlot } from './spines';

export const S = 0.01; // cm → m
export const T = 1.8; // tahta kalınlığı (cm)
export const GOLD = '#c9a45a';

type Seg = { at: number; a: number; b: number };

/** Aynı doğru üzerindeki parçaları birleştirir (çakışan tahtalar titremesin). */
function union(segs: Seg[]): Seg[] {
  const byLine = new Map<number, Seg[]>();
  for (const s of segs) {
    const k = Math.round(s.at * 10) / 10;
    byLine.set(k, [...(byLine.get(k) ?? []), { ...s, at: k }]);
  }
  const out: Seg[] = [];
  for (const list of byLine.values()) {
    list.sort((p, q) => p.a - q.a);
    let cur = { ...list[0] };
    for (const s of list.slice(1)) {
      if (s.a <= cur.b + 0.01) cur.b = Math.max(cur.b, s.b);
      else (out.push(cur), (cur = { ...s }));
    }
    out.push(cur);
  }
  return out;
}

function labelSprite(text: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(21,17,13,.82)';
  g.beginPath();
  g.arc(64, 64, 58, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = GOLD;
  g.lineWidth = 5;
  g.stroke();
  g.fillStyle = '#f1e6cf';
  g.font = 'bold 64px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 64, 70);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  // Ekranda sabit boy: uzaktan okunur, yakından bakınca sahneyi kapatmaz
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: true, transparent: true, toneMapped: false, sizeAttenuation: false }));
  sp.scale.set(0.05, 0.05, 1);
  sp.renderOrder = 10;
  return sp;
}

/** Bir gözün bir sonraki kitabı nereye koyacağı: buildScene'deki formülle aynı (yeniden kurulunca kitap aynı yerde). */
export type Slot = {
  pieceId: string;
  g: THREE.Group;
  hit: THREE.Mesh;
  X: (fx: number) => number;
  sign: number;
  base: number;
  avail: number;
  slice: number;
  zA: number;
  xMid: number;
  w: number;
  cursor: number;
  end: number;
  count: number;
};

export type Built = {
  root: THREE.Group;
  hits: THREE.Mesh[];
  byKey: Map<string, THREE.Mesh>;
  pieces: Map<string, THREE.Group>;
  slots: Map<string, Slot>;
  decals: DecalSlot[];
};

export const keyOf = (pieceId: string, b: Pick<CellBox, 'side' | 'band' | 'col' | 'cell'> & { row?: 1 | 2 }) => `${pieceId}|${b.side}|${b.band}|${b.col}|${b.cell}|${b.row ?? 1}`;

const WHITE = new THREE.Color('#ffffff');
const BACK = new THREE.Color('#d6c9b2');

export function buildScene(plan: Plan, fills: Map<string, CellFill> | undefined, kit: Kit, o: { shadows: boolean; bakedAO: number }): Built {
  const { shadows } = o;
  const root = new THREE.Group();
  const hits: THREE.Mesh[] = [];
  const byKey = new Map<string, THREE.Mesh>();
  const pieces = new Map<string, THREE.Group>();
  const slots = new Map<string, Slot>();
  const decals: DecalSlot[] = [];
  const box = (parent: THREE.Object3D, mat: THREE.Material, cx: number, cy: number, cz: number, sx: number, sy: number, sz: number) => {
    const m = new THREE.Mesh(kit.unit, mat);
    m.position.set(cx * S, cy * S, cz * S);
    m.scale.set(Math.max(sx, 0.1) * S, Math.max(sy, 0.1) * S, Math.max(sz, 0.1) * S);
    m.castShadow = shadows;
    m.receiveShadow = shadows;
    parent.add(m);
    return m;
  };

  // Zemin (parke; tahta boyu her odada gerçek ölçüde)
  for (const [i, r] of plan.rooms.entries()) {
    const geo = new THREE.PlaneGeometry(r.w * S, r.d * S);
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) * r.w + r.x) / 160, (uv.getY(k) * r.d - r.y) / 160);
    const floor = new THREE.Mesh(geo, i % 2 ? kit.floor2 : kit.floor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set((r.x + r.w / 2) * S, 0, (r.y + r.d / 2) * S);
    floor.receiveShadow = shadows;
    root.add(floor);
  }
  // Duvarlar: yarı saydam cam gibi; süpürgelik
  for (const r of plan.rooms) {
    const edges: { x0: number; y0: number; x1: number; y1: number }[] = [
      { x0: r.x, y0: r.y, x1: r.x + r.w, y1: r.y },
      { x0: r.x, y0: r.y + r.d, x1: r.x + r.w, y1: r.y + r.d },
      { x0: r.x, y0: r.y, x1: r.x, y1: r.y + r.d },
      { x0: r.x + r.w, y0: r.y, x1: r.x + r.w, y1: r.y + r.d },
    ];
    for (const e of edges) {
      const horiz = e.y0 === e.y1;
      // Başka bir odaya açılan kısım duvar değildir (L biçimli oda).
      let parts: [number, number][] = [horiz ? [e.x0, e.x1] : [e.y0, e.y1]];
      for (const q of plan.rooms) {
        if (q === r) continue;
        const touches = horiz ? q.y === e.y0 || q.y + q.d === e.y0 : q.x === e.x0 || q.x + q.w === e.x0;
        if (!touches) continue;
        const [qa, qb] = horiz ? [q.x, q.x + q.w] : [q.y, q.y + q.d];
        parts = parts.flatMap(([a, b]) => (qb <= a || qa >= b ? [[a, b]] : ([[a, Math.max(a, qa)], [Math.min(b, qb), b]] as [number, number][]).filter(([s, t]) => t - s > 1)));
      }
      for (const [a, b] of parts) {
        const len = b - a;
        const mid = (a + b) / 2;
        const [cx, cz] = horiz ? [mid, e.y0] : [e.x0, mid];
        const [sx, sz] = horiz ? [len, 2] : [2, len];
        const wall = new THREE.Mesh(kit.unit, kit.wall);
        wall.position.set(cx * S, (plan.wallH / 2) * S, cz * S);
        wall.scale.set(sx * S, plan.wallH * S, sz * S);
        wall.userData.noAO = true;
        root.add(wall);
        box(root, kit.base, cx, 4, cz, sx + 0.5, 8, sz + 0.5);
      }
    }
  }

  let spineTotal = 0;
  const cellsByPiece = planCells(plan);
  const zoneLabelled = new Set<string>();

  for (const p of plan.pieces) {
    const g = new THREE.Group();
    g.position.set(p.x * S, 0, p.y * S);
    g.rotation.y = (-p.rot * Math.PI) / 180;
    g.userData.pieceId = p.id;
    root.add(g);
    pieces.set(p.id, g);
    const seed = hash(p.id);

    if (p.kind === 'door') {
      const geo = mergeParts([{ c: [0, p.h / 2, 0], s: [p.w, p.h, Math.min(p.d, 6)], color: WHITE, seed }], { x0: -p.w / 2, x1: p.w / 2, y1: p.h }, 0);
      const m = new THREE.Mesh(geo, kit.door);
      m.castShadow = m.receiveShadow = shadows;
      g.add(m);
      continue;
    }

    // Yere temas gölgesi
    const blob = new THREE.Mesh(new THREE.PlaneGeometry((p.w + 16) * S, (p.d + 16) * S), kit.blob);
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.002;
    blob.renderOrder = 1;
    blob.userData.noAO = true;
    g.add(blob);

    const parts: Part[] = [];
    const spines: { m: THREE.Matrix4; c: THREE.Color }[] = [];
    const boxes = cellsByPiece.get(p.id) ?? [];
    const sides: ['front' | 'back', Face][] = [['front', p.front]];
    if (p.back) sides.push(['back', p.back]);
    for (const [side, f] of sides) {
      const depth = p.back ? p.d / 2 : p.d;
      // Ön yüz: z ∈ [zBack, d/2], arka yüz aynalanır. x yüzün solundan ölçülür.
      const sign = side === 'front' ? 1 : -1;
      const zFront = (sign * p.d) / 2;
      const zBack = zFront - sign * depth;
      const zMid = (zFront + zBack) / 2;
      const X = (fx: number) => (side === 'front' ? fx - p.w / 2 : p.w / 2 - fx);
      const lsign = (s: 1 | -1) => (side === 'front' ? s : (-s as 1 | -1));
      const dinfo = { zFront, sign: sign as 1 | -1, depth };
      const raw = layoutFace(f, p.w, p.h).filter((b) => !b.void);
      const vs: Seg[] = [];
      const hs: Seg[] = [];
      for (const b of raw) {
        vs.push({ at: b.x0, a: b.y0, b: b.y1 }, { at: b.x1, a: b.y0, b: b.y1 });
        hs.push({ at: b.y0, a: b.x0, b: b.x1 }, { at: b.y1, a: b.x0, b: b.x1 });
        parts.push({ c: [X((b.x0 + b.x1) / 2), (b.y0 + b.y1) / 2, zBack + sign * 0.4], s: [b.x1 - b.x0, b.y1 - b.y0, 0.8], color: BACK, depth: dinfo, framed: true, seed: seed + parts.length });
      }
      const V = union(vs).map((s) => ({ ...s, at: Math.min(Math.max(s.at, T / 2), p.w - T / 2) }));
      const H = union(hs).map((s) => ({ ...s, at: Math.min(Math.max(s.at, T / 2), p.h - T / 2) }));
      // Dikey tahtalar: raf tahtalarının değdiği çizgiler (üstü ve altı) koyulaşır
      for (const s of V) {
        const contacts: Contact[] = [];
        for (const h of H) {
          if (h.at < s.a - 0.01 || h.at > s.b + 0.01 || h.a > s.at + T || h.b < s.at - T) continue;
          const sides2: (1 | -1)[] = [];
          if (h.a < s.at - T / 2 - 0.3) sides2.push(-1);
          if (h.b > s.at + T / 2 + 0.3) sides2.push(1);
          for (const sd of sides2) for (const y of [h.at - T / 2, h.at + T / 2]) contacts.push({ normalAxis: 0, normalSign: lsign(sd), along: 1, at: y });
        }
        parts.push({ c: [X(s.at), (s.a + s.b) / 2, zMid], s: [T, s.b - s.a, depth], color: WHITE, depth: dinfo, contacts, seed: seed + parts.length * 7 });
      }
      // Yatay tahtalar: içinden geçen dikmelerin iki yanı koyulaşır
      for (const s of H) {
        const contacts: Contact[] = [];
        for (const v of V) {
          if (v.at <= s.a + 0.3 || v.at >= s.b - 0.3) continue;
          const ys: (1 | -1)[] = [];
          if (v.a < s.at - T / 2 - 0.3) ys.push(-1);
          if (v.b > s.at + T / 2 + 0.3) ys.push(1);
          for (const sd of ys) for (const x of [v.at - T / 2, v.at + T / 2]) contacts.push({ normalAxis: 1, normalSign: sd, along: 0, at: X(x) });
        }
        parts.push({ c: [X((s.a + s.b) / 2), s.at, zMid], s: [s.b - s.a, T, depth], color: WHITE, depth: dinfo, contacts, seed: seed + parts.length * 13 });
      }

      for (const b of boxes.filter((x) => x.side === side && !x.void)) {
        const w = b.x1 - b.x0 - T;
        const h = b.y1 - b.y0 - T;
        const xMid = X((b.x0 + b.x1) / 2);
        // İki sıralı göz: ön sıra yerde ve önde, arka sıra yükselticinin üstünde ve geride.
        const two = b.rows === 2;
        const back = two && b.row === 2;
        const slice = two ? depth / 2 : depth;
        const riser = two ? Math.min(14, Math.max(5, h * 0.28)) : 0;
        const zA = back ? zFront - sign * slice : zFront; // dilimin önü
        const zC = zA - (sign * slice) / 2; // dilimin ortası
        const base = b.y0 + T / 2 + (back ? riser : 0);
        const avail = Math.max(2, b.y1 - T / 2 - base);
        if (back) parts.push({ c: [xMid, b.y0 + T / 2 + riser / 2, zC], s: [w, riser, slice - 0.4], color: WHITE, depth: dinfo, seed: seed + parts.length });

        const hit = new THREE.Mesh(kit.unit, kit.hit);
        hit.position.set(xMid * S, (base + avail / 2) * S, zC * S);
        hit.scale.set(Math.max(w, 1) * S, Math.max(avail, 1) * S, slice * 0.98 * S);
        hit.userData = { pieceId: p.id, box: b };
        g.add(hit);
        hits.push(hit);
        byKey.set(keyOf(p.id, b), hit);

        const fill = fills?.get(b.code);
        let cursor = b.x0 + T / 2 + 0.6;
        const end = b.x1 - T / 2 - 0.6;
        const cell: CellSpines = { x0: b.x0 + T / 2, width: w, avail, books: [] };
        if (fill?.count) {
          for (let i = 0; i < fill.count && spineTotal < 12000; i++, spineTotal++) {
            const info = fill.books[i];
            const { sh, sd, r } = spineDims(b.code, i, avail, slice);
            const sw = info?.w ?? 2.4 + (r % 17) / 10;
            if (cursor + sw > end) break;
            const local = new THREE.Vector3(X(cursor + sw / 2) * S, (base + sh / 2) * S, (zA - sign * (sd / 2 + SPINE_INSET)) * S);
            const m = new THREE.Matrix4().compose(local, new THREE.Quaternion(), new THREE.Vector3(sw * S, sh * S, sd * S));
            const color = info?.color ?? '#6b1f2a';
            spines.push({ m, c: new THREE.Color(color) });
            cell.books.push({ fx: cursor + sw / 2, w: sw, h: sh, info: info ?? { color, w: sw } });
            cursor += sw + 0.12;
          }
        }
        if (cell.books.length && b.code)
          decals.push({
            key: `${p.id}|${b.code}|${side}|${b.row}`,
            sig: String(hash(cell.books.map((k) => `${k.info.color}${k.w}${k.info.title ?? ''}`).join('|'))),
            g,
            center: new THREE.Vector3(xMid * S, (base + avail / 2) * S, (zA - sign * (SPINE_INSET - 0.03)) * S),
            sign,
            w: w * S,
            h: avail * S,
            cell,
          });
        if (b.code && !slots.has(b.code)) slots.set(b.code, { pieceId: p.id, g, hit, X, sign, base, avail, slice, zA, xMid, w, cursor, end, count: fill?.count ?? 0 });
      }
    }

    const mesh = new THREE.Mesh(mergeParts(parts, { x0: -p.w / 2, x1: p.w / 2, y1: p.h }, o.bakedAO), kit.wood);
    mesh.castShadow = mesh.receiveShadow = shadows;
    g.add(mesh);

    if (spines.length) {
      const inst = new THREE.InstancedMesh(kit.unit, kit.spine, spines.length);
      spines.forEach((x, i) => (inst.setMatrixAt(i, x.m), inst.setColorAt(i, x.c)));
      inst.castShadow = inst.receiveShadow = shadows;
      g.add(inst);
    }
    if (p.zone && !zoneLabelled.has(p.zone)) {
      zoneLabelled.add(p.zone);
      const sp = labelSprite(p.zone);
      sp.position.set(0, (p.h + 28) * S, 0);
      g.add(sp);
    }
  }
  return { root, hits, byKey, pieces, slots, decals };
}

/** Sahneyi atar; paylaşılan malzeme, doku ve geometrilere (userData.shared) dokunmaz. */
export function disposeTree(o: THREE.Object3D) {
  o.traverse((n) => {
    const m = n as THREE.Mesh;
    if ((n as THREE.InstancedMesh).isInstancedMesh) (n as THREE.InstancedMesh).dispose();
    if (m.geometry && !m.geometry.userData.shared) m.geometry.dispose();
    const mat = (m as { material?: THREE.Material | THREE.Material[] }).material;
    for (const x of Array.isArray(mat) ? mat : mat ? [mat] : []) {
      if (x.userData.shared) continue;
      const map = (x as THREE.SpriteMaterial).map;
      if (map && !map.userData.shared) map.dispose();
      x.dispose();
    }
  });
}
