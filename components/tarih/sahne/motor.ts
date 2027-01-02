// Tek kalıcı sahne motoru: sayfa boyunca bir tuval ve bir WebGL bağlamı. Sahneler önceden, parça parça hazırlanır;
// etkin sahne çizilir, sıradaki arkada bekler, eskisi bırakılır. Hiçbir geçişte motor yeniden kurulmaz.
import * as T from 'three';
import type { Cekim, SahneVeri } from './tipler';
import { SahneOrnek } from './sahne';
import { Kuyruk, Yukleyici } from './yukle';
import { Yonetmen } from './kamera';
import { Gezgin } from './gez';
import { SahneSesi } from './ses';
import { tonKur } from './isik';
import { Sinema, type SinemaAyar, type SinemaDuzey } from './sinema';
import { gorunus } from './gorunus';
import { KURGU } from './kurgu';
import type { Seviye } from '@/components/tarih3d/kalite';

const DPR: Record<Seviye, number> = { hafif: 1.15, dengeli: 1.5, yuksek: 2 };
/**
 * Kare süresi uzadıkça inilen basamaklar: sinema katmanının inceliği, iç çözünürlük, kalabalığın sıklığı, yansımanın iki karede bire inmesi.
 * Ekranın kendi çözünürlüğü değişmez; son geçiş keskinleştirerek büyütür.
 */
const BASAMAK: { duzey: SinemaDuzey; olcek: number; kisi: number; seyrek: boolean }[] = [
  { duzey: 3, olcek: 1, kisi: 1, seyrek: false },
  { duzey: 3, olcek: 0.88, kisi: 1, seyrek: false },
  { duzey: 2, olcek: 1, kisi: 1, seyrek: false },
  { duzey: 2, olcek: 0.88, kisi: 0.8, seyrek: false },
  { duzey: 2, olcek: 0.88, kisi: 0.64, seyrek: true },
  { duzey: 2, olcek: 0.76, kisi: 0.55, seyrek: true },
  { duzey: 1, olcek: 0.8, kisi: 0.5, seyrek: true },
];
interface Kayit {
  id: string;
  o: SahneOrnek | null;
  soz: Promise<SahneOrnek>;
  son: number;
  hata?: unknown;
}
export type MotorOlay = { tur: 'hazir'; id: string; an: string } | { tur: 'hata'; id: string; hata: unknown } | { tur: 'kayip' } | { tur: 'gez'; acik: boolean };

export class SahneMotoru {
  r: T.WebGLRenderer;
  yonetmen = new Yonetmen();
  ses = new SahneSesi();
  kuyruk = new Kuyruk();
  y: Yukleyici;
  private L = new Map<string, Kayit>();
  private etkin: Kayit | null = null;
  private kesim = 0;
  private istenen: { id: string; an: string; cekim?: string } | null = null;
  private gezgin: Gezgin | null = null;
  private raf = 0;
  private son = 0;
  private acik = false;
  private sayac = 0;
  private sure: number[] = [];
  private olcum = 1;
  private oran = 1;
  /** Yansıma ve hareketli gölge iki karede bir (yavaş ekran kartı) */
  private seyrek = false;
  /** Sinema katmanı; Hafif'te yok (doğrudan ekrana çizilir) */
  readonly sinema: Sinema | null;
  /** Yalnız önizleme: denenen ayarlar sahnenin görünüşünün üstüne yazılır */
  sinemaEk: Partial<SinemaAyar> | null = null;
  private basamak = 0;
  /** Denenip tutmayan basamağın üstüne yeniden çıkılmaz */
  private tavan = 0;
  private cikti = -1;
  private agir = 0;
  private no = 0;
  private poz = 0;
  private pozHedef: number | undefined;
  private kay: [number, number] = [0, 0];
  private biten = false;
  /** Yeni sahne ilk kez çizilince karanlıktan açılır */
  private isin = new T.Vector2();
  onOlay: (o: MotorOlay) => void = () => {};
  /** Her kareden sonra (bilgi noktalarının ekran yeri için). */
  private onKare: ((m: SahneMotoru) => void) | null = null;

