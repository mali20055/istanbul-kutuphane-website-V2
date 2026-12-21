// Yapı vitrini motoru (Faz 4, K-64): tek bir simge yapıyı ceviz bir kaide üstünde gösterir. Hâl değişince yalnız kütle
// değişir, kamera yerinde kalır (hâller aynı açıdan karşılaştırılsın); yapı değişince kamera yapıya göre yeniden
// kurulur. Çizim isteğe bağlı: kamera kıpırdamıyorsa kare çizilmez.
import * as T from 'three/webgpu';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EdgesGeometry } from 'three';
import type { Look } from '@/lib/tarih3d/kanit';
import { renkle } from '@/lib/tarih3d/uret';
import { ryForBearing } from '@/lib/tarih3d/kit';
import { offsetFor } from '@/lib/tarih3d/kamera';
import { ciziciKur } from './cizici';

const BG = 0x0e0a07;
const WALNUT = 0x4a3020;
const STONE = 0x8c7f6c;
const GOLD = 0xd9ae48;

export type VitrinOpts = { host: HTMLElement; forceWebGL: boolean; reducedMotion: boolean; onPick: (yapiId: string) => void; onLost: () => void };
/** Vitrinde gösterilecek bir kütle: dönmemiş geometri, yönü ve ana yapının merkezine göre yeri. */
export type VitrinGosterParca = { id: string; geo: T.BufferGeometry; look: Look; bearing: number; dx: number; dz: number };

export type VitrinBilgi = { backend: 'WebGPU' | 'WebGL2'; triangles: number };

export class VitrinMotor {
  readonly renderer: T.WebGPURenderer;
  private scene = new T.Scene();
  private camera = new T.PerspectiveCamera(35, 1, 1, 20000);
  private controls: OrbitControls;
  private root = new T.Group();
  private plinth: T.Mesh;
  private sun: T.DirectionalLight;
  private ro: ResizeObserver;
  private yapiId = '';
  private ozel: { dispose(): void }[] = [];
  private dirty = true;
  private lost = false;
  private disposed = false;
  private tri = 0;
  private down: { x: number; y: number } | null = null;
  /** Sahnenin üstünde ve altında yazıların kapladığı yükseklik (px): kamera aradaki boşluğa göre kurulur. */
  private ust = 0;
  private alt = 0;
  private sag = 0;
  /** Kameranın fotoğrafçının yönüne dönüşü (derece; yumuşak geçiş). */
  private gecis: { b0: number; db: number; e0: number; e1: number; t0: number } | null = null;
  private kutu: T.Box3 | null = null;
  private kameraYon = 205;
  private yaricap: number | undefined = undefined;

