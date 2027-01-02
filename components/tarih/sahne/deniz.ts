// Deniz: rüzgâr tayfından dalga (su-dalga), canlı kırışık, ışık ağı ve köpük dokuları (su-doku), yüzey gölgelendiricisi
// (su-cizim) ve su altındaki yüzeylerin ışığı (su-isik). Kapalı su istenirse sahneyi gerçekten yansıtır; gemiler iz bırakır.
//
// Ekran görüntüsü (gerçek kırılma ve ekran yansıması): sinema katmanı katı yüzeyleri bitirince rengi ve derinliği `EKRAN`'a koyar;
// su bu birimleri (ekran, ekranD, ekranVar, ekranPx, ekranYF) doğrudan paylaşır, kendi kopyasını almaz. Yansıma için ayrıca yarı
// boy, küçültülmüş düzeyli bir görüntü üretilir (`aks`). Sinema katmanı yoksa ya da en alt basamaktaysa ekranVar 0'dır: dip
// saydamlıkla görünür, yansıma gökten ve (varsa) aynadan gelir.
import * as T from 'three';
import type { SahneVeri } from './tipler';
import type { Hareketli } from './sahne';
import type { IsikBirimleri } from './isik';
import type { Seviye } from '@/components/tarih3d/kalite';
import { evrele, tayfKur, yuzeyOku, type Tayf } from './su-dalga';
import { suDokulari } from './su-doku';
import { KANDIL, KESIT, suParca, suTepe } from './su-cizim';
import { EKRAN, SAYDAM } from './sinema';
import { suOptik } from './su-isik';

type D = NonNullable<SahneVeri['deniz']>;
export interface SuDerinligi {
  tex: T.DataTexture;
  /** x0, z0, 1/en, 1/boy */
  alan: T.Vector4;
}
/** Arazinin su altındaki derinliği (m): kare alanda N×N örnek, yarım duyarlıklı; kıyıda basamak bırakmaz. */
export function* derinlikUret(y: number, odak: [number, number], yari: number, zemin: (x: number, z: number) => number): Generator<void, SuDerinligi> {
  const N = 288;
  const v = new Uint16Array(N * N);
  for (let j = 0; j < N; j++) {
    if (j % 24 === 23) yield;
    for (let i = 0; i < N; i++) v[j * N + i] = T.DataUtils.toHalfFloat(Math.max(-8, Math.min(60, y - zemin(odak[0] - yari + (2 * yari * (i + 0.5)) / N, odak[1] - yari + (2 * yari * (j + 0.5)) / N))));
  }
  const tex = new T.DataTexture(v, N, N, T.RedFormat, T.HalfFloatType);
  tex.minFilter = tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return { tex, alan: new T.Vector4(odak[0] - yari, odak[1] - yari, 1 / (2 * yari), 1 / (2 * yari)) };
}

const DUZEY = {
  hafif: { dalga: 6, k: 0, gemi: 2, en: 72, boy: 84 },
  dengeli: { dalga: 11, k: 1, gemi: 4, en: 128, boy: 120 },
  yuksek: { dalga: 16, k: 2, gemi: 6, en: 190, boy: 160 },
} as const;
const ACI = (164 * Math.PI) / 180;
type Gemi = { h: Hareketli | null; kurek: [number, number]; en: Float32Array; L: number; W: number; cz: number; x: number; z: number; y: number; U: number; yol: number; d: number };