  constructor(
    public tuval: HTMLCanvasElement,
    public seviye: Seviye,
    private azalt = false,
  ) {
    tonKur();
    // Sinema katmanı kendi ara yüzeyinde kenar yumuşatır; ekrana yalnız son görüntü yazılır
    this.r = new T.WebGLRenderer({ canvas: tuval, antialias: seviye === 'hafif' && devicePixelRatio < 1.5, alpha: false, powerPreference: 'high-performance', stencil: false });
    const r = this.r;
    r.toneMapping = T.CustomToneMapping;
    r.outputColorSpace = T.SRGBColorSpace;
    r.shadowMap.enabled = seviye !== 'hafif';
    r.shadowMap.type = T.PCFShadowMap;
    r.info.autoReset = false;
    r.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
    r.setClearColor('#0c0a08', 1);
    this.y = new Yukleyici(r, this.kuyruk);
    this.y.aniz = seviye === 'yuksek' ? 8 : 4;
    this.y.kapsama = seviye !== 'hafif' || devicePixelRatio < 1.5;
    this.sinema = seviye === 'hafif' ? null : new Sinema(r);
    this.tavan = this.basamak = seviye === 'yuksek' ? 0 : 2;
    this.basamakUygula();
    this.yonetmen.kam.layers.enable(1);
    this.yonetmen.sabit = azalt;
    this.yonetmen.kaynak = { kisiler: () => this.sahne?.kisi?.kisiler ?? [], izlenen: (ad) => this.sahne?.izlenen(ad) ?? null };
    tuval.addEventListener('webglcontextlost', this.kayip);
    document.addEventListener('visibilitychange', this.gorunur);
  }
  private kayip = (e: Event) => {
    e.preventDefault();
    this.dur();
    this.onOlay({ tur: 'kayip' });
  };
  private gorunur = () => {
    if (document.hidden) cancelAnimationFrame(this.raf);
    else if (this.acik) this.bas();
  };
  /** Tuvalin CSS ölçüsü. kx, ky: konunun kadrajda ortadan kayması (0,2 = genişliğin beşte biri sağa). */
  boyut(w: number, h: number, kx = this.kay[0], ky = this.kay[1]) {
    if (!w || !h) return;
    this.kay = [kx, ky];
    this.r.setPixelRatio(Math.min(DPR[this.seviye], window.devicePixelRatio || 1) * this.oran);
    this.r.setSize(w, h, false);
    this.yonetmen.boyut(w / h, kx, ky);
    if (!this.acik) this.ciz(0);
  }

  /** Sahneyi arkada yükler ve kurar; bitince bir sonraki karede gösterilebilir. */
  hazirla(id: string): Promise<SahneOrnek> {
    let k = this.L.get(id);
    if (k) {
      k.son = ++this.sayac;
      return k.soz;
    }
    const kayit: Kayit = { id, o: null, son: ++this.sayac, soz: null! };
    kayit.soz = (async () => {
      const v = await this.y.json<SahneVeri>(`${id}/sahne.json`);
      const o = new SahneOrnek(v, this.y, this.r, this.seviye);
      o.ses = this.ses;
      kayit.o = o;
      if (!this.L.has(id)) {
        o.birak();
        throw new DOMException('iptal', 'AbortError');
      }
      await o.kur();
      await this.isit(o);
      return o;
    })();
    kayit.soz.catch((e: unknown) => {
      if (this.L.get(id) === kayit) {
        this.L.delete(id);
        kayit.o?.birak();
      }
      if ((e as Error)?.name !== 'AbortError' && !this.biten) {
        console.error(`Sahne kurulamadı: ${id}`, e);
        this.onOlay({ tur: 'hata', id, hata: e });
      }
    });
    k = kayit;
    this.L.set(id, k);
    this.budan();
    return k.soz;
  }
  /** Bellekte en çok üç sahne: etkin, sıradaki, önceki. */
  private budan() {
    const en = this.seviye === 'hafif' ? 2 : 3;
    const S = [...this.L.values()].filter((k) => k !== this.etkin && k.id !== this.istenen?.id).sort((a, b) => a.son - b.son);
    while (this.L.size > en && S.length) {
      const k = S.shift()!;
      this.L.delete(k.id);
      k.o?.birak();
    }
  }
  /** Gölgelendiriciler derlenir, ağlar ekran kartına küçük dilimlerle gider: ilk gerçek kare hazır başlar. */
  private async isit(o: SahneOrnek) {
    const { r } = this;
    const kam = this.yonetmen.kam.clone();
    const c = Object.values(o.v.cekim)[0];
    const d = c?.yol[Math.min(1, c.yol.length - 1)];
    if (d) {
      kam.position.set(...d.p);
      kam.lookAt(...d.b);
      kam.updateMatrixWorld();
    }
    o.kare(0, kam, 1);
    await this.kuyruk.is(() => Sinema.katmanla(o.kok), () => o.biten);
    await this.sinema?.isit();
    const ag: T.Mesh[] = [];
    o.kok.traverse((x) => {
      if ((x as T.Mesh).isMesh || (x as T.Points).isPoints || (x as T.Line).isLine || (x as unknown as T.Sprite).isSprite) ag.push(x as T.Mesh);
    });
    // Isıtma ara yüzeye çizer ama ekranın sürümünü kullanmalı: yoksa three her malzemeyi ikinci kez, kareyi bekleterek derler
    const ekran = new T.WebGLRenderTarget(8, 8, { samples: 0, colorSpace: T.SRGBColorSpace });
    (ekran as T.WebGLRenderTarget & { isXRRenderTarget: boolean }).isXRRenderTarget = true;
    const S = this.sinema;
    const yuzey = S ? [new T.WebGLRenderTarget(8, 8, { samples: 4, type: T.HalfFloatType })] : [ekran];
    // Su yansıması gerçek bir ara yüzeye çizilir; three orası için ayrı (ton eşlemesiz) bir sürüm ister, o da burada hazırlanır
    const yansir = !!(o.deniz && o.v.deniz?.yansima);
    if (yansir && !S) yuzey.unshift(new T.WebGLRenderTarget(8, 8, { samples: 0 }));
    try {
      for (const rt of yuzey) await this.isitYuzey(o, kam, ag, rt);
      // Son olarak bir tam kare: gölge haritası ve kalan durum
      await this.kuyruk.ekle(
        (function* () {
          r.setRenderTarget(yuzey[yuzey.length - 1]!);
          r.render(o.kok, kam);
          r.setRenderTarget(null);
          yield;
          if (yansir) o.deniz!.yansit(r, o.kok, kam);
          yield;
        })(),
        () => o.biten,
      );
      // Havadaki ışığın gölge haritası (pencereden giren güneş) da burada, dilim dilim
      if (S && !o.biten) await this.kuyruk.ekle(S.hazirla(o), () => o.biten);
    } finally {
      ekran.dispose();
      yuzey.forEach((rt) => rt.dispose());
    }
    o.t = 0;
  }

