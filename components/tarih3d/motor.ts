// /tarih 3B motoru (Faz 1, K-61): three/webgpu (WebGPU, yoksa kendiliğinden WebGL2), yalnız gerektiğinde çizim,
// donmuş gölge, örneklenen evler/ağaçlar/çadırlar, dokununca kaynak kartı, sabit kameralar, 10 sn ölçüm.
// Sahne bir maket gibi: koyu odada ceviz kaideye oturmuş arazi; gökyüzü yok.
import * as T from 'three/webgpu';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EdgesGeometry } from 'three';
import { Heightfield, WORLD_H, WORLD_W, toXZ } from '@/lib/tarih3d/geo';
import { INST_STRIDE, renkle, type MeshArrays, type UretOutput } from '@/lib/tarih3d/uret';
import * as K from '@/lib/tarih3d/kit';
import { CAMERAS, LABELS, type CameraPreset } from '@/lib/tarih3d/sahne1453';
import { SEVIYELER, yuzdelik, type Seviye } from './kalite';

export type Backend = 'WebGPU' | 'WebGL2';

export type MotorBilgi = {
  backend: Backend;
  seviye: Seviye;
  dpr: number;
  px: [number, number];
  triangles: number;
  /** Sahnedeki üçgenler (gölge geçişi hariç), geometrilerden sayılır. */
  sceneTriangles: number;
  drawCalls: number;
  memMB: number | null;
  textures: number;
  geometries: number;
};

export type OlcumSonucu = { frames: number; p50: number; p95: number; max: number; fps: number; cpuP95: number; seconds: number };

export type MotorOpts = {
  host: HTMLElement;
  seviye: Seviye;
  forceWebGL: boolean;
  reducedMotion: boolean;
  hf: Heightfield;
  city: UretOutput;
  renk: ImageBitmap | HTMLImageElement;
  onPick: (card: string | null) => void;
  onView?: (id: string | null) => void;
};

const BG = 0x0e0a07;
const WALNUT = 0x4a3020;
const WATER = 0x1b2b31;
const GOLD = 0xd9ae48;
const SUN_AZ = 245;
const SUN_EL = 24;

const rad = (d: number) => (d * Math.PI) / 180;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Kameranın hedefe göre yeri: pusula açısı (kuzeyden saat yönü), yükseliş, uzaklık. */
export function offsetFor(bearing: number, elevation: number, dist: number): [number, number, number] {
  const b = rad(bearing);
  const e = rad(elevation);
  return [Math.cos(e) * Math.sin(b) * dist, Math.sin(e) * dist, -Math.cos(e) * Math.cos(b) * dist];
}

function arraysToGeometry(m: MeshArrays): T.BufferGeometry {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(m.position, 3));
  g.setAttribute('normal', new T.BufferAttribute(m.normal, 3));
  g.setAttribute('color', new T.BufferAttribute(m.color, 3));
  g.computeBoundingSphere();
  return g;
}

