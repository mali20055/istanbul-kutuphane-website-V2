// Altın gravür haritanın motoru (K-88): belgesel boyunca tek harita ve bir kamera. Kamera anlar arasında uçar, anın
// duraklarını dolaşır, söz bitince de ağır ağır süzülür; dalgalar ve gemiler hiç durmaz.
import * as T from 'three';
import { SEMTLER, type Bakis, type Plan, type Semt } from '@/lib/tarih/gravur';
import { KARE, UCUS, type Kadraj, type Kutu } from '@/lib/tarih/canlandirma';
import { zoomPath, type Rect } from '@/lib/tarih/timeline';
import { kadirga, vapur } from '@/lib/tarih3d/kit';
import { toXZ } from '@/lib/tarih3d/geo';
import { DIS, IC, Izgara, kiyiOf, yukselti, type Kiyi } from './alan';
import * as G from './golge';
import type { Is, Sonuc, YapiAg } from './uret';

const PALET = [0xb98f55, 0xd9b56e, 0xa87748, 0x7c5334, 0x7a5a38, 0x8c4a3a, 0xe2c48a, 0xd8a94a, 0xd8c39a, 0xa84a32, 0xf0dcae, 0x6a4a2c, 0x2a1c12, 0x8f6c44];
const SIS = new T.Color().setRGB(0.045, 0.036, 0.03, T.LinearSRGBColorSpace);
const D2R = Math.PI / 180;

const ks = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Hafifçe taşıp oturan yükselme. */
const geri = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.35 * (p - 1) ** 3 + 1.35 * (p - 1) ** 2);
const ucus = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

interface Poz {
  x: number;
  z: number;
  r: number;
  e: number;
  b: number;
}

/** İşçiye iş verir; işçi açılamazsa aynı işi burada yapar. */
class Usta {
  private w: Worker | null = null;
  private no = 0;
  private bekle = new Map<number, { tamam: (o: unknown) => void; hata: (e: Error) => void }>();
  private bozuk = false;
  private ac(): Worker | null {
    if (this.bozuk || typeof OffscreenCanvas === 'undefined') return null;
    if (this.w) return this.w;
    try {
      const w = new Worker(new URL('./isci.ts', import.meta.url), { type: 'module' });
      w.onmessage = (e: MessageEvent<{ no: number; o?: unknown; hata?: string }>) => {
        const b = this.bekle.get(e.data.no);
        this.bekle.delete(e.data.no);
        if (e.data.hata) b?.hata(new Error(e.data.hata));
        else b?.tamam(e.data.o);
      };
      w.onerror = () => {
        this.bozuk = true;
        this.w = null;
        for (const b of this.bekle.values()) b.hata(new Error('işçi'));
        this.bekle.clear();
      };
      return (this.w = w);
    } catch {
      this.bozuk = true;
      return null;
    }
  }
  async yap<K extends Is['tur']>(is: Extract<Is, { tur: K }>): Promise<Sonuc[K]> {
    const w = this.ac();
    if (w) {
      try {
        return await new Promise<Sonuc[K]>((tamam, hata) => {
          const no = ++this.no;
          this.bekle.set(no, { tamam: tamam as (o: unknown) => void, hata });
          w.postMessage({ no, is });
        });
      } catch (e) {
        if (!this.bozuk) throw e;
      }
    }
    const { yap } = await import('./uret');
    return yap(is);
  }
  birak() {
    this.w?.terminate();
    this.w = null;
    this.bekle.clear();
  }
}

interface Yapi {
  ag: YapiAg;
  g: T.Group;
  uB: { value: number };
  uVur: { value: number };
  /** Yükselme 0–1 ve parlama */
  p: number;
  vur: number;
  hazir: boolean;
}
interface Akan {
  /** Çizilme 0–1 */
  p: number;
  u: { value: number };
  o: T.Object3D;
  hazir: boolean;
}

export interface Olcu {
  vw: number;
  vh: number;
  safe: Rect;
}