  /** Bir yüzey türü için: gölgelendiriciler dilim dilim istenir, beklenir, sonra ağlar üçer üçer çizilir. */
  private async isitYuzey(o: SahneOrnek, kam: T.PerspectiveCamera, ag: T.Mesh[], rt: T.WebGLRenderTarget) {
    const { r } = this;
    const iptal = () => o.biten;
    const soz: Promise<unknown>[] = [];
    await this.kuyruk.ekle(
      (function* () {
        for (const m of ag) {
          r.setRenderTarget(rt);
          soz.push(r.compileAsync(m, kam, o.kok as T.Scene));
          r.setRenderTarget(null);
          yield;
        }
      })(),
      iptal,
    );
    await Promise.all(soz);
    if (o.biten) throw new DOMException('iptal', 'AbortError');
    const gor = ag.filter((m) => m.visible);
    await this.kuyruk.ekle(
      (function* () {
        const N = 3;
        for (let i = 0; i < gor.length; i += N) {
          const oto = r.shadowMap.autoUpdate;
          const cul = gor.map((m) => m.frustumCulled);
          const acik = gor.map((m) => m.visible);
          gor.forEach((m, j) => {
            m.visible = j >= i && j < i + N;
            m.frustumCulled = false;
          });
          r.shadowMap.autoUpdate = false;
          r.setRenderTarget(rt);
          r.render(o.kok, kam);
          r.setRenderTarget(null);
          r.shadowMap.autoUpdate = oto;
          gor.forEach((m, j) => {
            m.visible = acik[j]!;
            m.frustumCulled = cul[j]!;
          });
          yield;
        }
      })(),
      iptal,
    );
  }

