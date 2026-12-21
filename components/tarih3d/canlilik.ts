// Canlılık katmanı (Faz 9, K-70): gemiler ve kayıklar yollarında, martılar iskelelerin üstünde, bacalardan duman,
// kameranın yakınında sokakta yürüyen insanlar. Hepsi temsilî ve maket ölçeğinde (lib/tarih3d/canli.ts).
//
// Bütçe (araştırma 12 §7): tür başına bir örnekli ağ; gemi ve martı yerleri işlemcide (≤ ~150 örnek), kürek, kanat,
// duman ve yürüyüş köşe gölgelendiricide. Kare sınırı seviyeden (Hafif 30 fps). Hareket azaltmada döngü kurulmaz:
// sahne “donmuş fotoğraf” olur (her şey yerinde, kımıldamaz). Gölge düşürmezler (gölge haritası donuk kalır).
import * as T from 'three/webgpu';
import { abs, attribute, float, fract, instanceIndex, mix, normalView, positionLocal, select, sin, smoothstep, uniform, vec3, vertexColor } from 'three/tsl';
import * as K from '@/lib/tarih3d/kit';
import { renkle } from '@/lib/tarih3d/uret';
import {
  CANLI_BUTCE,
  CANLI_SIKLIK,
  GEMI_TARIFLERI,
  GEMI_TURLERI,
  INSAN_OLCEK,
  INSAN_UZAKLIK,
  KUS_OLCEK,
  YAKIN_YARICAP,
  evDumani,
  gemi,
  gemiDumani,
  gemiKonumu,
  gemiSayisi,
  karma,
  kiyafet,
  kusKonumu,
  kusPlani,
  yaya,
  yollar as tumYollar,
  yuzeyY,
  type Gemi,
  type GemiKonum,
  type GemiTuru,
  type KiyafetDonemi,
  type Kus,
  type KusKonum,
  type YolId,
} from '@/lib/tarih3d/canli';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dumanGeo, izGeo, martiGeo, ucgenSayisi, yayaGeo } from '@/lib/tarih3d/canliKit';
import type { Heightfield } from '@/lib/tarih3d/geo';
import { yuzdelik, type Seviye } from './kalite';
import type { Motor } from './motor';
import { kanitBoyasi, kanitla } from './kanitBoya';

/** Canlıların kanıt düzeyi: temsilî (kanitNo('temsilî')). */
const TEMSILI = 3;

/** Ayakta ev: kararlı kimlik, merkez (zemin), y dönmesi, cephe ve derinlik (m), çatı tepesi (zeminden m). */
export type EvGezici = (x: number, z: number, r: number, cb: (id: number, x: number, y: number, z: number, ry: number, w: number, d: number, h: number) => void) => void;

export type CanlilikOpts = {
  motor: Motor;
  seviye: Seviye;
  /** Hareket azaltma: döngü yok, sahne donuk. */
  azalt: boolean;
  hf: Heightfield;
  /** Arazinin çizildiği ızgara adımı (yaya çizilen yüzeyde dursun). */
  stride: number;
  /** Nesneler buraya eklenir (yoksa motorun sahnesine). */
  root?: T.Object3D;
  /** Ayakta evler (insan ve ev dumanı); verilmezse ikisi de yok. */
  evler?: EvGezici;
  /** Yalnız bu yollar ve türler (XI: kuşatmada Haliç zincirle kapalı). */
  yollar?: readonly YolId[];
  turler?: readonly GemiTuru[];
  /** Ek duman kaynakları (ordugâh ocakları): x, y, z. */
  ocaklar?: readonly (readonly [number, number, number])[];
  /** Gemiye dokununca kart. */
  secFn?: (o: T.Object3D, fn: (h: T.Intersection) => string | null) => void;
};

export type CanlilikBilgi = { gemi: number; kus: number; insan: number; duman: number; cagri: number; ucgen: number; cpuP95: number; cpuMax: number };

/** Kaynak başına duman topağı (evreleri kaydırılmış: sürekli bir sütun). */
const PUF = 5;
/** Poyraz: duman güneybatıya sürüklenir (m/s; x doğu, z güney). */
const RUZGAR: [number, number] = [-1.5, 1.1];
/** Hareket azaltmada donuk an (s): gemiler yollarına dağılmış, yayalar yürür hâlde. */
const DONUK_T = 37;
/** Figür renkleri alçı tonuna biraz çekilir (maketin boyanmış figürleri; renk dönemi okutur). */
const ALCI = new T.Color(0xe6dfd0);
const TEN = new T.Color(0xc9a184);
const ALT = new T.Color(0x3d3630);

