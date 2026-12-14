'use client';
// 3D kütüphane (K-30, K-33). Plan verisinden düz three.js ile kurulur (React sarmalayıcısı yok: tek bağımlılık `three`).
// Kare yalnız gerektiğinde çizilir (döndürürken, değişince); boşta GPU çalışmaz. Gölge haritası da yalnız sahne
// değişince yeniden hesaplanır. Görünüm kalitesi cihaza göre seçilir (three/quality.ts).
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Box, Eye, ScanSearch, SlidersHorizontal } from 'lucide-react';
import { frontNormal, planBounds, type CellBox, type Plan } from '@/lib/plan/model';
import type { CellFill } from '@/lib/plan/fills';
import type { AssignAnim } from '@/lib/plan/anims';
import { easeInOut, playAssign, type AnimCtx, type AnimSlot, type Pose } from './assignAnim';
import { buildScene, disposeTree, GOLD, keyOf, S, type Built } from './three/scene';
import { makeKit } from './three/materials';
import { spineDims, SpineDecals, SPINE_INSET } from './three/spines';
import { makePost, type Post } from './three/post';
import { lower, probeTier, readAutoDowngrade, readPrefs, TIER_LABEL, TIERS, writeAutoDowngrade, writePrefs, type LightMode, type Prefs, type Tier } from './three/quality';
import { cn } from '@/lib/utils';

export type { CellFill };
export type PlanPick = { pieceId: string; box: CellBox | null };
export type Selection = { pieceId: string; side?: 'front' | 'back'; band?: number; col?: number; cell?: number; row?: 1 | 2 } | null;
/** Rafa yerleştirme animasyonu (K-32): 'ok' oynadı; 'full' göz dolu (kitap 3D'de sığmaz); 'missing' kod planda yok. */
export type AssignResult = 'ok' | 'full' | 'missing';
export type Plan3DControl = {
  assign: (a: { code: string; color: string; w: number; variant: AssignAnim; cover?: AnimCtx['cover'] }) => Promise<AssignResult>;
  /** Sahnenin genel görünümüne dön. */
  overview: () => void;
};

const SKY = { day: '#15110d', evening: '#0c0907' };
/** Işık düzenleri: gündüz pencereden gelen ışık, akşam tavandaki sıcak lambalar. */
const LIGHTS: Record<LightMode, { hemi: number; sun: number; env: number; lamp: number; exposure: number }> = {
  day: { hemi: 0.5, sun: 2.4, env: 0.55, lamp: 1.5, exposure: 1 },
  evening: { hemi: 0.12, sun: 0.3, env: 0.2, lamp: 16, exposure: 1.2 },
};

type Api = {
  setScene: (plan: Plan, fills?: Map<string, CellFill>) => void;
  select: (s: Selection) => void;
  view: (k: 'top' | 'persp') => void;
  focus: () => void;
  setLight: (m: LightMode) => void;
};