/** Arazi: ızgaradan, `stride` örnekte bir köşe; tamamen deniz dibindeki hücreler atlanır (su düzlemi örter). */
function terrainGeometry(hf: Heightfield, stride: number): { land: T.BufferGeometry; skirt: T.BufferGeometry } {
  const idx = (n: number) => {
    const out: number[] = [];
    for (let i = 0; i < n; i += stride) out.push(i);
    if (out[out.length - 1] !== n - 1) out.push(n - 1);
    return out;
  };
  const cols = idx(hf.w);
  const rows = idx(hf.h);
  const nx = cols.length;
  const nz = rows.length;
  const pos = new Float32Array(nx * nz * 3);
  const uv = new Float32Array(nx * nz * 2);
  const hgt = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      const u = cols[i] / (hf.w - 1);
      const v = rows[j] / (hf.h - 1);
      const y = hf.data[rows[j] * hf.w + cols[i]];
      hgt[k] = y;
      pos[k * 3] = (u - 0.5) * WORLD_W;
      pos[k * 3 + 1] = y;
      pos[k * 3 + 2] = (v - 0.5) * WORLD_H;
      uv[k * 2] = u;
      uv[k * 2 + 1] = v; // flipY kapalı: görüntünün üst satırı (kuzey) v = 0
    }
  const index: number[] = [];
  for (let j = 0; j < nz - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      const b = a + 1;
      const c = a + nx;
      const d = c + 1;
      if (Math.max(hgt[a], hgt[b], hgt[c], hgt[d]) < -4.5) continue;
      index.push(a, c, b, b, c, d);
    }
  const land = new T.BufferGeometry();
  land.setAttribute('position', new T.BufferAttribute(pos, 3));
  land.setAttribute('uv', new T.BufferAttribute(uv, 2));
  land.setIndex(new T.BufferAttribute(new Uint32Array(index), 1));
  land.computeVertexNormals();
  land.computeBoundingSphere();

  // kaide: kutunun dört kenarında araziyi (ya da suyu) izleyip aşağı inen ceviz etek
  const sp: number[] = [];
  const BOTTOM = -160;
  const edge = (pts: [number, number, number][]) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay, az] = pts[i];
      const [bx, by, bz] = pts[i + 1];
      const ta = Math.max(ay, 0);
      const tb = Math.max(by, 0);
      sp.push(ax, ta, az, bx, BOTTOM, bz, bx, tb, bz, ax, ta, az, ax, BOTTOM, az, bx, BOTTOM, bz);
    }
  };
  const P = (i: number, j: number): [number, number, number] => [pos[(j * nx + i) * 3], hgt[j * nx + i], pos[(j * nx + i) * 3 + 2]];
  edge(cols.map((_, i) => P(i, 0)));
  edge(cols.map((_, i) => P(i, nz - 1)));
  edge(rows.map((_, j) => P(0, j)));
  edge(rows.map((_, j) => P(nx - 1, j)));
  const skirt = new T.BufferGeometry();
  skirt.setAttribute('position', new T.BufferAttribute(new Float32Array(sp), 3));
  skirt.computeVertexNormals();
  return { land, skirt };
}

