// Tek bir canlı sahne: verisini yükler, parça parça kurar, ısıtır ve her karede ilerletir.
import * as T from 'three';
import type { HareketliTanim, Ornekler, SahneVeri, V3 } from './tipler';
import { bagla, birimler, gokKubbe, golgeCiz, yansimaOrtami, type IsikBirimleri } from './isik';
import { Kalabalik, type KisiKaynak } from './kalabalik';
import { Deniz, kirisikUret } from './deniz';
import { gurultuUret, Hava } from './hava';
import { YuruIzgara } from './yuru';
import type { SahneSesi } from './ses';
import type { Parca, Yukleyici } from './yukle';
import { OZEL } from './ozel';
import type { Seviye } from '@/components/tarih3d/kalite';

export interface Ayar {
  golge: number;
  kisi: number;
  hava: number;
  dinGolge: number;
}
export const AYAR: Record<Seviye, Ayar> = {
  hafif: { golge: 1024, kisi: 0.55, hava: 0.5, dinGolge: 0 },
  dengeli: { golge: 2048, kisi: 0.8, hava: 0.8, dinGolge: 1024 },
  yuksek: { golge: 4096, kisi: 1, hava: 1, dinGolge: 2048 },
};
interface GokBilgi {
  ust: number;
  ufuk: V3;
  tepe: V3;
  renk: V3;
}
let gokler: Promise<Record<string, GokBilgi>> | null = null;

/** Hareketli nesne: gemi, araba, kapı, gülle… Özel sahne kancası `o` üzerinde oynar. */
export class Hareketli {
  kok = new T.Group();
  s = 0;
  boylar: number[] = [];
  toplam = 0;
  hizCarpan = 1;
  kurekGuc = { value: 1 };
  constructor(public t: HareketliTanim) {
    this.kok.position.set(t.x, t.y, t.z);
    this.kok.rotation.set(0, (t.r * Math.PI) / 180, 0, 'YXZ');
    if (t.eg) {
      this.kok.rotation.x = (t.eg[0] * Math.PI) / 180;
      this.kok.rotation.z = (-t.eg[1] * Math.PI) / 180;
    }
    this.kok.scale.set(t.s * (t.s3?.[0] ?? 1), t.s * (t.s3?.[1] ?? 1), t.s * (t.s3?.[2] ?? 1));
    this.kok.visible = !t.gizle;
    this.kok.name = t.ad;
    this.s = t.bas ?? 0;
    if (t.yol) {
      this.boylar = [0];
      for (let i = 1; i < t.yol.length; i++) this.boylar.push(this.boylar[i - 1]! + Math.hypot(t.yol[i]![0] - t.yol[i - 1]![0], t.yol[i]![1] - t.yol[i - 1]![1]));
      this.toplam = this.boylar.at(-1)!;
    }
  }
}
const KUREK = (v: string) =>
  ('uniform float uZaman;uniform vec4 uKur;uniform float uKurG;uniform float uKurF;\n' + v).replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
  {float u=abs(transformed.x)-uKur.x;if(u>0.){float f=uZaman*6.2831853/uKur.y+uKurF,s=min(u,.4)/.4;float sup=sin(f)*uKur.z*uKurG,kal=max(0.,cos(f))*uKur.w*uKurG;transformed.z+=u*sup*s;transformed.y+=u*kal*s-u*.02*(1.-uKurG);}}`,
  );
const AGAC = (v: string) =>
  ('uniform float uZaman;\n' + v).replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
  {float h=max(0.,transformed.y);vec3 k=vec3(0.);
  #ifdef USE_INSTANCING
   k=instanceMatrix[3].xyz;
  #endif
  float f=uZaman*.9+k.x*.37+k.z*.21;transformed.x+=(sin(f)+.45*sin(f*2.3+transformed.y*.5))*h*h*.0007;transformed.z+=cos(f*.8+.7)*h*h*.0005;transformed.xz+=.018*vec2(sin(uZaman*3.1+transformed.x*3.+transformed.y*2.),cos(uZaman*2.7+transformed.z*3.))*smoothstep(1.,4.,h);}`,
  );