const VAPUR_RENK = { [K.M.govde]: 0xb3ab9c, [K.M.kursun]: 0x7a756c };
/** Tür başına gövde, kürek (borda genişliği, kürek boyu) ve dümen suyu (kıç x, en, iz boyu). Uzaktan gemiyi izi seçtirir. */
const GEMI_KIT: Record<GemiTuru, { gov: () => T.BufferGeometry; kurek: [number, number]; iz: [number, number, number] }> = {
  kayik: { gov: () => renkle(K.kayik(), 'alci'), kurek: [1.6, 2.8], iz: [-4, 1.6, 14] },
  kurekli: { gov: () => renkle(K.kadirga(true, 12), 'alci'), kurek: [5, 6], iz: [-19, 5, 45] },
  yelkenli: { gov: () => renkle(K.karaka(), 'alci'), kurek: [0, 0], iz: [-14, 8, 35] },
  carkli: { gov: () => renkle(K.vapur(true), 'alci', VAPUR_RENK), kurek: [0, 0], iz: [-25, 8, 80] },
  vapur: { gov: () => renkle(K.vapur(false), 'alci', VAPUR_RENK), kurek: [0, 0], iz: [-29, 8, 90] },
};
const KOPUK = new T.Color(0x98a6a4);
const SU = new T.Color(0x1b2b31);

/** Geminin geometrisi: gövde (kürek niteliğiyle) + dümen suyu (`iz` 1). */
function gemiGeo(tur: GemiTuru): T.BufferGeometry {
  const k = GEMI_KIT[tur];
  const gov = kurekNiteligi(k.gov(), k.kurek[0], k.kurek[1]);
  gov.setAttribute('iz', new T.BufferAttribute(new Float32Array(gov.getAttribute('position').count), 1));
  const iz = izGeo(k.iz[0], k.iz[1], k.iz[2], [KOPUK.r, KOPUK.g, KOPUK.b], [SU.r, SU.g, SU.b]);
  const n = iz.getAttribute('position').count;
  iz.setAttribute('kurek', new T.BufferAttribute(new Float32Array(n), 1));
  iz.setAttribute('iz', new T.BufferAttribute(new Float32Array(n).fill(1), 1));
  const g = mergeGeometries([gov, iz]);
  gov.dispose();
  iz.dispose();
  if (!g) throw new Error('canlılık: gemi geometrisi birleşmedi');
  g.computeBoundingSphere();
  return g;
}

/** `kurek`: bordanın (`B/2`) dışında kalan köşeler küreğin bordadan uzaklığıyla 0–1 (uç 1). */
function kurekNiteligi(g: T.BufferGeometry, B: number, boy: number): T.BufferGeometry {
  const pos = g.getAttribute('position');
  const k = new Float32Array(pos.count);
  if (B > 0) for (let i = 0; i < pos.count; i++) k[i] = Math.min(1, Math.max(0, (Math.abs(pos.getZ(i)) - B / 2 - 0.15) / boy));
  g.setAttribute('kurek', new T.BufferAttribute(k, 1));
  g.computeBoundingSphere();
  return g;
}

/** Y dönmeli, eşit ölçekli örnek matrisi (sütun sıralı), doğrudan diziye. */
function matrisYaz(a: Float32Array, i: number, x: number, y: number, z: number, ry: number, s: number) {
  const c = Math.cos(ry) * s;
  const n = Math.sin(ry) * s;
  const o = i * 16;
  a[o] = c;
  a[o + 1] = 0;
  a[o + 2] = -n;
  a[o + 3] = 0;
  a[o + 4] = 0;
  a[o + 5] = s;
  a[o + 6] = 0;
  a[o + 7] = 0;
  a[o + 8] = n;
  a[o + 9] = 0;
  a[o + 10] = c;
  a[o + 11] = 0;
  a[o + 12] = x;
  a[o + 13] = y;
  a[o + 14] = z;
  a[o + 15] = 1;
}

type GemiAgi = { tur: GemiTuru; mesh: T.InstancedMesh; geo: T.BufferGeometry; liste: Gemi[]; ucgen: number; yol: Float32Array };
type YayaAgi = { mesh: T.InstancedMesh; geo: T.BufferGeometry; yon: Float32Array; renk: Float32Array; bas: Float32Array; egim: Float32Array; merkez: Float32Array; ucgen: number };

