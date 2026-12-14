'use client';
// 3D kütüphane (K-30). Plan verisinden düz three.js ile kurulur (React sarmalayıcısı yok: tek bağımlılık `three`).
// Kare yalnız gerektiğinde çizilir (döndürürken, değişince); boşta GPU çalışmaz.
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Box, Eye, ScanSearch } from 'lucide-react';
import { frontNormal, layoutFace, planBounds, planCells, type CellBox, type Face, type Plan } from '@/lib/plan/model';
import type { CellFill } from '@/lib/plan/fills';
import { cn } from '@/lib/utils';

export type { CellFill };
export type PlanPick = { pieceId: string; box: CellBox | null };
export type Selection = { pieceId: string; side?: 'front' | 'back'; band?: number; col?: number; cell?: number; row?: 1 | 2 } | null;

const S = 0.01; // cm → m
const T = 1.8; // tahta kalınlığı (cm)
const COLORS = { board: '#e8dcc6', back: '#d9ccb4', floor: '#6b4a2e', floor2: '#5c3f27', wall: '#d8cfc0', door: '#7a4b23', gold: '#c9a45a', sky: '#15110d' };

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

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function labelSprite(text: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(21,17,13,.82)';
  g.beginPath();
  g.arc(64, 64, 58, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = COLORS.gold;
  g.lineWidth = 5;
  g.stroke();
  g.fillStyle = '#f1e6cf';
  g.font = 'bold 64px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 64, 70);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: true, transparent: true }));
  sp.scale.set(0.42, 0.42, 1);
  sp.renderOrder = 10;
  return sp;
}

type Built = { root: THREE.Group; hits: THREE.Mesh[]; byKey: Map<string, THREE.Mesh>; pieces: Map<string, THREE.Group> };

const keyOf = (pieceId: string, b: Pick<CellBox, 'side' | 'band' | 'col' | 'cell'> & { row?: 1 | 2 }) => `${pieceId}|${b.side}|${b.band}|${b.col}|${b.cell}|${b.row ?? 1}`;

function buildScene(plan: Plan, fills: Map<string, CellFill> | undefined, shadows: boolean): Built {
  const root = new THREE.Group();
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const boardMat = new THREE.MeshStandardMaterial({ color: COLORS.board, roughness: 0.85 });
  const backMat = new THREE.MeshStandardMaterial({ color: COLORS.back, roughness: 0.95 });
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hits: THREE.Mesh[] = [];
  const byKey = new Map<string, THREE.Mesh>();
  const pieces = new Map<string, THREE.Group>();
  const box = (parent: THREE.Object3D, mat: THREE.Material, cx: number, cy: number, cz: number, sx: number, sy: number, sz: number) => {
    const m = new THREE.Mesh(unit, mat);
    m.position.set(cx * S, cy * S, cz * S);
    m.scale.set(Math.max(sx, 0.1) * S, Math.max(sy, 0.1) * S, Math.max(sz, 0.1) * S);
    m.castShadow = shadows;
    m.receiveShadow = shadows;
    parent.add(m);
    return m;
  };

  // Zemin ve duvarlar
  for (const [i, r] of plan.rooms.entries()) {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(r.w * S, r.d * S), new THREE.MeshStandardMaterial({ color: i % 2 ? COLORS.floor2 : COLORS.floor, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set((r.x + r.w / 2) * S, 0, (r.y + r.d / 2) * S);
    floor.receiveShadow = shadows;
    root.add(floor);
  }
  const wallMat = new THREE.MeshStandardMaterial({ color: COLORS.wall, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const baseMat = new THREE.MeshStandardMaterial({ color: '#3a2a1c' });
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
        const wall = new THREE.Mesh(unit, wallMat);
        wall.position.set(cx * S, (plan.wallH / 2) * S, cz * S);
        wall.scale.set(sx * S, plan.wallH * S, sz * S);
        root.add(wall);
        box(root, baseMat, cx, 4, cz, sx + 0.5, 8, sz + 0.5);
      }
    }
  }

  // Kitap sırtları: dolap başına bir InstancedMesh (gerçek sayılardan; raf eşleşmesi yoksa hiç çizilmez)
  const spineMat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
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

    const spines: { m: THREE.Matrix4; c: THREE.Color }[] = [];
    if (p.kind === 'door') {
      const mat = new THREE.MeshStandardMaterial({ color: COLORS.door, roughness: 0.6 });
      box(g, mat, 0, p.h / 2, 0, p.w, p.h, Math.min(p.d, 6));
      continue;
    }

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
      const raw = layoutFace(f, p.w, p.h).filter((b) => !b.void);
      const vs: Seg[] = [];
      const hs: Seg[] = [];
      for (const b of raw) {
        vs.push({ at: b.x0, a: b.y0, b: b.y1 }, { at: b.x1, a: b.y0, b: b.y1 });
        hs.push({ at: b.y0, a: b.x0, b: b.x1 }, { at: b.y1, a: b.x0, b: b.x1 });
        box(g, backMat, X((b.x0 + b.x1) / 2), (b.y0 + b.y1) / 2, zBack + sign * 0.4, b.x1 - b.x0, b.y1 - b.y0, 0.8);
      }
      for (const s of union(vs)) box(g, boardMat, X(Math.min(Math.max(s.at, T / 2), p.w - T / 2)), (s.a + s.b) / 2, zMid, T, s.b - s.a, depth);
      for (const s of union(hs)) box(g, boardMat, X((s.a + s.b) / 2), Math.min(Math.max(s.at, T / 2), p.h - T / 2), zMid, s.b - s.a, T, depth);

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
        if (back) box(g, boardMat, xMid, b.y0 + T / 2 + riser / 2, zC, w, riser, slice - 0.4);

        const hit = new THREE.Mesh(unit, hitMat);
        hit.position.set(xMid * S, (base + avail / 2) * S, zC * S);
        hit.scale.set(Math.max(w, 1) * S, Math.max(avail, 1) * S, slice * 0.98 * S);
        hit.userData = { pieceId: p.id, box: b };
        g.add(hit);
        hits.push(hit);
        byKey.set(keyOf(p.id, b), hit);

        const fill = fills?.get(b.code);
        if (fill?.count) {
          let cursor = b.x0 + T / 2 + 0.6;
          const end = b.x1 - T / 2 - 0.6;
          for (let i = 0; i < fill.count && spineTotal < 12000; i++, spineTotal++) {
            const info = fill.books[i];
            const r = hash(`${b.code}:${i}`);
            const sw = info?.w ?? 2.4 + (r % 17) / 10;
            if (cursor + sw > end) break;
            const sh = Math.min(avail - 1.5, 19 + ((r >> 5) % 90) / 10);
            const sd = Math.min(slice - 2, 15 + ((r >> 9) % 60) / 10);
            const local = new THREE.Vector3(X(cursor + sw / 2) * S, (base + sh / 2) * S, (zA - sign * (sd / 2 + 1)) * S);
            const m = new THREE.Matrix4().compose(local, new THREE.Quaternion(), new THREE.Vector3(sw * S, sh * S, sd * S));
            spines.push({ m, c: new THREE.Color(info?.color ?? '#6b1f2a') });
            cursor += sw + 0.12;
          }
        }
      }
    }
    if (spines.length) {
      const inst = new THREE.InstancedMesh(unit, spineMat, spines.length);
      spines.forEach((x, i) => (inst.setMatrixAt(i, x.m), inst.setColorAt(i, x.c)));
      inst.castShadow = shadows;
      g.add(inst);
    }
    if (p.zone && !zoneLabelled.has(p.zone)) {
      zoneLabelled.add(p.zone);
      const sp = labelSprite(p.zone);
      sp.position.set(0, (p.h + 28) * S, 0);
      g.add(sp);
    }
  }
  return { root, hits, byKey, pieces };
}

