// Zaman şehri sahnesi (Faz 7, K-68): bütün dönemlerin evleri, surları ve simge yapıları bir kez kurulur; yıl
// değişince yalnız sayılar değişir (her örnekli ağın `count`'u, görünürlükler, birkaç uniform). Evlerin yükselmesi ve
// çökmesi gölgelendiricide: her evin yapım ve yıkım yılı örnek niteliği, yıl tek uniform. Kıyı parçaları (dolgular,
// limanlar) arazi köşelerinde yıla göre suya iner ya da karaya çıkar. Yangın yılında bant kızıl parlar, ışık kızarır.
// Yıl değişimi CPU'da ölçülür (kabul: ≤ 2 ms/kare).
import * as T from 'three/webgpu';
import { EdgesGeometry } from 'three';
import { attribute, clamp, cos, float, int, max, mix, mx_noise_float, normalWorld, positionLocal, positionWorld, select, sin, smoothstep, step, texture, uniform, uniformArray, varying, vec3, vertexColor } from 'three/tsl';
import { WORLD_W, toXZ } from '@/lib/tarih3d/geo';
import { renkle, INST_STRIDE } from '@/lib/tarih3d/uret';
import { konutGeo } from '@/lib/tarih3d/konutKit';
import * as K from '@/lib/tarih3d/kit';
import { KONUT_STILLERI, catiBoyu, duvarBoyu, nominal, type KonutTuru } from '@/lib/tarih3d/konut';
import { KiyiMaske, type GeoArrays, type ZamanCikti, type ZamanYapi } from '@/lib/tarih3d/zamanUret';
import { YAKIN_ONBELLEK, yakinAdayMi, yakinSec } from '@/lib/tarih3d/yakinPlan';
import { COKME, SONSUZ, YUKSELME, ZAMAN_SAHNE, ayaktaSayisi, sayiAt, yanginGucu, yikimSirasi } from '@/lib/tarih3d/zaman';
import type { KiyiParcasi } from '@/lib/tarih3d/katmanlar';
import { yuzdelik, SEVIYELER } from './kalite';
import { GOLD, arraysToGeometry, instanced, terrainGeometry, type Motor } from './motor';
import { Canlilik, type CanlilikBilgi } from './canlilik';
import { pencereIsigi, pencereIsigiDunya } from './gokKubbe';
import { bugunYukle, yakinKurucu, type BugunYuklenen, type YakinKurucu, type ZamanYuklenen } from './yukle';
import { BUGUN_GECIS, BUGUN_SURE, ZEMIN_ADIM, izgaraBolgesi } from '@/lib/tarih3d/bugun';
import type { OzelKurulum } from './motor';
import { renkVec } from './motor';
import { araziKanit, hayaletKanit, kanitla, konturKanit } from './kanitBoya';
import { kanitNo, kartDuzeyi } from '@/lib/tarih3d/kanitKatmani';
import { yapiHalKarti, zamanKarti } from '@/lib/tarih3d/zamanOlay';
import { surKarti } from '@/lib/tarih3d/zaman';
import { bugunKarti } from '@/lib/tarih3d/bugun';

const WALNUT = 0x4a3020;
/** Dolgunun rengi (renk dokusu 1453'ün denizini taşır; dolgu karaya çıkınca toprak rengine döner). */
const DOLGU = new T.Color(0xb9a582);
const ATES = new T.Color(1, 0.36, 0.08);
/** Kıyı parçası karaya bu kadar yılda çıkar (dolgu birkaç yılda yapılır). */
const KARA_SURESI = 8;
/** Sur yükselme süresi (yıl). */
const SUR_SURESI = 8;

const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => x * x * (3 - 2 * x);

/** Kıyı parçasının yıldaki kara oranı: 0 su, 1 kara (parcaSuMu ile aynı yıl; son 8 yılda yumuşak). */
export function karaOrani(p: Pick<KiyiParcasi, 'karaYili'>, yil: number): number {
  const k = p.karaYili ?? 1900;
  return smooth(sat((yil - (k - KARA_SURESI)) / KARA_SURESI));
}

/** Yapı hâlinin yıldaki dikey ölçeği ve görünürlüğü (ilk hâl yükselir, son hâl çöker, aradakiler yer değiştirir). */
export function halOlcegi(h: { from: number; to: number; ilk: boolean; son: boolean }, yil: number): number {
  if (yil < h.from) return 0;
  let s = 1;
  if (h.ilk) s *= smooth(sat((yil - h.from) / YUKSELME));
  if (h.son && h.to < SONSUZ) {
    if (yil >= h.to + COKME) return 0;
    s *= 1 - sat((yil - h.to) / COKME);
  } else if (yil >= h.to + 1) return 0;
  return Math.max(s, yil >= h.from ? 0.02 : 0);
}

/** Surun yıldaki yüksekliği (0–1). */
export function surOrani(s: { from: number; to: number }, yil: number): number {
  if (yil < s.from) return 0;
  const r = smooth(sat((yil - s.from) / SUR_SURESI));
  if (s.to >= SONSUZ) return r;
  return r * (1 - sat((yil - s.to) / COKME));
}

function geoOf(a: GeoArrays): T.BufferGeometry {
  const g = arraysToGeometry(a);
  if (a.index) g.setIndex(new T.BufferAttribute(a.index, 1));
  return g;
}

/** Hâl kütlesinin kenarları (kontur), yerel eksenlerde. */
function kenarDizi(a: GeoArrays): GeoArrays {
  const g = geoOf(a);
  const e = new EdgesGeometry(g, 28);
  const position = (e.getAttribute('position') as T.BufferAttribute).array as Float32Array;
  g.dispose();
  e.dispose();
  const n = position.length;
  return { position, normal: new Float32Array(n), color: new Float32Array(n).fill(1), index: null };
}

/**
 * Parçaları tek geometride birleştirir (dizinsiz): `yer` verilirse parça yerine döndürülüp taşınır. Her parçanın ilk
 * köşesinin sırası `araliklar`da (seçimde hangi parça olduğunu bulmak için).
 */
