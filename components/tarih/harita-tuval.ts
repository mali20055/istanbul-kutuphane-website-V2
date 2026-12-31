// Harita altlığı: kaba katmanlar ve ayrıntı karoları tek tuvale, her karede bir seferde çizilir.
// Eskiden dünya kabı (12288 birimlik dev bir katman) CSS dönüşümüyle taşınıyordu: uçuş bitince tarayıcı katmanı yeni
// ölçekte baştan çiziyor, yetişemediği karede harita şerit şerit ya da bütünüyle kararıyordu (K-85). Tuvalde yarım kare
// yoktur: karo hazır değilse altındaki kaba görüntü görünür, hazır olunca yumuşakça üstüne oturur.
import { RASTERS, type MapTile } from '@/lib/tarih/timeline';

const ZEMIN = '#0d1418';
const BELIRME = 450; // ms
/** Tuvalin en çok piksel sayısı: 4K ekranı tam çözünürlükte karşılar. */
const EN_COK = 3840 * 2300;

interface Gorsel {
  img: ImageBitmap | HTMLImageElement | null;
  /** İlk çizildiği an (0: henüz çizilmedi) */
  t0: number;
  son: number;
  bitti: boolean;
}

async function al(adres: string): Promise<ImageBitmap | HTMLImageElement> {
  const r = await fetch(adres);
  if (!r.ok) throw new Error(`${adres} ${r.status}`);
  const b = await r.blob();
  // Önceden çözülmüş bitmap: çizim sırasında ana iş parçacığında çözme beklenmez
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(b);
    } catch {
      /* bu biçimi createImageBitmap açamıyor: <img> ile dene */
    }
  }
  const u = URL.createObjectURL(b);
  try {
    const i = new Image();
    i.src = u;
    await i.decode();
    return i;
  } finally {
    URL.revokeObjectURL(u);
  }
}
const birak = (g: Gorsel) => {
  if (g.img && 'close' in g.img) g.img.close();
  g.img = null;
};

export class HaritaTuvali {
  private ctx: CanvasRenderingContext2D | null;
  private depo = new Map<string, Gorsel>();
  private liste: MapTile[] = [];
  private bak = { s: 1, tx: 0, ty: 0 };
  private w = 0;
  private h = 0;
  private dpr = 1;
  private raf = 0;
  private cizildi = false;
  private kapali = false;

  constructor(
    private tuval: HTMLCanvasElement,
    private azHareket: boolean,
    /** Bellekte tutulacak karo sayısı (karo başına ~4 MB) */
    private sinir: number,
  ) {
    this.ctx = tuval.getContext('2d', { alpha: false });
    for (const r of RASTERS) this.yukle(r.id, `/tarih/harita/${r.id}-${r.px}.avif`, `/tarih/harita/${r.id}-${r.px}.webp`);
  }

  private yukle(k: string, ...adres: string[]) {
    if (this.depo.has(k)) return;
    const g: Gorsel = { img: null, t0: 0, son: performance.now(), bitti: false };
    this.depo.set(k, g);
    void (async () => {
      for (const a of adres) {
        try {
          const i = await al(a);
          if (this.kapali || this.depo.get(k) !== g) {
            if ('close' in i) i.close();
            return;
          }
          g.img = i;
          this.iste();
          return;
        } catch {
          /* sıradaki biçim; hiçbiri olmazsa altındaki kaba görüntü kalır */
        }
      }
      // Ağ hatası kalıcı olmasın: karo yeniden istenince bir daha denenir
      if (this.depo.get(k) === g) this.depo.delete(k);
    })();
  }

  boyut(w: number, h: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(EN_COK / Math.max(1, w * h)));
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    [this.w, this.h, this.dpr] = [w, h, dpr];
    this.tuval.width = Math.round(w * dpr);
    this.tuval.height = Math.round(h * dpr);
    this.ciz(); // boyut değişince tuval silinir: aynı karede yeniden çiz
  }

  /** Çizilecek karolar, alttan üste. Listeden çıkanlar bellekte bir süre daha kalır (geri dönüşte yeniden inmez). */
  karolar(l: MapTile[]) {
    this.liste = l;
    const simdi = performance.now();
    for (const t of l) {
      this.yukle(t.key, t.src);
      this.depo.get(t.key)!.son = simdi;
    }
    const gerek = new Set<string>([...l.map((t) => t.key), ...RASTERS.map((r) => r.id)]);
    const fazla = [...this.depo].filter(([k]) => !gerek.has(k)).sort((a, b) => a[1].son - b[1].son);
    for (const [k, g] of fazla.slice(0, Math.max(0, this.depo.size - RASTERS.length - this.sinir))) {
      birak(g);
      this.depo.delete(k);
    }
    this.iste();
  }

  /** Kamerayı uygula ve hemen çiz (çizgi ve etiketlerle aynı karede). */
  kamera(s: number, tx: number, ty: number) {
    this.bak = { s, tx, ty };
    this.ciz();
  }

  private iste() {
    if (!this.raf && !this.kapali)
      this.raf = requestAnimationFrame(() => {
        this.raf = 0;
        this.ciz();
      });
  }

  private ciz() {
    const c = this.ctx;
    if (!c || !this.w || this.kapali) return;
    const { s, tx, ty } = this.bak;
    const simdi = performance.now();
    const k = s * this.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.fillStyle = ZEMIN;
    c.fillRect(0, 0, this.tuval.width, this.tuval.height);
    c.setTransform(k, 0, 0, k, tx * this.dpr, ty * this.dpr);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'medium';
    let yeni = 0;
    let surer = false;
    const pay = 0.5 / k; // komşu karolar yarım piksel örtüşür: arada saç teli gibi çizgi kalmaz
    const resim = (key: string, x: number, y: number, w: number, h: number, taban: boolean) => {
      const g = this.depo.get(key);
      if (!g?.img) return;
      if ((x + w) * s + tx < 0 || (y + h) * s + ty < 0 || x * s + tx > this.w || y * s + ty > this.h) return;
      if (!g.t0) {
        // Yeni görselin ekran kartına çıkması zaman alır: karede bir tane
        if (yeni && this.cizildi) {
          surer = true;
          return;
        }
        yeni++;
        g.t0 = simdi;
      }
      const a = g.bitti ? 1 : this.azHareket || (taban && !this.cizildi) ? 1 : Math.min(1, (simdi - g.t0) / BELIRME);
      if (a < 1) surer = true;
      else g.bitti = true;
      c.globalAlpha = a * (2 - a);
      c.drawImage(g.img, x - pay, y - pay, w + 2 * pay, h + 2 * pay);
    };
    for (const r of RASTERS) resim(r.id, r.r[0], r.r[1], r.r[2], r.r[3], true);
    for (const t of this.liste) resim(t.key, t.x, t.y, t.w, t.h, false);
    if (this.depo.get(RASTERS[0].id)?.bitti) this.cizildi = true;
    if (surer) this.iste();
  }

  kapat() {
    this.kapali = true;
    cancelAnimationFrame(this.raf);
    this.depo.forEach(birak);
    this.depo.clear();
    this.tuval.width = this.tuval.height = 1;
  }
}