function instanced(geo: T.BufferGeometry, mat: T.Material, data: Float32Array, tint: (ton: number) => number): T.InstancedMesh {
  const n = data.length / INST_STRIDE;
  const mesh = new T.InstancedMesh(geo, mat, Math.max(n, 1));
  mesh.count = n;
  const m = new T.Matrix4();
  const q = new T.Quaternion();
  const e = new T.Euler();
  const p = new T.Vector3();
  const s = new T.Vector3();
  const c = new T.Color();
  for (let i = 0; i < n; i++) {
    const o = i * INST_STRIDE;
    p.set(data[o], data[o + 1], data[o + 2]);
    q.setFromEuler(e.set(0, data[o + 3], 0));
    s.set(data[o + 4], data[o + 5], data[o + 6]);
    mesh.setMatrixAt(i, m.compose(p, q, s));
    const t = tint(data[o + 7]);
    mesh.setColorAt(i, c.setScalar(t));
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

export class Motor {
  readonly renderer: T.WebGPURenderer;
  readonly scene = new T.Scene();
  readonly camera = new T.PerspectiveCamera(32, 1, 10, 60000);
  readonly backend: Backend;
  seviye: Seviye;
  private controls: OrbitControls;
  private disposables: { dispose(): void }[] = [];
  private pickables: T.Object3D[] = [];
  private cardOf = new Map<T.Object3D, string>();
  private objects: { id: string; card: string }[];
  private ro: ResizeObserver;
  private raf = 0;
  private dirty = true;
  private active = false;
  private tween: { from: [T.Vector3, T.Vector3]; to: [T.Vector3, T.Vector3]; t0: number; ms: number } | null = null;
  private labelEls = new Map<number, HTMLElement>();
  private labelPos = LABELS.map(() => new T.Vector3());
  private down: { x: number; y: number; t: number } | null = null;
  private frameTimes: number[] = [];
  private lastFrame = 0;
  private measuring: { t0: number; seconds: number; deltas: number[]; cpu: number[]; done: (r: OlcumSonucu) => void; start: [T.Vector3, T.Vector3]; bearing: number; elev: number; dist: number; target: T.Vector3 } | null = null;
  private dprCap: number;
  private lastStats = { triangles: 0, drawCalls: 0 };
  private labelSize = new Map<number, [number, number]>();
  private blockers: HTMLElement[] = [];
  onDprDrop?: (dpr: number) => void;

  private constructor(
    renderer: T.WebGPURenderer,
    private opts: MotorOpts,
  ) {
    this.renderer = renderer;
    this.seviye = opts.seviye;
    this.objects = opts.city.objects;
    this.backend = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'WebGPU' : 'WebGL2';
    this.dprCap = Math.min(window.devicePixelRatio || 1, SEVIYELER[opts.seviye].dpr);
    renderer.setPixelRatio(this.dprCap);
    opts.host.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('aria-hidden', 'true');

    this.controls = new OrbitControls(this.camera, renderer.domElement);
    const c = this.controls;
    c.enableDamping = !opts.reducedMotion;
    c.dampingFactor = 0.09;
    c.minDistance = 120;
    c.maxDistance = 20000;
    c.maxPolarAngle = rad(84);
    c.screenSpacePanning = false;
    c.zoomToCursor = true;
    c.addEventListener('start', () => {
      this.tween = null;
      this.active = true;
      this.opts.onView?.(null);
      this.kick();
    });
    c.addEventListener('end', () => {
      this.active = false;
      this.kick();
    });
    c.addEventListener('change', () => this.kick());

    this.build();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(opts.host);
    this.resize();
    renderer.domElement.addEventListener('pointerdown', this.onDown);
    renderer.domElement.addEventListener('pointerup', this.onUp);
    this.jump(CAMERAS[0]);
  }

  static async create(opts: MotorOpts): Promise<Motor> {
    const spec = SEVIYELER[opts.seviye];
    // WebGPU de WebGL2 de yoksa çiziciyi hiç kurma (kurulursa three içeriden yakalanmayan hata atar)
    const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
    const adapter = gpu && !opts.forceWebGL ? await gpu.requestAdapter().catch(() => null) : null;
    if (!adapter) {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) throw new Error('Tarayıcıda ne WebGPU ne WebGL2 var');
      probe.getExtension('WEBGL_lose_context')?.loseContext();
    }
    const renderer = new T.WebGPURenderer({ antialias: spec.antialias, forceWebGL: opts.forceWebGL, powerPreference: 'high-performance' });
    try {
      await renderer.init();
    } catch (e) {
      try {
        renderer.dispose();
      } catch {
        /* yarım kurulmuş çizici */
      }
      throw e;
    }
    return new Motor(renderer, opts);
  }

  // ------------------------------------------------------------ sahne

  private build() {
    const { hf, city, seviye, renk } = this.opts;
    const spec = SEVIYELER[seviye];
    const s = this.scene;
    s.background = new T.Color(BG);
    // maket karanlık odada: uzak kısımlar odanın karanlığına karışır, kutunun kenarı alçak bakışta sırıtmaz
    s.fog = new T.Fog(BG, 6000, 30000);

    const hemi = new T.HemisphereLight(0xf4ecff, 0x5a4530, 1.35);
    s.add(hemi);
    const sun = new T.DirectionalLight(0xffe2b8, 2.6);
    const [sx, sy, sz] = offsetFor(SUN_AZ, SUN_EL, 20000);
    sun.position.set(sx, sy, sz);
    sun.target.position.set(0, 0, 0);
    s.add(sun, sun.target);
    if (spec.shadow) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = T.PCFShadowMap;
      sun.castShadow = true;
      sun.shadow.mapSize.set(spec.shadow, spec.shadow);
      const half = Math.hypot(WORLD_W, WORLD_H) / 2;
      Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1000, far: 40000 });
      sun.shadow.camera.updateProjectionMatrix();
      sun.shadow.bias = -0.0004;
      sun.shadow.normalBias = 2.5;
      sun.shadow.autoUpdate = false;
      sun.shadow.needsUpdate = true;
    }

    // arazi
    const tex = new T.Texture(renk);
    tex.colorSpace = T.SRGBColorSpace;
    tex.flipY = false;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    const { land, skirt } = terrainGeometry(hf, spec.stride);
    const landMat = new T.MeshLambertNodeMaterial({ map: tex });
    const landMesh = new T.Mesh(land, landMat);
    landMesh.receiveShadow = true;
    landMesh.castShadow = !!spec.shadow;
    const skirtMat = new T.MeshLambertNodeMaterial({ color: WALNUT, side: T.DoubleSide });
    const skirtMesh = new T.Mesh(skirt, skirtMat);
    s.add(landMesh, skirtMesh);
    this.disposables.push(tex, land, skirt, landMat, skirtMat);
    this.pick(landMesh, 'arazi');

    // su
    const waterGeo = new T.PlaneGeometry(WORLD_W, WORLD_H);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new T.MeshLambertNodeMaterial({ color: WATER });
    const water = new T.Mesh(waterGeo, waterMat);
    water.receiveShadow = !!spec.shadow;
    s.add(water);
    this.disposables.push(waterGeo, waterMat);

    // yapılar, surlar, gemiler
    const solidGeo = arraysToGeometry(city.solid);
    solidGeo.setAttribute('oid', new T.BufferAttribute(city.solid.oid, 1));
    const solidMat = new T.MeshLambertNodeMaterial({ vertexColors: true });
    const solid = new T.Mesh(solidGeo, solidMat);
    solid.castShadow = solid.receiveShadow = !!spec.shadow;
    s.add(solid);
    this.disposables.push(solidGeo, solidMat);
    this.pick(solid, '');

    if (city.ghost.position.length) {
      const gGeo = arraysToGeometry(city.ghost);
      gGeo.setAttribute('oid', new T.BufferAttribute(city.ghost.oid, 1));
      const gMat = new T.MeshBasicNodeMaterial({ color: 0xf2e6c4, transparent: true, opacity: 0.22, depthWrite: false });
      const ghost = new T.Mesh(gGeo, gMat);
      const eGeo = new EdgesGeometry(gGeo, 28);
      const eMat = new T.LineBasicNodeMaterial({ color: GOLD, transparent: true, opacity: 0.95 });
      const edges = new T.LineSegments(eGeo, eMat);
      ghost.renderOrder = edges.renderOrder = 2;
      s.add(ghost, edges);
      this.disposables.push(gGeo, gMat, eGeo, eMat);
      this.pick(ghost, '');
    }

    // örnekler
    const instMat = new T.MeshLambertNodeMaterial({ vertexColors: true });
    this.disposables.push(instMat);
    const add = (geo: T.BufferGeometry, data: Float32Array, card: string, tint: (t: number) => number, shadow: boolean) => {
      if (!data.length) return;
      const m = instanced(geo, instMat, data, tint);
      m.castShadow = shadow && !!spec.shadow;
      m.receiveShadow = !!spec.shadow;
      s.add(m);
      this.disposables.push(geo);
      this.pick(m, card);
    };
    add(renkle(K.evBirim(), 'alci'), city.houses, 'ev', (t) => 0.86 + t * 0.16, true);
    add(renkle(K.serviBirim(), 'alci', { [K.M.ahsap]: 0x9ea58a }), city.cypress, 'agac', (t) => 0.85 + t * 0.15, true);
    add(renkle(K.agacBirim(), 'alci', { [K.M.ahsap]: 0xb4b99c }), city.trees, 'agac', (t) => 0.85 + t * 0.15, true);
    add(renkle(K.cadirBirim(), 'alci', { [K.M.cadir]: 0xf0e8d6 }), city.tents, 'ordugah', (t) => 0.9 + t * 0.1, false);

    // etiket konumları
    LABELS.forEach((l, i) => {
      const [x, z] = toXZ(l.lat, l.lon);
      this.labelPos[i].set(x, Math.max(hf.at(x, z), 0) + l.h, z);
    });
  }

  private pick(o: T.Object3D, card: string) {
    this.pickables.push(o);
    this.cardOf.set(o, card);
  }

  // ------------------------------------------------------------ çizim

  /** Bir kare istenir; etkileşim, yumuşatma ya da geçiş sürdükçe döngü kendini sürdürür. */
  kick() {
    this.dirty = true;
    if (!this.raf) this.raf = requestAnimationFrame(this.loop);
  }

  private loop = (now: number) => {
    this.raf = 0;
    let more = false;
    if (this.measuring) {
      more = this.stepMeasure(now);
    } else if (this.tween) {
      const k = Math.min(1, (now - this.tween.t0) / this.tween.ms);
      const e = ease(k);
      this.camera.position.lerpVectors(this.tween.from[0], this.tween.to[0], e);
      this.controls.target.lerpVectors(this.tween.from[1], this.tween.to[1], e);
      this.camera.lookAt(this.controls.target);
      if (k >= 1) this.tween = null;
      more = true;
      this.dirty = true;
    } else {
      const moved = this.controls.update();
      if (moved) this.dirty = true;
      more = this.active || moved;
    }
    if (this.dirty) {
      this.clamp();
      this.draw(now);
      this.dirty = false;
    }
    if (more || this.tween || this.measuring) this.raf = requestAnimationFrame(this.loop);
  };

  private clamp() {
    const t = this.controls.target;
    t.x = Math.min(Math.max(t.x, -WORLD_W / 2), WORLD_W / 2);
    t.z = Math.min(Math.max(t.z, -WORLD_H / 2), WORLD_H / 2);
    t.y = Math.min(Math.max(t.y, 0), 300);
    const d = this.camera.position.distanceTo(t);
    this.camera.near = Math.max(4, d * 0.02);
    this.camera.far = d * 6 + 25000;
    this.camera.updateProjectionMatrix();
    const fog = this.scene.fog as T.Fog | null;
    if (fog) {
      fog.near = Math.max(1800, d * 1.25);
      fog.far = fog.near + Math.max(4000, d * 2.6);
    }
  }

  private draw(now: number) {
    const c0 = performance.now();
    this.renderer.render(this.scene, this.camera);
    const cpu = performance.now() - c0;
    if (this.measuring) this.measuring.cpu.push(cpu);
    const r = this.renderer.info.render as { triangles: number; drawCalls?: number };
    this.lastStats = { triangles: r.triangles, drawCalls: r.drawCalls ?? 0 };
    // kare koruması: sürekli çizimde kareler uzun sürerse çözünürlüğü düşür (bu sayfada kalıcı)
    if (this.lastFrame && now - this.lastFrame < 250 && !this.measuring) {
      this.frameTimes.push(now - this.lastFrame);
      if (this.frameTimes.length >= 90) {
        const med = yuzdelik(this.frameTimes, 50);
        this.frameTimes = [];
        if (med > 45 && this.dprCap > 1) {
          this.dprCap = Math.max(1, this.dprCap - 0.25);
          this.renderer.setPixelRatio(this.dprCap);
          this.resize();
          this.onDprDrop?.(this.dprCap);
        }
      }
    }
    this.lastFrame = now;
    this.updateLabels();
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.opts.host;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 1 ? 42 : 32;
    this.camera.updateProjectionMatrix();
    this.kick();
  }

  // ------------------------------------------------------------ etiketler

  /** Etiketlerin altına girmemesi gereken arayüz parçaları (künye, düğmeler). */
  setBlockers(els: (HTMLElement | null)[]) {
    this.blockers = els.filter((e): e is HTMLElement => !!e);
    this.kick();
  }

  setLabelEl(i: number, el: HTMLElement | null) {
    if (el) this.labelEls.set(i, el);
    else this.labelEls.delete(i);
    this.kick();
  }

  private updateLabels() {
    if (!this.labelEls.size) return;
    const { clientWidth: w, clientHeight: h } = this.opts.host;
    const dist = this.camera.position.distanceTo(this.controls.target);
    const v = new T.Vector3();
    // önce her zaman görünenler, sonra kameraya yakın olanlar; çakışan etiket gizlenir
    const order = [...this.labelEls.keys()].sort((a, b) => LABELS[a].level - LABELS[b].level || this.camera.position.distanceTo(this.labelPos[a]) - this.camera.position.distanceTo(this.labelPos[b]));
    const hr = this.opts.host.getBoundingClientRect();
    const placed: [number, number, number, number][] = this.blockers.map((b) => {
      const r = b.getBoundingClientRect();
      return [r.left - hr.left, r.top - hr.top, r.right - hr.left, r.bottom - hr.top];
    });
    for (const i of order) {
      const el = this.labelEls.get(i)!;
      const l = LABELS[i];
      v.copy(this.labelPos[i]).project(this.camera);
      const near = l.level === 1 || dist < 4200;
      const camDist = this.camera.position.distanceTo(this.labelPos[i]);
      let show = near && v.z < 1 && Math.abs(v.x) < 1 && v.y < 1 && v.y > -0.8 && camDist < 18000;
      const x = ((v.x + 1) / 2) * w;
      const y = ((1 - v.y) / 2) * h;
      if (show) {
        let sz = this.labelSize.get(i);
        if (!sz) {
          sz = [el.offsetWidth || 90, el.offsetHeight || 26];
          this.labelSize.set(i, sz);
        }
        const r: [number, number, number, number] = [x - sz[0] / 2 - 4, y - sz[1] - 10, x + sz[0] / 2 + 4, y];
        if (r[0] < 0 || r[2] > w || r[1] < 0 || placed.some((p) => r[0] < p[2] && r[2] > p[0] && r[1] < p[3] && r[3] > p[1])) show = false;
        else placed.push(r);
      }
      el.style.visibility = show ? 'visible' : 'hidden';
      if (show) el.style.transform = `translate(${x}px, ${y}px) translate(-50%, calc(-100% - 8px))`;
    }
  }

  // ------------------------------------------------------------ kameralar

  private presetVectors(p: CameraPreset): [T.Vector3, T.Vector3] {
    const [x, z] = toXZ(p.lat, p.lon);
    const target = new T.Vector3(x, p.y, z);
    // dar (dikey) ekranda yatay görüş daralır: uzaklığı büyüt ki aynı yer kadraja girsin
    const a = this.camera.aspect || 1.6;
    const k = a < 1.25 ? (1.25 / a) ** 0.55 : 1;
    const [ox, oy, oz] = offsetFor(p.bearing, p.elevation, Math.min(p.dist * k, 19000));
    return [new T.Vector3(x + ox, oy + p.y, z + oz), target];
  }

  jump(p: CameraPreset) {
    const [pos, target] = this.presetVectors(p);
    this.camera.position.copy(pos);
    this.controls.target.copy(target);
    this.camera.lookAt(target);
    this.opts.onView?.(p.id);
    this.kick();
  }

  goTo(id: string) {
    const p = CAMERAS.find((c) => c.id === id);
    if (!p || this.measuring) return;
    if (this.opts.reducedMotion) return this.jump(p);
    const to = this.presetVectors(p);
    this.tween = { from: [this.camera.position.clone(), this.controls.target.clone()], to, t0: performance.now(), ms: 1800 };
    this.opts.onView?.(p.id);
    this.kick();
  }

  // ------------------------------------------------------------ seçim

  private onDown = (e: PointerEvent) => {
    this.down = { x: e.clientX, y: e.clientY, t: performance.now() };
  };

  private onUp = (e: PointerEvent) => {
    const d = this.down;
    this.down = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || performance.now() - d.t > 600) return;
    this.opts.onPick(this.pickAt(e.clientX, e.clientY));
  };

  pickAt(clientX: number, clientY: number): string | null {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1), this.camera);
    const hits = ray.intersectObjects(this.pickables, false);
    for (const h of hits) {
      const card = this.cardOf.get(h.object);
      if (card === undefined) continue;
      if (card) return card;
      const oid = (h.object as T.Mesh).geometry.getAttribute('oid');
      if (oid && h.face) {
        const o = this.objects[oid.getX(h.face.a) - 1];
        if (o) return o.card;
      }
    }
    return null;
  }

  // ------------------------------------------------------------ ölçüm

  /** `seconds` boyunca hedefin çevresinde tam tur atarak sürekli çizer; kare aralıklarını ölçer. */
  measure(seconds: number, done: (r: OlcumSonucu) => void) {
    if (this.measuring) return;
    this.tween = null;
    const t = this.controls.target.clone();
    const off = this.camera.position.clone().sub(t);
    const dist = off.length();
    const elev = Math.asin(off.y / dist);
    const bearing = Math.atan2(off.x, -off.z);
    this.measuring = { t0: 0, seconds, deltas: [], cpu: [], done, start: [this.camera.position.clone(), t], bearing, elev, dist, target: t };
    this.kick();
  }

  private stepMeasure(now: number): boolean {
    const m = this.measuring!;
    if (!m.t0) m.t0 = now;
    else m.deltas.push(now - this.lastFrame);
    const k = (now - m.t0) / (m.seconds * 1000);
    const b = m.bearing + k * Math.PI * 2;
    this.camera.position.set(m.target.x + Math.cos(m.elev) * Math.sin(b) * m.dist, m.target.y + Math.sin(m.elev) * m.dist, m.target.z - Math.cos(m.elev) * Math.cos(b) * m.dist);
    this.camera.lookAt(m.target);
    this.dirty = true;
    if (k < 1) return true;
    this.measuring = null;
    this.camera.position.copy(m.start[0]);
    this.camera.lookAt(m.start[1]);
    const d = m.deltas.slice(5);
    const mean = d.reduce((a, b) => a + b, 0) / (d.length || 1);
    m.done({
      frames: d.length,
      p50: yuzdelik(d, 50),
      p95: yuzdelik(d, 95),
      max: d.length ? Math.max(...d) : 0,
      fps: mean ? 1000 / mean : 0,
      cpuP95: yuzdelik(m.cpu.slice(5), 95),
      seconds: m.seconds,
    });
    return false;
  }

  get isMeasuring() {
    return !!this.measuring;
  }

  // ------------------------------------------------------------ bilgi

  info(): MotorBilgi {
    const i = this.renderer.info;
    const mem = i.memory as { total?: number; textures: number; geometries: number };
    const el = this.renderer.domElement;
    return {
      backend: this.backend,
      seviye: this.seviye,
      dpr: this.renderer.getPixelRatio(),
      px: [el.width, el.height],
      triangles: this.lastStats.triangles,
      sceneTriangles: this.sceneTriangles(),
      drawCalls: this.lastStats.drawCalls,
      memMB: mem.total ? mem.total / 1048576 : null,
      textures: mem.textures,
      geometries: mem.geometries,
    };
  }

  private sceneTriangles(): number {
    let n = 0;
    this.scene.traverse((o) => {
      if (!(o instanceof T.Mesh) || !o.visible) return;
      const g = o.geometry as T.BufferGeometry;
      const t = (g.index ? g.index.count : g.attributes.position.count) / 3;
      n += o instanceof T.InstancedMesh ? t * o.count : t;
    });
    return Math.round(n);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.ro.disconnect();
    this.controls.dispose();
    this.renderer.domElement.removeEventListener('pointerdown', this.onDown);
    this.renderer.domElement.removeEventListener('pointerup', this.onUp);
    for (const d of this.disposables) d.dispose();
    this.scene.traverse((o) => {
      if (o instanceof T.InstancedMesh) o.dispose();
    });
    this.renderer.domElement.remove();
    this.renderer.dispose();
  }
}