export class GravurMotor {
  private r: T.WebGLRenderer;
  private sahne = new T.Scene();
  private kam = new T.PerspectiveCamera(32, 1, 20, 160000);
  private usta = new Usta();
  private H!: Izgara;
  private DH!: Izgara;
  private kiyiDoku = new Map<Kiyi, T.DataTexture>();
  private kiyiAd: Kiyi | null = null;
  private yapilar = new Map<string, Yapi | null>();
  private surlar = new Map<string, Akan>();
  private hatlar = new Map<string, Akan>();
  private evObj = new Map<string, T.InstancedMesh>();
  private uEv = { value: new Float32Array(12) };
  private uPal = { value: PALET.map((x) => new T.Color().setHex(x, T.LinearSRGBColorSpace)) };
  private gemiler: { o: T.Group; yol: T.CatmullRomCurve3; h: number; f: number; tur: 'kurekli' | 'vapur' }[] = [];
  private U = {
    uH: { value: null as T.Texture | null },
    uS: { value: null as T.Texture | null },
    uDH: { value: null as T.Texture | null },
    uDS: { value: null as T.Texture | null },
    uT: { value: 0 },
    uKam: { value: new T.Vector3() },
    uUzak: { value: 9000 },
    uDalga: { value: 1 },
    uGece: { value: 0 },
    uSis: { value: SIS },
    uGun: { value: new T.Vector3(-0.62, 0.5, -0.6).normalize() },
    uHalka: { value: new T.Vector4() },
  };
  private uBulut = { uK: { value: 0 }, uEn: { value: 1 }, uSiddet: { value: 1 } };
  private bulut: T.Mesh | null = null;
  private uEkran = { value: new T.Vector2(1, 1) };
  private olcu: Olcu = { vw: 1, vh: 1, safe: { x: 0, y: 0, w: 1, h: 1 } };
  private plan: Plan | null = null;
  private poz: Poz | null = null;
  private bas: Poz | null = null;
  private ucusT = 1;
  private ucusSure = 1;
  private gelis = false;
  private kamFov = 32;
  /** Canlandırma videosunun ilk karesine uçuş (K-89): hedef, videonun kutusu, ilerleme */
  private film: { k: Kadraj; kutu: Kutu; bas: Poz; u: number } | null = null;
  /** Anın içinde geçen süre (sn): anlatımın konumu ya da elle gezerken kendi sayacı */
  saat = 0;
  /** Ana geleli (sn): sözden sonra da süren süzülme */
  private gecen = 0;
  private raf = 0;
  private son = 0;
  private acik = false;
  private biten = false;
  private sure: number[] = [];
  private oran = 1;
  private kirli = true;
  araziHazir = false;
  /** Her kareden sonra: levhaların yeri. */
  onKare: (() => void) | null = null;
  onKayip: (() => void) | null = null;
  /** Saati dışarıdan verir; null: kendi saysın. dur: hikâye saati beklesin. */
  saatOku: () => { s: number | null; dur: boolean } = () => ({ s: null, dur: false });

