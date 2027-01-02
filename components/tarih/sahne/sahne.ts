// Tek bir canlı sahne: verisini yükler, parça parça kurar, ısıtır ve her karede ilerletir.
import * as T from 'three';
import type { HareketliTanim, Ornekler, SahneVeri, V3 } from './tipler';
import { bagla, birimler, gokKubbe, golgeCiz, yansimaOrtami, type IsikBirimleri } from './isik';
import { Kalabalik, type KisiKaynak } from './kalabalik';
import { yeniInsan } from './parcali';
import { bitkiMalzeme, Koru } from './bitki';
import { Deniz, derinlikUret } from './deniz';
import { gurultuUret, Hava } from './hava';
import { alevIste, alevTuru, alevUret, type AlevTur } from './ates';
import { hacimGurultuUret } from './duman';
import { bulutSec, havaAyar } from './hava-ayar';
import { pufUret } from './puf';
import { bulutAyar, CanliGok } from './bulut';
import { YuruIzgara } from './yuru';
import { detayDoku, gurultu3Doku, gurultu3Uret, tepeCiz, tepeOku, setAgi, yerIsikCiz, yuzeyEk, yuzeySinifi } from './yuzey';
import { haritaBagla, kumeler, yerAyar, yerHaritasi, yerKatmanlari, zeminAgi, zeminEk, type YerBilgi, type YerHam, type YerHarita, type ZeminAg } from './zemin';
import { otKur, type Ot } from './cim';
import { kayaKur, type Kaya } from './kaya';
import { Hacim, ucusAlani } from './hacim';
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
let yerBilgi: Promise<YerBilgi> | null = null;
/** Bir karenin yer haritaları ve üstünde bitenler (zemin.ts kumeler) */
interface Yer {
  harita: YerHarita;
  /** Saçılım bitince bırakılan ham ızgara */
  ham: YerHam | null;
  tepe: T.WebGLRenderTarget | null;
  isik: T.WebGLRenderTarget | null;
  kaya: Kaya | null;
  ot: Ot | null;
}
const UZAKTA = new T.Vector4(1e9, 1e9, 1, 1);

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
export class SahneOrnek {
  kok = new T.Scene();
  u: IsikBirimleri = birimler();
  kisi: Kalabalik | null = null;
  deniz: Deniz | null = null;
  hava: Hava | null = null;
  yuru: YuruIzgara | null = null;
  private koru: Koru | null = null;
  hareketli = new Map<string, Hareketli[]>();
  gok: CanliGok | null = null;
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
  at: (() => void)[] = [];
  private glb: string[] = [];
  private doku: string[] = [];
  private ozel: import('./ozel').OzelSahne | null = null;
  private golgeRt: T.WebGLRenderTarget | null = null;
  private zeminH: ZeminAg | null = null;
  private ayar!: ReturnType<typeof yerAyar>;
  private yerler: Yer[] = [];
  private yer: Yer | null = null;