export class Canlilik {
  readonly root = new T.Group();
  private tU = uniform(0);
  private t0 = performance.now();
  private yil = Number.NaN;
  private butce: (typeof CANLI_BUTCE)[Seviye];
  private siklik: number;
  private acik = true;
  private olu = false;
  private silAnim: (() => void) | null = null;
  private silDenetim: (() => void) | null = null;
  private malzemeler: T.Material[] = [];
  private gemiler: GemiAgi[] = [];
  private gemiOnbellek = new Map<string, Gemi>();
  private kuslar: Kus[];
  private kusMesh: T.InstancedMesh;
  private kusGeo: T.BufferGeometry;
  private dumanMesh: T.InstancedMesh;
  private dumanGeo: T.BufferGeometry;
  private dKaynak: Float32Array;
  private dHiz: Float32Array;
  private dParam: Float32Array;
  private dumanKap: number;
  /** Duman dizisinde gemi kaynaklarının sayısı (her karede güncellenir) ve toplam kaynak. */
  private dumanGemi: { ag: GemiAgi; i: number }[] = [];
  private dumanToplam = 0;
  private yayaMat: T.MeshLambertNodeMaterial;
  private yayalar: { erkek: YayaAgi; kadin: YayaAgi } | null = null;
  private yayaDonemi: KiyafetDonemi | null = null;
  private yayaSayisi = 0;
  private sonOrnek = { x: Number.NaN, z: Number.NaN, d: 0, t: 0, yil: Number.NaN };
  private sureler: number[] = [];
  private gk: GemiKonum = { x: 0, z: 0, dx: 1, dz: 0, durgun: false };
  private kk: KusKonum = { x: 0, y: 0, z: 0, ry: 0, yatis: 0 };
  private kusM = new T.Matrix4();
  private kusQ = new T.Quaternion();
  private kusE = new T.Euler(0, 0, 0, 'YXZ');
  private kusP = new T.Vector3();
  private kusS = new T.Vector3(KUS_OLCEK, KUS_OLCEK, KUS_OLCEK);

