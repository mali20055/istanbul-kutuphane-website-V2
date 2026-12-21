// Zaman şehri sahnesi (Faz 7, K-68): bütün dönemlerin evleri, surları ve simge yapıları bir kez kurulur; yıl
// değişince yalnız sayılar değişir (her örnekli ağın `count`'u, görünürlükler, birkaç uniform). Evlerin yükselmesi ve
// çökmesi gölgelendiricide: her evin yapım ve yıkım yılı örnek niteliği, yıl tek uniform. Kıyı parçaları (dolgular,
// limanlar) arazi köşelerinde yıla göre suya iner ya da karaya çıkar. Yangın yılında bant kızıl parlar, ışık kızarır.
// Yıl değişimi CPU'da ölçülür (kabul: ≤ 2 ms/kare).
import * as T from 'three/webgpu';
import { EdgesGeometry } from 'three';
import { attribute, clamp, cos, float, int, max, mix, positionLocal, positionWorld, select, sin, smoothstep, texture, uniform, uniformArray, varying, vec3 } from 'three/tsl';
import { toXZ } from '@/lib/tarih3d/geo';
import { renkle, INST_STRIDE } from '@/lib/tarih3d/uret';
import { konutGeo } from '@/lib/tarih3d/konutKit';
import * as K from '@/lib/tarih3d/kit';
import type { KonutTuru } from '@/lib/tarih3d/konut';
import { KiyiMaske, type GeoArrays, type ZamanCikti } from '@/lib/tarih3d/zamanUret';
import { COKME, SONSUZ, YUKSELME, ZAMAN_SAHNE, sayiAt, yanginGucu } from '@/lib/tarih3d/zaman';
import type { KiyiParcasi } from '@/lib/tarih3d/katmanlar';
import { yuzdelik, SEVIYELER } from './kalite';
import { GOLD, arraysToGeometry, instanced, terrainGeometry, type Motor } from './motor';
import type { ZamanYuklenen } from './yukle';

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

type EvAgi = { mesh: T.InstancedMesh; froms: Float32Array; ilk: number; son: number; evre: string };
type YapiAgi = { obj: T.Object3D; from: number; to: number; ilk: boolean; son: boolean };
type SurAgi = { mesh: T.Mesh; k: { value: number }; from: number; to: number };

export type ZamanOlcum = { n: number; p50: number; p95: number; max: number };

export class ZamanSahne {
  private yilU = uniform(1453);
  private kara: { array: number[] };
  private parcalar: KiyiParcasi[];
  private fMerkez = uniform(new T.Vector2());
  private fEksen = uniform(new T.Vector2(1, 1));
  private fAci = uniform(0);
  private fGuc = uniform(0);
  private evler: EvAgi[] = [];
  private yapilar: YapiAgi[] = [];
  private surlar: SurAgi[] = [];
  private izler: { obj: T.Object3D; from: number; to: number }[] = [];
  private sureler: number[] = [];
  private yil = NaN;
  private golgeSon = 0;
  private golgeZaman: ReturnType<typeof setTimeout> | null = null;
  private animSil: (() => void) | null = null;
  private olu = false;
  /** Evlerin toplamı ve şimdi sahnede olanlar (ölçüm paneli). */
  readonly toplamEv: number;
  gorunenEv = 0;

  private constructor(
    private motor: Motor,
    data: ZamanYuklenen,
  ) {
    this.parcalar = data.kiyilar.parcalar;
    this.kara = uniformArray(this.parcalar.map(() => 0), 'float') as unknown as { array: number[] };
    this.toplamEv = data.zaman.evler.reduce((a, g) => a + g.yillar.length / 2, 0);
  }

  /** Sahneyi motorda kur; ilk yıl çizilmeden önce bütün gölgelendiriciler derlenir. */
  static async kur(motor: Motor, data: ZamanYuklenen, yil: number): Promise<ZamanSahne> {
    const z = new ZamanSahne(motor, data);
    await motor.kurOzel(ZAMAN_SAHNE, data.hf, (k) => z.icerik(k, data));
    z.setYil(yil);
    return z;
  }

  // ------------------------------------------------------------ kurulum