export class Deniz {
  ag: T.Mesh;
  y: number;
  /** Sinema katmanının basamağı (3 tam, 2 dengeli, 1 yalın): ekran yansımasının adımı buna göre azalır */
  incelik = 3;
  tayf: Tayf;
  private rt: T.WebGLRenderTarget | null = null;
  private ayna = new T.PerspectiveCamera();
  private bir: Record<string, { value: unknown }>;
  private gemiler: Gemi[] = [];
  private gA: T.Vector4[];
  private gB: T.Vector4[];
  private gC: T.Vector4[];
  private gD: T.Vector4[];
  private gE: T.Vector4[];
  private t = 0;
  private agVar: boolean;
  private kandiller: T.Vector4[] = [];
  private v2 = new T.Vector2();
  private v3 = new T.Vector3();
  constructor(
    o: D,
    private u: IsikBirimleri,
    gok: { tex: T.Texture; ust: number; don: number; siddet: number },
    gunes: { renk: T.Color; guc: number },
    derinlik: SuDerinligi | null,
    private kalite: Seviye,
  ) {
    const Q = DUZEY[kalite];
    const ic = !(gunes.guc > 0);
    this.y = o.y ?? 0;
    const dalga = o.dalga ?? 0.2;
    const yon = ((o.yon ?? 30) * Math.PI) / 180;
    this.tayf = tayfKur(dalga, yon, Q.dalga);
    const op = suOptik(o);
    const sari = () => Array.from({ length: Q.gemi }, () => new T.Vector4());
    [this.gA, this.gB, this.gC, this.gD, this.gE] = [sari(), sari(), sari(), sari(), sari()];
    const g = this.agKur(Q.en, Q.boy, o.boyut ?? 4200);
    const gr = new T.Vector3(gunes.renk.r, gunes.renk.g, gunes.renk.b).multiplyScalar(Math.max(0, gunes.guc));
    const kisa = this.tayf.kisa;
    this.bir = {
      ...u,
      merkez: { value: new T.Vector3() },
      merkezDon: { value: new T.Vector2(1, 0) },
      aralik: { value: g.aralik },
      dA: { value: this.tayf.a },
      dB: { value: this.tayf.b },
      esik: { value: this.tayf.esik },
      kirA: { value: null },
      kirB: { value: null },
      kopT: { value: null },
      /** x: kırışığın eğimi (kök değişinti), y: dokuda da görünmeyen en kısa dalganın değişintisi */
      kisa: { value: new T.Vector2(Math.sqrt(kisa), kisa * 0.14) },
      ruz: { value: new T.Vector2(Math.cos(yon), Math.sin(yon)) },
      yonlu: { value: ic || dalga < 0.04 ? 0 : 1 },
      damla: { value: o.damla ?? 0 },
      kapali: { value: ic && !(gok.siddet > 0 && derinlik) ? 1 : 0 },
      gok: { value: gok.tex },
      ust: { value: gok.ust * gok.siddet },
      don: { value: gok.don / 360 },
      gunesRenk: { value: gr },
      derin: { value: op.derin },
      sonum: { value: op.son },
      dibi: { value: derinlik?.tex ?? null },
      dibiAlan: { value: derinlik?.alan ?? new T.Vector4() },
      suTaban: { value: o.taban != null ? this.y - o.taban : 60 },
      kopukVar: { value: o.kopuk ?? 1 },
      suY: { value: this.y },
      yans: { value: null },
      yansM: { value: new T.Matrix4() },
      yansVar: { value: 0 },
      ...(kalite === 'hafif' ? { ekranVar: { value: 0 } } : EKRAN),
      ekranP: { value: new T.Vector4() },
      aks: { value: null },
      adim: { value: 24 },
      izGuc: { value: o.iz ?? 1 },
      ayna: { value: o.ayna ?? 1 },
      gA: { value: this.gA },
      gB: { value: this.gB },
      gC: { value: this.gC },
      gD: { value: this.gD },
      gE: { value: this.gE },
      kandil: { value: Array.from({ length: KANDIL }, () => new T.Vector4()) },
      kandilN: { value: 0 },
      sutun: { value: new T.Vector4(...(o.sutun?.slice(0, 4) ?? [0, 0, 1, 1])) },
      sutunR: { value: o.sutun?.[4] ?? 0 },
      gN: { value: 0 },
    };
    const m = new T.ShaderMaterial({ uniforms: this.bir, transparent: true, vertexShader: suTepe(Q.dalga), fragmentShader: suParca(Q.dalga, Q.k, Q.gemi) });
    this.ag = new T.Mesh(g.geo, m);
    this.ag.frustumCulled = false;
    this.ag.renderOrder = 2;
    this.ag.onBeforeRender = (r, _s, kam) => this.ekranAl(r, kam as T.PerspectiveCamera);
    for (const q of o.govde ?? []) this.govdeEkle(q);
    if (o.yansima && kalite !== 'hafif') {
      this.rt = new T.WebGLRenderTarget(16, 16, { type: T.HalfFloatType, samples: 0, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
      this.bir.yans!.value = this.rt.texture;
      this.bir.yansVar!.value = 1;
    }
    // Su altındaki yüzeyler (bagla): sönüm, derin renk, ışık ağı
    u.uSuY.value = this.y;
    // Kumsala tırmanma: dalgayla büyür, köpüksüz durgun koyda parmak kalınlığında
    u.uKiyi.value = ic ? 0 : o.kopuk === 0 ? 0.008 : Math.min(0.1, 0.012 + 0.36 * dalga);
    u.uSuSon.value.copy(op.son);
    u.uSuDerin.value.copy(op.derin);
    u.uSuGunes.value.copy(gr).multiplyScalar(Math.max(0, (u.uGunesYon.value as T.Vector3).y));
    this.agVar = kalite !== 'hafif' && !(o.kostik === 0 && o.kostikUst === 0);
    if (this.agVar) u.uKostikA.value.set(1 / (o.kostikBoy ?? (ic ? 3.4 : 5)), o.kostik ?? 1, o.kostikUst ?? 1, o.kostikYuk ?? (ic ? 14 : 5));
  }
  /** Kameranın önüne açılan yelpaze: yakında sık, ufka doğru seyrek. */
  private agKur(S: number, R: number, uz: number) {
    const r0 = 0.5;
    const or = Math.pow(uz / r0, 1 / (R - 1));
    const p = new Float32Array((R + 1) * (S + 1) * 3);
    const ix = new Uint32Array(R * S * 6);
    let k = 0;
    for (let j = 0; j <= R; j++) {
      const r = j === 0 ? 0 : r0 * Math.pow(or, j - 1);
      for (let i = 0; i <= S; i++) {
        const a = (i / S - 0.5) * ACI;
        p.set([Math.sin(a) * r, 0, Math.cos(a) * r], (j * (S + 1) + i) * 3);
        if (j < R && i < S) {
          const b = j * (S + 1) + i;
          const c = b + S + 1;
          ix.set([b, c, b + 1, b + 1, c, c + 1], k);
          k += 6;
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(p, 3));
    geo.setIndex(new T.BufferAttribute(ix, 1));
    return { geo, aralik: new T.Vector2(r0 * 0.5, Math.max(ACI / S, or - 1)) };
  }
  /** Yüzen nesne: gövdenin su çizgisindeki kesiti modelin kendisinden alınır (içi kuru kalır, köpük gövdenin gerçek kıyısında durur). */
  gemiEkle(h: Hareketli) {
    const t = h.t;
    const sz = t.s * (t.s3?.[2] ?? 1);
    const k = suKesiti(h.kok, (this.y + 0.07 - t.y) / (t.s * (t.s3?.[1] ?? 1)), t.kurek?.en ?? 1e3);
    if (!k) return;
    const en = k.en.map((x) => x * t.s * (t.s3?.[0] ?? 1));
    const q = t.kurek;
    this.gemiler.push({ h, kurek: q ? [Math.max(-t.min[0], t.max[0]) * t.s * 0.9, q.sn ?? 2.6] : [0, 1], en, L: k.L * sz, W: Math.max(...en), cz: k.cz * sz, x: NaN, z: 0, y: 0, U: 0, yol: 0, d: 0 });
  }
  /** Katı yüzeylere pişmiş gövde (sahnede kımıldamaz): `hiz` verilirse yol alıyormuş gibi baş dalgası ve iz bırakır. */
  govdeEkle(g: NonNullable<D['govde']>[number]) {
    const L = g.boy / 2;
    const en = Float32Array.from({ length: KESIT }, (_, i) => (g.en / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs((2 * i) / (KESIT - 1) - 1), 2.4)), 0.62));
    this.gemiler.push({ h: null, kurek: g.kurek ?? [0, 1], en, L, W: g.en / 2, cz: 0, x: g.x, z: g.z, y: (g.r * Math.PI) / 180, U: g.hiz ?? 0, yol: 0, d: 0 });
  }
  /** Ateşli kandil ve meşaleler (x, y, z, boy): aynasız kapalı suda izleri yansır. */
  kandilKoy(L: [number, number, number, number][]) {
    const k = this.bir.kandil!.value as T.Vector4[];
    this.kandiller = L.map((x) => new T.Vector4(x[0], x[1], x[2], 0.03 * Math.min(1.5, x[3] / 0.3)));
    this.bir.kandilN!.value = Math.min(k.length, L.length);
  }
  /** Gemiler için: su yüzeyinin yüksekliği ve eğimi. */
  yuzey(x: number, z: number, t: number) {
    return yuzeyOku(this.tayf, this.y, x, z, t, 1);
  }
  kare(kam: T.PerspectiveCamera) {
    const t = this.u.uZaman.value;
    const dt = t - this.t;
    this.t = t;
    evrele(this.tayf, t);
    // Ağın merkezi kameranın biraz arkasında: aşağı bakınca ayağın altı da örtülür
    const on = this.v3.set(0, 0, -1).applyQuaternion(kam.quaternion);
    const yat = Math.hypot(on.x, on.z) || 1e-4;
    const fx = on.x / yat;
    const fz = on.z / yat;
    const alt = Math.atan2(-on.y, yat) + (kam.fov * Math.PI) / 360;
    const geri = 2 + Math.abs(kam.position.y - this.y) * (0.25 + 1.1 * Math.min(1, Math.max(0, (alt - 0.9) / 0.6)));
    (this.bir.merkez!.value as T.Vector3).set(kam.position.x - fx * geri, 0, kam.position.z - fz * geri);
    (this.bir.merkezDon!.value as T.Vector2).set(fz, fx);
    this.gemiKare(dt, kam);
  }
  private gemiKare(dt: number, kam: T.PerspectiveCamera) {
    const L = this.gemiler;
    for (const g of L) {
      const h = g.h;
      let gor = true;
      if (h) {
        const p = h.kok.position;
        const yol = Number.isNaN(g.x) ? 0 : Math.hypot(p.x - g.x, p.z - g.z);
        const t = h.t;
        // Hız: kendi yolundan; olay betiği sürüklüyorsa yer değişiminden (sıçrama sayılmaz)
        if (t.yol && t.hiz) g.U = t.hiz * h.hizCarpan;
        else if (dt > 1e-4) g.U += (Math.min(6, yol / dt < 14 ? yol / dt : 0) - g.U) * Math.min(1, dt * 3);
        g.x = p.x;
        g.z = p.z;
        g.y = h.kok.rotation.y;
        for (let o: T.Object3D | null = h.kok; o; o = o.parent) gor &&= o.visible;
      }
      g.yol += g.U * Math.max(0, dt);
      g.d = gor ? Math.hypot(g.x - kam.position.x, g.z - kam.position.z) / (1 + g.U) - g.L : 1e9;
    }
    // Yakındakiler: birkaç eleman için yerinde sıralama
    for (let i = 1; i < L.length; i++)
      for (let j = i; j > 0 && L[j]!.d < L[j - 1]!.d; j--) {
        const g = L[j]!;
        L[j] = L[j - 1]!;
        L[j - 1] = g;
      }
    let n = 0;
    while (n < this.gA.length && n < L.length && L[n]!.d < 420) {
      const g = L[n]!;
      const e = g.en;
      this.gA[n]!.set(g.x, g.z, Math.sin(g.y), Math.cos(g.y));
      this.gB[n]!.set(g.L, g.W, g.U, g.yol % 4096);
      this.gC[n]!.set(!g.h || g.h.kurekGuc.value > 0.1 ? g.kurek[0] : 0, g.kurek[1], g.h ? 1 : 0, g.cz);
      this.gD[n]!.set(e[0]!, e[1]!, e[2]!, e[3]!);
      this.gE[n]!.set(e[4]!, e[5]!, e[6]!, e[7]!);
      n++;
    }
    this.bir.gN!.value = n;
    // Aynasız kapalı su: en yakın kandiller
    const K = this.kandiller;
    if (K.length) {
      const k = this.bir.kandil!.value as T.Vector4[];
      const u = (a: T.Vector4) => (a.x - kam.position.x) ** 2 + (a.z - kam.position.z) ** 2;
      for (let i = 0; i < Math.min(k.length, K.length); i++) {
        let m = i;
        for (let j = i + 1; j < K.length; j++) if (u(K[j]!) < u(K[m]!)) m = j;
        const g = K[m]!;
        K[m] = K[i]!;
        K[i] = g;
        k[i]!.copy(g);
      }
    }
  }
  /** Canlı dokular (kırışık, ışık ağı): sahne çizilmeden hemen önce, sahne saati değiştikçe bir kez. */
  hazirla(r: T.WebGLRenderer) {
    const d = suDokulari(r, this.kalite);
    d.hazirla(r, this.t, this.agVar);
    this.bir.kirA!.value = d.kir[0].texture;
    this.bir.kirB!.value = d.kir[1].texture;
    this.bir.kopT!.value = d.kopuk.texture;
    this.u.uKostik.value = this.agVar ? d.isikAgi.texture : null;
  }
  /** Su çizilmeden hemen önce: izdüşüm birimleri ve (ekran görüntüsü varsa, ayna yoksa) yansıma dokusu. */
  private ekranAl(r: T.WebGLRenderer, kam: T.PerspectiveCamera) {
    if (this.kalite === 'hafif' || EKRAN.ekranVar.value < 0.5) return;
    const P = kam.projectionMatrix.elements;
    (this.bir.ekranP!.value as T.Vector4).set(P[0]!, P[5]!, P[8]!, P[9]!);
    this.bir.adim!.value = this.incelik > 2 ? 24 : 15;
    const px = EKRAN.ekranPx.value;
    if (!this.rt) this.bir.aks!.value = suDokulari(r, this.kalite).aksCiz(r, this.bir, kam, Math.round(1 / px.x), Math.round(1 / px.y));
    (this.ag.material as T.ShaderMaterial).uniformsNeedUpdate = true;
  }
  /** Yansıma geçişi: sahneyi suyun altından çizer (yalnız istenen sahnede). */
  yansit(r: T.WebGLRenderer, s: T.Scene, kam: T.PerspectiveCamera) {
    if (!this.rt) return;
    const b = r.getDrawingBufferSize(this.v2);
    const k = this.kalite === 'yuksek' ? 0.6 : 0.4;
    const w = Math.max(16, Math.round(b.x * k));
    const h = Math.max(16, Math.round(b.y * k));
    if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    const a = this.ayna;
    const y = this.y;
    // Kameranın su düzlemine göre aynası
    const p = kam.getWorldPosition(YER);
    const on = ON.set(0, 0, -1).applyQuaternion(kam.quaternion);
    const ust = UST.set(0, 1, 0).applyQuaternion(kam.quaternion);
    a.position.set(p.x, 2 * y - p.y, p.z);
    a.up.set(ust.x, -ust.y, ust.z);
    a.lookAt(p.x + on.x, 2 * y - p.y - on.y, p.z + on.z);
    a.projectionMatrix.copy(kam.projectionMatrix);
    a.layers.mask = kam.layers.mask;
    // Aynada sağ-sol yer değişir: konusu yana kaydırılmış görüşte (setViewOffset) kayma da ters döner
    a.projectionMatrix.elements[8]! *= -1;
    a.updateMatrixWorld();
    a.matrixWorldInverse.copy(a.matrixWorld).invert();
    (this.bir.yansM!.value as T.Matrix4).set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(a.projectionMatrix).multiply(a.matrixWorldInverse);
    // Suyun altındakiler yansımaya girmesin: yakın düzlemi su yüzüne yatır (dalga payı kadar aşağıda: duvar dibinde gök görünmesin)
    const d = DUZ.set(UST.set(0, 1, 0), -y + Math.min(0.2, 0.03 + this.tayf.hs * 0.5)).applyMatrix4(a.matrixWorldInverse);
    const c = C4.set(d.normal.x, d.normal.y, d.normal.z, d.constant);
    const P = a.projectionMatrix;
    const q = Q4.set((Math.sign(c.x) + P.elements[8]!) / P.elements[0]!, (Math.sign(c.y) + P.elements[9]!) / P.elements[5]!, -1, (1 + P.elements[10]!) / P.elements[14]!);
    c.multiplyScalar(2 / c.dot(q));
    P.elements[2] = c.x;
    P.elements[6] = c.y;
    P.elements[10] = c.z + 1;
    P.elements[14] = c.w;
    a.projectionMatrixInverse.copy(P).invert();
    const eski = r.getRenderTarget();
    const ton = r.toneMapping;
    const g = r.shadowMap.autoUpdate;
    r.toneMapping = T.NoToneMapping;
    r.shadowMap.autoUpdate = false;
    this.ag.visible = false;
    r.setRenderTarget(this.rt);
    r.clear();
    // Alev ve duman kartları da suya düşer; ekran derinliği öbür kameranın olduğundan burada okunmaz
    a.layers.enable(SAYDAM);
    const ev = EKRAN.ekranVar.value;
    EKRAN.ekranVar.value = 0;
    r.render(s, a);
    EKRAN.ekranVar.value = ev;
    r.setRenderTarget(eski);
    this.ag.visible = true;
    r.toneMapping = ton;
    r.shadowMap.autoUpdate = g;
  }
  birak() {
    this.ag.geometry.dispose();
    (this.ag.material as T.Material).dispose();
    this.rt?.dispose();
    this.u.uKostik.value = null;
  }
}
/**
 * Modelin yatay bir düzlemle kesiti: boyunca `KESIT` yerde en geniş yarı en. Üçgenlerin düzlemi kestiği doğru parçaları okunur;
 * `enCok`tan dışarıda kalan (kürek) sayılmaz. Birimler modelin kendi uzayında.
 */
function suKesiti(kok: T.Object3D, y: number, enCok: number): { en: Float32Array; L: number; cz: number } | null {
  const S: number[] = [];
  const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()] as const;
  for (const c of kok.children) {
    const g = (c as T.Mesh).geometry;
    if (!g) continue;
    c.updateMatrix();
    const p = g.attributes.position!;
    const n = g.index ? g.index.count : p.count;
    for (let i = 0; i < n; i += 3) {
      for (let j = 0; j < 3; j++) v[j]!.fromBufferAttribute(p, g.index ? g.index.getX(i + j) : i + j).applyMatrix4(c.matrix);
      const bas = S.length;
      let dis = false;
      for (let j = 0; j < 3; j++) {
        const a = v[j]!;
        const b = v[(j + 1) % 3]!;
        if (a.y < y === b.y < y) continue;
        const f = (y - a.y) / (b.y - a.y);
        const x = Math.abs(a.x + (b.x - a.x) * f);
        dis ||= x > enCok;
        S.push(x, a.z + (b.z - a.z) * f);
      }
      if (dis) S.length = bas;
    }
  }
  if (!S.length) return null;
  let z0 = 1e9;
  let z1 = -1e9;
  for (let i = 1; i < S.length; i += 2) {
    z0 = Math.min(z0, S[i]!);
    z1 = Math.max(z1, S[i]!);
  }
  const en = new Float32Array(KESIT);
  const adim = (z1 - z0) / (KESIT - 1);
  // Art arda iki nokta bir üçgenin kestiği parçadır; uzun tahtanın aradan geçtiği kesitler de payını alır
  for (let i = 0; i + 3 < S.length; i += 4) {
    const a = (S[i + 1]! - z0) / adim;
    const b = (S[i + 3]! - z0) / adim;
    const [u0, u1, x0, x1] = a < b ? [a, b, S[i]!, S[i + 2]!] : [b, a, S[i + 2]!, S[i]!];
    for (let k = Math.ceil(u0 - 0.15); k <= u1 + 0.15 && k < KESIT; k++) if (k >= 0) en[k] = Math.max(en[k]!, u1 - u0 < 1e-4 ? Math.max(x0, x1) : x0 + (x1 - x0) * Math.min(1, Math.max(0, (k - u0) / (u1 - u0))));
  }
  // Tanımda küreği belirtilmemiş teknenin palası: ortancadan çok taşan kesit gövde değildir
  const orta = Array.from(en).sort((a, b) => a - b)[KESIT / 2]! * 1.45;
  for (let k = 0; k < KESIT; k++) if (en[k]! > orta) en[k] = orta;
  return { en, L: (z1 - z0) / 2, cz: (z0 + z1) / 2 };
}
const YER = new T.Vector3();
const ON = new T.Vector3();
const UST = new T.Vector3();
const DUZ = new T.Plane();
const C4 = new T.Vector4();
const Q4 = new T.Vector4();