  private constructor(
    renderer: T.WebGPURenderer,
    private opts: VitrinOpts,
  ) {
    this.renderer = renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    const el = renderer.domElement;
    el.style.display = 'block';
    el.style.width = el.style.height = '100%';
    el.style.touchAction = 'none';
    opts.host.appendChild(el);

    this.scene.background = new T.Color(BG);
    // stüdyo ışığı: ortam ışığı kısık, güneş güçlü ki gölgeler biçimi okutsun
    this.scene.add(new T.HemisphereLight(0xf4ecff, 0x5a4530, 0.8));
    this.sun = new T.DirectionalLight(0xffe2b8, 3.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.6;
    this.scene.add(this.sun, this.sun.target, this.root);

    // ceviz kaide: yapının çevresine göre ölçeklenir (birim yarıçaplı)
    // üstü açık silindir: taş daireyle aynı düzlemde ikinci bir yüzey olmasın (uzakta titrer)
    const pg = new T.CylinderGeometry(1, 1.04, 1, 72, 1, true);
    pg.translate(0, -0.5, 0);
    const pm = new T.MeshLambertNodeMaterial({ color: WALNUT });
    const top = new T.CircleGeometry(1, 72);
    top.rotateX(-Math.PI / 2);
    const tm = new T.MeshLambertNodeMaterial({ color: STONE });
    this.plinth = new T.Mesh(pg, pm);
    const stone = new T.Mesh(top, tm);
    stone.receiveShadow = true;
    this.plinth.add(stone);
    this.scene.add(this.plinth);

    this.controls = new OrbitControls(this.camera, el);
    this.controls.enableDamping = !opts.reducedMotion;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.enablePan = false;
    this.controls.addEventListener('change', () => (this.dirty = true));
    el.addEventListener('pointerdown', this.onDown);
    el.addEventListener('pointerup', this.onUp);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(opts.host);
    this.resize();
    renderer.setAnimationLoop(() => this.frame());
  }

  static async create(opts: VitrinOpts): Promise<VitrinMotor> {
    let m: VitrinMotor | null = null;
    const renderer = await ciziciKur({
      antialias: true,
      forceWebGL: opts.forceWebGL,
      onLost: () => {
        if (!m || m.lost) return;
        m.lost = true;
        m.renderer.setAnimationLoop(null);
        m.opts.onLost();
      },
    });
    m = new VitrinMotor(renderer, opts);
    return m;
  }

  /**
   * Kütleleri göster: yapının kendi hâli ve eşlik eden yapılar (her biri kendi yönü ve yeriyle). Geometriler bu
   * çağrıdan sonra motorundur (atılması motorda).
   */
  goster(o: { yapiId: string; parcalar: VitrinGosterParca[]; kutu: [number, number, number, number, number, number]; kamera?: number; yaricap?: number }) {
    for (const d of this.ozel) d.dispose();
    this.ozel = [];
    this.root.clear();
    this.tri = 0;
    for (const p of o.parcalar) {
      const g = p.geo;
      g.rotateY(ryForBearing(p.bearing));
      if (p.dx || p.dz) g.translate(p.dx, 0, p.dz);
      this.tri += (g.index ? g.index.count : g.attributes.position.count) / 3;
      if (p.look === 'hayalet') {
        const m = new T.MeshBasicNodeMaterial({ color: 0xf2e6c4, transparent: true, opacity: 0.22, depthWrite: false });
        const e = new EdgesGeometry(g, 28);
        const em = new T.LineBasicNodeMaterial({ color: GOLD, transparent: true, opacity: 0.95 });
        const mesh = new T.Mesh(g, m);
        mesh.userData.yapi = p.id;
        this.root.add(mesh, new T.LineSegments(e, em));
        this.ozel.push(g, m, e, em);
      } else {
        renkle(g, p.look);
        const m = new T.MeshLambertNodeMaterial({ vertexColors: true });
        const mesh = new T.Mesh(g, m);
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.userData.yapi = p.id;
        this.root.add(mesh);
        this.ozel.push(g, m);
      }
    }
    if (o.yapiId !== this.yapiId) {
      this.yapiId = o.yapiId;
      const [x0, y0, z0, x1, y1, z1] = o.kutu;
      this.kutu = new T.Box3(new T.Vector3(x0, Math.min(0, y0), z0), new T.Vector3(x1, y1, z1));
      this.kameraYon = o.kamera ?? 205;
      this.yaricap = o.yaricap;
      this.cerceve(true);
    }
    this.dirty = true;
  }

  /** Yazıların ve levhanın kapladığı üst, alt ve sağ şerit: kamera aradaki boşluğa ortalanır. */
  bosluk(ust: number, alt: number, sag = 0) {
    if (Math.abs(ust - this.ust) < 2 && Math.abs(alt - this.alt) < 2 && Math.abs(sag - this.sag) < 2) return;
    this.ust = ust;
    this.alt = alt;
    this.sag = sag;
    this.resize();
    this.cerceve(false);
  }

  /**
   * Kamerayı yapının çevresinde verilen yöne ve yüksekliğe çevir (eski fotoğrafın çekildiği yer). Uzaklık ve hedef
   * değişmez; azaltılmış harekette bir anda.
   */
  bak(bearing: number, elevation: number) {
    const t = this.controls.target;
    const v = this.camera.position.clone().sub(t);
    const e0 = T.MathUtils.radToDeg(Math.asin(T.MathUtils.clamp(v.y / v.length(), -1, 1)));
    const b0 = T.MathUtils.radToDeg(Math.atan2(v.x, -v.z));
    const db = ((((bearing - b0) % 360) + 540) % 360) - 180;
    this.gecis = { b0, db, e0, e1: elevation, t0: performance.now() };
    if (this.opts.reducedMotion) this.gecis.t0 = -1e9;
    this.dirty = true;
  }

  private gecisAdim() {
    const g = this.gecis;
    if (!g) return;
    const k = Math.min(1, (performance.now() - g.t0) / 800);
    const u = 1 - (1 - k) ** 3;
    const t = this.controls.target;
    // uzaklık her adımda yeniden okunur: geçiş sırasında boşluk değişip kamera yeniden kurulabilir
    const [ox, oy, oz] = offsetFor(g.b0 + g.db * u, g.e0 + (g.e1 - g.e0) * u, this.camera.position.distanceTo(t));
    this.camera.position.set(t.x + ox, t.y + oy, t.z + oz);
    if (k >= 1) this.gecis = null;
    this.dirty = true;
  }

  /** Kaideyi, gölge kutusunu ve kamerayı yapının bütün hâllerini alacak boyda kur. */
  private cerceve(yeni: boolean) {
    // yapı değişince yapının kamera yönü; boşluk değişince kamera bulunduğu yönde kalır (uzaklık yeniden hesaplanır)
    const v = this.camera.position.clone().sub(this.controls.target);
    const yon: [number, number] =
      yeni || v.lengthSq() < 1e-6
        ? [this.kameraYon, 22]
        : [T.MathUtils.radToDeg(Math.atan2(v.x, -v.z)), T.MathUtils.radToDeg(Math.asin(T.MathUtils.clamp(v.y / v.length(), -1, 1)))];
    const box = this.kutu ?? new T.Box3(new T.Vector3(-30, 0, -30), new T.Vector3(30, 30, 30));
    const size = box.getSize(new T.Vector3());
    // sınıf örneğinde (yuvarlak mahalle) kaide kütlenin en uzak noktasına göre; simge yapıda kutunun köşesine göre
    const r = Math.max(this.yaricap ?? Math.hypot(size.x, size.z) / 2, 12) * (this.yaricap ? 1.06 : 1.12);
    const h = Math.max(size.y, 8);
    this.plinth.scale.set(r, Math.max(1.5, r * 0.05), r);
    this.plinth.position.set((box.min.x + box.max.x) / 2, Math.min(0, box.min.y), (box.min.z + box.max.z) / 2);
    const target = new T.Vector3(this.plinth.position.x, h * 0.4, this.plinth.position.z);
    // yarı boy: geniş yapıda kaidenin yarıçapı, uzun yapıda boyun yarısından biraz fazlası
    const span = Math.max(r * 1.05, h * 0.62);
    // boş alan: sahnenin yazısız kısmı (telefonda alttaki panel yüksekliğin üçte birini alır)
    const H = this.opts.host.clientHeight || 1;
    const W = this.opts.host.clientWidth || 1;
    const f = Math.max(0.35, (H - this.ust - this.alt) / H);
    const fw = Math.max(0.4, (W - this.sag) / W);
    // dikeyde boşluğun yüksekliği, yatayda genişliği (en dar olan belirler)
    const dist = span / Math.tan(T.MathUtils.degToRad(this.camera.fov / 2)) / Math.min(f, this.camera.aspect * fw * 1.05);
    const [ox, oy, oz] = offsetFor(yon[0], yon[1], dist);
    this.camera.near = Math.max(0.5, dist / 200);
    this.camera.far = dist * 8;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(target.x + ox, target.y + oy, target.z + oz);
    this.controls.target.copy(target);
    this.controls.minDistance = Math.max(8, span * 0.35);
    this.controls.maxDistance = dist * 2.5;
    this.controls.update();
    // güneş kameranın 40° solundan: gölgeler yapının önüne değil yanına düşer
    const [sx, sy, sz] = offsetFor(this.kameraYon + 40, 38, span * 3);
    this.sun.position.set(target.x + sx, sy, target.z + sz);
    this.sun.target.position.set(target.x, 0, target.z);
    const sc = this.sun.shadow.camera;
    Object.assign(sc, { left: -r * 1.4, right: r * 1.4, top: r * 1.4, bottom: -r * 1.4, near: span * 0.5, far: span * 6 });
    sc.updateProjectionMatrix();
    this.sun.shadow.needsUpdate = true;
  }

  bilgi(): VitrinBilgi {
    const backend = (this.renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'WebGPU' : 'WebGL2';
    return { backend, triangles: this.tri };
  }

  private frame() {
    if (this.disposed || this.lost || document.visibilityState === 'hidden') return;
    this.gecisAdim();
    const moved = this.controls.update();
    if (!moved && !this.dirty) return;
    this.dirty = false;
    this.renderer.render(this.scene, this.camera);
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.opts.host;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // görüntüyü yazısız boşluğun ortasına kaydır
    const d = Math.round((this.alt - this.ust) / 2);
    const dx = Math.round(this.sag / 2);
    if (d || dx) this.camera.setViewOffset(w, h, dx, d, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  private onDown = (e: PointerEvent) => {
    this.gecis = null;
    this.down = { x: e.clientX, y: e.clientY };
  };

  /** Sürüklemeden dokunuş yapıya değdiyse kartı aç. */
  private onUp = (e: PointerEvent) => {
    const d = this.down;
    this.down = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || !this.root.children.length) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const p = new T.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new T.Raycaster();
    ray.setFromCamera(p, this.camera);
    const hit = ray.intersectObjects(this.root.children.filter((c) => (c as T.Mesh).isMesh), false)[0];
    if (hit) this.opts.onPick(String(hit.object.userData.yapi ?? this.yapiId));
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    this.ro.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.onDown);
    el.removeEventListener('pointerup', this.onUp);
    this.controls.dispose();
    for (const d of this.ozel) d.dispose();
    this.plinth.traverse((o) => {
      const m = o as T.Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        (m.material as T.Material).dispose();
      }
    });
    this.sun.dispose();
    this.renderer.dispose();
    el.remove();
  }
}
