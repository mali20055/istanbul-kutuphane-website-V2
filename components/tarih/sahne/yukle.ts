// Yükleme: ağ ve çözme işçilerde, ana iş parçacığında kalan işler kare başına birkaç ms'lik dilimlerle.
// Belgesel kayarken bir sahnenin kurulması bu yüzden hiçbir kareyi dondurmaz.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type { Rig } from './tipler';

export const KOK = '/tarih/sahne';
/** Kare bütçeli iş kuyruğu. Her iş bir üreteçtir; `yield` ettiği yerde kareye ara verilebilir. */
export class Kuyruk {
  private isler: { g: Generator<unknown>; coz: () => void; at: (e: unknown) => void; iptal: () => boolean }[] = [];
  private bekliyor = false;
  butce = 4;
  private bekle = 0;
  /** Geçiş sürerken hazırlık durur: kaydırma ve belirme takılmasın. */
  beklet(ms: number) {
    this.bekle = Math.max(this.bekle, performance.now() + ms);
  }
  ekle(g: Generator<unknown>, iptal: () => boolean = () => false) {
    return new Promise<void>((coz, at) => {
      this.isler.push({ g, coz, at, iptal });
      this.uyan();
    });
  }
  /** Tek parçalık küçük iş. */
  is<T>(f: () => T, iptal?: () => boolean): Promise<T> {
    let s: T;
    return this.ekle(
      (function* () {
        s = f();
        yield;
      })(),
      iptal,
    ).then(() => s);
  }
  private uyan() {
    if (this.bekliyor) return;
    this.bekliyor = true;
    const kalan = this.bekle - performance.now();
    if (kalan > 0) {
      setTimeout(this.don, kalan);
      return;
    }
    // Sekme arkadayken rAF durur; kurulum yine de ilerlesin
    if (typeof document !== 'undefined' && document.hidden) setTimeout(this.don, 30);
    else requestAnimationFrame(this.don);
  }
  private don = () => {
    this.bekliyor = false;
    if (this.bekle > performance.now() + 1) return this.uyan();
    const t0 = performance.now();
    while (this.isler.length && performance.now() - t0 < this.butce) {
      const i = this.isler[0]!;
      if (i.iptal()) {
        this.isler.shift();
        i.g.return(undefined); // üretecin `finally`si çalışsın: yarım kalan yüzeyler bırakılır
        i.at(new DOMException('iptal', 'AbortError'));
        continue;
      }
      try {
        if (i.g.next().done) {
          this.isler.shift();
          i.coz();
        }
      } catch (e) {
        this.isler.shift();
        i.at(e);
      }
    }
    if (this.isler.length) this.uyan();
  };
}