  /** Belgeselin istediği an. Sahne hazırsa hemen, değilse hazır olunca geçer. `dogrudan`: geliş uçuşu olmadan. */
  async git(id: string, an: string, { dogrudan = false } = {}): Promise<void> {
    if (this.istenen?.id === id && this.istenen.an === an && this.etkin?.id === id) return;
    // Gezinti açıkken sahne altından değişmez: kamera başka bir sahnenin boşluğunda kalırdı
    if (this.gezgin && this.etkin?.id !== id) return;
    this.istenen = { id, an };
    const o = await this.hazirla(id);
    if (this.istenen?.id !== id || this.istenen.an !== an || this.biten) return;
    const ayni = this.etkin?.id === id;
    this.etkin = this.L.get(id) ?? null;
    const c0: Cekim | undefined = o.v.cekim[an] ?? Object.values(o.v.cekim)[0];
    const c = c0 && { ...c0, ...KURGU[an] };
    o.anaGec(an);
    this.pozHedef = c?.poz;
    if (!ayni) this.poz = 0;
    if (c && !this.gezgin) this.yonetmen.cek(c, ayni, dogrudan);
    this.ses.sahne(o.v.ses);
    this.budan();
    if (this.acik) this.bas();
    this.ciz(0);
    this.onOlay({ tur: 'hazir', id, an });
  }
  get sahne(): SahneOrnek | null {
    return this.etkin?.o?.hazir ? this.etkin.o : null;
  }
  /** Çizimi başlatır/durdurur (tuval ekranda değilken boşa çalışmaz). */
  basla() {
    this.acik = true;
    this.bas();
  }
  dur() {
    this.acik = false;
    cancelAnimationFrame(this.raf);
  }
  private bas() {
    cancelAnimationFrame(this.raf);
    this.son = 0;
    this.raf = requestAnimationFrame(this.don);
  }
  private don = (t: number) => {
    if (!this.acik || this.biten) return;
    this.raf = requestAnimationFrame(this.don);
    const ham = this.son ? (t - this.son) / 1000 : 0;
    this.son = t;
    if (!this.sahne) return;
    this.ciz(this.azalt && !this.gezgin ? 0 : Math.min(0.05, ham));
    if (ham) this.uyarla(ham);
  };
  /**
   * Kare süresi uzarsa sırayla: kalabalık seyrelir, yansıma ve hareketli gölge iki karede bire iner, en son çözünürlük
   * biraz düşer (en az 0,86; K-82: hız için görüntü bozulmaz). Açılınca ters sırayla geri verilir. Tek takılma (yükleme)
   * ortancayı oynatmaz, bir şey kısmaz.
   */
  private uyarla(ham: number) {
    // Çok ağır kaldıysa (saniyede 7 karenin altı, art arda) ölçüm beklenmez: iki basamak birden iner
    this.agir = ham > 0.14 && ham < 2 ? this.agir + 1 : 0;
    if (this.sinema && this.agir >= 4 && this.basamak < BASAMAK.length - 1) {
      this.agir = 0;
      this.sure.length = 0;
      this.tavan = this.basamak = Math.min(BASAMAK.length - 1, this.basamak + 2);
      this.basamakUygula();
      return;
    }
    this.sure.push(ham);
    if (this.sure.length < 45) return;
    const s = [...this.sure].sort((a, b) => a - b)[Math.floor(this.sure.length * 0.6)]!;
    this.sure.length = 0;
    if (this.sinema) {
      if (s > 1 / 38 && this.basamak < BASAMAK.length - 1) {
        // Az önce çıkılan basamak tutmadıysa orada kalınır: görüntü gidip gelmez
        if (this.cikti === this.basamak) this.tavan = this.basamak + 1;
        this.basamak++;
      } else if (s < 1 / 56 && this.basamak > this.tavan) this.cikti = --this.basamak;
      else return;
      this.basamakUygula();
      return;
    }
    const once = this.oran;
    if (s > 1 / 38) {
      if (this.olcum > 0.55) this.olcum *= 0.8;
      else if (!this.seyrek) this.seyrek = true;
      else if (this.oran > 0.86) this.oran = Math.max(0.86, this.oran * 0.93);
    } else if (s < 1 / 56) {
      if (this.oran < 1) this.oran = Math.min(1, this.oran * 1.06);
      else if (this.seyrek) this.seyrek = false;
      else if (this.olcum < 1) this.olcum = Math.min(1, this.olcum * 1.12);
    }
    if (once !== this.oran) {
      const q = this.r.getSize(new T.Vector2());
      this.boyut(q.x, q.y);
    }
  }
  private basamakUygula() {
    if (!this.sinema) return;
    const b = BASAMAK[this.basamak]!;
    this.sinema.duzey = b.duzey;
    this.sinema.olcek = b.olcek;
    this.olcum = b.kisi;
    this.seyrek = b.seyrek;
  }
  /** `alt` > 0: durağan kare (kapak görseli, önizleme); kareler arası birikim yerine o kadar alt kare toplanır. */
  ciz(dt: number, alt = 0) {
    const o = this.sahne;
    if (!o) return;
    const kam = this.yonetmen.kam;
    if (this.gezgin) this.gezgin.kare(dt, kam, o.sarsinti);
    else this.yonetmen.kare(dt, o.sarsinti);
    o.kare(dt, kam, this.olcum);
    if (!this.gezgin && this.yonetmen.izliyor) this.yonetmen.kare(0, o.sarsinti);
    const r = this.r;
    // Çekimin kendi pozlaması varsa uçuş sırasında yumuşakça geçilir; sahne değişince doğrudan
    const hedef = this.pozHedef ?? o.v.gok.pozlama;
    this.poz = this.poz && dt ? this.poz + (hedef - this.poz) * Math.min(1, dt * 1.6) : hedef;
    r.toneMappingExposure = this.poz;
    r.info.reset();
    const tam = !this.seyrek || this.no++ % 2 === 0;
    r.shadowMap.autoUpdate = tam;
    if (o.deniz && this.sinema) o.deniz.incelik = this.sinema.duzey;
    if (tam && o.deniz && o.v.deniz?.yansima) o.deniz.yansit(r, o.kok, kam);
    const S = this.sinema;
    if (S) {
      if (this.kesim !== this.yonetmen.kesim) {
        this.kesim = this.yonetmen.kesim;
        S.kes();
      }
      S.a = this.sinemaEk ? { ...gorunus(o.v, this.istenen?.an), ...this.sinemaEk } : gorunus(o.v, this.istenen?.an);
      const me = this.yonetmen.mercek;
      if (me.aciklik && !this.gezgin) S.a = { ...S.a, ...me };
      if (alt) S.ciz(o, kam, this.poz, alt);
      else S.canli(o, kam, this.poz);
    } else r.render(o.kok, kam);
    this.onKare?.(this);
  }
  /** Her çizilen kareden sonra çağrılacak iş (bilgi noktalarının yeri); null: bırak. */
  kareDinle(f: ((m: SahneMotoru) => void) | null) {
    this.onKare = f;
  }
  /** Dünya noktasının ekrandaki yeri (0..1) ve uzaklığı; arkadaysa null. */
  ekranda(p: readonly [number, number, number]): { x: number; y: number; d: number } | null {
    const kam = this.yonetmen.kam;
    const v = new T.Vector3(...p);
    const d = v.distanceTo(kam.position);
    v.project(kam);
    return v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1 ? null : { x: v.x * 0.5 + 0.5, y: 0.5 - v.y * 0.5, d };
  }