function birlesik(parcalar: { geo: GeoArrays; yer?: { x: number; y: number; z: number; ry: number }; ek?: Record<string, readonly [Float32Array, number]> }[]): {
  geo: T.BufferGeometry;
  araliklar: number[];
} {
  const acik = parcalar.map((p) => {
    if (!p.geo.index) return p.geo;
    const ix = p.geo.index;
    const o = { position: new Float32Array(ix.length * 3), normal: new Float32Array(ix.length * 3), color: new Float32Array(ix.length * 3), index: null };
    for (let i = 0; i < ix.length; i++)
      for (let c = 0; c < 3; c++) {
        o.position[i * 3 + c] = p.geo.position[ix[i] * 3 + c];
        o.normal[i * 3 + c] = p.geo.normal[ix[i] * 3 + c];
        o.color[i * 3 + c] = p.geo.color[ix[i] * 3 + c];
      }
    return o;
  });
  const toplam = acik.reduce((a, g) => a + g.position.length / 3, 0);
  const position = new Float32Array(toplam * 3);
  const normal = new Float32Array(toplam * 3);
  const color = new Float32Array(toplam * 3);
  const ekler = new Map<string, { dizi: Float32Array; boy: number }>();
  const araliklar: number[] = [];
  let k = 0;
  parcalar.forEach((p, pi) => {
    const g = acik[pi];
    const n = g.position.length / 3;
    araliklar.push(k);
    const yer = p.yer;
    const cs = yer ? Math.cos(yer.ry) : 1;
    const sn = yer ? Math.sin(yer.ry) : 0;
    for (let i = 0; i < n; i++) {
      const x = g.position[i * 3];
      const y = g.position[i * 3 + 1];
      const zz = g.position[i * 3 + 2];
      const nx = g.normal[i * 3];
      const nz = g.normal[i * 3 + 2];
      // y ekseni çevresinde ry: x' = x cos + z sin, z' = −x sin + z cos (three Object3D.rotation.y ile aynı)
      position[(k + i) * 3] = (yer ? yer.x : 0) + x * cs + zz * sn;
      position[(k + i) * 3 + 1] = (yer ? yer.y : 0) + y;
      position[(k + i) * 3 + 2] = (yer ? yer.z : 0) - x * sn + zz * cs;
      normal[(k + i) * 3] = nx * cs + nz * sn;
      normal[(k + i) * 3 + 1] = g.normal[i * 3 + 1];
      normal[(k + i) * 3 + 2] = -nx * sn + nz * cs;
    }
    color.set(g.color, k * 3);
    for (const [ad, [d, boy]] of Object.entries(p.ek ?? {})) {
      let e = ekler.get(ad);
      if (!e) ekler.set(ad, (e = { dizi: new Float32Array(toplam * boy), boy }));
      e.dizi.set(d, k * boy);
    }
    k += n;
  });
  araliklar.push(k);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(position, 3));
  geo.setAttribute('normal', new T.BufferAttribute(normal, 3));
  geo.setAttribute('color', new T.BufferAttribute(color, 3));
  for (const [ad, e] of ekler) geo.setAttribute(ad, new T.BufferAttribute(e.dizi, e.boy));
  geo.computeBoundingSphere();
  return { geo, araliklar };
}

/** Parça başına iki değer (ör. yapım ve yıkım yılı), parçanın bütün köşelerine. */
function yilNiteligi(degerler: readonly (readonly [number, number])[], araliklar: number[]): T.BufferAttribute {
  return sabitNitelik(degerler, araliklar, 2);
}

function sabitNitelik(degerler: readonly (readonly number[])[], araliklar: number[], boy: number): T.BufferAttribute {
  const n = araliklar[araliklar.length - 1];
  const d = new Float32Array(n * boy);
  degerler.forEach((v, pi) => {
    for (let i = araliklar[pi]; i < araliklar[pi + 1]; i++) for (let c = 0; c < boy; c++) d[i * boy + c] = v[c];
  });
  return new T.BufferAttribute(d, boy);
}

/** Köşe sırasından parçanın sırası (ikili arama). */
function parcaBul(araliklar: number[], kose: number): number {
  if (kose < 0) return -1;
  let lo = 0;
  let hi = araliklar.length - 2;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    if (araliklar[m] <= kose) lo = m;
    else hi = m - 1;
  }
  return lo;
}

/** Bir sıradaki örnekli ağ; `yillar` aynı sırada [yapım, yıkım]. */
/** `zyil`: yapım, yıkım yılı ve bugünkü katmanın kapsaması (0/1, Faz 13); `sira`: yapım sırasından bu sıraya. */
type EvSirasi = { mesh: T.InstancedMesh; yillar: Float32Array; zyil: T.InstancedBufferAttribute; sira: Uint32Array | null };
/**
 * Bir ev grubu iki sırada: `yapim` (yapım yılı artan, `froms`) ve `yikim` (yıkım yılı azalan, `yikimlar`, Faz 8).
 * `etkin` o yıl çizilen sıra (yoksa grup görünmez).
 */
type EvAgi = {
  yapim: EvSirasi;
  yikim: EvSirasi;
  froms: Float32Array;
  yikimlar: Float32Array;
  ilk: number;
  etkin: EvSirasi | null;
  /** Yapım sırasındaki örnek dizisi ve yıllar (canlılık: yakındaki ayakta evler). */
  dizi: Float32Array;
  yillar: Float32Array;
  /** Bugünkü katmanın yüklenen bölgesinde mi (yapım sırasıyla; katman inince çöker, yayası ve dumanı olmaz). */
  kap: Uint8Array;
  /** Grubun bütün evleri kapsamda: katman tamamlanınca ağ gizlenir. */
  tumKapsamda: boolean;
  /** Stilin örnek ölçüsü: cephe, derinlik, çatı tepesi (m). */
  w0: number;
  d0: number;
  h0: number;
};

export type ZamanOlcum = { n: number; p50: number; p95: number; max: number };

/** Bugünkü şehir katmanının durumu (ölçüm paneli ve testler). */
export type BugunBilgi = { durum: 'yok' | 'iniyor' | 'hazir' | 'kapali'; bina: number; ucgen: number; bayt: number; ms: number; worker: boolean };

/** Katman bu yıldan sonra istenirse önceden indirilir (geçişe varmadan hazır olsun). */
const BUGUN_ONCEDEN = BUGUN_GECIS - 70;

export class ZamanSahne {
  private yilU = uniform(1453);
  private kara: { array: number[] };
  private parcalar: KiyiParcasi[];
  private fMerkez = uniform(new T.Vector2());
  private fEksen = uniform(new T.Vector2(1, 1));
  private fAci = uniform(0);
  private fGuc = uniform(0);
  /** Yangın beneklerinin titremesi (yangın yılında kare kare). */
  private fTitre = uniform(0);
  private titreSil: (() => void) | null = null;
  private evler: EvAgi[] = [];
  private izler: { obj: T.Object3D; from: number; to: number }[] = [];
  private sureler: number[] = [];
  private yil = NaN;
  private golgeSon = 0;
  private golgeZaman: ReturnType<typeof setTimeout> | null = null;
  private animSil: (() => void) | null = null;
  private olu = false;
  private canli: Canlilik | null = null;
  /** Bugünkü şehir (Faz 13): katmanın yükselişi (0–1) ve temsilî evlerin çöküşü. */
  private bugunT = uniform(0);
  private evGit = uniform(0);
  private bugunAglar: T.Mesh[] = [];
  private bugunDurum: BugunBilgi = { durum: 'yok', bina: 0, ucgen: 0, bayt: 0, ms: 0, worker: false };
  private kurulum: OzelKurulum | null = null;
  /**
   * Yakın plan (Faz 18, K-79; yalnız Yüksek): adaylar birleşik katı ağdaki parçalardır (yuva = dizideki sıra + 1,
   * `zyakin` niteliği). Yuvanın `yakinGizli` değeri 1 olunca uzak hâl gölgelendiricide büzülür, yakın plan ağı görünür.
   */
  private yakinlar: { parca: ZamanYapi; kanit: number }[] = [];
  private yakinGizli: { array: number[] } | null = null;
  private yakinAg = new Map<number, { mesh: T.Mesh; dolu: boolean; ucgen: number }>();
  private yakinBekleyen = new Set<number>();
  private yakinIstenen = new Set<number>();
  /** Kurulamayan yakın planlar (hata ya da boş sonuç): bu sahnede bir daha istenmez, uzak kütle kalır. */
  private yakinBasarisiz = new Set<number>();
  private yakinAcik = new Set<number>();
  /** Son gösterilenler sonda (bellekten bırakma sırası). */
  private yakinSira: number[] = [];
  private yakinMat: T.MeshLambertNodeMaterial | null = null;
  private yakinBos: T.BufferGeometry | null = null;
  private yakinGolge = false;
  private yakinKur: YakinKurucu | null = null;
  private yakinSil: (() => void) | null = null;
  /** Katman hazır olunca ya da kapanınca (sayfa ölçüm panelini tazeler). */
  onBugun: ((b: BugunBilgi) => void) | null = null;
  /** Evlerin toplamı ve şimdi sahnede olanlar (ölçüm paneli). */
  readonly toplamEv: number;