function disposeTree(o: THREE.Object3D) {
  o.traverse((n) => {
    const m = n as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    const mat = (m as { material?: THREE.Material | THREE.Material[] }).material;
    for (const x of Array.isArray(mat) ? mat : mat ? [mat] : []) {
      (x as THREE.SpriteMaterial).map?.dispose();
      x.dispose();
    }
  });
}

export function Plan3D({
  plan,
  fills,
  selection,
  onPick,
  className,
  label = 'Kütüphanenin 3D görünümü',
}: {
  plan: Plan;
  fills?: Map<string, CellFill>;
  selection?: Selection;
  onPick?: (p: PlanPick | null) => void;
  className?: string;
  label?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{
    render: () => void;
    setScene: (plan: Plan, fills?: Map<string, CellFill>) => void;
    select: (s: Selection) => void;
    view: (k: 'top' | 'persp') => void;
    focus: () => void;
  } | null>(null);
  const pickRef = useRef(onPick);
  const [hover, setHover] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [solo, setSolo] = useState(false);
  useEffect(() => {
    pickRef.current = onPick;
  });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }
    const small = el.clientWidth < 700;
    const shadows = !small;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.75 : 2));
    renderer.shadowMap.enabled = shadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', label);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(COLORS.sky);
    scene.add(new THREE.HemisphereLight('#fff4e0', '#3a2a1c', 1.6));
    const sun = new THREE.DirectionalLight('#ffe9c7', 1.5);
    sun.castShadow = shadows;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    scene.add(sun, sun.target);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 200);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.12;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 0.6;
    controls.maxDistance = 40;

    const selMat = new THREE.MeshBasicMaterial({ color: COLORS.gold, transparent: true, opacity: 0.38, depthWrite: false });
    const hovMat = new THREE.MeshBasicMaterial({ color: '#fff1cf', transparent: true, opacity: 0.2, depthWrite: false });
    const unit = new THREE.BoxGeometry(1, 1, 1);
    const selMesh = new THREE.Mesh(unit, selMat);
    const hovMesh = new THREE.Mesh(unit, hovMat);
    selMesh.visible = hovMesh.visible = false;
    selMesh.renderOrder = hovMesh.renderOrder = 5;
    let outline: THREE.LineSegments | null = null;

    let built: Built | null = null;
    let bounds = { x0: 0, y0: 0, x1: 4, y1: 4 };
    let frame = 0;
    const draw = () => {
      frame = 0;
      const moving = controls.update();
      renderer.render(scene, camera);
      if (moving) render();
    };
    const render = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const place = (mesh: THREE.Mesh, target: THREE.Mesh | undefined) => {
      if (!target) return (mesh.visible = false);
      target.updateWorldMatrix(true, false);
      mesh.matrixAutoUpdate = false;
      mesh.matrix.copy(target.matrixWorld).multiply(new THREE.Matrix4().makeScale(1.02, 1.02, 1.02));
      mesh.visible = true;
      return true;
    };

    // Yakından bakış: yalnız seçili dolap görünür (önündeki adalar görüşü kapatmasın).
    let soloId: string | null = null;
    const applySolo = () => {
      if (!built) return;
      for (const [id, g] of built.pieces) g.visible = !soloId || id === soloId;
    };
    const unsolo = () => {
      if (!soloId) return;
      soloId = null;
      applySolo();
      setSolo(false);
    };

    let currentSel: Selection = null;
    const select = (s: Selection) => {
      if (soloId && s?.pieceId !== soloId) unsolo();
      currentSel = s;
      if (outline) {
        outline.parent?.remove(outline);
        outline.geometry.dispose();
        (outline.material as THREE.Material).dispose();
        outline = null;
      }
      selMesh.visible = false;
      if (!s || !built) return render();
      const g = built.pieces.get(s.pieceId);
      const p = plan0?.pieces.find((x) => x.id === s.pieceId);
      if (g && p) {
        outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry((p.w + 3) * S, (p.h + 3) * S, (p.d + 3) * S)), new THREE.LineBasicMaterial({ color: COLORS.gold }));
        outline.position.y = (p.h / 2) * S;
        g.add(outline);
      }
      if (s.side && s.band != null && s.col != null && s.cell != null) place(selMesh, built.byKey.get(keyOf(s.pieceId, { side: s.side, band: s.band, col: s.col, cell: s.cell, row: s.row })));
      render();
    };

    let plan0: Plan | null = null;
    const fit = (mode: 'top' | 'persp') => {
      unsolo();
      const cx = ((bounds.x0 + bounds.x1) / 2) * S;
      const cz = ((bounds.y0 + bounds.y1) / 2) * S;
      const span = Math.max(bounds.x1 - bounds.x0, bounds.y1 - bounds.y0) * S;
      const aspect = camera.aspect || 1;
      const dist = (span / (2 * Math.tan((camera.fov * Math.PI) / 360))) * (aspect < 1 ? 0.9 / aspect : 1.1);
      controls.target.set(cx, 0.6, cz);
      if (mode === 'top') camera.position.set(cx, dist * 1.05, cz + 0.01);
      else camera.position.set(cx - dist * 0.5, dist * 0.62, cz + dist * 0.58);
      sun.position.set(cx + span * 0.4, span * 1.2 + 3, cz + span * 0.3);
      sun.target.position.set(cx, 0, cz);
      const sc = sun.shadow.camera;
      sc.left = sc.bottom = -span * 0.75;
      sc.right = sc.top = span * 0.75;
      sc.far = span * 4 + 10;
      sc.updateProjectionMatrix();
      render();
    };

    let first = true;
    const setScene = (p: Plan, f?: Map<string, CellFill>) => {
      plan0 = p;
      if (built) {
        scene.remove(built.root);
        disposeTree(built.root);
      }
      built = buildScene(p, f, shadows);
      scene.add(built.root, selMesh, hovMesh);
      bounds = planBounds(p);
      applySolo();
      if (first) {
        first = false;
        fit('persp');
      }
      hovMesh.visible = false;
      select(currentSel);
    };

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    controls.addEventListener('change', render);

    // Dokun/tıkla seç; sürüklemek döndürür (6 px eşiği).
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hitAt = (e: MouseEvent) => {
      if (!built) return null;
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(soloId ? built.hits.filter((h) => h.parent?.visible) : built.hits, false)[0];
      return hit ? (hit.object as THREE.Mesh) : null;
    };
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY });
    const onUp = (e: MouseEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return void (down = null);
      down = null;
      const m = hitAt(e);
      pickRef.current?.(m ? { pieceId: m.userData.pieceId as string, box: m.userData.box as CellBox } : null);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      const m = hitAt(e);
      const shown = place(hovMesh, m ?? undefined);
      renderer.domElement.style.cursor = shown ? 'pointer' : 'grab';
      setHover(m ? ((m.userData.box as CellBox).code || null) : null);
      render();
    };
    const onLeave = () => {
      hovMesh.visible = false;
      setHover(null);
      render();
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('click', onUp);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerleave', onLeave);
    const onLost = (e: Event) => {
      e.preventDefault();
      setFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);

    // Seçili dolabın önüne geç (arka yüz seçiliyse arkasına): raflardaki kitaplar yakından görünür.
    const focus = () => {
      const p = currentSel && plan0?.pieces.find((x) => x.id === currentSel!.pieceId);
      if (!p) return;
      const [nx, nz] = frontNormal(p.rot);
      const sgn = currentSel?.side === 'back' ? -1 : 1;
      soloId = p.id;
      applySolo();
      setSolo(true);
      const aspect = camera.aspect || 1;
      const span = Math.max(p.w / Math.min(1, aspect * 1.1), p.h) * S;
      const dist = Math.max(0.8, (span / (2 * Math.tan((camera.fov * Math.PI) / 360))) * 1.22);
      const cx = p.x * S;
      const cz = p.y * S;
      const cy = (p.h / 2) * S;
      controls.target.set(cx, cy, cz);
      camera.position.set(cx + nx * sgn * dist, cy + dist * 0.15, cz + nz * sgn * dist);
      render();
    };
    api.current = { render, setScene, select, view: fit, focus };
    return () => {
      api.current = null;
      cancelAnimationFrame(frame);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      if (built) disposeTree(built.root);
      unit.dispose();
      selMat.dispose();
      hovMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [label]);

  useEffect(() => {
    api.current?.setScene(plan, fills);
  }, [plan, fills]);
  useEffect(() => {
    api.current?.select(selection ?? null);
  }, [selection]);

  if (failed)
    return (
      <div className={cn('grid place-items-center rounded-l border border-line bg-sunken p-6 text-center', className)}>
        <p className="max-w-[34ch] t-ui text-ink-2">Bu cihaz ya da tarayıcı 3D çizimi açamadı. Kuşbakışı plan yine kullanılabilir.</p>
      </div>
    );

  return (
    <div className={cn('relative overflow-hidden rounded-l border border-line bg-[#15110d]', className)}>
      <div ref={host} className="absolute inset-0" />
      <div className="absolute right-2 top-2 flex gap-1.5">
        <button type="button" onClick={() => api.current?.view('top')} className="inline-flex min-h-11 items-center gap-1.5 rounded-m border border-white/15 bg-black/55 px-3 t-ui-s font-bold text-[#f1e6cf] backdrop-blur-sm hover:bg-black/70">
          <Eye className="h-4 w-4" aria-hidden /> Kuşbakışı
        </button>
        <button type="button" onClick={() => api.current?.view('persp')} className="inline-flex min-h-11 items-center gap-1.5 rounded-m border border-white/15 bg-black/55 px-3 t-ui-s font-bold text-[#f1e6cf] backdrop-blur-sm hover:bg-black/70">
          <Box className="h-4 w-4" aria-hidden /> 3D
        </button>
        {selection?.pieceId ? (
          <button
            type="button"
            aria-pressed={solo}
            onClick={() => (solo ? api.current?.view('persp') : api.current?.focus())}
            className={cn('inline-flex min-h-11 items-center gap-1.5 rounded-m border px-3 t-ui-s font-bold backdrop-blur-sm', solo ? 'border-gold bg-gold text-on-gold' : 'border-white/15 bg-black/55 text-[#f1e6cf] hover:bg-black/70')}
          >
            <ScanSearch className="h-4 w-4" aria-hidden /> {solo ? 'Tümü' : 'Yakından'}
          </button>
        ) : null}
      </div>
      {hover ? <p className="pointer-events-none absolute bottom-2 left-2 rounded-s bg-black/70 px-2.5 py-1 font-sans text-[15px] font-bold tabular-nums text-[#f1e6cf]">{hover}</p> : null}
      <p className="pointer-events-none absolute bottom-2 right-2 rounded-s bg-black/45 px-2 py-0.5 t-ui-s text-[#d9ccb4] max-sm:hidden">Sürükle: döndür · Tekerlek: yakınlaş · Sağ tık: kaydır</p>
    </div>
  );
}