  constructor(
    public v: SahneVeri,
    private y: Yukleyici,
    readonly r: T.WebGLRenderer,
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
  /** Uçuşun çarpışma hacmi: ilk istenince, çizimi bekletmeden dilim dilim kurulur. */
  hacim: Hacim | null = null;
  private hacimAn = '';
  hacimKur(an: string) {
    const k = this.v.gez?.alanlar?.[an] ? an : '';
    if (this.hacim && this.hacimAn === k) return;
    this.hacimAn = k;
    const a = ucusAlani(this.v, an);
    const su = this.v.deniz?.y;
    let dip = su ?? (this.v.yuru ? this.v.yuru.taban + 300 : 0);
    if (this.zeminH) for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) dip = Math.min(dip, this.zeminY(a.x0 + ((a.x1 - a.x0) * i) / 12, a.z0 + ((a.z1 - a.z0) * j) / 12));
    if (su !== undefined) dip = Math.max(dip, su);
    // Kamera durakları deniz düzeyinden ölçülür: arazi yüksekteyse tavan onunla birlikte yükselir
    a.ust = Math.max(a.ust, dip + (this.v.gok.ic ? 5 : 24));
    const h = (this.hacim = new Hacim(a, dip - 2, !!this.v.gok.ic));
    // Sahne bırakılırsa iş düşer; beklenen bir durumdur
    this.is(h.isle(this.kok)).catch((e: unknown) => (e as Error)?.name === 'AbortError' || console.error('Uçuş alanı işlenemedi', e));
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
    // Kesilen indirme hatayı kalıcı kılmasın: sonraki sahne yeniden dener
    gokler ??= y.json<Record<string, GokBilgi>>('gok/gok.json').catch((e) => ((gokler = null), Promise.reject(e)));
    yerBilgi ??= y.json<YerBilgi>('doku/yer.json').catch((e) => ((yerBilgi = null), Promise.reject(e)));
    this.ayar = yerAyar(v);
    // Sahne inerken bırakılırsa gelen resim hemen silinir, kalan şeritler atlanır
    const resim = async (url: string, o: { tekrar?: boolean; mip?: boolean } = {}) => {
      const t = await y.resim(url, { ...o, srgb: true, iptal: () => this.biten });
      if (this.biten) t.dispose();
      else this.at.push(() => t.dispose());
      return t;
    };
    // Alev kareleri sahneyle birlikte inmeye başlar
    const havalar = havaAyar(v);
    const alevler = new Set<AlevTur>();
    for (const o of havalar) {
      const t = o.tur === 'ates' ? alevTuru(o.boy ?? 0.35) : null;
      if (t) alevler.add(t);
    }
    for (const t of alevler) alevIste(this.r, t);
    // İçeride ve hafif düzeyde gök fotoğraftır; dışarıda bulutsuz gök ayrı iner, bulutlar canlı çizilir
    const bulutT = bulutSec(v);
    const bulut = v.gok.ic || bulutT === false || this.seviye === 'hafif' ? null : bulutAyar(v.gok.hdr, bulutT);
    // ---- hepsi birlikte iner
    const [G, isikT, ortamT, gokT, yuruB, zeminB, cimB, sabit, acikB, bilgi, detay] = await Promise.all([
      gokler,
      resim(`/tarih/sahne/${id}/isik.webp`, { mip: true }),
      resim(`/tarih/sahne/${id}/ortam.webp`),
      resim(`/tarih/sahne/gok/${v.gok.hdr}.webp`, { tekrar: true, mip: true }),
      v.yuru ? y.ikili(`${id}/yuru.bin`) : null,
      v.zemin ? y.ikili(`${id}/zemin.bin`) : null,
      v.cim ? y.ikili(`${id}/cim.bin`) : null,
      v.sabit ? this.al(`${id}/s.glb`) : ([] as Parca[]),
      // Açık göğü ayrılmamış görüntü (sisli, gece) ya da inmeyen dosya sahneyi bozmaz: durağan kubbeye dönülür
      bulut ? y.ikili(`gok/${v.gok.hdr}-acik.bin`).catch(() => null) : null,
      yerBilgi,
      this.seviye === 'hafif' ? null : detayDoku(y),
      this.is(gurultu3Uret()),
    ]);
    if (this.biten) return;
    u.uGur.value = gurultu3Doku();
    u.uDetay.value = detay;
    u.uDisari.value = v.gok.ic ? 0 : 1;
    u.uIslak.value = this.ayar.islak;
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
        // Yansıma önce: süzgeci eşzamanlı derlenir, kuyruk doluyken beklemesi uzar
        const rt = yansimaOrtami(this.r, gokT, { ust: gk.ust, don: v.gok.don, siddet: Math.max(S, 0.02) });
        this.kok.environment = rt.texture;
        this.at.push(() => rt.dispose());
        yield;
        const gs = { don: v.gok.don, siddet: S, gunes: Math.max(v.gunes.guc, 0), gunesRenk };
        if (S > 0 && bulut && acikB) {
          yield* hacimGurultuUret(this.r);
          const g = (this.gok = new CanliGok(this.r, u, acikB, gs, bulut, this.seviye, { tex: gokT, ust: gk.ust }));
          this.at.push(() => g.birak());
          this.kok.add(g.ag);
          yield* g.hazirla(this.t);
          if (v.gunes.guc > 0 && g.ortu > 0) (u.uBulutG.value as T.Vector4).set(1 / 260, 0.34 * Math.min(1, g.ortu * 2), g.ruzgar.x, g.ruzgar.y);
        } else if (S > 0) this.kok.add(gokKubbe(gokT, { ust: gk.ust, ...gs, akar: !v.gok.ic && v.gok.hdr !== 'gece' }, u));
        yield;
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
      return bagla(m, u, yuzeyEk(m, { v, seviye: this.seviye }));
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
            let geo = p.geo;
            if (this.seviye !== 'hafif' && !p.mat.transparent && p.geo.getAttribute('position').count < 4000 && yuzeySinifi(p.mat) === 'toprak') {
              geo = setAgi(p.geo, p.matris);
              this.at.push(() => geo.dispose());
              yield;
            }
            const o = new T.Mesh(geo, mat);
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
    if (v.zemin && zeminB) await this.zeminKur(zeminB, isikT, bilgi);
    if (this.biten) return;
    if (this.zeminH || this.yuru)
      await this.is(
        function* (this: SahneOrnek) {
          for (const k of kumeler(v)) {
            const { ham, ...harita } = yield* yerHaritasi(v, k, this.zeminH, (x, z) => this.yuru?.y(x, z) ?? null, bilgi, this.ayar, this.seviye, cimB && new Float32Array(cimB));
            this.yerler.push({ harita, ham, tepe: null, isik: null, kaya: null, ot: null });
            this.at.push(() => (harita.yer.dispose(), harita.renk.dispose()));
          }
          this.yerBagla(this.yerler[0]!);
          const kat = v.zemin?.kat.map((k) => bilgi[this.ayar.kat?.[k] ?? k]?.renk).find(Boolean);
          if (kat) u.uTozRenk.value.setRGB(...kat).multiplyScalar(1.15);
        }.call(this),
      );
    // ---- eşya, ağaç, çim, kişiler
    const isler: Promise<unknown>[] = [];
    this.koru = new Koru(v, u, this.seviye, {
      ekle: (im) => this.ekleSabit(im),
      birakilan: (f) => this.at.push(f),
      al: (k) => this.al(k),
      is: (g) => this.is(g),
      zemin: this.zeminH ? (x, z) => this.zeminY(x, z) : null,
    });
    const koru = this.koru.kur(v.agac);
    const cogalt = (L: Ornekler[], agac: boolean) =>
      L.map(async (o) => {
        const P = await this.al(`esya/${o.k}.glb`);
        await this.is(
          function* (this: SahneOrnek) {
            for (const p of P) {
              // Sarmaşık, yaprak döküntüsü: köşesinde rüzgâr ağırlığı olan her model yaprak malzemesiyle
              const k = p.mat.clone();
              const m = p.geo.hasAttribute('_ruzgar') ? bitkiMalzeme(p, u, undefined, { ...v.bitki, gecirgen: (v.bitki?.gecirgen ?? 1) * 0.5 }) : bagla(k, u, agac ? { ad: 'agac', tepe: AGAC } : yuzeyEk(k, { v, seviye: this.seviye, esya: true }));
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
              if (agac) im.userData.tepe = false;
              yield;
            }
          }.call(this),
        );
      });
    isler.push(...cogalt(v.esya, false), ...cogalt(koru.kalan, true), ...koru.isler);
    for (const t of v.hareketli)
      isler.push(
        this.al(`esya/${t.k}.glb`).then((P) =>
          this.is(
            function* (this: SahneOrnek) {
              const h = new Hareketli(t);
              const yuzer = { uYuzer: { value: t.yuz ? 1 : 0 } };
              for (const p of P) {
                const kur = t.kurek;
                const k = p.mat.clone();
                const m = bagla(
                  k,
                  u,
                  kur ? { ad: 'kurek', tepe: KUREK, birim: { ...yuzer, uKur: { value: new T.Vector4(kur.en, kur.sn ?? 2.6, ((kur.aci ?? 24) * Math.PI) / 180, kur.kalk ?? 0.16) }, uKurG: h.kurekGuc, uKurF: { value: (t.x * 0.7 + t.z * 0.3) % 6.28 } } } : { ...yuzeyEk(k, { v, seviye: this.seviye, yerel: true, esya: true }), birim: yuzer },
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
    // kişiler
    const kay = new Map<string, KisiKaynak>();
    const yeni = await yeniInsan(y, v.id);
    // Tribünlü sahnede kameranın yanındaki dilimlere gerçek insanlar oturur (ozel/tribunKisi.ts)
    if (yeni && v.esya.some((e) => e.k.includes('taraftar-'))) yeni.konukPay = { hafif: 0, dengeli: 450, yuksek: 800 }[this.seviye];
    if (yeni) isler.push(yeni.yukle(y, (f) => this.al(f), v.kalabalik));
    isler.push(
      Promise.all(
        v.kisi.filter((k) => !yeni || yeni.eskiGerek(v.kalabalik, k)).map(async (k) => {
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
      yeni?.hazirlan(v.aksesuar, aks, this.seviye);
      const kb = new Kalabalik(v, kay, u, this.yuru, aks, A.kisi, yeni);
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
        if (havalar.length) {
          yield* gurultuUret();
          yield* hacimGurultuUret(this.r);
          for (const t of alevler) yield* alevUret(this.r, t);
          if (havalar.some((o) => o.tur === 'duman' && (o.cizim === 'kart' || this.seviye === 'hafif'))) yield* pufUret(this.r);
        }
        const h = new Hava(u, { renk: gunesRenk, guc: v.gunes.guc }, ort, A.hava, { r: this.r, ic: v.gok.ic, seviye: this.seviye, zemin: this.yuru || this.zeminH ? (x, z) => this.yuru?.y(x, z) ?? (this.zeminH ? this.zeminY(x, z) : 0) : null, su: v.deniz ? (v.deniz.y ?? 0) : null });
        for (const o of havalar) {
          h.ekle(o);
          yield;
        }
        this.hava = h;
        this.kok.add(h.kok);
        this.at.push(() => h.birak());
        if (v.deniz) {
          const dk = this.zeminH ? yield* derinlikUret(v.deniz.y ?? 0, v.odak, v.yaricap * 1.6, (x, z) => this.zeminY(x, z)) : null;
          const d = new Deniz(v.deniz, u, { tex: gokT, ust: gk.ust, don: v.gok.don, siddet: S }, { renk: gunesRenk, guc: v.gunes.guc }, dk, this.seviye);
          this.deniz = d;
          this.kok.add(d.ag);
          for (const L of this.hareketli.values()) for (const h of L) if (h.t.yuz) d.gemiEkle(h);
          if (v.gok.ic) d.kandilKoy(v.hava.flatMap((o) => (o.tur === 'ates' ? (o.yerler ?? [o.yer!]).map((q): [number, number, number, number] => [q[0], q[1], q[2], o.boy ?? 0.35]) : [])));
          this.kok.onBeforeRender = (r) => d.hazirla(r);
          this.at.push(
            () => d.birak(),
            () => dk?.tex.dispose(),
          );
        }
      }.call(this),
    );
    // ---- çatıların ve yere düşen ışığın haritası, kaya, ot, çiçek, çakıl
    const disari = !v.gok.ic && this.yerler.length > 0;
    const kayalar = disari && this.zeminH && this.seviye !== 'hafif' && this.ayar.tas > 0 ? await this.al('esya/kaya.glb') : null;
    if (this.biten) return;
    for (const q of disari ? this.yerler : []) {
      const { harita: h } = q;
      await this.is(
        function* (this: SahneOrnek) {
          q.tepe = tepeCiz(this.r, this.kok, { ...h, boy: { hafif: 512, dengeli: 1024, yuksek: h.yari > 75 ? 2048 : 1024 }[this.seviye] }, h.taban);
          yield;
          if (this.zeminH) q.isik = yerIsikCiz(this.r, this.kok, { ...h, boy: this.seviye === 'hafif' ? 256 : 512 }, isikT, Math.PI * v.isik.olcek);
        }.call(this),
      );
      if (this.biten) return;
      if (!this.zeminH) continue;
      const tepe = await tepeOku(this.r, q.tepe!, h.taban);
      if (this.biten) return;
      await this.is(
        function* (this: SahneOrnek) {
          if (kayalar) q.kaya = yield* kayaKur(u, v, h, q.ham!, tepe, kayalar, (x, z) => this.yuru?.y(x, z) != null, this.seviye, this.ayar.tas);
          if (q.kaya) this.kok.add(q.kaya.ag);
          // Sahnenin kendi üçgeni çoksa yakın ot seyrelir: toplam yük 1,2 milyonu aşmasın
          const seyrek = Math.min(1, Math.max(0.45, 1 - (this.ucgen() - 9e5) / 7e5));
          q.ot = yield* otKur(u, h, q.ham!, tepe, this.ayar, this.seviye, seyrek, (f) => this.at.push(f));
          for (const o of q.ot.aglar) this.kok.add(o);
          q.ham = null;
        }.call(this),
      );
    }
    if (this.yerler.length) this.yerBagla(this.yerler[0]!);
    // ---- güneşin sabit gölgesi
    if (v.gunes.guc > 0)
      await this.is(
        function* (this: SahneOrnek) {
          const m = new T.Vector3(v.odak[0], this.zeminH ? this.zeminY(v.odak[0], v.odak[1]) : 0, v.odak[1]);
          yield* golgeCiz(this.r, this.kok, u, { yon, merkez: m, yari: v.yaricap * 1.35, boy: A.golge }, (rt) => (this.golgeRt = rt));
        }.call(this),
      );
    const O = OZEL[v.ozel ?? v.id]; // modülü sonradan yazılan sahnenin dosyasında `ozel` alanı yoktur
    if (O) {
      const mod = await O();
      if (this.biten) return;
      // Sahnenin kendi kurulumu da kuyrukta: üreteç döndüren dilim dilim, ötekiler kendi karesinde çalışır
      await this.is(
        function* (this: SahneOrnek) {
          if (mod.hazir) yield* mod.hazir(this.r);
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
    o.userData.tepe = true;
    o.updateMatrixWorld(true);
    o.matrixAutoUpdate = false;
    this.kok.add(o);
  }
  /** Duran ağların üçgeni: otun payı buna göre belirlenir */
  private ucgen() {
    let n = 0;
    for (const o of this.kok.children) {
      const m = o as T.InstancedMesh;
      if (!m.isMesh || m.userData.golgeAtar === undefined || (m as unknown as T.BatchedMesh).isBatchedMesh) continue;
      n += ((m.geometry.index?.count ?? m.geometry.getAttribute('position').count) / 3) * (m.isInstancedMesh ? m.count : 1);
    }
    return n;
  }
  /** Yerin haritalarını bütün malzemelere bağlar; öbür karelerin otu ve kayası çizilmez. */
  private yerBagla(q: Yer) {
    this.yer = q;
    haritaBagla(this.u, q.harita);
    this.u.uTepe.value = q.tepe?.texture ?? null;
    this.u.uTepeAlan.value.copy(q.tepe ? q.harita.alan : UZAKTA);
    this.u.uYerIsik.value = q.isik?.texture ?? null;
    for (const o of this.yerler) {
      if (o.kaya) o.kaya.ag.visible = o === q;
      if (o.ot && o !== q) o.ot.gorunur = false;
    }
  }
  /** Kamera başka karenin içine geçtiyse haritalar değişir; iki karenin dışında son kare kalır. */
  private yerSec(x: number, z: number) {
    if (this.yerler.length < 2) return;
    const ic = (q: Yer) => Math.max(Math.abs(x - q.harita.x), Math.abs(z - q.harita.z)) / q.harita.yari;
    if (ic(this.yer!) < 0.95) return;
    const en = this.yerler.reduce((a, b) => (ic(b) < ic(a) ? b : a));
    if (en !== this.yer) this.yerBagla(en);
  }
  private async zeminKur(b: ArrayBuffer, isikT: T.Texture, bilgi: YerBilgi) {
    const { v, y, u } = this;
    const z = v.zemin!;
    const nx = z.x.length;
    const nz = z.z.length;
    const q = new Uint16Array(b, 0, nx * nz);
    const H = new Float32Array(nx * nz);
    for (let i = 0; i < H.length; i++) H[i] = z.alt + (q[i]! / 65535) * (z.ust - z.alt);
    this.zeminH = { x: Float32Array.from(z.x), z: Float32Array.from(z.z), h: H, w: new Uint8Array(b, nx * nz * 2) };
    const kat = yerKatmanlari(v, this.ayar, this.seviye).map((k) => (bilgi[k] ? k : 'toprak'));
    const [r, n] = await Promise.all([y.dokuDizisi(kat.map((k) => `yer-${k}-r`)), this.seviye === 'hafif' ? null : y.dokuDizisi(kat.map((k) => `yer-${k}-n`), 'normal')]);
    this.at.push(() => (r.dispose(), n?.dispose()));
    if (this.biten) return;
    const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0 });
    m.lightMap = isikT;
    m.lightMapIntensity = Math.PI * v.isik.olcek;
    bagla(m, u, zeminEk(v, { r, n }, bilgi, this.ayar, this.seviye));
    this.at.push(() => m.dispose());
    await this.is(
      zeminAgi(this.zeminH, z.uv, m, (o, g) => {
        this.ekleSabit(o);
        o.userData.tepe = false;
        this.at.push(() => g.dispose());
      }),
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
  /** Kameranın izleyebileceği araç (`Plan.izle`). */
  izlenen(ad: string) {
    return this.ozel?.izlenen?.(ad) ?? null;
  }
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
    this.koru?.kare(kam);
    this.deniz?.kare(kam);
    this.gok?.kare(this.t);
    this.yerSec(kam.position.x, kam.position.z);
    this.yer?.kaya?.kare(kam.position);
    this.yer?.ot?.kare(kam);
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
    this.hacim = null;
    this.ozel?.birak?.();
    for (const f of this.at.reverse()) f();
    this.at = [];
    this.golgeRt?.depthTexture?.dispose();
    this.golgeRt?.dispose();
    for (const q of this.yerler) {
      q.tepe?.dispose();
      q.isik?.dispose();
      q.kaya?.ag.dispose();
      q.kaya?.mat.dispose();
    }
    this.yerler = [];
    this.yer = null;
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