  constructor(
    private tuval: HTMLCanvasElement,
    private dusuk: boolean,
    private azalt: boolean,
  ) {
    this.r = new T.WebGLRenderer({ canvas: tuval, antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' });
    this.r.outputColorSpace = T.LinearSRGBColorSpace; // renkler gölgelendiricide zaten ekran renginde
    this.r.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
    this.r.setClearColor(SIS, 1);
    this.sahne.background = SIS;
    Object.assign(tuval, { motor: this }); // görsel denemeler (yedek kareler) motora buradan ulaşır
    tuval.addEventListener('webglcontextlost', this.kayip);
    document.addEventListener('visibilitychange', this.gorunur);
  }
  private kayip = (e: Event) => {
    e.preventDefault();
    this.dur();
    this.onKayip?.();
  };
  private gorunur = () => {
    if (document.hidden) cancelAnimationFrame(this.raf);
    else if (this.acik) this.dongu();
  };

  yuk(x: number, z: number) {
    return yukselti(this.H, this.DH, x, z);
  }

  // ---- kuruluş: önce arazi (görünür görünmez kullanılabilir), sonra surlar, yapılar, evler, çizgiler
  async kur(ilkYil: number): Promise<void> {
    const ilk = kiyiOf(ilkYil);
    const [a, z] = await Promise.all([this.usta.yap({ tur: 'arazi', kiyi: ilk }), this.usta.yap({ tur: 'zemin', adim: this.dusuk ? 58 : 38 })]);
    if (this.biten) return;
    this.H = new Izgara(IC, a.H);
    this.DH = new Izgara(DIS, a.DH);
    const doku = (d: Uint16Array, n: number, m: number) => {
      const t = new T.DataTexture(d as unknown as Uint16Array<ArrayBuffer>, n, m, T.RedFormat, T.HalfFloatType);
      t.minFilter = t.magFilter = T.LinearFilter;
      t.needsUpdate = true;
      return t;
    };
    this.U.uH.value = doku(a.H, IC.n, IC.m);
    this.U.uDH.value = doku(a.DH, DIS.n, DIS.m);
    this.U.uDS.value = doku(a.DK, DIS.n, DIS.m);
    this.kiyiDoku.set(ilk, doku(a.S, IC.n, IC.m));
    this.U.uS.value = this.kiyiDoku.get(ilk)!;
    this.kiyiAd = ilk;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(z.pos, 3));
    g.setIndex(new T.BufferAttribute(z.ind, 1));
    const zemin = new T.Mesh(g, new T.ShaderMaterial({ uniforms: this.U, vertexShader: G.ZEMIN_V, fragmentShader: G.ZEMIN_F }));
    zemin.frustumCulled = false;
    await this.ekle(zemin);
    if (this.biten) return;
    this.araziHazir = true;
    if (this.plan) this.kiyiSec(this.plan.yil);
    this.ciz(0);
    await this.surKur();
    if (this.biten) return;
    await this.hatKur();
    if (this.biten) return;
    this.gemiKur();
    await this.evKur();
    this.ciz(0);
  }
  /** Sahneye katar; gölgelendiricisi arkada derlenir, hazır olunca görünür. */
  private async ekle(o: T.Object3D) {
    await this.r.compileAsync(o, this.kam, this.sahne).catch(() => {});
    if (this.biten) return;
    this.sahne.add(o);
    this.kirli = true;
  }
  private geo(pos: Float32Array, nor?: Float32Array, ek: Record<string, [Float32Array, number]> = {}, ind?: Uint32Array) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    if (nor) g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    for (const [k, [d, n]] of Object.entries(ek)) g.setAttribute(k, new T.BufferAttribute(d, n));
    if (ind) g.setIndex(new T.BufferAttribute(ind, 1));
    return g;
  }
  private yapiM(uB: { value: number }, uVur: { value: number }, ornek: false | 'ev' | 'agac' = false, pal = this.uPal) {
    return new T.ShaderMaterial({
      side: T.DoubleSide,
      defines: ornek ? { ORNEK: 1, ...(ornek === 'agac' ? { AGAC: 1 } : {}) } : {},
      uniforms: { ...this.U, uPal: pal, uB, uVur, ...(ornek ? { uEv: this.uEv } : {}) },
      vertexShader: G.YAPI_V,
      fragmentShader: G.YAPI_F,
    });
  }
  private kenarM(uB: { value: number }, uVur: { value: number }) {
    return new T.ShaderMaterial({ transparent: true, uniforms: { ...this.U, uB, uVur }, vertexShader: G.KENAR_V, fragmentShader: G.KENAR_F });
  }
  private async surKur() {
    const L = await this.usta.yap({ tur: 'sur' });
    for (const s of L) {
      if (this.biten) return;
      const u = { value: 0 };
      const o = new T.Mesh(this.geo(s.pos, s.nor, { a: [s.a, 1] }), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...this.U, uI: u }, vertexShader: G.SUR_V, fragmentShader: G.SUR_F }));
      o.frustumCulled = false;
      const k: Akan = { p: 0, u, o, hazir: false };
      this.surlar.set(s.ad, k);
      await this.ekle(o);
      k.hazir = true;
    }
    if (this.azalt) this.otur();
  }
  private async hatKur() {
    const L = await this.usta.yap({ tur: 'hat' });
    const RENK: Record<string, [number, number, number]> = {
      yol: [0xe9dcc2, 1.2, 0.6],
      herodot: [0x9fd0ff, 2.6, 0.95],
      lykos: [0x8db8e2, 1.8, 0.9],
      zincir: [0xf08a70, 3, 1],
      kopru: [0xf6ecd8, 3.4, 1],
      ordu: [0xf0856c, 4, 0.95],
      'bolge-fransiz': [0x6aaef5, 4, 1],
      'bolge-ingiliz': [0xf09a52, 4, 1],
      'bolge-italyan': [0xc78cf0, 4, 1],
    };
    for (const h of L) {
      if (this.biten) return;
      const t = h.ad === 'yollar' ? 'yol' : h.ad.startsWith('ordular') ? 'ordu' : h.ad === 'tunel' ? 'zincir' : h.ad === 'galatakoprusu' ? 'kopru' : h.ad;
      const [renk, kal, op] = RENK[t] ?? RENK.yol!;
      const u = { value: 0 };
      const m = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: { ...this.U, uI: u, uEkran: this.uEkran, uKal: { value: kal }, uOp: { value: op }, uCizik: { value: 0 }, uRenk: { value: new T.Color().setHex(renk, T.LinearSRGBColorSpace) } },
        vertexShader: G.HAT_V,
        fragmentShader: G.HAT_F,
      });
      const o = new T.Mesh(this.geo(h.pos, undefined, { yon: [h.yon, 3], o: [h.o, 2], a: [h.a, 1] }), m);
      o.frustumCulled = false;
      o.renderOrder = 2;
      const k: Akan = { p: 0, u, o, hazir: false };
      this.hatlar.set(h.ad, k);
      await this.ekle(o);
      k.hazir = true;
    }
    if (this.azalt) this.otur();
  }
  private async evKur() {
    const L = await this.usta.yap({ tur: 'ev', oran: this.dusuk ? 0.45 : 1 });
    const { evBirim, serviBirim } = await import('@/lib/tarih3d/kit');
    const agac = { value: Array.from({ length: 14 }, () => new T.Color(0.3, 0.27, 0.13)) };
    const bir = { value: 1 };
    const sifir = { value: 0 };
    for (const e of L) {
      if (this.biten) return;
      const g = e.tur === 'ev' ? evBirim() : serviBirim();
      g.setAttribute('bil', new T.InstancedBufferAttribute(e.bil, 2));
      const o = new T.InstancedMesh(g, this.yapiM(bir, sifir, e.tur, e.tur === 'agac' ? agac : this.uPal), e.mat.length / 16);
      o.instanceMatrix = new T.InstancedBufferAttribute(e.mat, 16);
      o.frustumCulled = false;
      this.evObj.set(e.ad, o);
      await this.ekle(o);
    }
    if (this.azalt) this.otur();
  }
  private gemiKur() {
    const yol = (L: readonly (readonly [number, number])[]) => new T.CatmullRomCurve3(L.map(([a, b]) => new T.Vector3(...(([x, z]) => [x, 1, z] as const)(toXZ(a, b)))));
    const Y = [
      yol([[41.0353, 28.9485], [41.0268, 28.958], [41.0215, 28.9675], [41.0178, 28.977], [41.0158, 28.99], [41.027, 29.003]]),
      yol([[40.9865, 29.018], [40.9965, 29.005], [41.007, 28.9955], [41.0145, 28.992], [41.019, 28.981]]),
      yol([[40.98, 28.945], [40.982, 28.966], [40.987, 28.9875], [40.997, 29.0005], [41.0125, 29.005], [41.027, 29.011]]),
      yol([[41.034, 29.0053], [41.0215, 28.998], [41.0107, 28.9958], [40.996, 29.004], [40.981, 29.0065]]),
      yol([[40.978, 28.977], [40.9835, 28.9945], [40.9935, 29.0075], [41.008, 29.0095]]),
      yol([[41.226, 29.13], [41.2, 29.108], [41.172, 29.085], [41.157, 29.061], [41.135, 29.071], [41.112, 29.066], [41.09, 29.0605], [41.075, 29.0535], [41.055, 29.041], [41.041, 29.0225], [41.026, 29.0035], [41.008, 28.994], [40.985, 28.975], [40.965, 28.94]]),
      yol([[40.955, 28.985], [40.985, 28.99], [41.01, 28.998], [41.034, 29.014], [41.052, 29.037], [41.072, 29.0545], [41.093, 29.0625], [41.117, 29.066], [41.14, 29.0735], [41.162, 29.065], [41.18, 29.093], [41.206, 29.114], [41.24, 29.15]]),
      yol([[41.25, 29.14], [41.205, 29.11], [41.165, 29.07], [41.13, 29.073], [41.105, 29.064], [41.082, 29.057]]),
    ];
    const bir = { value: 1 };
    const sifir = { value: 0 };
    const [my, mk] = [this.yapiM(bir, sifir), this.kenarM(bir, sifir)];
    for (const tur of ['kurekli', 'vapur'] as const) {
      const g = tur === 'kurekli' ? kadirga(true, 0) : vapur(true);
      const e = new T.EdgesGeometry(g, 28);
      Y.forEach((y, i) => {
        const o = new T.Group();
        o.add(new T.Mesh(g, my), new T.LineSegments(e, mk));
        o.visible = false;
        this.sahne.add(o);
        this.gemiler.push({ o, yol: y, h: (i > 4 ? 0.0042 : 0.0095) * (1 + (i % 3) * 0.13), f: (i * 0.377 + 0.15) % 1, tur });
      });
    }
  }
  private yapiIste(id: string, yil: number): string {
    const k = `${id}@${yil}`;
    if (this.yapilar.has(k)) return k;
    this.yapilar.set(k, null);
    void this.usta
      .yap({ tur: 'yapi', id, yil })
      .then(async (ag) => {
        if (!ag || this.biten) return;
        const [uB, uVur] = [{ value: 0 }, { value: 0 }];
        const g = new T.Group();
        g.add(new T.Mesh(this.geo(ag.pos, ag.nor, { mat: [ag.mat, 1] }, ag.ind), this.yapiM(uB, uVur)), new T.LineSegments(this.geo(ag.kenar), this.kenarM(uB, uVur)));
        g.position.set(ag.x, ag.y, ag.z);
        g.rotation.y = ag.ry;
        g.scale.set(ag.olcek[0], ag.olcek[1], ag.olcek[0]);
        const y: Yapi = { ag, g, uB, uVur, p: 0, vur: 0, hazir: false };
        this.yapilar.set(k, y);
        await this.ekle(g);
        y.hazir = true;
        if (this.azalt) this.otur();
      })
      .catch(() => this.yapilar.delete(k));
    return k;
  }
  private kiyiSec(yil: number) {
    const k = kiyiOf(yil);
    if (k === this.kiyiAd) return;
    const d = this.kiyiDoku.get(k);
    if (d) {
      this.U.uS.value = d;
      this.kiyiAd = k;
      this.kirli = true;
      return;
    }
    void this.usta
      .yap({ tur: 'kiyi', kiyi: k })
      .then((s) => {
        if (this.biten) return;
        const t = new T.DataTexture(s as unknown as Uint16Array<ArrayBuffer>, IC.n, IC.m, T.RedFormat, T.HalfFloatType);
        t.minFilter = t.magFilter = T.LinearFilter;
        t.needsUpdate = true;
        this.kiyiDoku.set(k, t);
        if (this.plan) this.kiyiSec(this.plan.yil);
        if (!this.acik || this.azalt) this.ciz(0);
      })
      .catch(() => {});
  }

  // ---- ölçü ve kamera
  boyut(o: Olcu) {
    this.olcu = o;
    const { vw, vh, safe } = o;
    const px = this.dusuk ? 1.9e6 : 4.6e6;
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.dusuk ? 1.75 : 2, Math.sqrt(px / (vw * vh))) * this.oran);
    this.r.setSize(vw, vh, false);
    const d = this.r.getDrawingBufferSize(new T.Vector2());
    this.uEkran.value.set(d.x, d.y).divideScalar(this.r.getPixelRatio());
    this.kamFov = vw / vh < 0.8 ? 40 : 32;
    this.kam.aspect = vw / vh;
    this.mercek(0);
    this.kirli = true;
  }
  /** Merceğin odağı ve ekrandaki merkezi: 0 sayfanın güvenli alanı, 1 canlandırma videosunun kadrajı. */
  private mercek(u: number) {
    const { vw, vh, safe } = this.olcu;
    let f = vh / (2 * Math.tan((this.kamFov * D2R) / 2));
    let [x, y] = [safe.x + safe.w / 2, safe.y + safe.h / 2];
    if (u && this.film) {
      const { kutu: k } = this.film;
      const s = Math.max(k.w / KARE.vw, k.h / KARE.vh); // videonun kutuyu kapladığı ölçek
      const ff = (KARE.vh * s) / (2 * Math.tan(16 * D2R));
      f *= (ff / f) ** u;
      x += (k.x + k.w / 2 + (KARE.safe.x + KARE.safe.w / 2 - KARE.vw / 2) * s - x) * u;
      y += (k.y + k.h / 2 + (KARE.safe.y + KARE.safe.h / 2 - KARE.vh / 2) * s - y) * u;
    }
    this.kam.fov = (2 * Math.atan(vh / 2 / f)) / D2R;
    this.kam.setViewOffset(vw, vh, vw / 2 - x, vh / 2 - y, vw, vh);
  }
  /** Canlandırma videosunun ilk karesine uç; null: sayfanın bakışına dön. */
  filme(k: Kadraj | null, kutu?: Kutu) {
    if (k && kutu) {
      if (this.film?.k === k) this.film.kutu = kutu;
      else if (this.poz) this.film = { k, kutu, bas: this.poz, u: 0 };
    } else if (this.film) {
      this.film = null;
      this.mercek(0);
      this.bas = this.poz;
      this.ucusT = this.azalt ? 1 : 0;
      this.ucusSure = 2.4;
    }
  }
  /** Durağı güvenli alana sığdıran kamera: alanın yakın kenarı da ekranda kalır. */
  private sigdir(k: Bakis, { vh, safe }: Pick<Olcu, 'vh' | 'safe'> = this.olcu, fov = this.kamFov): Poz {
    const e = k.egim * D2R;
    const t = Math.tan((fov * D2R) / 2);
    const yan = Math.abs(Math.sin(k.yon * D2R)); // kamera yandan bakınca alanın eni ile boyu yer değiştirir
    const w = k.w * (1 - yan) + k.h * yan;
    const h = k.h * (1 - yan) + k.w * yan;
    const r = Math.max((vh * (w / 2)) / (t * safe.w), (vh * (h / 2) * Math.sin(e)) / (t * safe.h)) + (h / 2) * Math.cos(e) * 0.6;
    const [x, z] = toXZ(k.c[0], k.c[1]);
    return { x, z, r, e: k.egim, b: 180 - k.yon };
  }
  /** Duraklar arasında yumuşak yol (Catmull-Rom; uzaklık logaritmik): hız duraklarda kopmaz, kamera durmaz. */
  private yolda(t: number): Poz {
    const P = this.plan!.bak;
    if (P.length < 2 || t <= P[0]!.t) return this.sigdir(P[0]!);
    if (t >= P[P.length - 1]!.t) return this.sigdir(P[P.length - 1]!);
    let i = 0;
    while (i < P.length - 2 && t > P[i + 1]!.t) i++;
    const [a, b] = [P[i]!, P[i + 1]!];
    const [p, n] = [P[i - 1] ?? a, P[i + 2] ?? b];
    const Q = [p, a, b, n].map((k) => this.sigdir(k));
    for (let j = 1; j < 4; j++) Q[j]!.b = Q[j - 1]!.b + ((((Q[j]!.b - Q[j - 1]!.b + 180) % 360) + 360) % 360) - 180;
    const d = b.t - a.t;
    const u = Math.min(1, (t - a.t) / d);
    const f = (g: (q: Poz) => number) => {
      const [g0, g1, g2, g3] = Q.map(g) as [number, number, number, number];
      const e0 = p === a ? 0 : ((g2 - g0) / (b.t - p.t)) * d;
      const e1 = n === b ? 0 : ((g3 - g1) / (n.t - a.t)) * d;
      const s = Math.sign(g2 - g1);
      const m0 = Math.sign(e0) === s ? e0 : 0;
      const m1 = Math.sign(e1) === s ? e1 : 0;
      return (2 * u ** 3 - 3 * u * u + 1) * g1 + (u ** 3 - 2 * u * u + u) * m0 + (3 * u * u - 2 * u ** 3) * g2 + (u ** 3 - u * u) * m1;
    };
    return { x: f((q) => q.x), z: f((q) => q.z), r: Math.exp(f((q) => Math.log(q.r))), e: f((q) => q.e), b: f((q) => q.b) };
  }
  /** Kameranın hiç durmayan ağır süzülmesi: yörüngede salınır, hafifçe yaklaşır. */
  private suz(p: Poz): Poz {
    if (this.azalt) return p;
    const t = this.gecen;
    const g = 1 - Math.exp(-t / 7);
    return { x: p.x, z: p.z, r: p.r * (1 - 0.035 * g * Math.sin(t / 15)), e: p.e + 1.3 * g * Math.sin(t / 12), b: p.b + 9 * g * Math.sin(t / 17) };
  }

  /** Yeni an: kamera bulunduğu yerden uçar, eskiyen yapılar çöker, yenileri saati gelince yükselir. */
  git(plan: Plan, { ani = false, gelis = false } = {}) {
    const ilk = !this.plan;
    this.filme(null);
    this.plan = plan;
    this.saat = 0;
    this.gecen = 0;
    this.bas = ilk || ani || this.azalt ? null : this.poz;
    this.ucusT = this.bas ? 0 : 1;
    this.gelis = false;
    const h = this.sigdir(plan.bak[0]!);
    if (gelis && !this.azalt) {
      // başka bir katmandan gelirken: şehir yerinde, kamera yukarıdan süzülerek iner
      this.bas = { ...h, r: h.r * 1.5, e: Math.min(72, h.e + 9), b: h.b - 15 };
      this.ucusT = 0;
      this.ucusSure = 3.6;
      this.gelis = true;
      this.adim(99);
    } else if (this.bas) {
      const y = zoomPath({ cx: this.bas.x, cy: this.bas.z, vw: this.bas.r }, { cx: h.x, cy: h.z, vw: h.r });
      this.ucusSure = Math.min(4.2, Math.max(1.9, y.ms * 0.0017 + Math.abs(h.b - this.bas.b) * 0.008));
    }
    if (this.araziHazir) this.kiyiSec(plan.yil);
    for (const y of plan.yapi) this.yapiIste(y.id, y.yil ?? plan.yil);
    if (this.azalt) this.otur();
    this.kirli = true;
  }
  /** Sıradaki anın yapılarını ve kıyısını önceden hazırlar. */
  onden(plan: Plan) {
    if (!this.araziHazir) return;
    for (const y of plan.yapi) this.yapiIste(y.id, y.yil ?? plan.yil);
    const k = kiyiOf(plan.yil);
    if (!this.kiyiDoku.has(k) && this.plan && kiyiOf(this.plan.yil) !== k)
      void this.usta
        .yap({ tur: 'kiyi', kiyi: k })
        .then((s) => {
          if (this.biten || this.kiyiDoku.has(k)) return;
          const t = new T.DataTexture(s as unknown as Uint16Array<ArrayBuffer>, IC.n, IC.m, T.RedFormat, T.HalfFloatType);
          t.minFilter = t.magFilter = T.LinearFilter;
          t.needsUpdate = true;
          this.kiyiDoku.set(k, t);
        })
        .catch(() => {});
  }
  /** Hareket azaltma: her şey son hâliyle, tek kare. */
  private otur() {
    this.saat = 999;
    this.adim(99);
    this.ciz(0);
  }

  private adim(dt: number) {
    const p = this.plan;
    if (!p) return;
    const s = this.saat;
    const yuru = (v: number, hedef: number, sure: number, geriSure = 1.1) => (v < hedef ? Math.min(hedef, v + dt / sure) : Math.max(hedef, v - dt / geriSure));
    // surlar ve çizgiler
    for (const [ad, k] of this.surlar) {
      const v = p.sur[ad as keyof Plan['sur']];
      if (k.hazir) k.p = yuru(k.p, v && s >= v.t && !(v.son != null && s >= v.son) ? 1 : 0, v?.sure ?? 2.6, 1.6);
      k.u.value = ks(0, 1, k.p);
      k.o.visible = k.p > 0.001;
    }
    for (const [ad, k] of this.hatlar) {
      const v = p.hat[ad];
      if (k.hazir) k.p = yuru(k.p, v && s >= v.t ? 1 : 0, v?.sure ?? 2.2, 0.7);
      k.u.value = ks(0, 1, k.p);
      k.o.visible = k.p > 0.001;
    }
    // yapılar
    const iste = new Map<string, boolean>();
    for (const y of p.yapi) iste.set(`${y.id}@${y.yil ?? p.yil}`, s >= y.t && !(y.son != null && s >= y.son));
    for (const [k, y] of this.yapilar) {
      if (!y?.hazir) continue;
      const on = iste.get(k) ?? false;
      const once = y.p;
      y.p = yuru(y.p, on ? 1 : 0, 1.5, 1.1);
      if (once < 1 && y.p >= 1 && this.saat > 1.5) y.vur = 1;
      y.vur = Math.max(0, y.vur - dt / 1.7);
      y.uB.value = on ? geri(y.p) : ks(0, 1, y.p);
      y.uVur.value = on && y.p < 1 && this.saat > 1.5 ? 0.8 * y.p : y.vur * 0.8;
      y.g.visible = y.p > 0.003;
    }
    // evler ve ağaçlar
    SEMTLER.forEach((m: Semt, i) => {
      const [v, t] = p.ev[m];
      const h = s >= t ? v : 0;
      const e = this.uEv.value;
      e[i] = e[i]! + (h - e[i]!) * Math.min(1, dt * 0.75);
      if (Math.abs(h - e[i]!) < 0.002) e[i] = h;
    });
    const E = this.uEv.value;
    const gor = (ad: string, a: number, b: number) => {
      const o = this.evObj.get(ad);
      if (o) o.visible = E.slice(a, b).some((x) => x > 0.002);
    };
    gor('suric', 0, 4);
    gor('yaka', 4, 10);
    gor('dis', 10, 11);
    gor('agac', 11, 12);
    // gece
    const g = p.gece ? (p.isik != null ? 1 - 0.85 * ks(p.isik, p.isik + 0.7, s) * (1 - ks(p.isik + 2.6, p.isik + 6, s)) : 1) : 0;
    this.U.uGece.value += (g - this.U.uGece.value) * Math.min(1, dt * 2.4);
    // son gelen levhanın halkası
    const L = p.yazi.filter((y) => y.tur !== 'su' && s >= y.t && !y.pick);
    const son = L.reduce<(typeof L)[number] | null>((a, y) => (!a || y.t >= a.t ? y : a), null);
    const h = this.U.uHalka.value;
    if (son && !this.azalt) {
      const u = (s - son.t) / 2.4;
      const [x, z] = toXZ(son.ll[0], son.ll[1]);
      const b = Math.min(3, Math.max(0.25, (this.poz?.r ?? 3000) / 5600));
      h.set(x, z, (80 + (1 - (1 - Math.min(1, u)) ** 3) * 420) * b, u < 1 ? (1 - u) ** 1.4 : 0);
    } else h.w = 0;
  }

  private kamera(dt: number) {
    const p = this.plan;
    if (!p) return;
    const hedef = this.suz(this.yolda(this.azalt ? p.bak[p.bak.length - 1]!.t : this.saat));
    if (this.bas && this.ucusT < 1) {
      this.ucusT = Math.min(1, this.ucusT + dt / this.ucusSure);
      const u = this.gelis ? 1 - (1 - this.ucusT) ** 3 : ucus(this.ucusT);
      const c = zoomPath({ cx: this.bas.x, cy: this.bas.z, vw: this.bas.r }, { cx: hedef.x, cy: hedef.z, vw: hedef.r }).at(u);
      const db = ((((hedef.b - this.bas.b + 180) % 360) + 360) % 360) - 180;
      this.poz = { x: c.cx, z: c.cy, r: c.vw, e: this.bas.e + (hedef.e - this.bas.e) * u, b: this.bas.b + db * u };
    } else this.poz = hedef;
    if (this.film) {
      const F = this.film;
      F.u = this.azalt ? 1 : Math.min(1, F.u + dt / (UCUS / 1000));
      const u = ucus(F.u);
      const h = this.sigdir({ t: 0, c: F.k.ll, w: F.k.en, h: F.k.en * 0.68, yon: F.k.yon, egim: F.k.egim }, KARE, 32);
      const c = zoomPath({ cx: F.bas.x, cy: F.bas.z, vw: F.bas.r }, { cx: h.x, cy: h.z, vw: h.r }).at(u);
      const db = ((((h.b - F.bas.b + 180) % 360) + 360) % 360) - 180;
      this.poz = { x: c.cx, z: c.cy, r: c.vw, e: F.bas.e + (h.e - F.bas.e) * u, b: F.bas.b + db * u };
      this.mercek(u);
    }
    const { x, z, r, e: ed, b: bd } = this.poz;
    const [e, b] = [ed * D2R, bd * D2R];
    const y = this.yuk(x, z);
    const k = this.kam;
    k.position.set(x + Math.sin(b) * Math.cos(e) * r, y + Math.sin(e) * r, z + Math.cos(b) * Math.cos(e) * r);
    // sırtların içine girmesin
    k.position.y = Math.max(k.position.y, this.yuk(k.position.x, k.position.z) + Math.max(60, r * 0.06));
    k.lookAt(x, y, z);
    k.near = Math.max(8, r * 0.03);
    k.updateProjectionMatrix();
    k.updateMatrixWorld();
    this.U.uKam.value.copy(k.position);
    this.U.uUzak.value = Math.max(4200, r * 1.2 + 3600);
  }

  basla() {
    this.acik = true;
    if (this.azalt) this.ciz(0);
    else this.dongu();
  }
  dur() {
    this.acik = false;
    cancelAnimationFrame(this.raf);
  }
  private dongu() {
    cancelAnimationFrame(this.raf);
    this.son = 0;
    this.raf = requestAnimationFrame(this.don);
  }
  private don = (t: number) => {
    if (!this.acik || this.biten || this.azalt) return;
    this.raf = requestAnimationFrame(this.don);
    const ham = this.son ? (t - this.son) / 1000 : 0;
    this.son = t;
    if (!this.araziHazir) return;
    if (this.yetmiyor(ham)) return;
    this.ciz(Math.min(0.1, ham));
    if (ham) this.uyarla(ham);
  };
  private agir: number[] = [];
  /** Ekran kartı olmayan ya da çok zayıf cihaz: 0,3 sn'yi aşan kareler üst üste 2,4 sn'yi doldurursa harita yerini hazır karelere bırakır. */
  private yetmiyor(ham: number) {
    if (!ham) return false;
    if (ham > 0.3 && ham < 4) this.agir.push(ham);
    else this.agir.length = 0;
    if (this.agir.length < 3 || this.agir.reduce((a, b) => a + b, 0) < 2.4 || sessionStorage.getItem('gravur-hep')) return false;
    this.dur();
    this.onKayip?.();
    return true;
  }
  /** Kareler uzarsa önce uzaktaki evler, sonra (en az 0,8'e kadar) çözünürlük azalır. */
  private uyarla(ham: number) {
    this.sure.push(ham);
    if (this.sure.length < 50) return;
    const s = [...this.sure].sort((a, b) => a - b)[30]!;
    this.sure.length = 0;
    const once = this.oran;
    if (s > 1 / 36) {
      let kisildi = false;
      for (const o of this.evObj.values()) {
        const n = o.instanceMatrix.count;
        if (o.count > n * 0.4) {
          o.count = Math.floor(o.count * 0.75);
          kisildi = true;
        }
      }
      if (!kisildi && this.oran > 0.8) this.oran = Math.max(0.8, this.oran * 0.92);
    } else if (s < 1 / 56 && this.oran < 1) this.oran = Math.min(1, this.oran * 1.05);
    if (once !== this.oran) this.boyut(this.olcu);
  }
  ciz(dt: number) {
    if (!this.araziHazir || !this.plan || this.biten) return;
    if (dt) {
      const d = this.saatOku();
      if (d.s == null) this.saat += d.dur ? 0 : dt * 1.35;
      else if (!d.dur) {
        // anlatımın saati 50 ms'lik adımlarla gelir: kendi saatimiz onu yumuşakça izler
        const fark = d.s - (this.saat + dt);
        this.saat = Math.abs(fark) > 0.6 ? d.s : this.saat + dt + fark * 0.06;
      }
      this.gecen += dt;
      this.U.uT.value += dt;
      this.adim(dt);
    }
    this.kamera(dt);
    // uzaktan bakınca yapılar biraz daha büyür: haritadaki simgeler gibi seçilsinler
    const uzak = Math.min(1.7, Math.max(1, (this.poz?.r ?? 1) / 8500));
    for (const y of this.yapilar.values()) {
      if (!y?.g.visible) continue;
      const [a, b] = y.ag.olcek;
      const ya = a * (a > 1.5 ? 1 + (uzak - 1) * 0.55 : 1);
      y.g.scale.set(ya, b * uzak, ya);
    }
    const gs = 5.2 * Math.max(1, (this.poz?.r ?? 1) / 7500);
    const t = this.U.uT.value;
    for (const g of this.gemiler) {
      g.o.visible = g.tur === this.plan.gemi;
      if (!g.o.visible) continue;
      const a = (g.f + t * g.h) % 1;
      const p = g.yol.getPointAt(a);
      const d = g.yol.getTangentAt(a);
      const b = gs * ks(0, 0.03, a) * (1 - ks(0.97, 1, a));
      g.o.scale.setScalar(Math.max(0.01, b));
      g.o.position.set(p.x, 1 + Math.sin(t * 1.3 + g.f * 40) * 2, p.z);
      g.o.rotation.set(Math.sin(t * 0.9 + g.f * 9) * 0.05, Math.atan2(-d.z, d.x), 0);
    }
    this.bulutKare();
    this.r.render(this.sahne, this.kam);
    this.kirli = false;
    this.onKare?.();
  }
  /** Açılışta kamera buluttan iner: bulut önce ekranı kapar, sonra ortadan dışa açılır. */
  private bulutKare() {
    const b = this.plan?.bulut;
    const t = this.saat;
    const var_ = !!b && !this.azalt && this.gecen > 0 && t < b[2];
    if (!var_) {
      if (this.bulut) this.bulut.visible = false;
      return;
    }
    if (!this.bulut) {
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
      const m = new T.ShaderMaterial({ uniforms: { ...this.uBulut, uT: this.U.uT }, vertexShader: G.BULUT_V, fragmentShader: G.BULUT_F, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false });
      this.bulut = new T.Mesh(g, m);
      this.bulut.frustumCulled = false;
      this.bulut.renderOrder = 1000;
      this.sahne.add(this.bulut);
    }
    this.bulut.visible = true;
    this.uBulut.uEn.value = this.olcu.vw / this.olcu.vh;
    this.uBulut.uSiddet.value = ks(0, b[0], t);
    this.uBulut.uK.value = t < b[1] ? 0 : Math.min(1, (t - b[1]) / (b[2] - b[1]));
  }
  private v = new T.Vector3();
  /** Dünyadaki noktanın ekrandaki yeri (CSS pikseli); arkadaysa null. */
  ekranda(x: number, y: number, z: number): [number, number] | null {
    const v = this.v.set(x, y, z).project(this.kam);
    return v.z < 1 ? [(v.x * 0.5 + 0.5) * this.olcu.vw, (0.5 - v.y * 0.5) * this.olcu.vh] : null;
  }
  /** Yapının tepesi (levha oraya konur); yapı yoksa null. */
  tepe(id: string): [number, number, number] | null {
    const p = this.plan?.yapi.findLast((a) => a.id === id && this.saat >= a.t);
    const y = p && this.yapilar.get(`${id}@${p.yil ?? this.plan!.yil}`);
    if (!y) return null;
    const [a, b] = [(y.ag.kutu[0] + y.ag.kutu[1]) / 2, (y.ag.kutu[2] + y.ag.kutu[3]) / 2];
    const [c, s] = [Math.cos(y.ag.ry), Math.sin(y.ag.ry)];
    return [y.ag.x + a * c + b * s, y.ag.y + y.ag.tepe * y.g.scale.y * y.uB.value, y.ag.z - a * s + b * c];
  }
  get durum() {
    return { plan: this.plan, saat: this.saat, olcu: this.olcu, kirli: this.kirli };
  }
  birak() {
    if (this.biten) return;
    this.biten = true;
    this.dur();
    this.tuval.removeEventListener('webglcontextlost', this.kayip);
    document.removeEventListener('visibilitychange', this.gorunur);
    this.usta.birak();
    this.sahne.traverse((o) => {
      const m = o as T.Mesh;
      m.geometry?.dispose();
      (m.material as T.Material | undefined)?.dispose?.();
    });
    for (const d of this.kiyiDoku.values()) d.dispose();
    [this.U.uH, this.U.uDH, this.U.uDS].forEach((u) => u.value?.dispose());
    this.r.dispose();
  }
}