  private icerik(k: Parameters<Parameters<Motor['kurOzel']>[2]>[0], data: ZamanYuklenen) {
    const { root, birak, sec, seviye } = k;
    const spec = SEVIYELER[seviye];
    const golge = !!spec.shadow;
    const z = data.zaman;

    // yangın parıltısı: yangin bandının elipsi (zaman.ts bantta ile aynı formül), merkezde güçlü, kenarda sönük
    const dx = positionWorld.x.sub(this.fMerkez.x);
    const dz = positionWorld.z.sub(this.fMerkez.y);
    const u = dx.mul(cos(this.fAci)).sub(dz.mul(sin(this.fAci))).div(this.fEksen.x);
    const v = dx.mul(sin(this.fAci)).add(dz.mul(cos(this.fAci))).div(this.fEksen.y);
    const e = u.mul(u).add(v.mul(v));
    const ates = vec3(ATES.r, ATES.g, ATES.b).mul(this.fGuc.mul(float(1).sub(smoothstep(0.3, 1, e))).mul(1.3));

    // --- arazi: kıyı parçalarının köşeleri yıla göre iner/çıkar
    const maske = new KiyiMaske(this.parcalar);
    const { land, skirt } = terrainGeometry(data.hf, spec.stride, (x, zz) => maske.parca(x, zz) >= 0);
    const pos = land.getAttribute('position') as T.BufferAttribute;
    const parca = new Float32Array(pos.count);
    // köşe aralığının yarısı: köşenin dört yanındaki hücre merkezleri (tut ile aynı noktalar)
    const yarim = (data.hf.w > 1 ? 15534 / (data.hf.w - 1) : 30) * spec.stride * 0.5;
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
    landMat.colorNode = mix(texture(tex).rgb, vec3(DOLGU.r, DOLGU.g, DOLGU.b), dolgu.mul(0.85));
    landMat.emissiveNode = ates;
    const landMesh = new T.Mesh(land, landMat);
    landMesh.receiveShadow = golge;
    landMesh.castShadow = golge;
    const skirtMat = new T.MeshLambertNodeMaterial({ color: WALNUT, side: T.DoubleSide });
    root.add(landMesh, new T.Mesh(skirt, skirtMat));
    birak(tex, land, skirt, landMat, skirtMat);
    sec(landMesh, '');

    // --- evler: grup başına bir örnekli ağ; temel geometri stil başına bir kez (nitelikler paylaşılır)
    const zy = attribute('zyil', 'vec2');
    const zm = attribute('zmerkez', 'vec3');
    const r = smoothstep(0, 1, clamp(this.yilU.sub(zy.x).div(YUKSELME), 0, 1));
    const c = clamp(this.yilU.sub(zy.y).div(COKME), 0, 1);
    const sy = r.mul(float(1).sub(c));
    const sxz = select(c.lessThan(1), float(1).sub(c.mul(0.3)), float(0));
    const evMat = new T.MeshLambertNodeMaterial({ vertexColors: true });
    evMat.positionNode = vec3(zm.x.add(positionLocal.x.sub(zm.x).mul(sxz)), zm.y.add(positionLocal.y.sub(zm.y).mul(sy)), zm.z.add(positionLocal.z.sub(zm.z).mul(sxz)));
    // çökerken kararır (kül), yangın bandında kızıl parlar
    const kul = float(1).sub(clamp(c.mul(1.6), 0, 1).mul(0.72));
    evMat.colorNode = vec3(kul, kul, kul);
    evMat.emissiveNode = ates;
    birak(evMat);
    const bazlar = new Map<KonutTuru, T.BufferGeometry>();
    for (const g of z.evler) {
      let baz = bazlar.get(g.tur);
      if (!baz) {
        baz = renkle(K.ayrintiyla('uzak', () => konutGeo(g.tur)), 'alci');
        bazlar.set(g.tur, baz);
        birak(baz);
      }
      const n = g.yillar.length / 2;
      const geo = new T.BufferGeometry();
      for (const [ad, at] of Object.entries(baz.attributes)) geo.setAttribute(ad, at);
      if (baz.index) geo.setIndex(baz.index);
      const merkez = new Float32Array(n * 3);
      const froms = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        merkez[i * 3] = g.dizi[i * INST_STRIDE];
        merkez[i * 3 + 1] = g.dizi[i * INST_STRIDE + 1];
        merkez[i * 3 + 2] = g.dizi[i * INST_STRIDE + 2];
        froms[i] = g.yillar[i * 2];
      }
      geo.setAttribute('zyil', new T.InstancedBufferAttribute(g.yillar, 2));
      geo.setAttribute('zmerkez', new T.InstancedBufferAttribute(merkez, 3));
      const mesh = instanced(geo, evMat, g.dizi, (t) => 0.86 + t * 0.16);
      mesh.castShadow = golge;
      mesh.receiveShadow = golge;
      root.add(mesh);
      birak(geo, mesh);
      sec(mesh, g.evre.startsWith('yangin-') ? `yangin:${g.evre.slice(7)}` : `evre:${g.evre}`);
      this.evler.push({ mesh, froms, ilk: g.ilk, son: g.son, evre: g.evre });
    }