  private constructor(
    private motor: Motor,
    private data: ZamanYuklenen,
    private azalt: boolean,
  ) {
    this.parcalar = data.kiyilar.parcalar;
    this.kara = uniformArray(this.parcalar.map(() => 0), 'float') as unknown as { array: number[] };
    this.toplamEv = data.zaman.evler.reduce((a, g) => a + g.yillar.length / 2, 0);
  }

  /** Sahneyi motorda kur; ilk yıl çizilmeden önce bütün gölgelendiriciler derlenir. */
  static async kur(motor: Motor, data: ZamanYuklenen, yil: number, azalt = false): Promise<ZamanSahne> {
    const z = new ZamanSahne(motor, data, azalt);
    await motor.kurOzel(ZAMAN_SAHNE, data.hf, (k) => z.icerik(k, data));
    z.setYil(yil);
    if (z.yakinlar.length) z.yakinSil = motor.ekleAnim(() => z.yakinGuncelle());
    return z;
  }

  // ------------------------------------------------------------ kurulum

  private icerik(k: Parameters<Parameters<Motor['kurOzel']>[2]>[0], data: ZamanYuklenen) {
    const { root, birak, sec, secFn, seviye } = k;
    this.kurulum = k;
    const spec = SEVIYELER[seviye];
    const golge = !!spec.shadow;
    const z = data.zaman;
    const yilU = this.yilU;

    // yangın parıltısı: bandın elipsi (zaman.ts bantta ile aynı formül), kenara doğru söner; kor gibi benekli
    const dx = positionWorld.x.sub(this.fMerkez.x);
    const dz = positionWorld.z.sub(this.fMerkez.y);
    const u = dx.mul(cos(this.fAci)).sub(dz.mul(sin(this.fAci))).div(this.fEksen.x);
    const v = dx.mul(sin(this.fAci)).add(dz.mul(cos(this.fAci))).div(this.fEksen.y);
    const bant = float(1).sub(smoothstep(0.55, 1, u.mul(u).add(v.mul(v))));
    const benek = clamp(mx_noise_float(vec3(positionWorld.x.div(70), positionWorld.z.div(70), this.fTitre)).mul(0.9).add(0.45), 0, 1);
    const atesRenk = vec3(ATES.r, ATES.g, ATES.b);
    const atesArazi = atesRenk.mul(this.fGuc.mul(bant).mul(benek).mul(0.32));
    const atesEv = atesRenk.mul(this.fGuc.mul(bant).mul(benek).mul(0.95));

    // --- arazi: kıyı parçalarının köşeleri yıla göre iner/çıkar
    const maske = new KiyiMaske(this.parcalar);
    const { land, skirt } = terrainGeometry(data.hf, spec.stride, (x, zz) => maske.parca(x, zz) >= 0);
    const pos = land.getAttribute('position') as T.BufferAttribute;
    const parca = new Float32Array(pos.count);
    // köşe aralığının yarısı: köşenin dört yanındaki hücre merkezleri (tut ile aynı noktalar)
    const yarim = (WORLD_W / Math.max(1, data.hf.w - 1)) * spec.stride * 0.5;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const zz = pos.getZ(i);
      let p = maske.parca(x, zz);
      // parçanın dışında ama deniz dibinde kalan kenar köşesi de parçayla çıkar (yoksa dolgunun kenarı sarkar)
      if (p < 0 && pos.getY(i) < 0.8)
        for (const [ox, oz] of [
          [-yarim, -yarim],
          [yarim, -yarim],
          [-yarim, yarim],
          [yarim, yarim],
        ] as const) {
          p = maske.parca(x + ox, zz + oz);
          if (p >= 0) break;
        }
      parca[i] = p;
    }
    land.setAttribute('parca', new T.BufferAttribute(parca, 1));
    const tex = new T.Texture(data.renk);
    tex.colorSpace = T.SRGBColorSpace;
    tex.flipY = false;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    const pa = attribute('parca', 'float');
    const y0 = positionLocal.y;
    const karaK = (this.kara as unknown as { element: (i: unknown) => ReturnType<typeof float> }).element(int(max(pa, 0)));
    const icinde = pa.greaterThanEqual(0);
    const karaY = select(y0.greaterThan(0.8), y0, float(1.5));
    const landMat = new T.MeshLambertNodeMaterial();
    landMat.positionNode = vec3(positionLocal.x, select(icinde, mix(float(-6), karaY, karaK), y0), positionLocal.z);
    const dolgu = varying(select(icinde.and(y0.lessThanEqual(0.8)), karaK, float(0)));
    landMat.colorNode = araziKanit(mix(texture(tex).rgb, vec3(DOLGU.r, DOLGU.g, DOLGU.b), dolgu.mul(0.85)), this.motor.kanit);
    landMat.emissiveNode = atesArazi;
    const landMesh = new T.Mesh(land, landMat);
    landMesh.receiveShadow = golge;
    landMesh.castShadow = golge;
    const skirtMat = new T.MeshLambertNodeMaterial({ color: WALNUT, side: T.DoubleSide });
    root.add(landMesh, new T.Mesh(skirt, skirtMat));
    birak(tex, land, skirt, landMat, skirtMat);
    sec(landMesh, '');