  // ---- içeri gir
  iceri() {
    const o = this.sahne;
    if (!o?.v.gez || this.gezgin) return null;
    const an = this.istenen?.an ?? '';
    o.yuruAlani(an);
    this.gezgin = new Gezgin(o, this.ses, an);
    this.gezgin.sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
    o.hacimKur(an);
    this.yonetmen.yuruyus(this.yonetmen.kam.aspect < 1 ? 68 : 58);
    this.onOlay({ tur: 'gez', acik: true });
    if (!this.acik) this.basla();
    return this.gezgin;
  }
  disari() {
    if (!this.gezgin) return;
    this.gezgin = null;
    if (this.biten) return;
    const o = this.sahne;
    o?.yuruAlani(null);
    const c = o && (o.v.cekim[this.istenen?.an ?? ''] ?? Object.values(o.v.cekim)[0]);
    this.ses.ac(false);
    if (c) {
      const on = new T.Vector3(0, 0, -6).applyQuaternion(this.yonetmen.kam.quaternion).add(this.yonetmen.kam.position);
      this.yonetmen.bak.copy(on);
      this.yonetmen.cek(c, true);
    }
    this.onOlay({ tur: 'gez', acik: false });
  }
  get gezen() {
    return this.gezgin;
  }
  /** Ekrana dokunulan yerin yürünür zemindeki karşılığı. */
  yerBul(x: number, y: number): T.Vector3 | null {
    const o = this.sahne;
    if (!o?.yuru) return null;
    const kam = this.yonetmen.kam;
    const v = new T.Vector3(x * 2 - 1, 1 - y * 2, 0.5).unproject(kam).sub(kam.position).normalize();
    if (this.gezgin?.kip === 'uc') {
      // Uçarken dokunulan yüzeyin önüne kadar gidilir; boşluğa dokununca o yöne
      const t = o.hacim!.isin(kam.position, v, 120);
      return kam.position.clone().addScaledVector(v, Math.max(0, t - (o.v.gok.ic ? 1.2 : 4)));
    }
    if (v.y > -0.02) return null;
    for (let t = 0.6; t < 40; t += 0.15) {
      const px = kam.position.x + v.x * t;
      const pz = kam.position.z + v.z * t;
      const h = o.yuru.y(px, pz);
      if (h != null && kam.position.y + v.y * t <= h) return new T.Vector3(px, h, pz);
    }
    return null;
  }
  birak() {
    this.biten = true;
    this.dur();
    this.tuval.removeEventListener('webglcontextlost', this.kayip);
    document.removeEventListener('visibilitychange', this.gorunur);
    for (const k of this.L.values()) k.o?.birak();
    this.L.clear();
    this.y.birak();
    this.ses.birak();
    this.sinema?.birak();
    this.r.dispose();
  }
}