    // --- surlar: her hat ayrı ağ; yükselirken duvar zemine iner (köşenin zemin yüksekliği nitelikte)
    for (const s of z.surlar) {
      const geo = geoOf(s.geo);
      geo.setAttribute('zemin', new T.BufferAttribute(s.zemin, 1));
      const kU = uniform(1);
      const mat = new T.MeshLambertNodeMaterial({ vertexColors: true });
      mat.positionNode = vec3(positionLocal.x, mix(attribute('zemin', 'float'), positionLocal.y, kU), positionLocal.z);
      const mesh = new T.Mesh(geo, mat);
      mesh.castShadow = mesh.receiveShadow = golge;
      root.add(mesh);
      birak(geo, mat);
      sec(mesh, `sur:${s.key}`);
      this.surlar.push({ mesh, k: kU, from: s.from, to: s.to });
    }

    // --- simge yapılar: hâl başına bir ağ (uzak ayrıntı); biçimi bilinmeyen hâl saydam ve altın çizgili
    const solidMat = new T.MeshLambertNodeMaterial({ vertexColors: true });
    const ghostMat = new T.MeshBasicNodeMaterial({ color: 0xf2e6c4, transparent: true, opacity: 0.22, depthWrite: false });
    const kenarMat = new T.LineBasicNodeMaterial({ color: GOLD, transparent: true, opacity: 0.95 });
    birak(solidMat, ghostMat, kenarMat);
    for (const y of z.yapilar) {
      const geo = geoOf(y.geo);
      const grp = new T.Group();
      grp.position.set(y.x, y.y, y.z);
      grp.rotation.y = y.ry;
      if (y.look === 'hayalet') {
        const m = new T.Mesh(geo, ghostMat);
        const eg = new EdgesGeometry(geo, 28);
        const l = new T.LineSegments(eg, kenarMat);
        m.renderOrder = l.renderOrder = 2;
        grp.add(m, l);
        birak(geo, eg);
        sec(m, y.id);
      } else {
        const m = new T.Mesh(geo, solidMat);
        m.castShadow = m.receiveShadow = golge;
        grp.add(m);
        birak(geo);
        sec(m, y.id);
      }
      root.add(grp);
      this.yapilar.push({ obj: grp, from: y.from, to: y.to, ilk: y.ilk, son: y.son });
    }

    // --- kayıp yapıların izi: yalnız altın kontur
    const izMat = new T.LineBasicNodeMaterial({ color: GOLD, transparent: true, opacity: 0.7 });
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

    let gorunen = 0;
    for (const g of this.evler) {
      const vis = yil >= g.ilk && yil <= g.son + COKME;
      g.mesh.visible = vis;
      if (vis) {
        g.mesh.count = sayiAt(g.froms, yil);
        gorunen += g.mesh.count;
      }
    }
    this.gorunenEv = gorunen;

    for (const s of this.surlar) {
      const k = surOrani(s, yil);
      s.mesh.visible = k > 0.001;
      s.k.value = k;
    }
    for (const y of this.yapilar) {
      const s = halOlcegi(y, yil);
      y.obj.visible = s > 0;
      y.obj.scale.y = Math.max(s, 0.001);
    }
    for (const iz of this.izler) iz.obj.visible = yil >= iz.from && yil <= iz.to;

    const { yangin, guc } = yanginGucu(yil);
    if (yangin) {
      const [mx, mz] = toXZ(yangin.lat, yangin.lon);
      this.fMerkez.value.set(mx, mz);
      this.fEksen.value.set(yangin.rx, yangin.rz);
      this.fAci.value = (yangin.aci * Math.PI) / 180;
    }
    this.fGuc.value = guc;
    this.motor.isikKaris(guc * 0.8);
    this.golge();
    this.motor.kick();
    this.sureler.push(performance.now() - t0);
    if (this.sureler.length > 600) this.sureler.splice(0, this.sureler.length - 600);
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

  /** Görünen grup sayısı (çizim çağrısı tahmini için). */
  gorunenGrup(): number {
    return this.evler.reduce((a, g) => a + (g.mesh.visible ? 1 : 0), 0);
  }

  birak() {
    this.olu = true;
    this.dur();
    if (this.golgeZaman) clearTimeout(this.golgeZaman);
    this.motor.isikKaris(0);
  }
}