    // --- evler: kuşak ve stil başına bir örnekli ağ; temel geometri stil başına bir kez (nitelikler paylaşılır)
    const zy = attribute('zyil', 'vec3');
    const zm = attribute('zmerkez', 'vec3');
    const r = smoothstep(0, 1, clamp(yilU.sub(zy.x).div(YUKSELME), 0, 1));
    const c = clamp(yilU.sub(zy.y).div(COKME), 0, 1);
    // bugünkü şehir inince (Faz 13) temsilî evler birlikte çöker: `evGit` 0 → 1
    // (yalnız katmanın yüklendiği bölgelerdeki evler: `zyil.z` = 1)
    const gitK = this.evGit.mul(zy.z);
    const sy = r.mul(float(1).sub(c)).mul(float(1).sub(gitK));
    // yapılmamış ev (r = 0) taban izi bırakmaz: örnekler yıkım sırasında, ayakta olanlarla birlikte çizilebilir
    const sxz = select(c.lessThan(1).and(r.greaterThan(0)).and(gitK.lessThan(1)), float(1).sub(c.mul(0.3)), float(0));
    const evMat = new T.MeshLambertNodeMaterial();
    evMat.positionNode = vec3(zm.x.add(positionLocal.x.sub(zm.x).mul(sxz)), zm.y.add(positionLocal.y.sub(zm.y).mul(sy)), zm.z.add(positionLocal.z.sub(zm.z).mul(sxz)));
    // çökerken kararır (kül), yangın bandında kor gibi parlar
    const kul = float(1).sub(clamp(c.mul(1.6), 0, 1).mul(0.72));
    // gece pencereleri (Faz 10): yalnız ayakta olan evde (çökünce söner)
    evMat.emissiveNode = atesEv.add(pencereIsigi(this.motor.gece).mul(float(1).sub(c)));
    // kanıt katmanı (Faz 14): evin kartının (yerleşim evresi, yangın) düzeyi örnek başına
    kanitla(evMat, attribute('zkanit', 'float'), vertexColor().rgb.mul(kul), this.motor.kanit);
    birak(evMat);
    const bazlar = new Map<KonutTuru, T.BufferGeometry>();
    for (const g of z.evler) {
      let baz = bazlar.get(g.tur);
      if (!baz) {
        baz = renkle(K.ayrintiyla('uzak', () => konutGeo(g.tur)), 'alci');
        bazlar.set(g.tur, baz);
        birak(baz);
      }
      // Grubun evleri iki sırada iki örnekli ağda: yapım sırası (Faz 7) ve yıkım sırası. Her yıl `count`'u küçük olan
      // çizilir: biri henüz yapılmamışları, öteki çoktan çökmüşleri dizinin sonunda bırakır. Çizim çağrısı artmaz.
      const n = g.yillar.length / 2;
      const { kartlar } = g;
      const kartDuzey = kartlar.map((id) => kanitNo(kartDuzeyi(zamanKarti(id, g.ilk))));
      const agKur = (sira: Uint32Array | null): EvSirasi => {
        const geo = new T.BufferGeometry();
        for (const [ad, at] of Object.entries(baz.attributes)) geo.setAttribute(ad, at);
        if (baz.index) geo.setIndex(baz.index);
        const dizi = sira ? new Float32Array(g.dizi.length) : g.dizi;
        const yillar = sira ? new Float32Array(n * 2) : g.yillar;
        const kart = sira ? new Uint8Array(n) : g.kart;
        const merkez = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          const j = sira ? sira[i] : i;
          if (sira) {
            dizi.set(g.dizi.subarray(j * INST_STRIDE, (j + 1) * INST_STRIDE), i * INST_STRIDE);
            yillar[i * 2] = g.yillar[j * 2];
            yillar[i * 2 + 1] = g.yillar[j * 2 + 1];
            kart[i] = g.kart[j];
          }
          merkez[i * 3] = g.dizi[j * INST_STRIDE];
          merkez[i * 3 + 1] = g.dizi[j * INST_STRIDE + 1];
          merkez[i * 3 + 2] = g.dizi[j * INST_STRIDE + 2];
        }
        const zy3 = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          zy3[i * 3] = yillar[i * 2];
          zy3[i * 3 + 1] = yillar[i * 2 + 1];
        }
        const zyil = new T.InstancedBufferAttribute(zy3, 3);
        geo.setAttribute('zyil', zyil);
        geo.setAttribute('zmerkez', new T.InstancedBufferAttribute(merkez, 3));
        const zk = new Float32Array(n);
        for (let i = 0; i < n; i++) zk[i] = kartDuzey[kart[i]] ?? 4;
        geo.setAttribute('zkanit', new T.InstancedBufferAttribute(zk, 1));
        const mesh = instanced(geo, evMat, dizi, (t) => 0.86 + t * 0.16);
        mesh.castShadow = golge;
        mesh.receiveShadow = golge;
        mesh.visible = false;
        root.add(mesh);
        birak(geo, mesh);
        secFn(mesh, (h) => {
          const i = h.instanceId;
          if (i === undefined) return null;
          const y = this.yil;
          // bugünkü katmanın yerini aldığı ev seçilmez (çökmüş; tıklama alttaki binaya gitsin)
          if (this.evGit.value > 0.5 && zy3[i * 3 + 2]) return null;
          return y >= yillar[i * 2] && y < yillar[i * 2 + 1] + COKME ? kartlar[kart[i]] : null;
        });
        return { mesh, yillar, zyil, sira };
      };
      const yapim = agKur(null);
      const yikim = agKur(yikimSirasi(g.yillar));
      const froms = new Float32Array(n);
      const yikimlar = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        froms[i] = g.yillar[i * 2];
        yikimlar[i] = yikim.yillar[i * 2 + 1];
      }
      const stil = KONUT_STILLERI[g.tur];
      const { w: w0, d: d0 } = nominal(stil);
      this.evler.push({
        yapim,
        yikim,
        froms,
        yikimlar,
        ilk: g.ilk,
        etkin: null,
        dizi: g.dizi,
        yillar: g.yillar,
        kap: new Uint8Array(n),
        tumKapsamda: false,
        w0,
        d0,
        h0: duvarBoyu(stil) + catiBoyu(stil, w0, d0),
      });
    }

    // --- canlılık (Faz 9): gemiler, martılar, duman, sokakta insanlar
    this.canli = new Canlilik({
      motor: this.motor,
      seviye,
      azalt: this.azalt,
      hf: data.hf,
      stride: spec.stride,
      root,
      evler: (x, zz, rr, cb) => this.yakinEvler(x, zz, rr, cb),
      secFn,
    });
    birak({ dispose: () => this.canli?.birak() });

    // --- surlar: tek ağ; her hattın köşesinde yapım ve yıkım yılı, yükselirken duvar zemine iner
    if (z.surlar.length) {
      const parcalar = z.surlar.map((w) => ({ geo: w.geo, ek: { zemin: [w.zemin, 1] as const }, yil: [w.from, w.to] as const }));
      const { geo, araliklar } = birlesik(parcalar);
      const sz = attribute('zsur', 'vec2');
      const yuk = smoothstep(0, 1, clamp(yilU.sub(sz.x).div(SUR_SURESI), 0, 1));
      const yik = select(sz.y.lessThan(SONSUZ - 1), float(1).sub(clamp(yilU.sub(sz.y).div(COKME), 0, 1)), float(1));
      const mat = new T.MeshLambertNodeMaterial();
      mat.positionNode = vec3(positionLocal.x, mix(attribute('zemin', 'float'), positionLocal.y, yuk.mul(yik)), positionLocal.z);
      geo.setAttribute('zsur', yilNiteligi(z.surlar.map((w) => [w.from, w.to]), araliklar));
      geo.setAttribute('zkanit', sabitNitelik(z.surlar.map((w) => [kanitNo(kartDuzeyi(surKarti(w.key)))]), araliklar, 1));
      // yapılmamış ya da yıkılmış sur zemine yatık durur: boyanmasın (yoksa kıyıda olmayan bir sur gibi görünür)
      kanitla(mat, attribute('zkanit', 'float'), vertexColor().rgb, this.motor.kanit.mul(step(0.02, yuk.mul(yik))));
      const mesh = new T.Mesh(geo, mat);
      mesh.castShadow = mesh.receiveShadow = golge;
      root.add(mesh);
      birak(geo, mat);
      secFn(mesh, (h) => {
        const i = parcaBul(araliklar, h.face?.a ?? -1);
        const w = z.surlar[i];
        return w && surOrani(w, this.yil) > 0.001 ? `sur:${w.key}` : null;
      });
    }

    // --- simge yapılar: bütün hâller üç ağda (boyalı/alçı, saydam, altın kontur); yükselme ve çökme gölgelendiricide
    const katiYapi = z.yapilar.filter((y) => y.look !== 'hayalet');
    const hayaletYapi = z.yapilar.filter((y) => y.look === 'hayalet');
    const halPos = (geo: T.BufferGeometry, yapilar: typeof z.yapilar, araliklar: number[]) => {
      geo.setAttribute('zyil', yilNiteligi(yapilar.map((y) => [y.from, y.to]), araliklar));
      geo.setAttribute('zbayrak', yilNiteligi(yapilar.map((y) => [y.ilk ? 1 : 0, y.son ? 1 : 0]), araliklar));
      geo.setAttribute('zmerkez', sabitNitelik(yapilar.map((y) => [y.x, y.y, y.z]), araliklar, 3));
    };
    const hy = attribute('zyil', 'vec2');
    const hb = attribute('zbayrak', 'vec2');
    const hm = attribute('zmerkez', 'vec3');
    const yukselis = mix(step(hy.x, yilU), smoothstep(0, 1, clamp(yilU.sub(hy.x).div(YUKSELME), 0, 1)), hb.x);
    const bitis = select(hb.y.greaterThan(0.5), float(1).sub(clamp(yilU.sub(hy.y).div(COKME), 0, 1)), float(1).sub(step(hy.y.add(1), yilU)));
    const hs = yukselis.mul(bitis);
    const hxz = select(hs.greaterThan(0.0001), float(1), float(0));
    const halKonum = vec3(hm.x.add(positionLocal.x.sub(hm.x).mul(hxz)), hm.y.add(positionLocal.y.sub(hm.y).mul(hs)), hm.z.add(positionLocal.z.sub(hm.z).mul(hxz)));
    const yapiSec = (yapilar: typeof z.yapilar, araliklar: number[]) => (h: T.Intersection) => {
      const i = parcaBul(araliklar, h.face?.a ?? h.index ?? -1);
      const y = yapilar[i];
      return y && halOlcegi(y, this.yil) > 0 ? y.id : null;
    };
    if (katiYapi.length) {
      const { geo, araliklar } = birlesik(katiYapi.map((y) => ({ geo: y.geo, yer: y })));
      halPos(geo, katiYapi, araliklar);
      const kanitlar = katiYapi.map((y) => kanitNo(kartDuzeyi(yapiHalKarti(y.id, y.hal))));
      geo.setAttribute('zkanit', sabitNitelik(kanitlar.map((v) => [v]), araliklar, 1));
      const mat = new T.MeshLambertNodeMaterial();
      mat.positionNode = halKonum;
      // yakın plan (Faz 18): adayın yuvası gizlenince uzak hâl merkezine büzülür (çizilmez, gölge de düşmez)
      if (seviye === 'yuksek') {
        const yuva = katiYapi.map((y, i) => (yakinAdayMi(y.id, y.hal) ? this.yakinlar.push({ parca: y, kanit: kanitlar[i] }) : 0));
        if (this.yakinlar.length) {
          geo.setAttribute('zyakin', sabitNitelik(yuva.map((v) => [v]), araliklar, 1));
          const gizli = uniformArray(this.yakinlar.map(() => 0), 'float');
          this.yakinGizli = gizli as unknown as { array: number[] };
          const zy = attribute('zyakin', 'float');
          const gz = (gizli as unknown as { element: (i: unknown) => ReturnType<typeof float> }).element(int(max(zy.sub(1), 0)));
          const ks = hs.mul(float(1).sub(select(zy.greaterThan(0.5), gz, float(0))));
          const kxz = select(ks.greaterThan(0.0001), float(1), float(0));
          mat.positionNode = vec3(hm.x.add(positionLocal.x.sub(hm.x).mul(kxz)), hm.y.add(positionLocal.y.sub(hm.y).mul(ks)), hm.z.add(positionLocal.z.sub(hm.z).mul(kxz)));
          this.yakinHazirla(k, golge);
        }
      }
      kanitla(mat, attribute('zkanit', 'float'), vertexColor().rgb, this.motor.kanit);
      const mesh = new T.Mesh(geo, mat);
      mesh.castShadow = mesh.receiveShadow = golge;
      root.add(mesh);
      birak(geo, mat);
      secFn(mesh, yapiSec(katiYapi, araliklar));
    }
    if (hayaletYapi.length) {
      const { geo, araliklar } = birlesik(hayaletYapi.map((y) => ({ geo: y.geo, yer: y })));
      halPos(geo, hayaletYapi, araliklar);
      const mat = new T.MeshBasicNodeMaterial({ color: 0xf2e6c4, transparent: true, opacity: 0.22, depthWrite: false });
      mat.positionNode = halKonum;
      hayaletKanit(mat, renkVec(0xf2e6c4), 0.22, this.motor.kanit);
      const mesh = new T.Mesh(geo, mat);
      // kontur: her hâlin kenarları, aynı yükselme ve çökmeyle
      const kenarlar = hayaletYapi.map((y) => kenarDizi(y.geo));
      const ke = birlesik(hayaletYapi.map((y, i) => ({ geo: kenarlar[i], yer: y })));
      halPos(ke.geo, hayaletYapi, ke.araliklar);
      const kMat = new T.LineBasicNodeMaterial({ color: GOLD, transparent: true, opacity: 0.95 });
      kMat.positionNode = halKonum;
      konturKanit(kMat, renkVec(GOLD), this.motor.kanit);
      const lines = new T.LineSegments(ke.geo, kMat);
      mesh.renderOrder = lines.renderOrder = 2;
      root.add(mesh, lines);
      birak(geo, mat, ke.geo, kMat);
      secFn(mesh, yapiSec(hayaletYapi, araliklar));
    }

    // --- kayıp yapıların izi: yalnız altın kontur (en çok dört; yılında görünür)
    const izMat = new T.LineBasicNodeMaterial({ color: GOLD, transparent: true, opacity: 0.7 });
    konturKanit(izMat, renkVec(GOLD), this.motor.kanit);
    birak(izMat);
    for (const iz of z.izler) {
      const geo = geoOf(iz.geo);
      const eg = new EdgesGeometry(geo, 28);
      geo.dispose();
      const l = new T.LineSegments(eg, izMat);
      l.position.set(iz.x, iz.y, iz.z);
      l.rotation.y = iz.ry;
      l.renderOrder = 2;
      root.add(l);
      birak(eg);
      this.izler.push({ obj: l, from: iz.from, to: iz.to });
    }
  }

  /**
   * Yakın plan ağlarının ortak malzemesi ve boş yer tutucu: tutucu sahne kurulurken gizli derlenir, ilk yakın plan
   * gelince gölgelendirici hazırdır. Kütleler sahne boyunca açık kalan işçide kurulur.
   */
  private yakinHazirla(k: OzelKurulum, golge: boolean) {
    const mat = new T.MeshLambertNodeMaterial();
    kanitla(mat, attribute('zkanit', 'float'), vertexColor().rgb, this.motor.kanit);
    const bos = new T.BufferGeometry();
    for (const [ad, boy] of [['position', 3], ['normal', 3], ['color', 3], ['zkanit', 1]] as const) bos.setAttribute(ad, new T.BufferAttribute(new Float32Array(3 * boy), boy));
    const tutucu = new T.Mesh(bos, mat);
    tutucu.visible = false;
    tutucu.castShadow = tutucu.receiveShadow = golge;
    k.root.add(tutucu);
    k.birak(mat, bos);
    this.yakinMat = mat;
    this.yakinBos = bos;
    this.yakinGolge = golge;
    this.yakinKur = yakinKurucu();
  }

  /** Kameraya ve yıla göre yakın planları aç/kapa; bir şey değiştiyse true (kare çizilir). Kare başına ucuz. */
  private yakinGuncelle(): boolean {
    if (this.olu || !this.yakinGizli || !Number.isFinite(this.yil)) return false;
    const yerler = this.yakinlar.map(({ parca: p }) => ({ x: p.x, y: p.y, z: p.z, tam: halOlcegi(p, this.yil) >= 0.999 }));
    const secilen = new Set(yakinSec(yerler, this.motor.camera.position, this.yakinIstenen));
    this.yakinIstenen = secilen;
    let degisti = false;
    for (const i of [...this.yakinAcik])
      if (!secilen.has(i)) {
        this.yakinGoster(i, false);
        degisti = true;
      }
    for (const i of secilen) {
      const a = this.yakinAg.get(i);
      if (a?.dolu) {
        if (!this.yakinAcik.has(i)) {
          this.yakinGoster(i, true);
          degisti = true;
        }
      } else if (!this.yakinBasarisiz.has(i)) this.yakinIste(i);
    }
    if (degisti) this.golge();
    return degisti;
  }

  private yakinGoster(i: number, acik: boolean) {
    const a = this.yakinAg.get(i);
    if (a) a.mesh.visible = acik;
    this.yakinGizli!.array[i] = acik ? 1 : 0;
    if (acik) {
      this.yakinAcik.add(i);
      this.yakinSira = [...this.yakinSira.filter((j) => j !== i), i];
    } else this.yakinAcik.delete(i);
  }

  private yakinIste(i: number) {
    const kur = this.yakinKur;
    const k = this.kurulum;
    if (!kur || !k || this.yakinBekleyen.has(i)) return;
    this.yakinBekleyen.add(i);
    const { parca: p, kanit } = this.yakinlar[i];
    void kur.iste({ yapi: p.id.slice('yapi:'.length), hal: p.hal, look: p.look, dusus: p.dusus, by: p.y }).then(
      (g) => {
        this.yakinBekleyen.delete(i);
        if (this.olu) return;
        // Boş sonuç: her karede yeniden istenmesin (işçi boşuna çalışırdı); uzak kütle kalır.
        if (!g) {
          this.yakinBasarisiz.add(i);
          return;
        }
        const geo = geoOf(g);
        const n = geo.getAttribute('position').count;
        geo.setAttribute('zkanit', new T.BufferAttribute(new Float32Array(n).fill(kanit), 1));
        geo.computeBoundingSphere();
        let a = this.yakinAg.get(i);
        if (a) a.mesh.geometry = geo;
        else {
          const mesh = new T.Mesh(geo, this.yakinMat!);
          mesh.position.set(p.x, p.y, p.z);
          mesh.rotation.y = p.ry;
          mesh.castShadow = mesh.receiveShadow = this.yakinGolge;
          mesh.visible = false;
          mesh.name = `yakin:${p.id}`;
          k.root.add(mesh);
          k.secFn(mesh, () => (mesh.visible ? p.id : null));
          a = { mesh, dolu: true, ucgen: 0 };
          this.yakinAg.set(i, a);
        }
        a.dolu = true;
        a.ucgen = (geo.index ? geo.index.count : n) / 3;
        this.yakinBellek();
        if (this.yakinGuncelle()) this.motor.kick();
      },
      (e: unknown) => {
        // İşçide de ana iş parçacığında da kurulamadı: uzak kütle kalır, istek asılı kalmaz, bir daha denenmez.
        this.yakinBekleyen.delete(i);
        this.yakinBasarisiz.add(i);
        if (!this.olu && process.env.NODE_ENV !== 'production') console.warn('[tarih3d] yakın plan kurulamadı', this.yakinlar[i]?.parca.id, e);
      },
    );
  }

  /** Kurulmuş kütle `YAKIN_ONBELLEK`ten fazlaysa en eski gösterilen ve şimdi istenmeyen bırakılır (ağ kalır, boş). */
  private yakinBellek() {
    const dolular = [...this.yakinAg].filter(([, a]) => a.dolu).map(([i]) => i);
    let fazla = dolular.length - YAKIN_ONBELLEK;
    const sira = [...dolular].sort((x, y) => this.yakinSira.indexOf(x) - this.yakinSira.indexOf(y));
    for (const i of sira) {
      if (fazla <= 0) break;
      if (this.yakinIstenen.has(i) || this.yakinAcik.has(i)) continue;
      const a = this.yakinAg.get(i)!;
      a.mesh.geometry.dispose();
      a.mesh.geometry = this.yakinBos!;
      a.dolu = false;
      a.ucgen = 0;
      fazla--;
    }
  }

  /** Yakın plan durumu (ölçüm paneli ve denemeler): aday sayısı, açık yapılar, bellekteki kütle ve üçgen. */
  yakinBilgi(): { aday: number; acik: string[]; dolu: number; ucgen: number } {
    let dolu = 0;
    let ucgen = 0;
    for (const a of this.yakinAg.values())
      if (a.dolu) {
        dolu++;
        if (a.mesh.visible) ucgen += a.ucgen;
      }
    return { aday: this.yakinlar.length, acik: [...this.yakinAcik].map((i) => `${this.yakinlar[i].parca.id}@${this.yakinlar[i].parca.from}`), dolu, ucgen };
  }

  // ------------------------------------------------------------ yıl

  get yilNe(): number {
    return this.yil;
  }

  /** Yılı uygula: deterministik, yalnız sayılar ve görünürlükler değişir. */
  setYil(yil: number) {
    if (this.olu) return;
    const t0 = performance.now();
    this.yil = yil;
    this.yilU.value = yil;

    for (let i = 0; i < this.parcalar.length; i++) this.kara.array[i] = karaOrani(this.parcalar[i], yil);

    for (const g of this.evler) {
      const nYapim = yil >= g.ilk ? sayiAt(g.froms, yil) : 0;
      const nYikim = nYapim ? ayaktaSayisi(g.yikimlar, yil) : 0;
      const etkin = !nYikim ? null : nYapim <= nYikim ? g.yapim : g.yikim;
      if (etkin) etkin.mesh.count = etkin === g.yapim ? nYapim : nYikim;
      g.etkin = etkin;
    }
    this.bugunYil(yil);
    const evYok = this.evGit.value >= 1;
    for (const g of this.evler) {
      const gizli = evYok && g.tumKapsamda;
      g.yapim.mesh.visible = !gizli && g.etkin === g.yapim;
      g.yikim.mesh.visible = !gizli && g.etkin === g.yikim;
    }

    for (const iz of this.izler) iz.obj.visible = yil >= iz.from && yil <= iz.to;
    this.canli?.setYil(yil);
    this.yakinGuncelle();

    const { yangin, guc } = yanginGucu(yil);
    if (yangin) {
      const [mx, mz] = toXZ(yangin.lat, yangin.lon);
      this.fMerkez.value.set(mx, mz);
      this.fEksen.value.set(yangin.rx, yangin.rz);
      this.fAci.value = (yangin.aci * Math.PI) / 180;
    }
    this.fGuc.value = guc;
    this.motor.isikKaris(guc * 0.5);
    this.titret(guc > 0);
    this.golge();
    this.motor.kick();
    this.sureler.push(performance.now() - t0);
    if (this.sureler.length > 600) this.sureler.splice(0, this.sureler.length - 600);
  }

  /** Yangın yılında korlar kare kare titrer (hareket azaltmada durgun). */
  private titret(acik: boolean) {
    if (acik && !this.titreSil && !this.azalt) {
      this.titreSil = this.motor.ekleAnim((now) => {
        this.fTitre.value = now / 900;
        return true;
      });
    } else if (!acik && this.titreSil) {
      this.titreSil();
      this.titreSil = null;
    }
  }

  /** Donuk gölge: yıl değiştikçe en çok 0,3 sn'de bir, durunca bir kez daha. */
  private golge() {
    const now = performance.now();
    if (now - this.golgeSon > 300) {
      this.golgeSon = now;
      this.motor.golgeYenile();
    }
    if (this.golgeZaman) clearTimeout(this.golgeZaman);
    this.golgeZaman = setTimeout(() => {
      this.golgeZaman = null;
      if (!this.olu) this.motor.golgeYenile();
    }, 320);
  }

  /** Yıla akarak git (yumuşak); `ms` 0 ise hemen. Önceki geçiş yarıda kalır. Bitince çözülür. */
  git(hedef: number, ms: number, adim?: (yil: number) => void): Promise<void> {
    this.animSil?.();
    this.animSil = null;
    if (ms <= 0 || !Number.isFinite(this.yil)) {
      this.setYil(hedef);
      adim?.(hedef);
      return Promise.resolve();
    }
    const bas = this.yil;
    let t0 = -1;
    return new Promise((resolve) => {
      const sil = this.motor.ekleAnim((now) => {
        if (t0 < 0) t0 = now;
        const t = sat((now - t0) / ms);
        const e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
        const y = bas + (hedef - bas) * e;
        this.setYil(y);
        adim?.(y);
        if (t >= 1) {
          sil();
          if (this.animSil === sil) this.animSil = null;
          resolve();
          return false;
        }
        return true;
      });
      this.animSil = () => {
        sil();
        resolve();
      };
    });
  }

  /** Geçiş sürüyorsa durdur (yıl olduğu yerde kalır). */
  dur() {
    this.animSil?.();
    this.animSil = null;
  }

  olcum(): ZamanOlcum {
    const a = [...this.sureler].sort((x, y) => x - y);
    return { n: a.length, p50: yuzdelik(a, 50), p95: yuzdelik(a, 95), max: a.length ? a[a.length - 1] : 0 };
  }

  olcumSifirla() {
    this.sureler = [];
  }

  /** Yılda ayakta olan evler (göstergede; yıl değişiminin ölçümüne girmez). */
  /** Yılda sahnedeki temsilî evler (bugünkü katmanın yerini aldıkları sayılmaz) ve bugünkü binalar. */
  canliEv(): { ev: number; bina: number } {
    const y = this.yil;
    const git = this.evGit.value >= 1;
    let n = 0;
    for (const g of this.evler) {
      if (!g.etkin) continue;
      const yl = g.etkin.yillar;
      const kap = g.etkin.zyil.array as Float32Array;
      for (let i = 0; i < g.etkin.mesh.count; i++) if (y >= yl[i * 2] && y < yl[i * 2 + 1] + COKME && !(git && kap[i * 3 + 2])) n++;
    }
    return { ev: n, bina: this.bugunT.value >= 1 ? this.bugunDurum.bina : 0 };
  }

  /**
   * Yılda tam ayakta olan (yükselmesi bitmiş, çökmeye başlamamış) ve (x, z)'ye `r`'den yakın evler: kararlı kimlik,
   * zemin merkezi, dönme, cephe ve derinlik, çatı tepesi. Canlılık yayaları ve baca dumanlarını bunlardan seçer.
   */
  yakinEvler(x: number, z: number, r: number, cb: (id: number, x: number, y: number, z: number, ry: number, w: number, d: number, h: number) => void) {
    const y = this.yil;
    const r2 = r * r;
    // bugünkü katmanın yerini aldığı evlerde yaya ve baca dumanı yok
    const git = this.evGit.value > 0;
    this.evler.forEach((g, gi) => {
      if (!g.etkin) return;
      const { dizi, yillar, kap } = g;
      const n = yillar.length / 2;
      for (let i = 0; i < n; i++) {
        if (!(y >= yillar[i * 2] + YUKSELME && y < yillar[i * 2 + 1])) continue;
        if (git && kap[i]) continue;
        const o = i * INST_STRIDE;
        const dx = dizi[o] - x;
        const dz = dizi[o + 2] - z;
        if (dx * dx + dz * dz > r2) continue;
        cb(gi * 1_000_000 + i, dizi[o], dizi[o + 1], dizi[o + 2], dizi[o + 3], dizi[o + 4] * g.w0, dizi[o + 6] * g.d0, dizi[o + 5] * g.h0);
      }
    });
  }

  /** Canlılığı aç/kapat. */
  setCanli(on: boolean) {
    this.canli?.setAcik(on);
  }

  canliBilgi(): CanlilikBilgi | null {
    return this.canli?.bilgi() ?? null;
  }

  canliOlcumSifirla() {
    this.canli?.olcumSifirla();
  }

  /** Görünen grup sayısı (çizim çağrısı tahmini için). */
  gorunenGrup(): number {
    return this.evler.reduce((a, g) => a + (g.etkin ? 1 : 0), 0);
  }

  // ------------------------------------------------------------ bugünkü şehir (Faz 13, K-74)

  /** Yılın bugün katmanı: gerekirse indir, yükselişi ve temsilî evlerin çöküşünü ayarla. */
  private bugunYil(yil: number) {
    if (yil >= BUGUN_ONCEDEN) this.bugunIste();
    const hazir = this.bugunDurum.durum === 'hazir';
    const t = hazir ? sat((yil - BUGUN_GECIS) / BUGUN_SURE) : 0;
    this.bugunT.value = t;
    // temsilî evler katmanın ilk yarısında çöker (yeni kütleler boş yerde yükselsin)
    this.evGit.value = hazir ? sat(t * 2) : 0;
    for (const m of this.bugunAglar) m.visible = t > 0;
  }

  /**
   * Bugünkü şehrin verisini şimdiden indir ve kur (belgesel: XVI. bölümden sonra şehir 1919'dan bugüne akar; veri
   * akış başlamadan hazır olursa binalar yıl yıl yükselir, sonradan birden belirmez).
   */
  bugunOnceden() {
    this.bugunIste();
  }

  /** Katmanı bir kez indir ve kur (işçide üretilir). Hafif'te, veri tasarrufunda ya da hata olursa katman yok. */
  private bugunIste() {
    if (this.bugunDurum.durum !== 'yok' || !this.kurulum) return;
    this.bugunDurum = { ...this.bugunDurum, durum: 'iniyor' };
    const t0 = performance.now();
    void bugunYukle(this.kurulum.seviye, this.data.hf, this.data.kiyilar, this.data.zaman.bugunAlanlar).then(async (v) => {
      if (this.olu) return;
      if (!v || !v.aglar.length) {
        this.bugunDurum = { ...this.bugunDurum, durum: 'kapali' };
        this.onBugun?.(this.bugunDurum);
        return;
      }
      this.bugunKur(v);
      this.bugunKapsam(v);
      await this.motor.derle(this.bugunAglar);
      if (this.olu) return;
      this.bugunDurum = { durum: 'hazir', bina: v.stats.bina, ucgen: v.stats.ucgen, bayt: v.bayt, ms: Math.round(performance.now() - t0), worker: v.worker };
      if (Number.isFinite(this.yil)) this.setYil(this.yil);
      this.onBugun?.(this.bugunDurum);
    });
  }

  private bugunKur(v: BugunYuklenen) {
    const k = this.kurulum;
    if (!k) return;
    const golge = !!SEVIYELER[k.seviye].shadow;
    const tb = attribute('taban', 'vec2');
    const yuk = smoothstep(0, 1, clamp(this.bugunT.mul(1.6).sub(tb.y.mul(0.6)), 0, 1));
    const rgba = attribute('renk', 'vec4');
    const renk = rgba.rgb;
    const cati = step(0.6, normalWorld.y);
    const mat = new T.MeshLambertNodeMaterial({ flatShading: true });
    // çatı en yüksek köşe zemininin hemen üstünden kalkar (alfa: tabandan yükseklik): yamaçta bina kısa bir temel olarak
    // belirir, yarı gömülü kıymıklar görünmez. Yükselişi başlamamış bina toprağın derinine iner (görünmez).
    const basla = tb.x.add(rgba.a.mul(255 * ZEMIN_ADIM));
    const y = select(yuk.greaterThan(0), mix(basla, positionLocal.y, yuk), tb.x.sub(60));
    mat.positionNode = vec3(positionLocal.x, y, positionLocal.z);
    mat.emissiveNode = pencereIsigiDunya(this.motor.gece, tb.y, tb.x);
    kanitla(mat, float(kanitNo(kartDuzeyi(bugunKarti()))), renk.mul(mix(float(0.88), float(1.06), cati)), this.motor.kanit);
    k.birak(mat);
    for (const a of v.aglar) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(a.position, 3));
      geo.setAttribute('taban', new T.BufferAttribute(a.taban, 2));
      geo.setAttribute('renk', new T.BufferAttribute(a.renk, 4, true));
      geo.setIndex(new T.BufferAttribute(a.index, 1));
      geo.computeBoundingSphere();
      geo.computeBoundingBox();
      const mesh = new T.Mesh(geo, mat);
      mesh.castShadow = golge && a.duzey === 'bina';
      mesh.receiveShadow = golge;
      mesh.visible = false;
      mesh.name = `bugun:${a.bolge}`;
      k.root.add(mesh);
      k.birak(geo);
      k.secFn(mesh, () => (this.bugunT.value > 0.5 ? `bugun:${a.duzey}` : null));
      this.bugunAglar.push(mesh);
    }
  }

  /** Yüklenen bölgelerdeki temsilî evleri işaretle (`zyil.z`): katman yükselirken onlar çöker, ötekiler kalır. */
  private bugunKapsam(v: BugunYuklenen) {
    for (const g of this.evler) {
      const n = g.kap.length;
      let hepsi = true;
      for (let i = 0; i < n; i++) {
        const o = i * INST_STRIDE;
        const k = v.bolgeler.has(izgaraBolgesi(v.izgara, g.dizi[o], g.dizi[o + 2])) ? 1 : 0;
        g.kap[i] = k;
        if (!k) hepsi = false;
      }
      g.tumKapsamda = hepsi;
      for (const s of [g.yapim, g.yikim]) {
        const a = s.zyil.array as Float32Array;
        for (let i = 0; i < n; i++) a[i * 3 + 2] = g.kap[s.sira ? s.sira[i] : i];
        s.zyil.needsUpdate = true;
      }
    }
  }

  /** Bugünkü şehir katmanının durumu. */
  bugunBilgi(): BugunBilgi {
    return this.bugunDurum;
  }

  /** Katmanı hemen iste (sayfa bugüne gideceğini biliyorsa). */
  bugunHazirla() {
    this.bugunIste();
  }

  birak() {
    this.olu = true;
    this.dur();
    this.titreSil?.();
    this.titreSil = null;
    this.canli?.birak();
    this.canli = null;
    if (this.golgeZaman) clearTimeout(this.golgeZaman);
    this.motor.isikKaris(0);
    this.yakinSil?.();
    this.yakinSil = null;
    this.yakinKur?.birak();
    this.yakinKur = null;
    for (const a of this.yakinAg.values()) {
      a.mesh.removeFromParent();
      if (a.dolu) a.mesh.geometry.dispose();
    }
    this.yakinAg.clear();
  }
}