  constructor(private o: CanlilikOpts) {
    this.butce = CANLI_BUTCE[o.seviye];
    this.siklik = CANLI_SIKLIK[o.seviye];
    this.root.name = 'canlilik';
    const t = this.tU;

    // --- gemiler: tür başına bir ağ; kürek uçları iner kalkar, gövde hafifçe yükselip alçalır; dümen suyu yalnız
    // yolda (iskelede bekleyen geminin izi suyun altına iner, kürekleri durur)
    const gemiMat = new T.MeshLambertNodeMaterial();
    // kanıt katmanında (Faz 14) canlılar temsilîdir: gemi, martı, yaya, duman
    kanitla(gemiMat, float(TEMSILI), vertexColor().rgb, o.motor.kanit);
    const faz = instanceIndex.toFloat().mul(1.731);
    const kurek = attribute('kurek', 'float');
    const yolda = attribute('gyol', 'float');
    const dip = kurek.mul(sin(t.mul(2.4).add(faz))).mul(0.9).mul(yolda);
    const sal = sin(t.mul(0.9).add(faz)).mul(0.12);
    const bat = attribute('iz', 'float').mul(float(1).sub(yolda)).mul(-30);
    gemiMat.positionNode = positionLocal.add(vec3(0, dip.add(sal).add(bat), 0));
    this.malzemeler.push(gemiMat);
    for (const tur of o.turler ?? GEMI_TURLERI) {
      const tarif = GEMI_TARIFLERI[tur];
      const kap = Math.max(0, ...tarif.sayilar.map(([, n]) => Math.max(1, Math.round(n * this.siklik))));
      if (!kap) continue;
      const geo = this.o.seviye === 'hafif' ? K.ayrintiyla('uzak', () => gemiGeo(tur)) : gemiGeo(tur);
      const yol = new Float32Array(kap);
      geo.setAttribute('gyol', new T.InstancedBufferAttribute(yol, 1));
      const mesh = new T.InstancedMesh(geo, gemiMat, kap);
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.name = `canli-${tur}`;
      this.root.add(mesh);
      const ag: GemiAgi = { tur, mesh, geo, liste: [], ucgen: ucgenSayisi(geo), yol };
      this.gemiler.push(ag);
      o.secFn?.(mesh, (h) => (h.instanceId !== undefined && h.instanceId < mesh.count ? `canli:${tur}` : null));
    }
    // --- martılar: daire çizer, kanat uçları çırpar; arada süzülür
    this.kuslar = kusPlani(this.siklik);
    this.kusGeo = martiGeo();
    const kusMat = new T.MeshLambertNodeMaterial();
    kanitla(kusMat, float(TEMSILI), vertexColor().rgb, o.motor.kanit);
    const kf = instanceIndex.toFloat().mul(2.39);
    const suzul = smoothstep(-0.2, 0.6, sin(t.mul(0.55).add(kf.mul(0.37))));
    kusMat.positionNode = positionLocal.add(vec3(0, attribute('kanat', 'float').mul(sin(t.mul(10).add(kf))).mul(suzul).mul(0.38 * KUS_OLCEK), 0));
    this.malzemeler.push(kusMat);
    this.kusMesh = new T.InstancedMesh(this.kusGeo, kusMat, Math.max(1, this.kuslar.length));
    this.kusMesh.count = this.kuslar.length;
    this.kusMesh.frustumCulled = false;
    this.kusMesh.name = 'canli-marti';
    this.root.add(this.kusMesh);

    // --- duman: kaynak başına evreleri kaydırılmış topaklar; yükselir, büyür, rüzgârla sürüklenir, söner
    const gemiDumanKap = this.gemiler.filter((g) => g.tur === 'carkli' || g.tur === 'vapur').reduce((a, g) => a + g.mesh.instanceMatrix.count, 0);
    this.dumanKap = (gemiDumanKap + (o.ocaklar?.length ?? 0) + (o.evler ? this.butce.duman : 0)) * PUF;
    this.dumanGeo = dumanGeo(o.seviye === 'hafif' ? 0 : 1);
    const n = Math.max(1, this.dumanKap);
    this.dKaynak = new Float32Array(n * 3);
    this.dHiz = new Float32Array(n * 2);
    this.dParam = new Float32Array(n * 3);
    this.dumanGeo.setAttribute('dkaynak', new T.InstancedBufferAttribute(this.dKaynak, 3));
    this.dumanGeo.setAttribute('dhiz', new T.InstancedBufferAttribute(this.dHiz, 2));
    this.dumanGeo.setAttribute('dparam', new T.InstancedBufferAttribute(this.dParam, 3));
    // ışıksız: yüzeyleri gölgelenmez, yumuşak bir topak gibi görünür (gölgeli ikosahedron taşa benziyordu)
    const dumanMat = new T.MeshBasicNodeMaterial({ color: 0xd6d0c6, transparent: true, depthWrite: false });
    const dk = attribute('dkaynak', 'vec3');
    const dh = attribute('dhiz', 'vec2');
    const dp = attribute('dparam', 'vec3'); // evre, ölçek, ömür (s)
    const yas = fract(t.div(dp.z).add(dp.x));
    const sn = yas.mul(dp.z);
    const merkez = dk.add(vec3(sn.mul(RUZGAR[0]).sub(sn.mul(dh.x)), yas.mul(16).mul(dp.y), sn.mul(RUZGAR[1]).sub(sn.mul(dh.y))));
    dumanMat.positionNode = merkez.add(positionLocal.mul(dp.y.mul(yas.mul(2.2).add(0.6))));
    // kenara doğru saydamlaşır (küre normaliyle): köşeli taş değil, yumuşak bir topak
    const kenar = smoothstep(0.05, 0.85, abs(normalView.z));
    dumanMat.opacityNode = float(1).sub(yas).mul(smoothstep(0, 0.12, yas)).mul(kenar).mul(0.5);
    // ışıksız olduğu için gök kararınca (Faz 10) kendisi kararır: gece açık gri parlamasın
    dumanMat.colorNode = mix(vec3(0xd6 / 255, 0xd0 / 255, 0xc6 / 255).mul(float(1).sub(o.motor.gece.mul(0.78))), kanitBoyasi(float(TEMSILI)), o.motor.kanit);
    this.malzemeler.push(dumanMat);
    this.dumanMesh = new T.InstancedMesh(this.dumanGeo, dumanMat, n);
    this.dumanMesh.count = 0;
    this.dumanMesh.frustumCulled = false;
    this.dumanMesh.renderOrder = 3;
    this.dumanMesh.name = 'canli-duman';
    this.root.add(this.dumanMesh);

    // --- yayalar: sokakta gidip gelir (yönüne döner), bacaklar adım atar, yokuşu izler; renk dönemden
    const yy = attribute('yyon', 'vec4'); // yön x, yön z, yarı yol, evre
    const ym = attribute('ymerkez', 'vec3');
    const u = t.mul(1.25).div(yy.z.mul(2)).add(yy.w);
    const f = fract(u);
    const yol = abs(f.mul(2).sub(1)).mul(2).sub(1).mul(yy.z);
    const ileri = select(f.greaterThanEqual(0.5), float(1), float(-1));
    const rel = positionLocal.sub(ym);
    const boyuna = rel.x.mul(yy.x).add(rel.z.mul(yy.y));
    // geri dönerken figür yönüne döner: boyuna ekseninde aynala
    const ayna = boyuna.mul(float(1).sub(ileri));
    const adim = sin(t.mul(7.5).add(yy.w.mul(40))).mul(attribute('bacak', 'float')).mul(0.2 * INSAN_OLCEK).mul(ileri);
    const kay = yol.sub(ayna).add(adim);
    this.yayaMat = new T.MeshLambertNodeMaterial();
    this.yayaMat.positionNode = positionLocal.add(vec3(yy.x.mul(kay), attribute('yegim', 'float').mul(yol), yy.y.mul(kay)));
    const p = attribute('parca', 'float');
    kanitla(
      this.yayaMat,
      float(TEMSILI),
      select(p.lessThan(0.5), attribute('yrenk', 'vec3'), select(p.lessThan(1.5), attribute('ybas', 'vec3'), select(p.lessThan(2.5), vec3(TEN.r, TEN.g, TEN.b), vec3(ALT.r, ALT.g, ALT.b)))),
      o.motor.kanit,
    );
    this.malzemeler.push(this.yayaMat);

    (o.root ?? o.motor.scene).add(this.root);
    if (o.azalt) {
      this.tU.value = DONUK_T;
      // donuk sahnede de kamera gezdikçe yakındaki insanlar ve dumanlar yenilenir
      this.silDenetim = o.motor.ekleAnim((now) => {
        if (this.yakinlik(now)) this.yerlestir(DONUK_T);
        return false;
      });
    } else this.silAnim = o.motor.canliEkle(this.butce.fps, this.kare);
  }

