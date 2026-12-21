// /tarih 3B motoru (Faz 1, K-61; Faz 2'de kalıcı çekirdek, K-62): three/webgpu (WebGPU, yoksa kendiliğinden
// WebGL2). Tek tuval, tek bağlam: çizici, kamera, ışıklar ve su kalıcıdır; dönem sahneleri `kur` ile kurulur,
// `kaldir` ile bütün geometri ve dokularıyla bırakılır (bellek başa döner). Yalnız gerektiğinde çizer; sekme
// gizliyken ya da sahne görünmezken hiç çizmez. Kamera pozla (hedef, yön, yükseliş, uzaklık) sürülür; belgeselde
// görünüm metnin örtmediği güvenli alana `setViewOffset` ile oturur. GPU bağlamı kaybolursa sayfa 2B yedeğe döner.
// Sahne bir maket gibi: koyu odada ceviz kaideye oturmuş arazi. Gökyüzü yalnız istenince (Faz 10, K-71: `setGok`):
// o anın hesaplanmış Güneş'i ve Ay'ı, ışığı, sisi ve gece pencere ışıkları; `setGok(null)` maket odasına döner.
import * as T from 'three/webgpu';
import { attribute, float, texture, uniform, vec3, vertexColor } from 'three/tsl';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EdgesGeometry } from 'three';
import { Heightfield, WORLD_H, WORLD_W, toXZ } from '@/lib/tarih3d/geo';
import { INST_STRIDE, renkle, type MeshArrays } from '@/lib/tarih3d/uret';
import { konutGeo } from '@/lib/tarih3d/konutKit';
import * as K from '@/lib/tarih3d/kit';
import { aradaPoz, konumdanPoz, offsetFor, pozKonum, viewOffset, type Kutu, type Poz } from '@/lib/tarih3d/kamera';
import { GEZ_SINIR, adimPoz, type GezEylem } from '@/lib/tarih3d/gezAdim';
import type { CameraPreset, Label, SahneTanim } from '@/lib/tarih3d/sahne';
import { SEVIYELER, yuzdelik, type Seviye } from './kalite';
import type { Yuklenen } from './yukle';
import { ciziciKur } from './cizici';
import { GokKubbe, pencereIsigi } from './gokKubbe';
import { araziKanit, hayaletKanit, kanitOlcek, kanitla, konturKanit } from './kanitBoya';
import { kanitNo, kartDuzeyi } from '@/lib/tarih3d/kanitKatmani';
import type { GokAyari } from '@/lib/tarih3d/gokIsik';

export { offsetFor };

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

export type BellekSonucu = { once: { geometries: number; textures: number; memMB: number | null }; sonra: { geometries: number; textures: number; memMB: number | null }; tur: number };

export type MotorOpts = {
  host: HTMLElement;
  seviye: Seviye;
  forceWebGL: boolean;
  reducedMotion: boolean;
  /** Elle döndürme, yakınlaştırma ve dokunarak seçme. Belgeselde kapalı: dokunma ve kaydırma sayfaya aittir. */
  interactive: boolean;
  /**
   * Gez kipi (Faz 8): harita gibi sürükleme. Tek parmak ve sol tuş kaydırır, iki parmak döndürür ve yaklaştırır,
   * sağ tuş döndürür; kamera `GEZ_SINIR` içinde kalır.
   */
  gez?: boolean;
  /** Kamera değişti (çizimden sonra; küçük harita için): hedef ve bakış yönü. */
  onKamera?: (k: { x: number; z: number; bearing: number; dist: number }) => void;
  onPick?: (card: string | null) => void;
  onView?: (id: string | null) => void;
  /** GPU bağlamı kayboldu (sürücü sıfırlandı, bellek bitti): sayfa 2B yedeğe döner. */
  onLost?: () => void;
};

/** Özel sahne kurulumu (zaman şehri): kök grup, kalite, bırakılacaklar, seçilebilirler. */
export type OzelKurulum = {
  root: T.Group;
  seviye: Seviye;
  birak: (...d: { dispose(): void }[]) => void;
  sec: (o: T.Object3D, card: string) => void;
  /** Seçimi isabete göre çöz (birleşik ağ: hangi parça, o yılda görünüyor mu); null: bu isabeti geç. */
  secFn: (o: T.Object3D, fn: (h: T.Intersection) => string | null) => void;
};

/** Araziye serilen çizgi (belgeselin harita katmanları): enlem/boylam çoklu çizgileri. */
export type Cizgi = { key: string; lines: readonly (readonly (readonly [number, number])[])[]; color: number; width: number; opacity?: number };

export type Isik = 'gunduz' | 'yangin';

/** Ekran etiketi: sahnenin ad etiketleri ya da belgeselin o anki işaretleri. */
/** `oncelik`: çakışmada önce yerleşen (küçük önce); yoksa kameraya yakın olan önce. */
export type Etiket = { key: string; lat: number; lon: number; h: number; level: 1 | 2; oncelik?: number };

const BG = 0x0e0a07;
const WALNUT = 0x4a3020;
const WATER = 0x1b2b31;
export const GOLD = 0xd9ae48;
const SUN_AZ = 245;
const SUN_EL = 24;
/** Maket odasının ışığı (gök seçilmemişken) ve yangın ışığı (zaman sahnesinde yangın yılları, 29 Mayıs gecesi). */
const ODA = { hemiUst: 0xf4ecff, hemiAlt: 0x5a4530, hemiGuc: 1.35, gunes: 0xffe2b8, gunesGuc: 2.6 };
const YANGIN = { hemiUst: 0xb08a78, hemiAlt: 0x3a2016, hemiGuc: 0.9, gunes: 0xff8a4c, gunesGuc: 2.2 };
/** Minyatür anının ışığı (Faz 12): düz, gölgesiz, kâğıt gibi açık (Matrakçı'nın düz boyası). */
const MINYATUR = { hemiUst: 0xfff4e0, hemiAlt: 0xd8c6a0, hemiGuc: 2.3, gunes: 0xfff0da, gunesGuc: 0.7 };
type IsikTaban = typeof ODA;

const rad = (d: number) => (d * Math.PI) / 180;

type Kurulu = {
  sahne: SahneTanim;
  root: T.Group;
  disposables: { dispose(): void }[];
  pickables: T.Object3D[];
  cardOf: Map<T.Object3D, string>;
  objects: { id: string; card: string }[];
  hf: Heightfield;
  /** Özel sahnede isabetten kart çözen işlevler. */
  secFns?: Map<T.Object3D, (h: T.Intersection) => string | null>;
};

export function arraysToGeometry(m: Pick<MeshArrays, 'position' | 'normal' | 'color'>): T.BufferGeometry {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(m.position, 3));
  g.setAttribute('normal', new T.BufferAttribute(m.normal, 3));
  g.setAttribute('color', new T.BufferAttribute(m.color, 3));
  g.computeBoundingSphere();
  return g;
}