interface Malz {
  renk: number[];
  puruz: number;
  metal: number;
  ikiyuz: boolean;
  ad?: string;
  doku?: string | null;
  normal?: string | null;
  alfa?: number | 'saydam' | null;
  isik?: number[] | null;
}
export interface Parca {
  ad: string;
  geo: T.BufferGeometry;
  mat: T.MeshStandardMaterial;
  matris: T.Matrix4;
}
export class Yukleyici {
  private gltf = new GLTFLoader();
  private ktx = new KTX2Loader();
  private dokular = new Map<string, { p: Promise<T.Texture>; n: number; t?: T.Texture }>();
  private glbler = new Map<string, { p: Promise<Parca[]>; n: number }>();
  private yuklu = new WeakSet<T.Texture>();
  aniz = 4;
  constructor(
    private r: T.WebGLRenderer,
    public kuyruk: Kuyruk,
  ) {
    MeshoptDecoder['useWorkers']?.(1); // React kancası değil; köşeli yazım denetimin yanlış alarmını önler
    this.gltf.setMeshoptDecoder(MeshoptDecoder);
    this.ktx.setTranscoderPath(`${KOK}/basis/`).setWorkerLimit(2).detectSupport(r);
  }
  /** Dokuyu ekran kartına gönderir: her biri ayrı bir karede. */
  private kartaGonder(t: T.Texture, iptal?: () => boolean) {
    if (this.yuklu.has(t)) return Promise.resolve();
    const r = this.r;
    const y = this.yuklu;
    return this.kuyruk.ekle(
      (function* () {
        r.initTexture(t);
        y.add(t);
        yield;
      })(),
      iptal,
    );
  }
  doku(ad: string, tur: 'renk' | 'normal' = 'renk'): Promise<T.Texture> {
    let q = this.dokular.get(ad);
    if (!q) {
      const o: { p: Promise<T.Texture>; n: number; t?: T.Texture } = {
        n: 0,
        p: this.ktx.loadAsync(`${KOK}/doku/${ad}.ktx2`).then(async (t) => {
          t.wrapS = t.wrapT = T.RepeatWrapping;
          t.anisotropy = this.aniz;
          t.colorSpace = tur === 'renk' ? T.SRGBColorSpace : T.NoColorSpace;
          o.t = t;
          await this.kartaGonder(t);
          return t;
        }),
      };
      q = o;
      this.dokular.set(ad, q);
    }
    q.n++;
    return q.p;
  }
  async resim(url: string, o: { srgb?: boolean; tekrar?: boolean; mip?: boolean; iptal?: () => boolean } = {}): Promise<T.Texture> {
    const b = await fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r.blob();
    });
    const secenek: ImageBitmapOptions = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
    const i = await createImageBitmap(b, secenek);
    if (i.width * i.height > 1.2e6) return this.seritle(i, secenek, o);
    const t = new T.Texture(i);
    t.flipY = false;
    t.colorSpace = o.srgb ? T.SRGBColorSpace : T.NoColorSpace;
    t.generateMipmaps = o.mip ?? false;
    t.minFilter = o.mip ? T.LinearMipmapLinearFilter : T.LinearFilter;
    if (o.tekrar) t.wrapS = T.RepeatWrapping;
    t.needsUpdate = true;
    try {
      await this.kartaGonder(t, o.iptal);
    } catch (e) {
      i.close();
      throw e;
    }
    return t;
  }
  /** Büyük resim (ışık haritası, gök) ekran kartına tek seferde değil, şerit şerit gider: hiçbir kare onu beklemez. */
  private async seritle(i: ImageBitmap, secenek: ImageBitmapOptions, o: { srgb?: boolean; tekrar?: boolean; mip?: boolean; iptal?: () => boolean }): Promise<T.Texture> {
    const { width: w, height: h } = i;
    const t = new T.DataTexture(null, w, h);
    t.colorSpace = o.srgb ? T.SRGBColorSpace : T.NoColorSpace;
    t.magFilter = T.LinearFilter;
    t.minFilter = o.mip ? T.LinearMipmapLinearFilter : T.LinearFilter;
    if (o.tekrar) t.wrapS = T.RepeatWrapping;
    t.generateMipmaps = o.mip ?? false;
    t.source.dataReady = false; // yalnız yer ayrılır
    t.needsUpdate = true;
    try {
      await this.kartaGonder(t, o.iptal);
      t.generateMipmaps = false;
      const SERIT = 512;
      for (let y = 0; y < h; y += SERIT) {
        const s = await createImageBitmap(i, 0, y, w, Math.min(SERIT, h - y), secenek);
        try {
          await this.kuyruk.is(() => this.r.copyTextureToTexture(new T.Texture(s), t, null, new T.Vector2(0, y)), o.iptal);
        } finally {
          s.close();
        }
      }
      if (o.mip) await this.kuyruk.is(() => this.mipUret(t), o.iptal);
      return t;
    } catch (e) {
      t.dispose();
      throw e;
    } finally {
      i.close();
    }
  }
  private mipUret(t: T.Texture) {
    const gl = this.r.getContext();
    this.r.initTexture(t);
    this.r.state.bindTexture(gl.TEXTURE_2D, (this.r.properties.get(t) as { __webglTexture: WebGLTexture }).__webglTexture);
    gl.generateMipmap(gl.TEXTURE_2D);
    this.r.state.unbindTexture();
  }
  private malzeme(e: Malz): { m: T.MeshStandardMaterial; bekle: Promise<unknown>[] } {
    const m = new T.MeshStandardMaterial({ color: new T.Color().setRGB(...(e.renk as [number, number, number])), roughness: e.puruz, metalness: e.metal, side: e.ikiyuz ? T.DoubleSide : T.FrontSide });
    m.name = e.ad ?? '';
    if (typeof e.alfa === 'number') {
      if (e.doku) {
        m.alphaTest = e.alfa;
        // Yaprak kenarı piksel piksel kesilmesin: eşik çevresi, zaten açık olan çoklu örneklemeye kapsama olarak yazılır (isik.ts)
        m.alphaToCoverage = !!this.r.getContextAttributes()?.antialias;
      } else {
        m.transparent = true;
        m.opacity = e.alfa;
      }
    } else if (e.alfa === 'saydam') {
      m.transparent = true;
      m.depthWrite = false;
    }
    if (e.isik) {
      m.emissive.setRGB(...(e.isik as [number, number, number]));
    }
    const bekle: Promise<unknown>[] = [];
    m.userData.dokular = [e.doku, e.normal].filter(Boolean);
    if (e.doku) bekle.push(this.doku(e.doku).then((t) => (m.map = t)));
    if (e.normal) bekle.push(this.doku(e.normal, 'normal').then((t) => (m.normalMap = t)));
    return { m, bekle };
  }
  /** Bir GLB: parçaları ve hazır malzemeleri. Aynı dosya iki sahnede kullanılırsa paylaşılır. */
  glb(yol: string): Promise<Parca[]> {
    let q = this.glbler.get(yol);
    if (!q) {
      q = {
        n: 0,
        p: (async () => {
          const ham = await fetch(`${KOK}/${yol}`).then((r) => {
            if (!r.ok) throw new Error(`${yol}: ${r.status}`);
            return r.arrayBuffer();
          });
          const g = await this.gltf.parseAsync(ham, '');
          const L: Parca[] = [];
          const mats = new Map<string, { m: T.MeshStandardMaterial; bekle: Promise<unknown>[] }>();
          await this.kuyruk.is(() => {
            g.scene.updateMatrixWorld(true);
            g.scene.traverse((x) => {
              const o = x as T.Mesh;
              if (!o.isMesh) return;
              const e = (o.material as T.Material).userData as Malz;
              const renkli = !!o.geometry.getAttribute('color');
              const k = `${(o.material as T.Material).uuid}${renkli}`;
              if (!mats.has(k)) mats.set(k, this.malzeme(e.renk ? e : { renk: [0.6, 0.6, 0.6], puruz: 0.9, metal: 0, ikiyuz: false }));
              mats.get(k)!.m.vertexColors = renkli;
              let ad = o.name;
              for (let p = o.parent; p && p !== g.scene; p = p.parent) if (/^(statik|modul|y$|o$|u$)/.test(p.name)) ad = p.name;
              L.push({ ad, geo: o.geometry, mat: mats.get(k)!.m, matris: o.matrixWorld.clone() });
            });
          });
          await Promise.all([...mats.values()].flatMap((q2) => q2.bekle));
          return L;
        })(),
      };
      this.glbler.set(yol, q);
    }
    q.n++;
    return q.p;
  }
  json<X>(yol: string): Promise<X> {
    return fetch(`${KOK}/${yol}`).then((r) => {
      if (!r.ok) throw new Error(`${yol}: ${r.status}`);
      return r.json() as Promise<X>;
    });
  }
  ikili(yol: string): Promise<ArrayBuffer> {
    return fetch(`${KOK}/${yol}`).then((r) => {
      if (!r.ok) throw new Error(`${yol}: ${r.status}`);
      return r.arrayBuffer();
    });
  }
  rig(k: string) {
    return this.json<{ rig: Rig }>(`kisi/${k}.json`);
  }
  birakDoku(ad: string) {
    const q = this.dokular.get(ad);
    if (!q || --q.n > 0) return;
    this.dokular.delete(ad);
    void q.p.then((t) => t.dispose()).catch(() => {});
  }
  birakGlb(yol: string) {
    const q = this.glbler.get(yol);
    if (!q || --q.n > 0) return;
    this.glbler.delete(yol);
    void q.p
      .then((L) => {
        const gor = new Set<T.Material>();
        for (const p of L) {
          p.geo.dispose();
          if (!gor.has(p.mat)) {
            gor.add(p.mat);
            for (const d of p.mat.userData.dokular ?? []) this.birakDoku(d as string);
            p.mat.dispose();
          }
        }
      })
      .catch(() => {});
  }
  birak() {
    for (const q of this.glbler.values()) void q.p.then((L) => L.forEach((p) => (p.geo.dispose(), p.mat.dispose()))).catch(() => {});
    for (const q of this.dokular.values()) void q.p.then((t) => t.dispose()).catch(() => {});
    this.glbler.clear();
    this.dokular.clear();
    this.ktx.dispose();
  }
}