  /** Sürekli döngünün karesi: zaman, gemi ve martı yerleri, gemi dumanı; gerekirse yakındakiler yeniden seçilir. */
  private kare = (now: number) => {
    if (!this.acik || this.olu) return;
    const c0 = performance.now();
    const t = (now - this.t0) / 1000;
    this.tU.value = t;
    this.yakinlik(now);
    this.yerlestir(t);
    this.sureler.push(performance.now() - c0);
    if (this.sureler.length > 600) this.sureler.splice(0, this.sureler.length - 600);
  };

  /** Yılın gemileri, kıyafeti, dumanı. Kaydırıcıda her karede çağrılabilir (ucuz). */
  setYil(yil: number) {
    if (this.olu) return;
    const once = this.yil;
    this.yil = yil;
    const izin = this.o.yollar ? new Set(this.o.yollar) : null;
    const ys = tumYollar();
    for (const ag of this.gemiler) {
      const n = gemiSayisi(ag.tur, yil, this.siklik);
      ag.liste.length = 0;
      for (let i = 0; i < n; i++) {
        const k = `${ag.tur}#${i}`;
        let g = this.gemiOnbellek.get(k);
        if (!g) this.gemiOnbellek.set(k, (g = gemi(ag.tur, i)));
        if (izin && !izin.has(ys[g.yol].id)) continue;
        ag.liste.push(g);
      }
      ag.mesh.count = Math.min(ag.liste.length, ag.mesh.instanceMatrix.count);
    }
    const d = kiyafet(yil);
    const yeniDonem = !!this.o.evler && d !== this.yayaDonemi;
    if (yeniDonem) this.yayaKur(d);
    // kıyafet dönemi değiştiyse ya da yıl çok sıçradıysa yakındakiler hemen, yoksa en çok 0,4 sn'de bir seçilir
    this.yakinlik(performance.now(), yeniDonem || !(Math.abs(yil - once) < 30));
    this.yerlestir(this.o.azalt ? DONUK_T : (performance.now() - this.t0) / 1000);
    this.o.motor.kick();
  }

  /** Canlılığı aç/kapat (Zaman sayfasındaki düğme). Kapalıyken döngü durur, hiçbir şey çizilmez. */
  setAcik(on: boolean) {
    if (this.olu || on === this.acik) return;
    this.acik = on;
    this.root.visible = on;
    if (!this.o.azalt) {
      if (on && !this.silAnim) this.silAnim = this.o.motor.canliEkle(this.butce.fps, this.kare);
      else if (!on && this.silAnim) {
        this.silAnim();
        this.silAnim = null;
      }
    }
    if (on) {
      this.sonOrnek.t = 0;
      this.yakinlik(performance.now(), true);
      this.yerlestir(this.o.azalt ? DONUK_T : (performance.now() - this.t0) / 1000);
    }
    this.o.motor.kick();
  }

  get acikMi(): boolean {
    return this.acik;
  }

  // ------------------------------------------------------------ yerleştirme