const CIM = (v: string) =>
  ('uniform float uZaman;varying float vBoy;\n' + v)
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
  vBoy=position.y;{vec3 k=instanceMatrix[3].xyz;float r=uZaman*1.6+k.x*.45+k.z*.3;transformed.x+=position.y*position.y*(.22*sin(r)+.1*sin(r*2.7+k.z));transformed.z+=position.y*position.y*.12*cos(r*1.3);}`,
    );

export class SahneOrnek {
  kok = new T.Scene();
  u: IsikBirimleri = birimler();
  kisi: Kalabalik | null = null;
  deniz: Deniz | null = null;
  hava: Hava | null = null;
  yuru: YuruIzgara | null = null;
  hareketli = new Map<string, Hareketli[]>();
  gunes = new T.DirectionalLight('#ffffff', 0);
  hazir = false;
  biten = false;
  /** Sahne saati: ziyaretçi ilk gördüğünde 0'dan başlar. */
  t = 0;
  an = '';
  anT = 0;
  ses: SahneSesi | null = null;
  /** Kameranın sarsılması (top atışı, deprem), 0..1 */
  sarsinti = 0;
  titrek = 1;
  private at: (() => void)[] = [];
  private glb: string[] = [];
  private doku: string[] = [];
  private ozel: import('./ozel').OzelSahne | null = null;
  private golgeRt: T.WebGLRenderTarget | null = null;
  private zeminH: { x: Float32Array; z: Float32Array; h: Float32Array } | null = null;

  constructor(
    public v: SahneVeri,
    private y: Yukleyici,
    private r: T.WebGLRenderer,
    public seviye: Seviye,
  ) {}
  private iptal = () => this.biten;
  private is(g: Generator<unknown>) {
    return this.y.kuyruk.ekle(g, this.iptal);
  }
  private al(yol: string) {
    this.glb.push(yol);
    return this.y.glb(yol);
  }
  private asilYuru: YuruIzgara | null | undefined;
  /** Anın kendi açık arazisi varsa yürünür alan oradan çıkarılır; null: sahnenin kendi ızgarasına dön. */
  yuruAlani(an: string | null) {
    const t = an ? this.v.gez?.alanlar?.[an] : undefined;
    if (this.asilYuru !== undefined) this.yuru = this.asilYuru;
    this.asilYuru = undefined;
    if (!t) return;
    this.asilYuru = this.yuru;
    const [x0, z0, x1, z1] = t.alan;
    const adim = 0.5;
    const [en, boy] = [Math.round((x1 - x0) / adim) + 1, Math.round((z1 - z0) / adim) + 1];
    const su = (this.v.deniz?.y ?? -1e3) + 0.35;
    const taban = Math.min(0, su);
    const v = new Uint16Array(en * boy).fill(65535);
    for (let j = 0; j < boy; j++)
      for (let i = 0; i < en; i++) {
        const [x, z] = [x0 + i * adim, z0 + j * adim];
        const h = this.zeminY(x, z);
        if (h > su && !t.kapali?.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) v[j * en + i] = Math.min(65534, Math.round((h - taban) * 100));
      }
    this.yuru = new YuruIzgara({ x0, z0, adim, en, boy, taban }, v);
  }
  /** Zeminin yüksekliği (üçgen yüzeyden). */
  zeminY(x: number, z: number) {
    const g = this.zeminH;
    if (!g) return this.v.deniz?.y ?? 0;
    const ara = (E: Float32Array, v: number): [number, number] => {
      let a = 0;
      let b = E.length - 1;
      while (b - a > 1) {
        const m = (a + b) >> 1;
        if (E[m]! <= v) a = m;
        else b = m;
      }
      return [a, Math.min(1, Math.max(0, (v - E[a]!) / (E[b]! - E[a]!)))];
    };
    const [i, p] = ara(g.x, x);
    const [j, q] = ara(g.z, z);
    const W = g.x.length;
    const a = g.h[j * W + i]!;
    const b = g.h[j * W + i + 1]!;
    const c = g.h[(j + 1) * W + i]!;
    const d = g.h[(j + 1) * W + i + 1]!;
    return p + q <= 1 ? a + (b - a) * p + (c - a) * q : d + (c - d) * (1 - p) + (b - d) * (1 - q);
  }

  async kur() {
    const { v, y, u } = this;
    const id = v.id;
    const A = AYAR[this.seviye];
    gokler ??= y.json<Record<string, GokBilgi>>('gok/gok.json');
    // Sahne inerken bırakılırsa gelen resim hemen silinir, kalan şeritler atlanır
    const resim = async (url: string, o: { tekrar?: boolean; mip?: boolean } = {}) => {
      const t = await y.resim(url, { ...o, srgb: true, iptal: () => this.biten });
      if (this.biten) t.dispose();
      else this.at.push(() => t.dispose());
      return t;
    };
    // ---- hepsi birlikte iner
    const [G, isikT, ortamT, gokT, yuruB, zeminB, cimB, sabit] = await Promise.all([
      gokler,
      resim(`/tarih/sahne/${id}/isik.webp`, { mip: true }),
      resim(`/tarih/sahne/${id}/ortam.webp`),
      resim(`/tarih/sahne/gok/${v.gok.hdr}.webp`, { tekrar: true, mip: true }),
      v.yuru ? y.ikili(`${id}/yuru.bin`) : null,
      v.zemin ? y.ikili(`${id}/zemin.bin`) : null,
      v.cim ? y.ikili(`${id}/cim.bin`) : null,
      v.sabit ? this.al(`${id}/s.glb`) : ([] as Parca[]),
    ]);
    if (this.biten) return;
    if (yuruB && v.yuru) this.yuru = new YuruIzgara(v.yuru, new Uint16Array(yuruB));
    const gk = G[v.gok.hdr]!;
    const S = v.gok.siddet;
    const gunesRenk = new T.Color(v.gunes.renk);
    const yon = new T.Vector3(...v.gunes.yon).normalize();
    (u.uGunesYon.value as T.Vector3).copy(yon);
    u.uOrtam.value = ortamT;
    const [x0, z0, x1, z1] = v.isik.alan;
    u.uOrtamAlan.value.set(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0));
    u.uOrtamGuc.value = Math.PI * v.isik.ortam;
    const sis = v.gok.sis;
    if (sis) {
      u.uSisRenk.value.set(sis.renk);
      u.uSisGunes.value.set(sis.gunes ?? sis.renk).lerp(gunesRenk, sis.gunes ? 0 : 0.45);
      if (!sis.gunes) u.uSisGunes.value.multiplyScalar(1.25);
      u.uSisUzak.value = sis.uzak;
      u.uSisTavan.value = sis.tavan ?? 0;
    }
    u.uYansima.value = v.gok.yansima ?? (v.gok.ic ? 0.35 : 1);
    isikT.channel = 1;
    isikT.anisotropy = 2;

    // ---- gök ve yansıma
    await this.is(
      function* (this: SahneOrnek) {
        if (S > 0) this.kok.add(gokKubbe(gokT, { ust: gk.ust, don: v.gok.don, siddet: S, gunes: v.gunes.guc > 0 ? v.gunes.guc : 0, gunesRenk }, u));
        yield;
        const rt = yansimaOrtami(this.r, gokT, { ust: gk.ust, don: v.gok.don, siddet: Math.max(S, 0.02) });
        this.kok.environment = rt.texture;
        this.at.push(() => rt.dispose());
        const L = this.gunes;
        L.color.copy(gunesRenk);
        L.intensity = v.gunes.guc;
        L.position.copy(yon).multiplyScalar(60);
        this.kok.add(L, L.target);
        if (A.dinGolge && v.gunes.guc > 0) {
          L.castShadow = true;
          L.shadow.mapSize.set(A.dinGolge, A.dinGolge);
          const c = L.shadow.camera;
          c.near = 1;
          c.far = 160;
          c.left = c.bottom = -20;
          c.right = c.top = 20;
          L.shadow.bias = -0.0006;
          L.shadow.normalBias = 0.03;
          L.shadow.radius = 2.2;
        }
      }.call(this),
    );
    // ---- sabit yapılar
    const lm = (m: T.MeshStandardMaterial) => {
      m.lightMap = isikT;
      m.lightMapIntensity = Math.PI * v.isik.olcek;
      if (m.transparent && m.opacity < 1) m.envMapIntensity = 1.5;
      return bagla(m, u);
    };
    await this.is(
      function* (this: SahneOrnek) {
        const gor = new Map<T.Material, T.MeshStandardMaterial>();
        for (const p of sabit) {
          if (!gor.has(p.mat)) gor.set(p.mat, lm(p.mat.clone()));
          const mat = gor.get(p.mat)!;
          const mo = /^modul_(\d+)/.exec(p.ad);
          if (mo) {
            const M = v.modul[+mo[1]!]!;
            const im = new T.InstancedMesh(p.geo, mat, M.m.length);
            const q = new T.Matrix4();
            M.m.forEach((m, i) => im.setMatrixAt(i, q.fromArray(m).multiply(p.matris)));
            im.computeBoundingSphere();
            im.name = `modul:${M.ad}`;
            this.ekleSabit(im);
          } else {
            const o = new T.Mesh(p.geo, mat);
            o.applyMatrix4(p.matris);
            o.name = p.ad;
            this.ekleSabit(o);
          }
          yield;
        }
        this.at.push(() => gor.forEach((m) => m.dispose()));
      }.call(this),
    );
    // ---- zemin
    if (v.zemin && zeminB) await this.zeminKur(zeminB, isikT);
    // ---- eşya, ağaç, çim, kişiler
    const isler: Promise<unknown>[] = [];
    const cogalt = (L: Ornekler[], agac: boolean) =>
      L.map(async (o) => {
        const P = await this.al(`esya/${o.k}.glb`);
        await this.is(
          function* (this: SahneOrnek) {
            for (const p of P) {
              const m = bagla(p.mat.clone(), u, agac ? { ad: 'agac', tepe: AGAC } : {});
              this.at.push(() => m.dispose());
              const im = new T.InstancedMesh(p.geo, m, o.y.length);
              const q = new T.Matrix4();
              const e = new T.Euler();
              const qu = new T.Quaternion();
              o.y.forEach(([x, yy, z, r, sx, sy, sz, ex, ez], i) => {
                e.set((ex! * Math.PI) / 180, (r! * Math.PI) / 180, (-ez! * Math.PI) / 180, 'YXZ');
                im.setMatrixAt(i, q.compose(new T.Vector3(x, yy, z), qu.setFromEuler(e), new T.Vector3(sx, sy, sz)));
              });
              im.computeBoundingSphere();
              im.name = `${agac ? 'agac' : 'esya'}:${o.m}`;
              this.ekleSabit(im);
              yield;
            }
          }.call(this),
        );
      });
    isler.push(...cogalt(v.esya, false), ...cogalt(v.agac, true));
    for (const t of v.hareketli)
      isler.push(
        this.al(`esya/${t.k}.glb`).then((P) =>
          this.is(
            function* (this: SahneOrnek) {
              const h = new Hareketli(t);
              for (const p of P) {
                const kur = t.kurek;
                const m = bagla(
                  p.mat.clone(),
                  u,
                  kur ? { ad: 'kurek', tepe: KUREK, birim: { uKur: { value: new T.Vector4(kur.en, kur.sn ?? 2.6, ((kur.aci ?? 24) * Math.PI) / 180, kur.kalk ?? 0.16) }, uKurG: h.kurekGuc, uKurF: { value: (t.x * 0.7 + t.z * 0.3) % 6.28 } } } : {},
                );
                this.at.push(() => m.dispose());
                const o = new T.Mesh(p.geo, m);
                o.receiveShadow = true;
                o.castShadow = true;
                o.userData.hareketli = true;
                h.kok.add(o);
              }
              this.kok.add(h.kok);
              const L = this.hareketli.get(t.ad) ?? [];
              L.push(h);
              this.hareketli.set(t.ad, L);
              yield;
            }.call(this),
          ),
        ),
      );
    if (cimB) isler.push(this.cimKur(new Float32Array(cimB)));
    // kişiler
    const kay = new Map<string, KisiKaynak>();
    isler.push(
      Promise.all(
        v.kisi.map(async (k) => {
          const [P, R] = await Promise.all([this.al(`kisi/${k}.glb`), y.rig(k)]);
          kay.set(k, { k, rig: R.rig, duzey: ['y', 'o', 'u'].map((d) => P.filter((p) => p.ad.split('_')[0] === d)) });
        }),
      ),
    );
    const aks = new Map<string, { geo: T.BufferGeometry; mat: T.MeshStandardMaterial }[]>();
    for (const [ad, a] of Object.entries(v.aksesuar)) if (a.k) isler.push(this.al(`esya/${a.k}.glb`).then((P) => aks.set(ad, P)));
    await Promise.all(isler);
    if (this.biten) return;
    if (v.kalabalik.length) {
      const kb = new Kalabalik(v, kay, u, this.yuru, aks, A.kisi);
      await this.is(kb.kur());
      this.kisi = kb;
      this.kok.add(kb.kok);
      this.at.push(() => kb.birak());
    }
    // ---- hava, su
    await this.is(
      function* (this: SahneOrnek) {
        const ort = new T.Color().setRGB(...(gk.tepe.map((q, i) => (q * 0.6 + gk.ufuk[i]! * 0.4) * S) as V3));
        if (v.gok.ic) ort.setRGB(0.12, 0.1, 0.08);
        if (v.hava.length) yield* gurultuUret();
        const h = new Hava(u, { renk: gunesRenk, guc: v.gunes.guc }, ort, A.hava);
        for (const o of v.hava) {
          h.ekle(o);
          yield;
        }
        this.hava = h;
        this.kok.add(h.kok);
        this.at.push(() => h.birak());
        if (v.deniz) {
          const dk = this.zeminH ? this.derinlik() : null;
          yield;
          yield* kirisikUret();
          const d = new Deniz(v.deniz, u, { tex: gokT, ust: gk.ust, don: v.gok.don, siddet: S }, { renk: gunesRenk, guc: v.gunes.guc }, dk, this.seviye);
          this.deniz = d;
          this.kok.add(d.ag);
          this.at.push(
            () => d.birak(),
            () => dk?.tex.dispose(),
          );
        }
      }.call(this),
    );
    // ---- güneşin sabit gölgesi
    if (v.gunes.guc > 0)
      await this.is(
        function* (this: SahneOrnek) {
          const m = new T.Vector3(v.odak[0], this.zeminH ? this.zeminY(v.odak[0], v.odak[1]) : 0, v.odak[1]);
          yield* golgeCiz(this.r, this.kok, u, { yon, merkez: m, yari: v.yaricap * 1.35, boy: A.golge }, (rt) => (this.golgeRt = rt));
        }.call(this),
      );
    const O = v.ozel ? OZEL[v.ozel] : null;
    if (O) {
      const mod = await O();
      if (this.biten) return;
      // Sahnenin kendi kurulumu da kuyrukta: üreteç döndüren dilim dilim, ötekiler kendi karesinde çalışır
      await this.is(
        function* (this: SahneOrnek) {
          this.ozel = mod.default(this);
          yield;
          const g = this.ozel.kur?.();
          if (g) yield* g;
        }.call(this),
      );
    }
    this.t = 0;
    this.hazir = true;
  }
  private ekleSabit(o: T.Mesh) {
    o.receiveShadow = true;
    o.userData.golgeAtar = !(o.material as T.Material).transparent;
    o.updateMatrixWorld(true);
    o.matrixAutoUpdate = false;
    this.kok.add(o);
  }
  private derinlik() {
    const N = 192;
    const y = this.v.deniz!.y ?? 0;
    const R = this.v.yaricap * 1.6;
    const [ox, oz] = this.v.odak;
    const d = new Uint8Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) d[j * N + i] = Math.max(0, Math.min(255, ((y - this.zeminY(ox - R + (2 * R * (i + 0.5)) / N, oz - R + (2 * R * (j + 0.5)) / N) + 2) / 12) * 255));
    const t = new T.DataTexture(d, N, N, T.RedFormat, T.UnsignedByteType);
    t.minFilter = t.magFilter = T.LinearFilter;
    t.needsUpdate = true;
    return { tex: t, alan: new T.Vector4(ox - R, oz - R, 1 / (2 * R), 1 / (2 * R)) };
  }
  private async zeminKur(b: ArrayBuffer, isikT: T.Texture) {
    const { v, y, u } = this;
    const z = v.zemin!;
    const nx = z.x.length;
    const nz = z.z.length;
    const q = new Uint16Array(b, 0, nx * nz);
    const W = new Uint8Array(b, nx * nz * 2);
    const X = Float32Array.from(z.x);
    const Z = Float32Array.from(z.z);
    const H = new Float32Array(nx * nz);
    for (let i = 0; i < H.length; i++) H[i] = z.alt + (q[i]! / 65535) * (z.ust - z.alt);
    this.zeminH = { x: X, z: Z, h: H };
    const kat = await Promise.all(
      z.kat.map((k) => {
        this.doku.push(`zemin-${k}-r`, `zemin-${k}-n`);
        return Promise.all([y.doku(`zemin-${k}-r`), y.doku(`zemin-${k}-n`, 'normal')]);
      }),
    );
    if (this.biten) return;
    const n = kat.length;
    const m = new T.MeshStandardMaterial({ roughness: 0.96, metalness: 0 });
    m.lightMap = isikT;
    m.lightMapIntensity = Math.PI * v.isik.olcek;
    const birim: Record<string, { value: unknown }> = { zOlc: { value: new T.Vector4(...([0, 1, 2, 3].map((i) => 1 / (z.olcek[i] ?? z.olcek[0] ?? 3)) as [number, number, number, number])) } };
    kat.forEach(([r, no], i) => {
      birim[`zR${i}`] = { value: r };
      birim[`zN${i}`] = { value: no };
    });
    const kats = [...Array(n).keys()];
    bagla(m, u, {
      ad: `zemin${n}`,
      birim,
      tepe: (s) => 'attribute vec4 agirlik;varying vec4 vAg;\n' + s.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAg=agirlik;'),
      parca: (f) =>
        (`varying vec4 vAg;uniform vec4 zOlc;${kats.map((i) => `uniform sampler2D zR${i},zN${i};`).join('')}\nvec3 gZemN;\n` + f)
          .replace(
            '#include <map_fragment>',
            `{vec2 p=vDunya.xz;vec4 a=vAg;vec3 c=vec3(0.),nn=vec3(0.);float t=0.;
  ${kats
    .map(
      (i) => `{float w=a[${i}];if(w>.004){vec2 q=p*zOlc[${i}];vec2 q2=mat2(.8,.6,-.6,.8)*q*.27+.37;vec3 r=texture2D(zR${i},q).rgb,r2=texture2D(zR${i},q2).rgb;float l=dot(r,vec3(.3,.6,.1)),l2=dot(r2,vec3(.3,.6,.1));vec3 k=r*(.45+.55*l2/max(.03,textureLod(zR${i},q,8.).g));w*=(.35+1.3*l/max(.03,textureLod(zR${i},q,8.).g));w=pow(w,1.6);c+=k*w;nn+=(texture2D(zN${i},q).xyz*2.-1.)*w;t+=w;}}`,
    )
    .join('\n  ')}
  diffuseColor.rgb*=c/max(t,1e-4);gZemN=normalize(nn/max(t,1e-4)+vec3(0.,0.,.001));}`,
          )
          .replace('#include <normal_fragment_maps>', `{vec3 N=normalize(vDunyaN),X=normalize(vec3(1.,0.,0.)-N*N.x),Z=cross(X,N);vec3 q=normalize(X*gZemN.x+Z*gZemN.y+N*max(gZemN.z,.3));normal=normalize((viewMatrix*vec4(q,0.)).xyz);}`),
    });
    this.at.push(() => m.dispose());
    const [ux, uy, uw, uh] = z.uv;
    await this.is(
      function* (this: SahneOrnek) {
        const K = 56;
        for (let j0 = 0; j0 < nz - 1; j0 += K)
          for (let i0 = 0; i0 < nx - 1; i0 += K) {
            const w = Math.min(K, nx - 1 - i0) + 1;
            const h = Math.min(K, nz - 1 - j0) + 1;
            const P = new Float32Array(w * h * 3);
            const N = new Int8Array(w * h * 4);
            const U = new Uint16Array(w * h * 2);
            const G = new Uint8Array(w * h * 4);
            const I = new Uint16Array((w - 1) * (h - 1) * 6);
            let k = 0;
            for (let j = 0; j < h; j++)
              for (let i = 0; i < w; i++, k++) {
                const a = i0 + i;
                const c = j0 + j;
                const o = c * nx + a;
                P[3 * k] = X[a]!;
                P[3 * k + 1] = H[o]!;
                P[3 * k + 2] = Z[c]!;
                const al = Math.max(0, a - 1);
                const ar = Math.min(nx - 1, a + 1);
                const cu = Math.max(0, c - 1);
                const cd = Math.min(nz - 1, c + 1);
                const dx = (H[c * nx + ar]! - H[c * nx + al]!) / (X[ar]! - X[al]!);
                const dz = (H[cd * nx + a]! - H[cu * nx + a]!) / (Z[cd]! - Z[cu]!);
                const L = Math.hypot(dx, 1, dz);
                N[4 * k] = (-dx / L) * 127;
                N[4 * k + 1] = 127 / L;
                N[4 * k + 2] = (-dz / L) * 127;
                U[2 * k] = (ux + (a / (nx - 1)) * uw) * 65535;
                U[2 * k + 1] = (1 - uy - (c / (nz - 1)) * uh) * 65535;
                G.set(W.subarray(o * 4, o * 4 + 4), k * 4);
              }
            k = 0;
            for (let j = 0; j < h - 1; j++)
              for (let i = 0; i < w - 1; i++) {
                const a = j * w + i;
                I.set([a, a + w, a + 1, a + 1, a + w, a + w + 1], k);
                k += 6;
              }
            const g = new T.BufferGeometry();
            g.setAttribute('position', new T.BufferAttribute(P, 3));
            g.setAttribute('normal', new T.BufferAttribute(N, 4, true));
            g.setAttribute('uv1', new T.BufferAttribute(U, 2, true));
            g.setAttribute('agirlik', new T.BufferAttribute(G, 4, true));
            g.setIndex(new T.BufferAttribute(I, 1));
            const o = new T.Mesh(g, m);
            o.name = 'zemin';
            this.ekleSabit(o);
            this.at.push(() => g.dispose());
            yield;
          }
      }.call(this),
    );
  }
  private cimKur(f: Float32Array) {
    return this.is(
      function* (this: SahneOrnek) {
        // Bir tutam: üç yöne açılan, uca doğru incelen on yedi yaprak
        const P: number[] = [];
        let a = 3;
        const r = () => ((a = (a * 16807) % 2147483647), a / 2147483647);
        for (let i = 0; i < 17; i++) {
          const y = r() * 6.28;
          const d = 0.24 * Math.sqrt(r());
          const h = 0.1 + 0.2 * r() * (1.3 - d * 3);
          const e = 0.0035 + 0.003 * r();
          const x = Math.cos(y * 3.3) * d;
          const z = Math.sin(y * 3.3) * d;
          const c = Math.cos(y);
          const s = Math.sin(y);
          const k = 0.05 + 0.13 * r();
          P.push(x - c * e, 0, z - s * e, x + c * e, 0, z + s * e, x + s * k * 0.4 + c * e * 0.6, h * 0.6, z - c * k * 0.4 + s * e * 0.6);
          P.push(x - c * e, 0, z - s * e, x + s * k * 0.4 + c * e * 0.6, h * 0.6, z - c * k * 0.4 + s * e * 0.6, x + s * k * 0.4 - c * e * 0.6, h * 0.6, z - c * k * 0.4 - s * e * 0.6);
          P.push(x + s * k * 0.4 - c * e * 0.6, h * 0.6, z - c * k * 0.4 - s * e * 0.6, x + s * k * 0.4 + c * e * 0.6, h * 0.6, z - c * k * 0.4 + s * e * 0.6, x + s * k, h, z - c * k);
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
        const m = bagla(new T.MeshStandardMaterial({ roughness: 1, side: T.DoubleSide }), this.u, {
          ad: 'cim',
          tepe: CIM,
          parca: (q) => 'varying float vBoy;\n' + q.replace('#include <color_fragment>', '#include <color_fragment>\n #ifdef USE_INSTANCING_COLOR\n  diffuseColor.rgb*=mix(.45,1.15,smoothstep(0.,.3,vBoy));\n #endif'),
        });
        const n = f.length / 5;
        const oran = { hafif: 0.35, dengeli: 0.7, yuksek: 1 }[this.seviye];
        // Uzamsal öbekler: kamera arkasındaki çim çizilmez
        const ob = new Map<string, number[]>();
        for (let i = 0; i < n; i++) if ((i * 0.618) % 1 < oran) ((k) => (ob.get(k) ?? ob.set(k, []).get(k)!).push(i))(`${Math.floor(f[i * 5]! / 24)},${Math.floor(f[i * 5 + 2]! / 24)}`);
        const TON = ['#5f6a3a', '#7f7c4c', '#94865a', '#4f5d30'].map((c) => new T.Color(c));
        for (const L of ob.values()) {
          const im = new T.InstancedMesh(g, m, L.length);
          const q = new T.Matrix4();
          const c = new T.Color();
          L.forEach((i, k) => {
            const s = f[i * 5 + 3]!;
            q.makeRotationY((i * 2.4) % 6.28)
              .scale(new T.Vector3(s, s * (0.8 + ((i * 0.37) % 1) * 0.5), s))
              .setPosition(f[i * 5]!, f[i * 5 + 1]!, f[i * 5 + 2]!);
            im.setMatrixAt(k, q);
            im.setColorAt(k, c.copy(TON[Math.floor(f[i * 5 + 4]!) % 4]!).multiplyScalar(0.8 + 0.4 * ((i * 0.71) % 1)));
          });
          im.computeBoundingSphere();
          im.name = 'cim';
          this.ekleSabit(im);
          im.userData.golgeAtar = false;
          yield;
        }
        this.at.push(
          () => g.dispose(),
          () => m.dispose(),
        );
      }.call(this),
    );
  }

  /** Sahnenin kamera çekimindeki anı değişti. */
  anaGec(an: string) {
    if (this.an === an) return;
    this.an = an;
    this.anT = this.t;
    this.ozel?.an?.(an);
  }
  private tmp = new T.Vector3();
  private hareketliKare(dt: number) {
    for (const L of this.hareketli.values())
      for (const h of L) {
        const t = h.t;
        if (!h.kok.visible) continue;
        const o = h.kok;
        if (t.yol && t.hiz) {
          h.s += t.hiz * h.hizCarpan * dt;
          let s = h.s;
          let ters = false;
          if ((t.dongu ?? 'sar') === 'sar') s = ((s % h.toplam) + h.toplam) % h.toplam;
          else if (t.dongu === 'gitgel') {
            s %= 2 * h.toplam;
            if (s > h.toplam) {
              s = 2 * h.toplam - s;
              ters = true;
            }
          } else s = Math.min(s, h.toplam);
          let i = 1;
          while (i < h.boylar.length - 1 && h.boylar[i]! < s) i++;
          const a = t.yol[i - 1]!;
          const b = t.yol[i]!;
          const f = (s - h.boylar[i - 1]!) / (h.boylar[i]! - h.boylar[i - 1]! || 1);
          o.position.set(a[0] + (b[0] - a[0]) * f, a[2] + (b[2] - a[2]) * f, a[1] + (b[1] - a[1]) * f);
          const y = Math.atan2(b[0] - a[0], b[1] - a[1]) + (ters ? Math.PI : 0);
          const d = ((y - o.rotation.y + Math.PI * 5) % (Math.PI * 2)) - Math.PI;
          o.rotation.y += d * (dt ? Math.min(1, dt * 0.9) : 1);
        }
        if (t.yuz && this.deniz) {
          const L2 = (t.max[2] - t.min[2]) * 0.33 * t.s;
          const c = Math.cos(o.rotation.y);
          const s = Math.sin(o.rotation.y);
          const x = o.position.x;
          const z = o.position.z;
          const on = this.deniz.yuzey(x + s * L2, z + c * L2, this.t);
          const ar = this.deniz.yuzey(x - s * L2, z - c * L2, this.t);
          const or = this.deniz.yuzey(x, z, this.t);
          const taban = t.yol ? o.position.y : t.y;
          o.position.y = taban + ((on.y + ar.y + or.y) / 3 - this.deniz.y) * 0.7;
          o.rotation.x = -Math.atan2(on.y - ar.y, 2 * L2) * 0.75 * t.yuz;
          o.rotation.z = (or.nx * c - or.nz * s) * -0.55 * t.yuz + 0.012 * t.yuz * Math.sin(this.t * 0.8 + x);
        }
      }
  }
  /** Bir kare. `olcum`: kişi düzeyi uzaklık çarpanı. */
  kare(dt: number, kam: T.PerspectiveCamera, olcum: number) {
    this.t += dt;
    const u = this.u;
    u.uZaman.value = this.t;
    const ti = this.v.gok.titresim;
    u.uTitresim.value = ti ? 1 + ti * (Math.sin(this.t * 7.3) * 0.5 + Math.sin(this.t * 12.7 + 1) * 0.3 + Math.sin(this.t * 3.1 + 2) * 0.4) : 1;
    this.sarsinti *= Math.exp(-dt * 1.9);
    this.hareketliKare(dt);
    this.ozel?.kare?.(dt, this.t);
    this.kisi?.kare(dt, this.t, kam, olcum);
    this.hava?.kare(dt, this.t, kam);
    this.deniz?.kare(kam);
    const L = this.gunes;
    if (L.castShadow) {
      // Kişilerin gölgesi: kameranın önündeki alanı izler, doku noktasına oturtulur
      const R = Math.min(46, Math.max(15, kam.position.y * 0.55 + 12));
      const on = this.tmp.set(0, 0, -1).applyQuaternion(kam.quaternion);
      on.y = 0;
      on.normalize().multiplyScalar(R * 0.72);
      const c = L.shadow.camera;
      if (Math.abs(c.right - R) > 1.5) {
        c.left = c.bottom = -R;
        c.right = c.top = R;
        c.updateProjectionMatrix();
      }
      const a = (2 * R) / L.shadow.mapSize.x;
      const x = Math.round((kam.position.x + on.x) / a / 8) * a * 8;
      const z = Math.round((kam.position.z + on.z) / a / 8) * a * 8;
      const yy = this.yuru?.y(x, z) ?? (this.zeminH ? this.zeminY(x, z) : 0);
      L.target.position.set(x, yy, z);
      L.position.copy(L.target.position).addScaledVector(u.uGunesYon.value as T.Vector3, 80);
      L.target.updateMatrixWorld();
    }
  }
  birak() {
    this.biten = true;
    this.ozel?.birak?.();
    for (const f of this.at.reverse()) f();
    this.at = [];
    this.golgeRt?.depthTexture?.dispose();
    this.golgeRt?.dispose();
    this.kok.traverse((x) => {
      const m = x as T.InstancedMesh;
      if (m.isInstancedMesh) m.dispose();
    });
    this.gunes.shadow.map?.dispose();
    this.kok.clear();
    for (const g of this.glb) this.y.birakGlb(g);
    for (const d of this.doku) this.y.birakDoku(d);
    this.glb = [];
    this.doku = [];
  }
}