/**
 * Arazi: ızgaradan, `stride` örnekte bir köşe; tamamen deniz dibindeki hücreler atlanır (su düzlemi örter). `tut`
 * verilirse merkezi orada kalan hücreler deniz dibinde olsa da kalır (zaman sahnesi: sonradan dolan kıyı parçaları).
 */
export function terrainGeometry(hf: Heightfield, stride: number, tut?: (x: number, z: number) => boolean): { land: T.BufferGeometry; skirt: T.BufferGeometry } {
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
      if (Math.max(hgt[a], hgt[b], hgt[c], hgt[d]) < -4.5 && !(tut && tut((pos[a * 3] + pos[d * 3]) / 2, (pos[a * 3 + 2] + pos[d * 3 + 2]) / 2))) continue;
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

/** Onaltılı renkten doğrusal TSL rengi (malzemenin `color`'ı gibi). */
export function renkVec(n: number) {
  const c = new T.Color(n);
  return vec3(c.r, c.g, c.b);
}

export function instanced(geo: T.BufferGeometry, mat: T.Material, data: Float32Array, tint: (ton: number) => number): T.InstancedMesh {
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

/** Araziyi izleyen şerit (sudan da yukarıda): enlem/boylam çizgileri, ~12 m'de bir örnek. */
function seritGeometry(hf: Heightfield, lines: Cizgi['lines'], width: number): T.BufferGeometry {
  const pos: number[] = [];
  const half = width / 2;
  for (const line of lines) {
    const pts: [number, number][] = [];
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, az] = toXZ(line[i][0], line[i][1]);
      const [bx, bz] = toXZ(line[i + 1][0], line[i + 1][1]);
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 12));
      for (let k = 0; k < n; k++) pts.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
    }
    const last = line[line.length - 1];
    pts.push([...toXZ(last[0], last[1])] as [number, number]);
    const y = (x: number, z: number) => Math.max(hf.at(x, z), 0) + 2.5;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const L = Math.hypot(bx - ax, bz - az) || 1;
      const nx = (-(bz - az) / L) * half;
      const nz = ((bx - ax) / L) * half;
      const a1 = [ax + nx, y(ax, az), az + nz];
      const a2 = [ax - nx, y(ax, az), az - nz];
      const b1 = [bx + nx, y(bx, bz), bz + nz];
      const b2 = [bx - nx, y(bx, bz), bz - nz];
      pos.push(...a1, ...b1, ...b2, ...a1, ...b2, ...a2);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
  g.computeBoundingSphere();
  return g;
}

export class Motor {
  readonly renderer: T.WebGPURenderer;
  readonly scene = new T.Scene();
  readonly camera = new T.PerspectiveCamera(32, 1, 10, 60000);
  readonly backend: Backend;
  readonly seviye: Seviye;
  private controls: OrbitControls | null = null;
  /** Kontrol yokken (belgesel) bakılan nokta. */
  private target0 = new T.Vector3();
  private sun: T.DirectionalLight;
  private hemi!: T.HemisphereLight;
  /** Gece pencere ışıkları (0–1): ev gölgelendiricileri okur (Faz 10). */
  readonly gece = uniform(0);
  /** Kanıt katmanının açıklığı (0–1, Faz 14): bütün malzemeler okur; geçişte 300 ms, hareket azaltmada anlık. */
  readonly kanit = uniform(0);
  private kanitAnim = 0;
  private gok: GokKubbe | null = null;
  private gokAcik = false;
  private taban: IsikTaban = ODA;
  private yanginK = 0;
  private cizgiler = new Map<string, { mesh: T.Mesh; total: number }>();
  private reveal: { t0: number; ms: number; keys: string[] } | null = null;
  private kalici: { dispose(): void }[] = [];
  private kurulu: Kurulu | null = null;
  private ro: ResizeObserver;
  private raf = 0;
  private dirty = true;
  private active = false;
  private visible = true;
  private lost = false;
  private disposed = false;
  private tween: { from: Poz; to: Poz; t0: number; ms: number; done?: () => void } | null = null;
  private safe: Kutu | null = null;
  private labels: Etiket[] = [];
  private labelEls = new Map<string, HTMLElement>();
  private labelPos = new Map<string, T.Vector3>();
  private labelSize = new Map<string, [number, number]>();
  private blockers: HTMLElement[] = [];
  private down: { x: number; y: number; t: number } | null = null;
  private frameTimes: number[] = [];
  private lastFrame = 0;
  private measuring: { t0: number; seconds: number; deltas: number[]; cpu: number[]; done: (r: OlcumSonucu) => void; start: Poz } | null = null;
  private dprCap: number;
  private lastStats = { triangles: 0, drawCalls: 0 };
  /** Her karede çağrılan canlandırmalar (zaman sahnesi): true dönerse kare çizilir ve döngü sürer. */
  private animlar = new Set<(now: number) => boolean>();
  /** Reçetenin görüş açısı (silüet, minyatür); null: ekrana göre (fovFor). */
  private fovYaz: number | null = null;
  private fovAnim: (() => void) | null = null;
  /** Kesme (Faz 12): yükseklik çarpanı ve minyatürün kuzeye yatırması (0–1); kameranın görüş matrisine eklenir. */
  private dikey = 1;
  private minyatur = 0;
  private kesme = new T.Matrix4();
  private kesmeAnim: (() => void) | null = null;
  /** Sürekli canlılık (Faz 9): döngü hep sürer, kare `aralik` ms'de bir istenir (kamera oynarken her kare). */
  private canlilar = new Set<{ aralik: number; son: number; fn: (now: number) => void }>();
  onDprDrop?: (dpr: number) => void;