  private yerlestir(t: number) {
    for (const ag of this.gemiler) {
      const a = ag.mesh.instanceMatrix.array as Float32Array;
      for (let i = 0; i < ag.mesh.count; i++) {
        const g = ag.liste[i];
        const p = gemiKonumu(g, t, this.gk);
        // gemi kiti +x yönünde uzanır: yerel x → (cos ry, −sin ry)
        matrisYaz(a, i, p.x, 0, p.z, Math.atan2(-p.dz, p.dx), g.olcek);
        ag.yol[i] = p.durgun ? 0 : 1;
      }
      if (ag.mesh.count) {
        ag.mesh.instanceMatrix.needsUpdate = true;
        (ag.geo.getAttribute('gyol') as T.InstancedBufferAttribute).needsUpdate = true;
        ag.mesh.boundingSphere = null; // dokunarak seçim güncel yerlerden
      }
    }
    for (let i = 0; i < this.kuslar.length; i++) {
      const k = kusKonumu(this.kuslar[i], t, this.kk);
      this.kusE.set(k.yatis, k.ry, 0);
      this.kusQ.setFromEuler(this.kusE);
      this.kusP.set(k.x, k.y, k.z);
      this.kusMesh.setMatrixAt(i, this.kusM.compose(this.kusP, this.kusQ, this.kusS));
    }
    this.kusMesh.instanceMatrix.needsUpdate = true;
    // gemi dumanı: kaynak bacanın tepesi, hız geminin hızı (duman geride iz bırakır)
    if (this.dumanGemi.length) {
      for (let gi = 0; gi < this.dumanGemi.length; gi++) {
        const { ag, i } = this.dumanGemi[gi];
        const g = i < ag.mesh.count ? ag.liste[i] : undefined;
        if (!g) {
          // gemi yıl değişince sahneden çıktı (bir sonraki seçime dek): dumanı gizle
          for (let k = 0; k < PUF; k++) this.dKaynak[(gi * PUF + k) * 3 + 1] = -1000;
          continue;
        }
        const p = gemiKonumu(g, t, this.gk);
        const [bx, by] = K.VAPUR_BACA[ag.tur === 'carkli' ? 'carkli' : 'vapur'];
        const s = g.olcek;
        const v = p.durgun ? 0 : g.hiz;
        for (let k = 0, j = gi * PUF; k < PUF; k++, j++) {
          this.dKaynak[j * 3] = p.x + p.dx * bx * s;
          this.dKaynak[j * 3 + 1] = by * s;
          this.dKaynak[j * 3 + 2] = p.z + p.dz * bx * s;
          this.dHiz[j * 2] = p.dx * v;
          this.dHiz[j * 2 + 1] = p.dz * v;
        }
      }
      (this.dumanGeo.getAttribute('dkaynak') as T.InstancedBufferAttribute).needsUpdate = true;
      (this.dumanGeo.getAttribute('dhiz') as T.InstancedBufferAttribute).needsUpdate = true;
    }
  }

  /**
   * Kameranın çevresindeki insanları ve duman kaynaklarını seçer: hedef 120 m'den çok kaydıysa, uzaklık çok
   * değiştiyse ya da yıl değiştiyse (en çok 0,4 sn'de bir). Seçim ev kimliğine bağlı: aynı ev hep aynı yayayı verir.
   */
  private yakinlik(now: number, zorla = false): boolean {
    if (!this.acik) return false;
    const m = this.o.motor;
    const hx = m.target.x;
    const hz = m.target.z;
    const dist = m.camera.position.distanceTo(m.target);
    const s = this.sonOrnek;
    const kaydi = !(Math.hypot(hx - s.x, hz - s.z) < 120) || Math.abs(dist - s.d) > s.d * 0.3 || this.yil !== s.yil;
    if (!kaydi) return false;
    if (!zorla && now - s.t < 400) return false;
    s.x = hx;
    s.z = hz;
    s.d = dist;
    s.t = now;
    s.yil = this.yil;
    this.ornekle(hx, hz, dist);
    return true;
  }