export function Plan3D({
  plan,
  fills,
  selection,
  onPick,
  className,
  onReady,
  label = 'Kütüphanenin 3D görünümü',
}: {
  plan: Plan;
  fills?: Map<string, CellFill>;
  selection?: Selection;
  onPick?: (p: PlanPick | null) => void;
  className?: string;
  /** Animasyon denetimi (demo, K-32). Sahne kurulunca bir kez, kapanınca null ile çağrılır. */
  onReady?: (c: Plan3DControl | null) => void;
  label?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const pickRef = useRef(onPick);
  const readyRef = useRef(onReady);
  const planRef = useRef(plan);
  const fillsRef = useRef(fills);
  const selRef = useRef(selection);
  /** Kalite değişince sahne yeniden kurulur; kamera yerinde kalsın. */
  const poseRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [solo, setSolo] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(readPrefs);
  const [autoTier, setAutoTier] = useState<Tier>(() => readAutoDowngrade() ?? probeTier(typeof window !== 'undefined' && window.innerWidth < 700));
  const [menu, setMenu] = useState(false);
  const tier: Tier = prefs.quality === 'auto' ? autoTier : prefs.quality;
  const lightRef = useRef(prefs.light);
  const autoRef = useRef(prefs.quality === 'auto');
  useEffect(() => {
    pickRef.current = onPick;
    readyRef.current = onReady;
    planRef.current = plan;
    fillsRef.current = fills;
    selRef.current = selection;
    lightRef.current = prefs.light;
    autoRef.current = prefs.quality === 'auto';
  });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const spec = TIERS[tier];
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !spec.post, alpha: false, powerPreference: tier === 'high' ? 'high-performance' : 'default' });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }
    const shadows = spec.shadows;
    let dpr = Math.min(window.devicePixelRatio, spec.dpr);
    renderer.setPixelRatio(dpr);
    renderer.shadowMap.enabled = shadows;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', label);
    el.appendChild(renderer.domElement);
    const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SKY.day);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    const hemi = new THREE.HemisphereLight('#fff1dc', '#3a2a1c', 1);
    const sun = new THREE.DirectionalLight('#ffe6c0', 1);
    sun.castShadow = shadows;
    sun.shadow.mapSize.set(spec.shadowSize, spec.shadowSize);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.012;
    sun.shadow.radius = 3;
    scene.add(hemi, sun, sun.target);
    let lamps: THREE.PointLight[] = [];
    let mode: LightMode = lightRef.current;
    let ambientK = 1;
    const applyLight = () => {
      const L = LIGHTS[mode];
      hemi.intensity = L.hemi * ambientK;
      sun.intensity = L.sun * ambientK;
      scene.environmentIntensity = L.env * ambientK;
      for (const l of lamps) l.intensity = L.lamp * ambientK;
      renderer.toneMappingExposure = L.exposure;
      (scene.background as THREE.Color).set(SKY[mode]);
    };

    const kit = makeKit(aniso);
    const decals = new SpineDecals(spec.spinePx, spec.spineDist, spec.spineCap, aniso);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 200);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.12;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 0.6;
    controls.maxDistance = 40;

    let post: Post | null = null;
    if (spec.post) {
      try {
        post = makePost(renderer, scene, camera);
      } catch {
        post = null;
      }
    }

    const selMat = new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.38, depthWrite: false, toneMapped: false });
    const hovMat = new THREE.MeshBasicMaterial({ color: '#fff1cf', transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false });
    const selMesh = new THREE.Mesh(kit.unit, selMat);
    const hovMesh = new THREE.Mesh(kit.unit, hovMat);
    selMesh.visible = hovMesh.visible = false;
    selMesh.renderOrder = hovMesh.renderOrder = 5;
    let outline: THREE.LineSegments | null = null;

    let built: Built | null = null;
    let bounds = { x0: 0, y0: 0, x1: 4, y1: 4 };
    let frame = 0;
    // Animasyonlar: her kare ilerletilir; sürerken kare döngüsü durmaz.
    type Tween = { t0: number; ms: number; fn: (k: number) => void; done: () => void };
    let tweens: Tween[] = [];
    // Kare süresi koruması (yalnız Otomatik'te): sürekli çizimde kareler çok yavaşsa seviye düşer.
    const slow: number[] = [];
    let lastT = 0;
    let soloId: string | null = null;
    const draw = (t: number) => {
      frame = 0;
      if (tweens.length) {
        const now = performance.now();
        const live: Tween[] = [];
        for (const tw of tweens) {
          const k = Math.min(1, (now - tw.t0) / tw.ms);
          tw.fn(k);
          if (k < 1) live.push(tw);
          else tw.done();
        }
        tweens = live; // yeni tween'ler söz (promise) çözülünce, bu döngüden sonra eklenir
        if (shadows) renderer.shadowMap.needsUpdate = true;
      }
      const moving = controls.enabled ? controls.update() : false;
      const more = decals.update(camera);
      if (post) {
        // Alan derinliği yalnız yakın planda (uzakta derinlik tamponunun hassasiyeti yetmez, her yer bulanıklaşır)
        const fd = camera.position.distanceTo(controls.target);
        post.focus(soloId && fd < 3 ? fd : null);
        post.render();
      } else renderer.render(scene, camera);
      const continuous = moving || tweens.length > 0;
      if (continuous && lastT) {
        slow.push(t - lastT);
        if (slow.length > 50) slow.shift();
        if (autoRef.current && tier !== 'low' && slow.length >= 50) {
          const sorted = [...slow].sort((a, b) => a - b);
          if (sorted[25] > 45) {
            slow.length = 0;
            const next = lower(tier);
            writeAutoDowngrade(next);
            queueMicrotask(() => setAutoTier(next));
          }
        }
      }
      lastT = continuous ? t : 0;
      if (continuous || more) render();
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
    // Animasyonda kamerayla göz arasında kalan dolaplar gizlenir; kullanıcı kamerayı oynatınca geri gelir.
    let ghosts = new Set<string>();
    const applySolo = () => {
      if (!built) return;
      for (const [id, g] of built.pieces) g.visible = (!soloId || id === soloId) && !ghosts.has(id);
      if (shadows) renderer.shadowMap.needsUpdate = true;
    };
    const clearGhosts = () => {
      if (!ghosts.size) return;
      ghosts = new Set();
      applySolo();
      render();
    };
    const unsolo = () => {
      if (!soloId) return;
      soloId = null;
      applySolo();
      setSolo(false);
    };

    let currentSel: Selection = null;
    let plan0: Plan | null = null;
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
        outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry((p.w + 3) * S, (p.h + 3) * S, (p.d + 3) * S)), new THREE.LineBasicMaterial({ color: GOLD, toneMapped: false }));
        outline.position.y = (p.h / 2) * S;
        g.add(outline);
      }
      if (s.side && s.band != null && s.col != null && s.cell != null) place(selMesh, built.byKey.get(keyOf(s.pieceId, { side: s.side, band: s.band, col: s.col, cell: s.cell, row: s.row })));
      render();
    };

    const fitPose = (m: 'top' | 'persp'): Pose => {
      const cx = ((bounds.x0 + bounds.x1) / 2) * S;
      const cz = ((bounds.y0 + bounds.y1) / 2) * S;
      const span = Math.max(bounds.x1 - bounds.x0, bounds.y1 - bounds.y0) * S;
      const aspect = camera.aspect || 1;
      const dist = (span / (2 * Math.tan((camera.fov * Math.PI) / 360))) * (aspect < 1 ? 0.9 / aspect : 1.1);
      const target = new THREE.Vector3(cx, 0.6, cz);
      const pos = m === 'top' ? new THREE.Vector3(cx, dist * 1.05, cz + 0.01) : new THREE.Vector3(cx - dist * 0.5, dist * 0.62, cz + dist * 0.58);
      return { pos, target };
    };
    /** Güneş ve gölge kamerası planı sarar (kameradan bağımsız: gölge haritası yeniden hesaplanmaz). */
    const fitSun = () => {
      const cx = ((bounds.x0 + bounds.x1) / 2) * S;
      const cz = ((bounds.y0 + bounds.y1) / 2) * S;
      const span = Math.max(bounds.x1 - bounds.x0, bounds.y1 - bounds.y0) * S;
      sun.position.set(cx + span * 0.35, span * 1.1 + 3, cz + span * 0.45);
      sun.target.position.set(cx, 0, cz);
      const sc = sun.shadow.camera;
      sc.left = sc.bottom = -span * 0.62;
      sc.right = sc.top = span * 0.62;
      sc.near = 0.5;
      sc.far = span * 3 + 10;
      sc.updateProjectionMatrix();
      if (shadows) renderer.shadowMap.needsUpdate = true;
    };
    const fit = (m: 'top' | 'persp') => {
      unsolo();
      clearGhosts();
      const pose = fitPose(m);
      controls.target.copy(pose.target);
      camera.position.copy(pose.pos);
      render();
    };

    /** Tavanda sıcak lambalar: uzun odada boyuna dizilir (gölgesiz; sayı seviyeye göre sınırlı). */
    const setLamps = (p: Plan) => {
      const spots: [number, number][] = [];
      for (const r of p.rooms) {
        const n = Math.min(3, Math.max(1, Math.round(Math.max(r.w, r.d) / 380)));
        for (let i = 0; i < n; i++) {
          const k = (i + 0.5) / n;
          spots.push(r.w >= r.d ? [r.x + r.w * k, r.y + r.d / 2] : [r.x + r.w / 2, r.y + r.d * k]);
        }
      }
      const want = spots.slice(0, spec.lamps);
      if (want.length !== lamps.length) {
        for (const l of lamps) scene.remove(l);
        lamps = want.map(() => new THREE.PointLight('#ffc183', 0, 0, 2));
        for (const l of lamps) scene.add(l);
      }
      want.forEach(([x, z], i) => lamps[i].position.set(x * S, (p.wallH - 30) * S, z * S));
      applyLight();
    };

    let first = true;
    let kept: THREE.Object3D[] = [];
    const dropKept = () => {
      for (const o of kept) {
        scene.remove(o);
        disposeTree(o);
      }
      kept = [];
    };
    let lastPlan: Plan | null = null;
    let lastFills: Map<string, CellFill> | undefined;
    const setScene = (p: Plan, f?: Map<string, CellFill>) => {
      if (p === lastPlan && f === lastFills && built) return;
      lastPlan = p;
      lastFills = f;
      plan0 = p;
      dropKept();
      decals.setSlots([]);
      if (built) {
        scene.remove(built.root);
        disposeTree(built.root);
      }
      built = buildScene(p, f, kit, { shadows, bakedAO: post ? spec.bakedAO : 1 });
      scene.add(built.root, selMesh, hovMesh);
      built.root.updateMatrixWorld(true); // sırt resimleri dünya konumunu ilk karede de doğru bilsin
      decals.setSlots(built.decals);
      bounds = planBounds(p);
      setLamps(p);
      fitSun();
      applySolo();
      if (first) {
        first = false;
        const pose = poseRef.current;
        if (pose) {
          camera.position.copy(pose.pos);
          controls.target.copy(pose.target);
          render();
        } else fit('persp');
        queueMicrotask(() => readyRef.current?.(control));
      }
      hovMesh.visible = false;
      select(currentSel);
    };

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(window.devicePixelRatio, spec.dpr);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      post?.setSize(w, h, dpr);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    controls.addEventListener('change', render);
    controls.addEventListener('start', clearGhosts);

    // Dokun/tıkla seç; sürüklemek döndürür (6 px eşiği).
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hitAt = (e: MouseEvent) => {
      if (!built) return null;
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(
        built.hits.filter((h) => h.parent?.visible),
        false,
      )[0];
      return hit ? (hit.object as THREE.Mesh) : null;
    };
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY });
    let busy = false;
    const onUp = (e: MouseEvent) => {
      if (busy) return void (down = null);
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return void (down = null);
      down = null;
      const m = hitAt(e);
      pickRef.current?.(m ? { pieceId: m.userData.pieceId as string, box: m.userData.box as CellBox } : null);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.buttons || busy) return;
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

    // Rafa yerleştirme animasyonu (K-32)
    const tween = (ms: number, fn: (k: number) => void) =>
      new Promise<void>((done) => {
        if (ms <= 0) {
          fn(1);
          render();
          return done();
        }
        tweens.push({ t0: performance.now(), ms, fn, done });
        render();
      });
    const wait = (ms: number) => tween(ms, () => {});
    const flyTo = (pose: Pose, ms: number, o?: { lift?: number }) => {
      const p0 = camera.position.clone();
      const t0 = controls.target.clone();
      // Uzun uçuşta kamera kavisle yükselir: yoldaki dolapların içinden geçmesin.
      const lift = o?.lift ?? Math.min(1.4, p0.distanceTo(pose.pos) * 0.3);
      return tween(ms, (k) => {
        const e = easeInOut(k);
        camera.position.lerpVectors(p0, pose.pos, e);
        camera.position.y += Math.sin(Math.PI * e) * lift;
        controls.target.lerpVectors(t0, pose.target, e);
        camera.lookAt(controls.target);
      });
    };
    const reduced = () => document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;

    const assign: Plan3DControl['assign'] = async ({ code, color, w, variant, cover }) => {
      const sl = built?.slots.get(code);
      const piece = sl && plan0?.pieces.find((x) => x.id === sl.pieceId);
      if (!built || !sl || !piece) return 'missing';
      if (busy) return 'ok';
      const full = sl.cursor + w > sl.end;
      // buildScene'deki formülün aynısı: kitap, sahne yeniden kurulunca da tam burada durur.
      const { sh, sd } = spineDims(code, sl.count, sl.avail, sl.slice);
      const fx = full ? sl.end - w / 2 : sl.cursor + w / 2;
      sl.g.updateWorldMatrix(true, true);
      const local = new THREE.Vector3(sl.X(fx) * S, (sl.base + sh / 2) * S, (sl.zA - sl.sign * (sd / 2 + SPINE_INSET)) * S);
      const quat = sl.g.getWorldQuaternion(new THREE.Quaternion());
      const slot: AnimSlot = {
        g: sl.g,
        final: sl.g.localToWorld(local),
        quat,
        size: new THREE.Vector3(w * S, sh * S, sd * S),
        front: sl.g.localToWorld(new THREE.Vector3(sl.xMid * S, (sl.base + sl.avail / 2) * S, sl.zA * S)),
        normal: new THREE.Vector3(0, 0, sl.sign).applyQuaternion(quat),
        cellW: sl.w * S,
        cellH: sl.avail * S,
        cellMatrix: sl.hit.matrixWorld.clone(),
      };
      const cellPose = (dist?: number): Pose => {
        const aspect = camera.aspect || 1;
        const need = Math.max(Math.min(slot.cellW, 0.6) * 1.5, slot.cellH * 1.9) / (2 * Math.tan((camera.fov * Math.PI) / 360)) / Math.min(1, aspect);
        const d = dist ?? Math.min(1.8, Math.max(0.8, need));
        // Geniş gözde bakış kitabın yerine kayar (kitap ekranın ortasına yakın olsun).
        const onFront = slot.final.clone().sub(slot.front);
        onFront.addScaledVector(slot.normal, -onFront.dot(slot.normal));
        onFront.y = 0;
        const target = slot.front.clone().addScaledVector(onFront, 0.7);
        const pos = target.clone().addScaledVector(slot.normal, d).add(new THREE.Vector3(0, d * 0.16, 0));
        clearLine(pos, target);
        return { pos, target };
      };
      /** Aradaki dolapları gizle (kamera → göz doğrusu). */
      const clearLine = (pos: THREE.Vector3, target: THREE.Vector3) => {
        const seg = new THREE.Ray(pos, target.clone().sub(pos).normalize());
        const len = pos.distanceTo(target);
        const hit = new THREE.Vector3();
        const bb = new THREE.Box3();
        for (const [id, g] of built!.pieces) {
          if (id === sl.pieceId) continue;
          bb.setFromObject(g).expandByScalar(0.05);
          if (seg.intersectBox(bb, hit) && hit.distanceTo(pos) < len) ghosts.add(id);
        }
        applySolo();
      };
      /** Geniş açı: gözün önünden, uzaktan ve yüksekten (oda görünür, göz de görünür). */
      const widePose = (): Pose => {
        const span = Math.max(bounds.x1 - bounds.x0, bounds.y1 - bounds.y0) * S;
        const aspect = camera.aspect || 1;
        const d = Math.min(7.5, Math.min(5.2, Math.max(2.8, span * 0.36)) / Math.min(1, aspect * 1.15));
        const target = slot.front.clone();
        const pos = target.clone().addScaledVector(slot.normal, d).add(new THREE.Vector3(0, d * 0.55, 0));
        clearLine(pos, target);
        return { pos, target };
      };
      const door = plan0?.pieces.find((x) => x.kind === 'door');
      let doorAt: THREE.Vector3 | null = null;
      if (door) {
        const [nx, nz] = frontNormal(door.rot);
        doorAt = new THREE.Vector3((door.x + nx * 70) * S, 0, (door.y + nz * 70) * S);
      }
      unsolo();
      busy = true;
      controls.enabled = false;
      hovMesh.visible = false;
      selMesh.visible = false;
      setHover(null);
      const ctx: AnimCtx = {
        scene,
        camera,
        tween,
        wait,
        flyTo,
        cellPose,
        overviewPose: () => fitPose('persp'),
        widePose,
        ambient: (k) => {
          ambientK = k;
          applyLight();
        },
        door: doorAt,
        keep: (o) => kept.push(o),
        reduce: reduced(),
        code,
        slot,
        cover,
      };
      try {
        await playAssign(ctx, variant, color);
      } finally {
        ambientK = 1;
        applyLight();
        busy = false;
        controls.enabled = true;
        controls.update();
        if (currentSel) select(currentSel);
        render();
      }
      return full ? 'full' : 'ok';
    };
    const overview = () => {
      if (busy) return;
      unsolo();
      clearGhosts();
      controls.enabled = false;
      void flyTo(fitPose('persp'), reduced() ? 0 : 900).then(() => {
        controls.enabled = true;
        render();
      });
    };
    const control: Plan3DControl = { assign, overview };
    const setLight = (m: LightMode) => {
      mode = m;
      applyLight();
      render();
    };
    applyLight();

    api.current = { setScene, select, view: fit, focus, setLight };
    // Kalite değişince yeni sahne en son veriyle kurulur
    setScene(planRef.current, fillsRef.current);
    select(selRef.current ?? null);
    return () => {
      poseRef.current = { pos: camera.position.clone(), target: controls.target.clone() };
      api.current = null;
      readyRef.current?.(null);
      tweens = [];
      cancelAnimationFrame(frame);
      dropKept();
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      decals.setSlots([]);
      decals.dispose();
      if (built) disposeTree(built.root);
      kit.dispose();
      post?.dispose();
      envTex.dispose();
      pmrem.dispose();
      selMat.dispose();
      hovMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [label, tier]);

  useEffect(() => {
    api.current?.setScene(plan, fills);
  }, [plan, fills]);
  useEffect(() => {
    api.current?.select(selection ?? null);
  }, [selection]);

  const update = (p: Partial<Prefs>) => {
    const next = { ...prefs, ...p };
    setPrefs(next);
    writePrefs(next);
    if (p.light) api.current?.setLight(p.light);
  };

  if (failed)
    return (
      <div className={cn('grid place-items-center rounded-l border border-line bg-sunken p-6 text-center', className)}>
        <p className="max-w-[34ch] t-ui text-ink-2">Bu cihaz ya da tarayıcı 3D çizimi açamadı. Kuşbakışı plan yine kullanılabilir.</p>
      </div>
    );

  const btn = 'inline-flex min-h-11 items-center gap-1.5 rounded-m border border-white/15 bg-black/55 px-3 t-ui-s font-bold text-[#f1e6cf] backdrop-blur-sm hover:bg-black/70';
  return (
    <div className={cn('relative overflow-hidden rounded-l border border-line bg-[#15110d]', className)}>
      <div ref={host} className="absolute inset-0" />
      {/* Hafif kenar kararması: göz ortaya toplanır (bütün seviyelerde, GPU'ya yük değil) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgb(0_0_0/.32)_100%)]" />
      <div className="absolute right-2 top-2 flex gap-1.5">
        <button type="button" onClick={() => api.current?.view('top')} className={btn}>
          <Eye className="h-4 w-4" aria-hidden /> <span className="max-[420px]:sr-only">Kuşbakışı</span>
        </button>
        <button type="button" onClick={() => api.current?.view('persp')} className={btn}>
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
        <div className="relative">
          <button type="button" aria-label="Görünüm ayarları" aria-expanded={menu} aria-controls="plan3d-gorunum" onClick={() => setMenu((m) => !m)} className={cn(btn, 'min-w-11 justify-center px-0', menu && 'border-gold')}>
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
          </button>
          {menu ? (
            <ViewMenu
              tier={tier}
              autoTier={autoTier}
              prefs={prefs}
              onChange={update}
              onClose={() => setMenu(false)}
            />
          ) : null}
        </div>
      </div>
      {hover ? <p className="pointer-events-none absolute bottom-2 left-2 rounded-s bg-black/70 px-2.5 py-1 font-sans text-[15px] font-bold tabular-nums text-[#f1e6cf]">{hover}</p> : null}
      <p className="pointer-events-none absolute bottom-2 right-2 rounded-s bg-black/45 px-2 py-0.5 t-ui-s text-[#d9ccb4] max-sm:hidden">Sürükle: döndür · Tekerlek: yakınlaş · Sağ tık: kaydır</p>
    </div>
  );
}

function ViewMenu({ tier, autoTier, prefs, onChange, onClose }: { tier: Tier; autoTier: Tier; prefs: Prefs; onChange: (p: Partial<Prefs>) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: PointerEvent) => {
      if (!ref.current?.parentElement?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('pointerdown', onDoc);
    document.addEventListener('keydown', onKey);
    ref.current?.querySelector<HTMLInputElement>('input:checked')?.focus();
    return () => {
      document.removeEventListener('pointerdown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);
  const opt = 'flex min-h-11 cursor-pointer items-center gap-2.5 rounded-s px-2 t-ui text-[#f1e6cf] hover:bg-white/10';
  const qualities: { v: Prefs['quality']; label: string; hint: string }[] = [
    { v: 'auto', label: `Otomatik (${TIER_LABEL[autoTier]})`, hint: 'Cihaza göre' },
    { v: 'high', label: 'Yüksek', hint: 'Gerçek gölge, ortam kapanması, derinlik' },
    { v: 'medium', label: 'Dengeli', hint: 'Gölge ve dokular' },
    { v: 'low', label: 'Hafif', hint: 'Eski telefonlar için' },
  ];
  return (
    <div id="plan3d-gorunum" ref={ref} className="absolute right-0 top-[calc(100%+6px)] z-10 w-[min(290px,calc(100vw-2rem))] rounded-m border border-white/15 bg-[#1b1510]/95 p-2 shadow-xl backdrop-blur-sm">
      <fieldset>
        <legend className="px-2 pb-1 t-eyebrow text-[#d9ccb4]">Kalite</legend>
        {qualities.map((q) => (
          <label key={q.v} className={opt}>
            <input type="radio" name="plan3d-kalite" checked={prefs.quality === q.v} onChange={() => onChange({ quality: q.v })} className="h-4 w-4 accent-[var(--gold)]" />
            <span className="min-w-0">
              <span className="block font-bold">{q.label}</span>
              <span className="block t-ui-s text-[#bfb29b]">{q.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <fieldset className="mt-2 border-t border-white/10 pt-2">
        <legend className="sr-only">Işık</legend>
        <p className="px-2 pb-1 t-eyebrow text-[#d9ccb4]" aria-hidden>
          Işık
        </p>
        <div className="flex gap-1.5 px-1">
          {(
            [
              ['day', 'Gündüz'],
              ['evening', 'Akşam'],
            ] as const
          ).map(([v, l]) => (
            <label key={v} className={cn(opt, 'flex-1 justify-center border has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold', prefs.light === v ? 'border-gold' : 'border-white/10')}>
              <input type="radio" name="plan3d-isik" checked={prefs.light === v} onChange={() => onChange({ light: v })} className="sr-only" />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-2 px-2 t-ui-s text-[#bfb29b]">Şu an: {TIER_LABEL[tier]}</p>
    </div>
  );
}