  private constructor(
    renderer: T.WebGPURenderer,
    private opts: MotorOpts,
  ) {
    this.renderer = renderer;
    this.seviye = opts.seviye;
    // Kesme (Faz 12): görüş matrisi dünyayı önce kesmeden geçirir (y × dikey; minyatürde tepe kuzeye yatar). Çizim,
    // görüş alanı ayıklaması ve etiketlerin yeri aynı matrisi kullanır; ışın atma kullanmaz (belgeselde yok).
    const cam = this.camera;
    const mw = cam.updateMatrixWorld.bind(cam);
    const ww = cam.updateWorldMatrix.bind(cam);
    cam.updateMatrixWorld = (force?: boolean) => {
      mw(force);
      this.kes();
    };
    cam.updateWorldMatrix = (parents: boolean, children: boolean) => {
      ww(parents, children);
      this.kes();
    };
    this.backend = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'WebGPU' : 'WebGL2';
    this.dprCap = Math.min(window.devicePixelRatio || 1, SEVIYELER[opts.seviye].dpr);
    renderer.setPixelRatio(this.dprCap);
    kanitOlcek.value = this.dprCap;
    const el = renderer.domElement;
    opts.host.appendChild(el);
    el.style.display = 'block';
    el.style.width = '100%';
    el.style.height = '100%';
    el.setAttribute('aria-hidden', 'true');

    if (opts.interactive) {
      el.style.touchAction = 'none';
      const c = (this.controls = new OrbitControls(this.camera, el));
      c.enableDamping = !opts.reducedMotion;
      c.dampingFactor = 0.09;
      c.minDistance = 120;
      c.maxDistance = 20000;
      c.maxPolarAngle = rad(84);
      c.screenSpacePanning = false;
      c.zoomToCursor = true;
      if (opts.gez) {
        c.mouseButtons = { LEFT: T.MOUSE.PAN, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.ROTATE };
        c.touches = { ONE: T.TOUCH.PAN, TWO: T.TOUCH.DOLLY_ROTATE };
        // pozlar sınırın içine kırpılır (sinirla); kontrolün sınırı biraz geniş: tam sınırdaki poz kırpılıp oynamasın
        c.minDistance = GEZ_SINIR.minDist * 0.999;
        c.maxDistance = GEZ_SINIR.maxDist * 1.001;
        c.minPolarAngle = rad(90 - GEZ_SINIR.maxElev - 0.1);
        c.maxPolarAngle = rad(90 - GEZ_SINIR.minElev + 0.1);
      }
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
      el.addEventListener('pointerdown', this.onDown);
      el.addEventListener('pointerup', this.onUp);
    } else {
      el.style.pointerEvents = 'none';
    }

    this.sun = this.room();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(opts.host);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.resize();
  }

  static async create(opts: MotorOpts): Promise<Motor> {
    const spec = SEVIYELER[opts.seviye];
    let motor: Motor | null = null;
    const renderer = await ciziciKur({ antialias: spec.antialias, forceWebGL: opts.forceWebGL, onLost: () => motor?.markLost() });
    motor = new Motor(renderer, opts);
    return motor;
  }

  // ------------------------------------------------------------ oda (kalıcı)