  private ornekle(hx: number, hz: number, dist: number) {
    const o = this.o;
    const yil = this.yil;
    // duman kaynakları: önce gemiler, sonra ocaklar, sonra evler
    this.dumanGemi = [];
    for (const ag of this.gemiler)
      if ((ag.tur === 'carkli' || ag.tur === 'vapur') && gemiDumani(ag.tur, yil)) for (let i = 0; i < ag.mesh.count; i++) this.dumanGemi.push({ ag, i });
    let kaynak = 0;
    const puf = (x: number, y: number, z: number, olcek: number, omur: number, tohum: number) => {
      for (let k = 0; k < PUF; k++) {
        const j = kaynak * PUF + k;
        if (j >= this.dumanKap) return;
        this.dKaynak[j * 3] = x;
        this.dKaynak[j * 3 + 1] = y;
        this.dKaynak[j * 3 + 2] = z;
        this.dHiz[j * 2] = 0;
        this.dHiz[j * 2 + 1] = 0;
        this.dParam[j * 3] = k / PUF + karma(tohum, 9) * 0.2;
        this.dParam[j * 3 + 1] = olcek;
        this.dParam[j * 3 + 2] = omur;
      }
      kaynak++;
    };
    for (const g of this.dumanGemi) puf(0, 0, 0, 1.5, 7, g.i * 31 + g.ag.tur.length);
    for (const [x, y, z] of o.ocaklar ?? []) puf(x, y + 2, z, 2.6, 10, Math.round(x * 7 + z));

    // evler: yakındaki ayakta evlerden kararlı seçim
    const insanlar: number[] = [];
    const dumanlar: number[] = [];
    if (o.evler) {
      const insanVar = dist < INSAN_UZAKLIK;
      const rI = YAKIN_YARICAP;
      const rD = Math.min(3200, Math.max(700, dist * 0.6));
      const evDuman = evDumani(yil);
      const dumanOran = 0.05;
      const ev: number[] = [];
      const r = Math.max(insanVar ? rI : 0, evDuman ? rD : 0);
      if (r > 0)
        o.evler(hx, hz, r, (id, x, y, z, ry, w, d, h) => {
          const uz = Math.hypot(x - hx, z - hz);
          const insan = insanVar && uz < rI && karma(id, 1) < this.butce.insanOran;
          const duman = evDuman && uz < rD && karma(id, 2) < dumanOran;
          if (!insan && !duman) return;
          const k = ev.length / 8;
          ev.push(id, x, y, z, ry, w, d, h);
          if (insan) insanlar.push(k, uz);
          if (duman) dumanlar.push(k, uz);
        });
      // yakından uzağa, bütçe kadar
      const sirala = (a: number[], n: number) => {
        const idx: number[] = [];
        for (let i = 0; i < a.length; i += 2) idx.push(i);
        idx.sort((p, q) => a[p + 1] - a[q + 1]);
        return idx.slice(0, n).map((i) => a[i]);
      };
      const evI = sirala(insanlar, this.butce.insan);
      const evD = sirala(dumanlar, this.butce.duman);
      for (const k of evD) {
        const b = k * 8;
        puf(ev[b + 1], ev[b + 2] + ev[b + 7] + 0.5, ev[b + 3], 1.1, 9, ev[b]);
      }
      this.yayaDoldur(evI.map((k) => ev.slice(k * 8, k * 8 + 8)));
    }
    this.dumanToplam = kaynak;
    this.dumanMesh.count = Math.min(this.dumanKap, kaynak * PUF);
    for (const ad of ['dkaynak', 'dhiz', 'dparam']) (this.dumanGeo.getAttribute(ad) as T.InstancedBufferAttribute).needsUpdate = true;
  }

  // ------------------------------------------------------------ yayalar

  /** Dönemin figürleriyle iki ağ (erkek, kadın) kurar; öncekiler bırakılır. */
  private yayaKur(d: KiyafetDonemi) {
    this.yayaBirak();
    this.yayaDonemi = d;
    const kap = Math.max(1, this.butce.insan);
    const ag = (kadin: boolean): YayaAgi => {
      const geo = yayaGeo(d.siluet, d.bas, kadin);
      const yon = new Float32Array(kap * 4);
      const renk = new Float32Array(kap * 3);
      const bas = new Float32Array(kap * 3);
      const egim = new Float32Array(kap);
      const merkez = new Float32Array(kap * 3);
      geo.setAttribute('yyon', new T.InstancedBufferAttribute(yon, 4));
      geo.setAttribute('yrenk', new T.InstancedBufferAttribute(renk, 3));
      geo.setAttribute('ybas', new T.InstancedBufferAttribute(bas, 3));
      geo.setAttribute('yegim', new T.InstancedBufferAttribute(egim, 1));
      geo.setAttribute('ymerkez', new T.InstancedBufferAttribute(merkez, 3));
      const mesh = new T.InstancedMesh(geo, this.yayaMat, kap);
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.name = kadin ? 'canli-yaya-kadin' : 'canli-yaya';
      this.root.add(mesh);
      return { mesh, geo, yon, renk, bas, egim, merkez, ucgen: ucgenSayisi(geo) };
    };
    this.yayalar = { erkek: ag(false), kadin: ag(true) };
  }

  private yayaBirak() {
    if (!this.yayalar) return;
    for (const a of [this.yayalar.erkek, this.yayalar.kadin]) {
      this.root.remove(a.mesh);
      a.geo.dispose();
      a.mesh.dispose();
    }
    this.yayalar = null;
  }