  /** Arka plan, sis, ışıklar, su: bütün dönemlerde aynı maket odası. */
  private room(): T.DirectionalLight {
    const spec = SEVIYELER[this.seviye];
    const s = this.scene;
    s.background = new T.Color(BG);
    // maket karanlık odada: uzak kısımlar odanın karanlığına karışır, kutunun kenarı alçak bakışta sırıtmaz
    s.fog = new T.Fog(BG, 6000, 30000);
    this.hemi = new T.HemisphereLight(0xf4ecff, 0x5a4530, 1.35);
    s.add(this.hemi);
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
      // gölge donuk: sahne kurulunca bir kez çizilir (telefonda en pahalı geçiş)
      sun.shadow.autoUpdate = false;
      sun.shadow.needsUpdate = true;
    }
    const waterGeo = new T.PlaneGeometry(WORLD_W, WORLD_H);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new T.MeshLambertNodeMaterial({ color: WATER });
    const water = new T.Mesh(waterGeo, waterMat);
    water.receiveShadow = !!spec.shadow;
    s.add(water);
    this.kalici.push(waterGeo, waterMat);
    return sun;
  }

  // ------------------------------------------------------------ dönem sahnesi

  get sahne(): SahneTanim | null {
    return this.kurulu?.sahne ?? null;
  }

  /** Dönem sahnesini kur (öncekini bırakarak). Gölgeler ve gölgelendiriciler ilk kareden önce hazırlanır. */
  async kur(sahne: SahneTanim, data: Yuklenen): Promise<void> {
    if (this.disposed) return;
    this.kaldir();
    const spec = SEVIYELER[this.seviye];
    const { hf, city, renk } = data;
    const root = new T.Group();
    const k: Kurulu = { sahne, root, disposables: [], pickables: [], cardOf: new Map(), objects: city.objects, hf };
    const pick = (o: T.Object3D, card: string) => {
      k.pickables.push(o);
      k.cardOf.set(o, card);
    };

    // arazi
    const tex = new T.Texture(renk);
    tex.colorSpace = T.SRGBColorSpace;
    tex.flipY = false;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    const { land, skirt } = terrainGeometry(hf, spec.stride);
    const landMat = new T.MeshLambertNodeMaterial();
    landMat.colorNode = araziKanit(texture(tex).rgb, this.kanit);
    const landMesh = new T.Mesh(land, landMat);
    landMesh.receiveShadow = true;
    landMesh.castShadow = !!spec.shadow;
    const skirtMat = new T.MeshLambertNodeMaterial({ color: WALNUT, side: T.DoubleSide });
    root.add(landMesh, new T.Mesh(skirt, skirtMat));
    k.disposables.push(tex, land, skirt, landMat, skirtMat);
    pick(landMesh, 'arazi');

    // yapılar, surlar, gemiler
    const solidGeo = arraysToGeometry(city.solid);
    solidGeo.setAttribute('oid', new T.BufferAttribute(city.solid.oid, 1));
    // kanıt düzeyi (Faz 14): nesnenin kartından, köşe başına
    const duzeyOf = (oid: number) => kanitNo(kartDuzeyi(sahne.cards[city.objects[oid - 1]?.card ?? '']));
    const sKanit = new Float32Array(city.solid.oid.length);
    for (let i = 0; i < sKanit.length; i++) sKanit[i] = duzeyOf(city.solid.oid[i]);
    solidGeo.setAttribute('kanit', new T.BufferAttribute(sKanit, 1));
    const solidMat = new T.MeshLambertNodeMaterial();
    kanitla(solidMat, attribute('kanit', 'float'), vertexColor().rgb, this.kanit);
    const solid = new T.Mesh(solidGeo, solidMat);
    solid.castShadow = solid.receiveShadow = !!spec.shadow;
    root.add(solid);
    k.disposables.push(solidGeo, solidMat);
    pick(solid, '');

    if (city.ghost.position.length) {
      const gGeo = arraysToGeometry(city.ghost);
      gGeo.setAttribute('oid', new T.BufferAttribute(city.ghost.oid, 1));
      const gMat = new T.MeshBasicNodeMaterial({ color: 0xf2e6c4, transparent: true, opacity: 0.22, depthWrite: false });
      hayaletKanit(gMat, renkVec(0xf2e6c4), 0.22, this.kanit);
      const ghost = new T.Mesh(gGeo, gMat);
      const eGeo = new EdgesGeometry(gGeo, 28);
      const eMat = new T.LineBasicNodeMaterial({ color: GOLD, transparent: true, opacity: 0.95 });
      konturKanit(eMat, renkVec(GOLD), this.kanit);
      const edges = new T.LineSegments(eGeo, eMat);
      ghost.renderOrder = edges.renderOrder = 2;
      root.add(ghost, edges);
      k.disposables.push(gGeo, gMat, eGeo, eMat);
      pick(ghost, '');
    }

    // örnekler
    // örnek sınıfları (ağaç, çadır) kartlarının düzeyiyle; malzeme kart başına
    const instMats = new Map<string, T.MeshLambertNodeMaterial>();
    const instMat = (card: string) => {
      let m = instMats.get(card);
      if (!m) {
        m = new T.MeshLambertNodeMaterial();
        kanitla(m, float(kanitNo(kartDuzeyi(sahne.cards[card]))), vertexColor().rgb, this.kanit);
        instMats.set(card, m);
        k.disposables.push(m);
      }
      return m;
    };
    const add = (geo: T.BufferGeometry, arr: Float32Array, card: string, tint: (t: number) => number, shadow: boolean) => {
      if (!arr.length) {
        geo.dispose();
        return;
      }
      const m = instanced(geo, instMat(card), arr, tint);
      m.castShadow = shadow && !!spec.shadow;
      m.receiveShadow = !!spec.shadow;
      root.add(m);
      k.disposables.push(geo, m);
      pick(m, card);
    };
    // evler: stil başına bir örnekli ağ (Faz 6, K-67); şehirde uzak ayrıntı (pencere ve küçük parça yok). Gece
    // pencereleri gölgelendiricide yanar (Faz 10): evlerin kendi malzemesi var
    const evMat = new T.MeshLambertNodeMaterial();
    evMat.emissiveNode = pencereIsigi(this.gece);
    kanitla(evMat, float(kanitNo(kartDuzeyi(sahne.cards.ev))), vertexColor().rgb, this.kanit);
    k.disposables.push(evMat);
    for (const { tur, dizi } of city.evler) {
      const geo = renkle(K.ayrintiyla('uzak', () => konutGeo(tur)), 'alci');
      if (!dizi.length) {
        geo.dispose();
        continue;
      }
      const m = instanced(geo, evMat, dizi, (t) => 0.86 + t * 0.16);
      m.castShadow = m.receiveShadow = !!spec.shadow;
      root.add(m);
      k.disposables.push(geo, m);
      pick(m, 'ev');
    }
    add(renkle(K.serviBirim(), 'alci', { [K.M.ahsap]: 0x9ea58a }), city.cypress, 'agac', (t) => 0.85 + t * 0.15, true);
    add(renkle(K.agacBirim(), 'alci', { [K.M.ahsap]: 0xb4b99c }), city.trees, 'agac', (t) => 0.85 + t * 0.15, true);
    add(renkle(K.cadirBirim(), 'alci', { [K.M.cadir]: 0xf0e8d6 }), city.tents, 'ordugah', (t) => 0.9 + t * 0.1, false);

    this.scene.add(root);
    this.kurulu = k;
    this.setLabels(sahne.labels.map(etiketOf));
    if (this.sun.castShadow) this.sun.shadow.needsUpdate = true;
    // gölgelendiricileri önceden derle: ilk kare takılmasın
    try {
      await this.renderer.compileAsync(this.scene, this.camera);
    } catch {
      /* derlenemezse ilk karede derlenir */
    }
    this.kick();
  }

  /**
   * Özel sahne (zaman şehri, Faz 7): içeriği kurucu ekler; oda, kamera, seçim ve döngü ortak. Gizli nesnelerin
   * gölgelendiricileri de önceden derlenir (yıl değişince ilk görünüşte takılmasın).
   */
  async kurOzel(sahne: SahneTanim, hf: Heightfield, kurucu: (k: OzelKurulum) => void): Promise<void> {
    if (this.disposed) return;
    this.kaldir();
    const root = new T.Group();
    const k: Kurulu = { sahne, root, disposables: [], pickables: [], cardOf: new Map(), objects: [], hf, secFns: new Map() };
    kurucu({
      root,
      seviye: this.seviye,
      birak: (...d) => k.disposables.push(...d),
      sec: (o, card) => {
        k.pickables.push(o);
        k.cardOf.set(o, card);
      },
      secFn: (o, fn) => {
        k.pickables.push(o);
        k.secFns!.set(o, fn);
      },
    });
    this.scene.add(root);
    this.kurulu = k;
    this.setLabels(sahne.labels.map(etiketOf));
    if (this.sun.castShadow) this.sun.shadow.needsUpdate = true;
    const gizli: T.Object3D[] = [];
    root.traverse((o) => {
      if (!o.visible) {
        gizli.push(o);
        o.visible = true;
      }
    });
    try {
      await this.renderer.compileAsync(this.scene, this.camera);
    } catch {
      /* derlenemezse ilk görünüşte derlenir */
    }
    for (const o of gizli) o.visible = false;
    this.kick();
  }

  /**
   * Kurulmuş sahneye sonradan eklenen nesnelerin gölgelendiricilerini önceden derle (Faz 13: bugünkü şehir katmanı
   * sonradan iner). Gizli nesneler derleme süresince görünür yapılır; ilk görünüşte takılma olmasın.
   */
  async derle(objs: readonly T.Object3D[]): Promise<void> {
    if (this.disposed) return;
    const gizli = objs.filter((o) => !o.visible);
    for (const o of gizli) o.visible = true;
    try {
      await this.renderer.compileAsync(this.scene, this.camera);
    } catch {
      /* derlenemezse ilk görünüşte derlenir */
    }
    for (const o of gizli) o.visible = false;
    this.kick();
  }

  /** Donuk gölgeyi bir kez yeniden çiz (zaman sahnesinde yıl değişince). */
  golgeYenile() {
    if (!this.sun.castShadow) return;
    this.sun.shadow.needsUpdate = true;
    this.kick();
  }

  /** Her karede çalışacak canlandırma ekle; geri dönen işlev kaldırır. */
  ekleAnim(fn: (now: number) => boolean): () => void {
    this.animlar.add(fn);
    this.kick();
    return () => this.animlar.delete(fn);
  }

  /**
   * Sürekli canlandırma ekle (Faz 9, canlılık): `fps` sınırıyla kare ister; kamera ya da başka bir canlandırma kareyi
   * zaten çizecekse o karede de çağrılır. Sahne görünmezken ya da sekme gizliyken döngü durur. Geri dönen işlev kaldırır.
   */
  canliEkle(fps: number, fn: (now: number) => void): () => void {
    // 60 Hz ekranda 30 fps: iki karede bir (aralık bir kareden biraz kısa ki titreme olmasın)
    const c = { aralik: Math.max(0, 1000 / fps - 4), son: 0, fn };
    this.canlilar.add(c);
    this.kick();
    return () => {
      this.canlilar.delete(c);
    };
  }

  /** Sahneyi bırak: bütün geometri, malzeme ve dokular serbest (bellek başa döner). Oda kalır. */
  kaldir() {
    const k = this.kurulu;
    if (!k) return;
    this.kurulu = null;
    this.scene.remove(k.root);
    for (const d of k.disposables) d.dispose();
    this.setCizgiler([], []);
    this.labels = [];
    this.labelPos.clear();
    this.kick();
  }

  // ------------------------------------------------------------ çizim

  /** Bir kare istenir; etkileşim, yumuşatma ya da uçuş sürdükçe döngü kendini sürdürür. */
  /** Kanıt katmanını aç/kapat (Faz 14). */
  setKanit(on: boolean, azalt = false) {
    const hedef = on ? 1 : 0;
    cancelAnimationFrame(this.kanitAnim);
    if (azalt || this.kanit.value === hedef) {
      this.kanit.value = hedef;
      this.kick();
      return;
    }
    const bas = this.kanit.value;
    const t0 = performance.now();
    const adim = () => {
      const t = Math.min(1, (performance.now() - t0) / 300);
      this.kanit.value = bas + (hedef - bas) * t;
      this.kick();
      if (t < 1) this.kanitAnim = requestAnimationFrame(adim);
    };
    this.kanitAnim = requestAnimationFrame(adim);
  }

  kick() {
    this.dirty = true;
    if (!this.raf && this.canDraw()) this.raf = requestAnimationFrame(this.loop);
  }

  private canDraw() {
    return this.visible && !this.lost && !this.disposed && document.visibilityState !== 'hidden';
  }

  /** Sahne görünmezken (belgeselde başka bir an) çizim tamamen durur. */
  setVisible(on: boolean) {
    this.visible = on;
    if (!on) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    } else this.kick();
  }

  private onVisibility = () => {
    if (document.visibilityState === 'hidden') {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    } else this.kick();
  };

  private markLost() {
    if (this.lost) return;
    this.lost = true;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.opts.onLost?.();
  }

  get target(): T.Vector3 {
    return this.controls?.target ?? this.target0;
  }

  private sonDongu = -1;
  private ikiDonguUyarisi = false;
  private loop = (t?: number) => {
    // Yalnız geliştirmede: aynı karede ikinci döngü, kare isteğinin bir yerde iki kez yapıldığını gösterir (Faz 15)
    if (process.env.NODE_ENV === 'development' && t !== undefined) {
      if (t === this.sonDongu && !this.ikiDonguUyarisi) {
        this.ikiDonguUyarisi = true;
        console.warn('[motor] aynı karede iki döngü: requestAnimationFrame iki kez istendi');
      }
      this.sonDongu = t;
    }
    this.raf = 0;
    if (!this.canDraw()) return;
    // Saat performance.now(): kare zaman damgası GPU yetişemeyince ilerlemeyebilir (yazılımla çizen tarayıcıda
    // görüldü); uçuşlar ve yıl geçişleri yine de süresinde biter. Uçuşun t0'ı da aynı saatten.
    const now = performance.now();
    let more = false;
    if (this.reveal) {
      const r = this.reveal;
      const k = Math.min(1, Math.max(0, (now - r.t0) / r.ms));
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      for (const key of r.keys) {
        const c = this.cizgiler.get(key);
        if (c) c.mesh.geometry.setDrawRange(0, Math.floor((c.total * e) / 6) * 6);
      }
      if (k >= 1) this.reveal = null;
      this.dirty = true;
      more = true;
    }
    for (const fn of this.animlar)
      if (fn(now)) {
        this.dirty = true;
        more = true;
      }
    if (this.measuring) {
      more = this.stepMeasure(now) || more;
    } else if (this.tween) {
      const tw = this.tween;
      const k = Math.min(1, (now - tw.t0) / tw.ms);
      this.applyPoz(aradaPoz(tw.from, tw.to, k));
      if (k >= 1) {
        this.tween = null;
        tw.done?.();
      }
      more = true;
    } else if (this.controls) {
      // OrbitControls uzaklık sınırına oturunca kayan nokta farkıyla her karede “değişti” der (14000 → 14000,000…2 →
      // 14000); kamera gerçekten kımıldamadıysa çizim durur (yoksa sayfa durmadan çizer, telefonda pil gider)
      const moved = this.controls.update() && this.kameraOynadi();
      if (moved) this.dirty = true;
      more = this.active || moved;
    }
    for (const c of this.canlilar) {
      more = true;
      if (this.dirty || now - c.son >= c.aralik) {
        c.son = now;
        c.fn(now);
        this.dirty = true;
      }
    }
    if (this.dirty) {
      this.clamp();
      this.draw(now);
      this.dirty = false;
      if (this.opts.onKamera) {
        const p = this.poz();
        this.opts.onKamera({ x: p.x, z: p.z, bearing: p.bearing, dist: p.dist });
      }
    }
    // Döngü tek kalmalı: bu karede bir canlandırma kick() ile sonraki kareyi zaten istediyse ikincisi istenmez. Yoksa
    // canlılık açıkken döngünün kopyaları hiç sönmez, her yıl geçişinde çoğalır ve bir karede sahne yüzlerce kez
    // çizilir (Faz 15 ölçümü: dört dönem geçişinden sonra yıl akarken karede 30 bin çağrı).
    if ((more || this.tween || this.measuring || this.reveal) && !this.raf) this.raf = requestAnimationFrame(this.loop);
  };

  private sonKamera = new T.Vector3(Number.NaN, 0, 0);
  private sonHedef = new T.Vector3();
  private kameraOynadi(): boolean {
    const oynadi = Number.isNaN(this.sonKamera.x) || this.sonKamera.distanceToSquared(this.camera.position) > 1e-8 || this.sonHedef.distanceToSquared(this.target) > 1e-8;
    this.sonKamera.copy(this.camera.position);
    this.sonHedef.copy(this.target);
    return oynadi;
  }

  private clamp() {
    const t = this.target;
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
          kanitOlcek.value = this.dprCap;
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
    this.camera.fov = this.fovYaz ?? this.fovFor(w, h);
    this.applyOffset(w, h);
    this.camera.updateProjectionMatrix();
    this.kick();
  }

  /** Dikey ekranda daha geniş açı (dar ekranda aynı yer kadraja girsin). */
  fovFor(w: number, h: number): number {
    return w / h < 1 ? 42 : 32;
  }

  /**
   * Reçetenin görüş açısı (Faz 12: silüette dar, minyatürde çok dar); null ekrana göre olana döner. `ms` verilirse
   * kameranın uçuşuyla birlikte yumuşakça değişir.
   */
  setFov(fov: number | null, ms = 0) {
    if (!this.fovAnim && fov === this.fovYaz) return;
    this.fovYaz = fov;
    this.fovAnim?.();
    this.fovAnim = null;
    const { w, h } = this.size();
    const hedef = fov ?? this.fovFor(w || 1, h || 1);
    const bas = this.camera.fov;
    if (ms <= 0 || this.opts.reducedMotion || Math.abs(hedef - bas) < 0.01) {
      this.camera.fov = hedef;
      this.camera.updateProjectionMatrix();
      this.kick();
      return;
    }
    const t0 = performance.now();
    const kaldir = this.ekleAnim((now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / ms));
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      this.camera.fov = bas + (hedef - bas) * e;
      this.camera.updateProjectionMatrix();
      if (k >= 1) {
        kaldir();
        if (this.fovAnim === kaldir) this.fovAnim = null;
      }
      return k < 1;
    });
    this.fovAnim = kaldir;
  }

  /** Şu anki görüş açısı (derece). */
  get fov(): number {
    return this.camera.fov;
  }

  private kes() {
    if (this.dikey !== 1 || this.minyatur > 0) this.camera.matrixWorldInverse.multiply(this.kesme);
  }

  /**
   * Kesme (Faz 12): `dikey` yükseklik çarpanı (silüette 3: 2B silüet gibi abartılı, künyede yazar); `minyatur` 0–1
   * arası: yükseklikler beş katına çıkar ve tepeler kuzeye yatar, tepeden bakışta yapılar plan üstünde yandan görünür
   * (Matrakçı'nın Beyân-ı Menâzil'indeki düzen); ışık düzleşir. `ms` verilirse `gecikme`den sonra yumuşakça geçer.
   */
  setKesme(dikey: number, minyatur: number, ms = 0, gecikme = 0) {
    if (!this.kesmeAnim && this.dikey === dikey && this.minyatur === minyatur) return;
    this.kesmeAnim?.();
    this.kesmeAnim = null;
    if (ms <= 0 || this.opts.reducedMotion) {
      this.kesmeUygula(dikey, minyatur);
      return;
    }
    const d0 = this.dikey;
    const m0 = this.minyatur;
    const t0 = performance.now() + gecikme;
    const kaldir = this.ekleAnim((now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / ms));
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      this.kesmeUygula(d0 + (dikey - d0) * e, m0 + (minyatur - m0) * e);
      if (k >= 1) {
        kaldir();
        if (this.kesmeAnim === kaldir) this.kesmeAnim = null;
      }
      return k < 1;
    });
    this.kesmeAnim = kaldir;
  }

  private kesmeUygula(dikey: number, minyatur: number) {
    this.dikey = dikey;
    this.minyatur = Math.min(1, Math.max(0, minyatur));
    const e = dikey * (1 + 4 * this.minyatur);
    const s = 1.0 * this.minyatur;
    this.kesme.set(1, 0, 0, 0, 0, e, 0, 0, 0, -s * e, 1, 0, 0, 0, 0, 1);
    this.camera.updateMatrixWorld();
    this.isikKaris(this.yanginK);
  }

  /** Görünümün sığacağı güvenli alan (tuvale göre piksel). Verilmezse bütün tuval. */
  setSafe(safe: Kutu | null) {
    this.safe = safe;
    const { clientWidth: w, clientHeight: h } = this.opts.host;
    if (w && h) {
      this.applyOffset(w, h);
      this.camera.updateProjectionMatrix();
    }
    this.kick();
  }

  private applyOffset(w: number, h: number) {
    if (!this.safe) {
      this.camera.clearViewOffset();
      return;
    }
    const { ox, oy } = viewOffset({ w, h }, this.safe);
    this.camera.setViewOffset(w, h, ox, oy, w, h);
  }

  /** Tuvalin boyu (piksel). */
  size(): { w: number; h: number } {
    return { w: this.opts.host.clientWidth, h: this.opts.host.clientHeight };
  }

  // ------------------------------------------------------------ etiketler

  /** Etiketlerin altına girmemesi gereken arayüz parçaları (künye, düğmeler). */
  setBlockers(els: (HTMLElement | null)[]) {
    this.blockers = els.filter((e): e is HTMLElement => !!e);
    this.kick();
  }

  /** Ekranda izlenecek etiketler (sahne kurulunca sahnenin ad etiketleri). */
  setLabels(list: Etiket[]) {
    this.labels = list;
    this.labelPos.clear();
    const hf = this.kurulu?.hf;
    for (const l of list) {
      const [x, z] = toXZ(l.lat, l.lon);
      this.labelPos.set(l.key, new T.Vector3(x, Math.max(hf ? hf.at(x, z) : 0, 0) + l.h, z));
    }
    this.kick();
  }

  setLabelEl(key: string, el: HTMLElement | null) {
    if (el) this.labelEls.set(key, el);
    else {
      this.labelEls.delete(key);
      this.labelSize.delete(key);
    }
    this.kick();
  }

  private updateLabels() {
    if (!this.labelEls.size) return;
    const { clientWidth: w, clientHeight: h } = this.opts.host;
    const dist = this.camera.position.distanceTo(this.target);
    const v = new T.Vector3();
    const level = new Map(this.labels.map((l) => [l.key, l.level]));
    const prio = new Map(this.labels.map((l) => [l.key, l.oncelik ?? 9]));
    // önce her zaman görünenler, sonra kameraya yakın olanlar; çakışan etiket gizlenir
    const cam = this.camera.position;
    const order = [...this.labelEls.keys()].sort((a, b) => (level.get(a) ?? 3) - (level.get(b) ?? 3) || (prio.get(a) ?? 9) - (prio.get(b) ?? 9) || cam.distanceTo(this.labelPos.get(a) ?? cam) - cam.distanceTo(this.labelPos.get(b) ?? cam));
    const hr = this.opts.host.getBoundingClientRect();
    const placed: [number, number, number, number][] = this.blockers.map((b) => {
      const r = b.getBoundingClientRect();
      return [r.left - hr.left, r.top - hr.top, r.right - hr.left, r.bottom - hr.top];
    });
    const bounds = this.safe ?? { x: 0, y: 0, w, h };
    for (const key of order) {
      const el = this.labelEls.get(key)!;
      const pos = this.labelPos.get(key);
      const lv = level.get(key);
      let show = !!pos && lv !== undefined;
      let x = 0;
      let y = 0;
      if (pos && lv !== undefined) {
        v.copy(pos).project(this.camera);
        const near = lv === 1 || dist < 4200;
        // ufuktaki etiket gizlenir; dar (dikey) ekranda kamera uzakta durduğu için sınır hedef uzaklığıyla büyür
        show = near && v.z < 1 && Math.abs(v.x) < 1 && v.y < 1 && v.y > -0.8 && cam.distanceTo(pos) < Math.max(18000, dist * 1.5);
        x = ((v.x + 1) / 2) * w;
        y = ((1 - v.y) / 2) * h;
      }
      if (show) {
        let sz = this.labelSize.get(key);
        if (!sz) {
          sz = [el.offsetWidth || 90, el.offsetHeight || 26];
          this.labelSize.set(key, sz);
        }
        // kenara taşan etiket, yeri içerideyse yarı genişliğine kadar içeri kayar (dar ekranda kenardaki yapılar)
        if (x >= bounds.x && x <= bounds.x + bounds.w) {
          const sol = bounds.x - (x - sz[0] / 2 - 4);
          const sag = x + sz[0] / 2 + 4 - (bounds.x + bounds.w);
          if (sol > 0) x += Math.min(sol, sz[0] / 2);
          else if (sag > 0) x -= Math.min(sag, sz[0] / 2);
        }
        const r: [number, number, number, number] = [x - sz[0] / 2 - 4, y - sz[1] - 10, x + sz[0] / 2 + 4, y];
        const out = r[0] < bounds.x || r[2] > bounds.x + bounds.w || r[1] < bounds.y || r[3] > bounds.y + bounds.h;
        if (out || placed.some((p) => r[0] < p[2] && r[2] > p[0] && r[1] < p[3] && r[3] > p[1])) show = false;
        else placed.push(r);
      }
      el.style.visibility = show ? 'visible' : 'hidden';
      if (show) el.style.transform = `translate(${x}px, ${y}px) translate(-50%, calc(-100% - 8px))`;
    }
  }

  // ------------------------------------------------------------ çizgiler ve ışık (belgesel)

  /**
   * Araziye serilen çizgiler. Listede olmayanlar kalkar, olanlar yerinde kalır; `draw` içindekiler baştan
   * çizilerek gelir (`ms` sürede, `delay` sonra). Hareket azaltmada çizim anında tamamdır.
   */
  setCizgiler(list: Cizgi[], draw: string[], ms = 2400, delay = 0) {
    const want = new Set(list.map((c) => c.key));
    for (const [key, c] of this.cizgiler)
      if (!want.has(key)) {
        this.scene.remove(c.mesh);
        c.mesh.geometry.dispose();
        (c.mesh.material as T.Material).dispose();
        this.cizgiler.delete(key);
      }
    const hf = this.kurulu?.hf;
    if (!hf) return;
    for (const c of list) {
      if (this.cizgiler.has(c.key)) continue;
      const g = seritGeometry(hf, c.lines, c.width);
      const mat = new T.MeshBasicNodeMaterial({ color: c.color, transparent: true, opacity: c.opacity ?? 0.92, depthWrite: false, side: T.DoubleSide });
      const mesh = new T.Mesh(g, mat);
      mesh.renderOrder = 3;
      this.scene.add(mesh);
      this.cizgiler.set(c.key, { mesh, total: g.attributes.position.count });
    }
    const keys = draw.filter((k) => this.cizgiler.has(k));
    if (keys.length && !this.opts.reducedMotion) {
      for (const k of keys) this.cizgiler.get(k)!.mesh.geometry.setDrawRange(0, 0);
      this.reveal = { t0: performance.now() + delay, ms, keys };
    } else {
      for (const k of keys) this.cizgiler.get(k)!.mesh.geometry.setDrawRange(0, Infinity);
    }
    this.kick();
  }

  /**
   * Gündüz ışığından yangın ışığına karışım (0 taban, 1 yangın): zaman sahnesinde yangın yılı yaklaşırken. Taban
   * maket odasının ışığı ya da seçilen gök (setGok).
   */
  isikKaris(k: number) {
    const t = Math.min(1, Math.max(0, k));
    this.yanginK = t;
    const a = this.taban;
    const c = (x: number, y: number) => new T.Color(x).lerp(new T.Color(y), t);
    this.hemi.color.copy(c(a.hemiUst, YANGIN.hemiUst));
    this.hemi.groundColor.copy(c(a.hemiAlt, YANGIN.hemiAlt));
    this.hemi.intensity = a.hemiGuc + (YANGIN.hemiGuc - a.hemiGuc) * t;
    this.sun.color.copy(c(a.gunes, YANGIN.gunes));
    this.sun.intensity = a.gunesGuc + (YANGIN.gunesGuc - a.gunesGuc) * t;
    const m = this.minyatur;
    if (m > 0) {
      this.hemi.color.lerp(new T.Color(MINYATUR.hemiUst), m);
      this.hemi.groundColor.lerp(new T.Color(MINYATUR.hemiAlt), m);
      this.hemi.intensity += (MINYATUR.hemiGuc - this.hemi.intensity) * m;
      this.sun.color.lerp(new T.Color(MINYATUR.gunes), m);
      this.sun.intensity += (MINYATUR.gunesGuc - this.sun.intensity) * m;
    }
    this.kick();
  }

  /** Işık: taban (maket odası ya da seçilen gök) ya da yangın (29 Mayıs gecesi; kızıl, alçak). */
  setIsik(isik: Isik) {
    this.isikKaris(isik === 'yangin' ? 1 : 0);
  }

  /**
   * Gök (Faz 10, K-71): anın hesaplanmış göğü kubbeye, sise ve ışıklara; pencereler gecede yanar. null: maket odası
   * (koyu oda, sabit stüdyo güneşi). Güneşin yönü değişirse donuk gölge bir kez yeniden çizilir.
   */
  setGok(a: GokAyari | null) {
    if (this.disposed) return;
    // three'in düğüm çizicisi arka planı `scene.backgroundNode`tan okur (tür tanımında yok)
    const s = this.scene as T.Scene & { backgroundNode: GokKubbe['node'] | null };
    const fog = s.fog as T.Fog | null;
    let yon: readonly [number, number, number];
    if (!a) {
      s.backgroundNode = null;
      (s.background as T.Color).setHex(BG);
      fog?.color.setHex(BG);
      this.taban = ODA;
      this.gece.value = 0;
      yon = offsetFor(SUN_AZ, SUN_EL, 1);
      this.gokAcik = false;
    } else {
      this.gok ??= new GokKubbe();
      this.gok.ayarla(a);
      s.backgroundNode = this.gok.node;
      fog?.color.setHex(a.sis);
      this.taban = { hemiUst: a.hemi.ust, hemiAlt: a.hemi.alt, hemiGuc: a.hemi.guc, gunes: a.isik.renk, gunesGuc: a.isik.guc };
      this.gece.value = a.gece;
      yon = a.isik.yon;
      this.gokAcik = true;
    }
    const eski = this.sun.position.clone().normalize();
    this.sun.position.set(yon[0] * 20000, yon[1] * 20000, yon[2] * 20000);
    // donuk gölge yalnız yön belirgin değişince (≈ 0,3°) yeniden çizilir: yıl kaydırılırken her yıl çizilmesin
    if (this.sun.castShadow && eski.distanceToSquared(this.sun.position.clone().normalize()) > 2.5e-5) this.sun.shadow.needsUpdate = true;
    this.isikKaris(this.yanginK);
  }

  /** Gök açık mı (maket odası değil). */
  get gokVar(): boolean {
    return this.gokAcik;
  }

  // ------------------------------------------------------------ kamera

  /** Şu anki poz. */
  poz(): Poz {
    const e = this.camera.position;
    const t = this.target;
    return konumdanPoz([e.x, e.y, e.z], [t.x, t.y, t.z]);
  }

  private applyPoz(p: Poz) {
    const { eye, target } = pozKonum(p);
    this.camera.position.set(...eye);
    this.target.set(...target);
    this.camera.lookAt(this.target);
    this.dirty = true;
  }

  /** Poza hemen geç (ışınlanma; hareket azaltmada her geçiş böyle). */
  jumpTo(p: Poz) {
    this.tween = null;
    this.applyPoz(this.sinirla(p));
    this.kick();
  }

  /** Gez kipinde pozlar kameranın sınırları içinde kalır (uçuş bitince kontrol kamerayı sıçratmasın). */
  private sinirla(p: Poz): Poz {
    if (!this.opts.gez) return p;
    const dist = Math.min(Math.max(p.dist, GEZ_SINIR.minDist), GEZ_SINIR.maxDist);
    const elevation = Math.min(Math.max(p.elevation, GEZ_SINIR.minElev), GEZ_SINIR.maxElev);
    return dist === p.dist && elevation === p.elevation ? p : { ...p, dist, elevation };
  }

  /** Poza uç: kesilebilir (yeni hedef gelirse bulunduğu yerden yeniden yönelir). */
  flyTo(p: Poz, ms: number, done?: () => void) {
    if (this.measuring) return;
    if (this.opts.reducedMotion || ms <= 0) {
      this.jumpTo(p);
      done?.();
      return;
    }
    this.tween = { from: this.poz(), to: this.sinirla(p), t0: performance.now(), ms, done };
    this.kick();
  }

  /** Uçuş sürüyor mu? */
  get flying() {
    return !!this.tween;
  }

  /** Sahnenin sabit kamerası → poz (dar ekranda uzaklık büyür ki aynı yer kadraja girsin). */
  presetPoz(p: CameraPreset): Poz {
    const [x, z] = toXZ(p.lat, p.lon);
    return { x, y: p.y, z, bearing: p.bearing, elevation: p.elevation, dist: this.darUzaklik(p.dist) };
  }

  private darUzaklik(d: number): number {
    const a = this.camera.aspect || 1.6;
    const k = a < 1.25 ? (1.25 / a) ** 0.55 : 1;
    return Math.min(d * k, 19000);
  }

  /** Klavye ya da ekran düğmesiyle bir gezinme adımı (sürüklemenin karşılığı, WCAG 2.5.7). */
  adim(e: GezEylem) {
    if (this.measuring) return;
    // süren uçuş varsa onun hedefinden devam: art arda basışlar birikir
    const from = this.tween?.to ?? this.poz();
    this.flyTo(adimPoz(from, e), 260);
    this.opts.onView?.(null);
  }

  /** Bir yere uç (olay listesi): yön korunur, yarıçap kadraja girecek uzaklıktan, eğim makul aralıkta. */
  odakla(x: number, z: number, r: number, ms = 1800) {
    const p = this.poz();
    const dist = this.darUzaklik(Math.min(Math.max(r * 2.6, 900), 9000));
    this.flyTo({ x, y: 0, z, bearing: p.bearing, elevation: Math.min(Math.max(p.elevation, 26), 42), dist }, ms);
    this.opts.onView?.(null);
  }

  jump(p: CameraPreset) {
    this.jumpTo(this.presetPoz(p));
    this.opts.onView?.(p.id);
  }

  goTo(id: string) {
    const p = this.kurulu?.sahne.cameras.find((c) => c.id === id);
    if (!p || this.measuring) return;
    this.flyTo(this.presetPoz(p), 1800);
    this.opts.onView?.(p.id);
  }

  // ------------------------------------------------------------ seçim

  private onDown = (e: PointerEvent) => {
    this.down = { x: e.clientX, y: e.clientY, t: performance.now() };
  };

  private onUp = (e: PointerEvent) => {
    const d = this.down;
    this.down = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || performance.now() - d.t > 600) return;
    this.opts.onPick?.(this.pickAt(e.clientX, e.clientY));
  };

  pickAt(clientX: number, clientY: number): string | null {
    const k = this.kurulu;
    if (!k) return null;
    const r = this.renderer.domElement.getBoundingClientRect();
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1), this.camera);
    const hits = ray.intersectObjects(k.pickables, false);
    for (const h of hits) {
      // gizli nesne (başka yılın hâli, zaman sahnesi) seçilmez
      let gorunur = true;
      for (let o: T.Object3D | null = h.object; o; o = o.parent) if (!o.visible) gorunur = false;
      if (!gorunur) continue;
      const fn = k.secFns?.get(h.object);
      if (fn) {
        const c = fn(h);
        if (c) return c;
        continue;
      }
      const card = k.cardOf.get(h.object);
      if (card === undefined) continue;
      if (card) return card;
      const oid = (h.object as T.Mesh).geometry.getAttribute('oid');
      if (oid && h.face) {
        const o = k.objects[oid.getX(h.face.a) - 1];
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
    this.measuring = { t0: 0, seconds, deltas: [], cpu: [], done, start: this.poz() };
    this.kick();
  }

  private stepMeasure(now: number): boolean {
    const m = this.measuring!;
    if (!m.t0) m.t0 = now;
    else m.deltas.push(now - this.lastFrame);
    const k = (now - m.t0) / (m.seconds * 1000);
    this.applyPoz({ ...m.start, bearing: m.start.bearing + k * 360 });
    if (k < 1) return true;
    this.measuring = null;
    this.applyPoz(m.start);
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

  /**
   * Bellek denemesi (Faz 2 kabulü): sahneyi `tur` kez kaldırıp yeniden kurar, her seferinde bir kare çizer;
   * ilk ve son kurulumdaki geometri, doku ve bellek sayıları aynı olmalı.
   */
  async bellekDenemesi(data: Yuklenen, tur = 4): Promise<BellekSonucu | null> {
    const sahne = this.kurulu?.sahne;
    if (!sahne || this.measuring) return null;
    const snap = () => {
      this.renderer.render(this.scene, this.camera);
      const m = this.renderer.info.memory as { total?: number; textures: number; geometries: number };
      return { geometries: m.geometries, textures: m.textures, memMB: m.total ? m.total / 1048576 : null };
    };
    const once = snap();
    for (let i = 0; i < tur; i++) {
      await this.kur(sahne, data);
      snap();
    }
    const sonra = snap();
    this.kick();
    return { once, sonra, tur };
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
    if (this.disposed) return;
    this.kaldir();
    this.disposed = true;
    this.canlilar.clear();
    this.animlar.clear();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.ro.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.controls?.dispose();
    this.renderer.domElement.removeEventListener('pointerdown', this.onDown);
    this.renderer.domElement.removeEventListener('pointerup', this.onUp);
    for (const d of this.kalici) d.dispose();
    this.sun.dispose();
    this.renderer.domElement.remove();
    this.renderer.dispose();
  }
}

/** Sahnenin ad etiketinden ekran etiketine (anahtar: kart). */
export function etiketOf(l: Label): Etiket {
  return { key: l.card, lat: l.lat, lon: l.lon, h: l.h, level: l.level };
}