  private yayaDoldur(evler: number[][]) {
    const y = this.yayalar;
    const d = this.yayaDonemi;
    if (!y || !d) return;
    const { hf, stride } = this.o;
    const c = new T.Color();
    const n = { erkek: 0, kadin: 0 };
    for (const [id, x, , z, ry, w, dd] of evler) {
      // evin önü (+z yerel) sokak; yürüyüş sokak boyunca (yerel x)
      const fx = Math.sin(ry);
      const fz = Math.cos(ry);
      const ax = x + fx * (dd / 2 + 2.4);
      const az = z + fz * (dd / 2 + 2.4);
      const ay = yuzeyY(hf, stride, ax, az);
      if (ay < 0.4) continue; // kıyı evinin önü suya düştüyse yürüyen yok
      const yon = karma(id, 5) < 0.5 ? 1 : -1;
      const sx = Math.cos(ry) * yon;
      const sz = -Math.sin(ry) * yon;
      const L = Math.min(16, Math.max(5, w * (1 + 2 * karma(id, 3))));
      const egim = (yuzeyY(hf, stride, ax + sx * L, az + sz * L) - yuzeyY(hf, stride, ax - sx * L, az - sz * L)) / (2 * L);
      const g = yaya(d, karma(id, 6), karma(id, 7), karma(id, 8));
      const a = g.kadin ? y.kadin : y.erkek;
      const i = g.kadin ? n.kadin++ : n.erkek++;
      if (i >= a.mesh.instanceMatrix.count) continue;
      matrisYaz(a.mesh.instanceMatrix.array as Float32Array, i, ax, ay, az, Math.atan2(-sz, sx), INSAN_OLCEK);
      a.yon.set([sx, sz, L, karma(id, 4)], i * 4);
      c.set(g.govde).lerp(ALCI, 0.28);
      a.renk.set([c.r, c.g, c.b], i * 3);
      c.set(g.bas).lerp(ALCI, 0.18);
      a.bas.set([c.r, c.g, c.b], i * 3);
      a.egim[i] = egim;
      a.merkez.set([ax, ay, az], i * 3);
    }
    for (const [a, k] of [
      [y.erkek, n.erkek],
      [y.kadin, n.kadin],
    ] as const) {
      a.mesh.count = Math.min(k, a.mesh.instanceMatrix.count);
      a.mesh.instanceMatrix.needsUpdate = true;
      for (const ad of ['yyon', 'yrenk', 'ybas', 'yegim', 'ymerkez']) (a.geo.getAttribute(ad) as T.InstancedBufferAttribute).needsUpdate = true;
    }
    this.yayaSayisi = y.erkek.mesh.count + y.kadin.mesh.count;
  }

  // ------------------------------------------------------------ ölçüm, bırakma

  bilgi(): CanlilikBilgi {
    let cagri = 0;
    let ucgen = 0;
    let gemiN = 0;
    const say = (mesh: T.InstancedMesh, tri: number) => {
      if (!this.acik || !mesh.visible || !mesh.count) return;
      cagri++;
      ucgen += tri * mesh.count;
    };
    for (const g of this.gemiler) {
      say(g.mesh, g.ucgen);
      gemiN += g.mesh.count;
    }
    say(this.kusMesh, ucgenSayisi(this.kusGeo));
    say(this.dumanMesh, ucgenSayisi(this.dumanGeo));
    if (this.yayalar) {
      say(this.yayalar.erkek.mesh, this.yayalar.erkek.ucgen);
      say(this.yayalar.kadin.mesh, this.yayalar.kadin.ucgen);
    }
    const a = [...this.sureler].sort((x, y) => x - y);
    return {
      gemi: gemiN,
      kus: this.kusMesh.count,
      insan: this.yayaSayisi,
      duman: this.dumanToplam,
      cagri,
      ucgen,
      cpuP95: yuzdelik(a, 95),
      cpuMax: a.length ? a[a.length - 1] : 0,
    };
  }

  olcumSifirla() {
    this.sureler = [];
  }

  /** Döngüyü durdur, her şeyi bırak (bir kez). */
  birak() {
    if (this.olu) return;
    this.olu = true;
    this.silAnim?.();
    this.silAnim = null;
    this.silDenetim?.();
    this.silDenetim = null;
    this.root.parent?.remove(this.root);
    this.yayaBirak();
    for (const g of this.gemiler) {
      g.geo.dispose();
      g.mesh.dispose();
    }
    this.kusGeo.dispose();
    this.kusMesh.dispose();
    this.dumanGeo.dispose();
    this.dumanMesh.dispose();
    for (const m of this.malzemeler) m.dispose();
  }
}
