// Bir sahnenin verisini indirir ve şehri üretir (işçide; açılamazsa ana iş parçacığında). Sonuç bellekte
// saklanır: aynı sahneye dönmek (belgeselde ileri-geri, kalite değiştirmek) indirme ve üretimi tekrarlamaz.
import { gecerliIz } from '@/lib/tarih3d/yerlesim';
import { Heightfield } from '@/lib/tarih3d/geo';
import type { SahneTanim } from '@/lib/tarih3d/sahne';
import type { Lines, UretInput, UretOutput } from '@/lib/tarih3d/uret';
import type { GeoArrays, ZamanCikti, ZamanGirdi } from '@/lib/tarih3d/zamanUret';
import type { YakinIstek } from '@/lib/tarih3d/yakinPlan';
import type { Kiyilar } from '@/lib/tarih3d/katmanlar';
import { bugunDosyalari, cozIzgara, type BolgeIzgarasi, type BugunAlan, type BugunBolge, type BugunCikti, type BugunGirdi } from '@/lib/tarih3d/bugun';
import type { Seviye } from './kalite';
import { varlikUrl } from '@/lib/tarih3d/varlik';

export type Ham = { hf: Heightfield; lines: Lines; renk: ImageBitmap | HTMLImageElement };
export type Yuklenen = Ham & { city: UretOutput; ms: number; worker: boolean };

// Bir dönem indirilemezse o dönemin mevcut usule göre üretilen sokakları korunur.
const izler = new Map<number, Promise<ArrayBuffer | undefined>>();
function izAl(no: number) {
  let istek = izler.get(no);
  if (!istek) {
    istek = fetch('/gezi/kent-' + no + '.bin', { signal: AbortSignal.timeout?.(8000) })
      .then(async r => {
        if (!r.ok) return;
        const b = await r.arrayBuffer();
        return gecerliIz(b) ? b : undefined;
      }).catch(() => undefined);
    izler.set(no, istek);
  }
  return istek;
}

async function image(url: string): Promise<ImageBitmap | HTMLImageElement> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const blob = await res.blob();
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    } catch {
      /* eski Safari: seçeneksiz dene */
    }
  }
  const img = new Image();
  img.src = URL.createObjectURL(blob);
  await img.decode();
  return img;
}

/** Yükselti PNG'si: renk yönetimi kapalı okunmalı, yoksa R/G baytları bozulur. */
async function heights(url: string): Promise<Heightfield> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`arazi: ${res.status}`);
  const bmp = await createImageBitmap(await res.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = document.createElement('canvas');
  c.width = bmp.width;
  c.height = bmp.height;
  const ctx = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' });
  if (!ctx) throw new Error('2d bağlamı yok');
  ctx.drawImage(bmp, 0, 0);
  const data = ctx.getImageData(0, 0, bmp.width, bmp.height).data;
  bmp.close();
  return Heightfield.decode(data, c.width, c.height);
}

function viaWorker(input: UretInput): Promise<UretOutput> {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL('../../lib/tarih3d/uret.worker.ts', import.meta.url), { type: 'module' });
    const timer = setTimeout(() => {
      w.terminate();
      reject(new Error('işçi zaman aşımı'));
    }, 30000);
    w.onmessage = (e: MessageEvent<{ ok: true; out: UretOutput } | { ok: false; error: string }>) => {
      clearTimeout(timer);
      w.terminate();
      if (e.data.ok) resolve(e.data.out);
      else reject(new Error(e.data.error));
    };
    w.onerror = (e) => {
      clearTimeout(timer);
      w.terminate();
      reject(new Error(e.message || 'işçi hatası'));
    };
    w.postMessage(input);
  });
}

const hamlar = new Map<string, Promise<Ham>>();
const sehirler = new Map<string, Promise<Yuklenen>>();

/** Ham veri (yükselti, çizgiler, renk dokusu); başarısız istek önbellekte kalmaz. */
export function hamVeri(s: SahneTanim): Promise<Ham> {
  let p = hamlar.get(s.id);
  if (!p) {
    const v = s.veri;
    p = Promise.all([
      heights(varlikUrl(v.dir, v.arazi)),
      fetch(varlikUrl(v.dir, v.cizgiler)).then((r) => {
        if (!r.ok) throw new Error(`çizgiler: ${r.status}`);
        return r.json() as Promise<Lines>;
      }),
      image(varlikUrl(v.dir, v.renk)),
    ]).then(([hf, lines, renk]) => ({ hf, lines, renk }));
    p.catch(() => hamlar.delete(s.id));
    hamlar.set(s.id, p);
  }
  return p;
}

/** Sahnenin verisi ve üretilmiş şehri (yoğunluğa göre; `evSayisi` yalnız ölçüm sayfasının yük denemesi). */
export function yukle(s: SahneTanim, density: number, evSayisi?: number): Promise<Yuklenen> {
  const key = `${s.id}:${density}:${evSayisi ?? 0}`;
  let p = sehirler.get(key);
  if (!p) {
    p = (async () => {
      const t0 = performance.now();
      const [ham, iz] = await Promise.all([hamVeri(s), evSayisi ? undefined : izAl(3)]);
      const input: UretInput = { sahne: s.id, iz, heights: new Float32Array(ham.hf.data), w: ham.hf.w, h: ham.hf.h, lines: ham.lines, density, evSayisi };
      let city: UretOutput;
      let worker = true;
      try {
        city = await viaWorker(input);
      } catch {
        worker = false;
        const { uret } = await import('@/lib/tarih3d/uret');
        city = uret(input);
      }
      return { ...ham, city, ms: Math.round(performance.now() - t0), worker };
    })();
    p.catch(() => sehirler.delete(key));
    sehirler.set(key, p);
  }
  return p;
}

// ---------------------------------------------------------------- zaman şehri (Faz 7, K-68)

export type ZamanYuklenen = Ham & { zaman: ZamanCikti; kiyilar: Kiyilar; ms: number; worker: boolean };

function zamanIscisi(input: ZamanGirdi): Promise<ZamanCikti> {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL('../../lib/tarih3d/zaman.worker.ts', import.meta.url), { type: 'module' });
    const timer = setTimeout(() => {
      w.terminate();
      reject(new Error('işçi zaman aşımı'));
    }, 45000);
    w.onmessage = (e: MessageEvent<{ ok: true; out: ZamanCikti } | { ok: false; error: string }>) => {
      clearTimeout(timer);
      w.terminate();
      if (e.data.ok) resolve(e.data.out);
      else reject(new Error(e.data.error));
    };
    w.onerror = (e) => {
      clearTimeout(timer);
      w.terminate();
      reject(new Error(e.message || 'işçi hatası'));
    };
    w.postMessage(input);
  });
}

const zamanlar = new Map<number, Promise<ZamanYuklenen>>();

/** Zaman şehri: 1453 sahnesinin arazisi ve çizgileri + kıyı parçaları; bütün dönemlerin evleri işçide üretilir. */
export function zamanYukle(s: SahneTanim, density: number): Promise<ZamanYuklenen> {
  let p = zamanlar.get(density);
  if (!p) {
    p = (async () => {
      const t0 = performance.now();
      const [ham, kiyilar, evler] = await Promise.all([
        hamVeri(s),
        fetch(varlikUrl('katman', 'kiyilar.json')).then((r) => {
          if (!r.ok) throw new Error(`kıyılar: ${r.status}`);
          return r.json() as Promise<Kiyilar>;
        }),
        Promise.all([1,2,3,4].map(izAl)),
      ]);
      const input: ZamanGirdi = {
        izler: { 1: evler[0], 2: evler[1], 3: evler[2], 4: evler[3] },
        heights: new Float32Array(ham.hf.data),
        w: ham.hf.w,
        h: ham.hf.h,
        lines: ham.lines,
        density,
        kiyi: kiyilar.parcalar.map((q) => ({ id: q.id, halkalar: q.halkalar })),
      };
      let zaman: ZamanCikti;
      let worker = true;
      try {
        zaman = await zamanIscisi(input);
      } catch {
        worker = false;
        const { zamanUret } = await import('@/lib/tarih3d/zamanUret');
        zaman = zamanUret(input);
      }
      return { ...ham, zaman, kiyilar, ms: Math.round(performance.now() - t0), worker };
    })();
    p.catch(() => zamanlar.delete(density));
    zamanlar.set(density, p);
  }
  return p;
}

// ---------------------------------------------------------------- bugünkü şehir (Faz 13, K-74)

function bugunIscisi(input: BugunGirdi): Promise<BugunCikti> {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL('../../lib/tarih3d/bugun.worker.ts', import.meta.url), { type: 'module' });
    const timer = setTimeout(() => {
      w.terminate();
      reject(new Error('işçi zaman aşımı'));
    }, 45000);
    w.onmessage = (e: MessageEvent<{ ok: true; out: BugunCikti } | { ok: false; error: string }>) => {
      clearTimeout(timer);
      w.terminate();
      if (e.data.ok) resolve(e.data.out);
      else reject(new Error(e.data.error));
    };
    w.onerror = (e) => {
      clearTimeout(timer);
      w.terminate();
      reject(new Error(e.message || 'işçi hatası'));
    };
    w.postMessage(
      input,
      input.dosyalar.map((d) => d.buf),
    );
  });
}

/** `izgara` ve `bolgeler`: hangi temsilî evin bugünkü katmanla yer değiştirdiği (yüklenen bölgelerdekiler). */
export type BugunYuklenen = BugunCikti & { bayt: number; worker: boolean; izgara: BolgeIzgarasi; bolgeler: Set<BugunBolge> };

const bugunler = new Map<string, Promise<BugunYuklenen | null>>();

/** Telefon: dokunmatik ve dar ekran (kalite tahminiyle aynı ölçü). */
function darCihaz(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches && Math.min(window.innerWidth, window.innerHeight) < 600;
}

/**
 * Bugünkü şehrin kütleleri (seviyenin seçtiği bölge dosyaları). Hafif'te ve veri tasarrufunda null: temsilî
 * apartmanlar kalır. Hata da null döner (katman yoksa sahne eskisi gibi çalışır).
 */
export function bugunYukle(seviye: Seviye, hf: Heightfield, kiyilar: Kiyilar, alanlar: readonly BugunAlan[]): Promise<BugunYuklenen | null> {
  const dar = darCihaz();
  const anahtar = `${seviye}${dar ? ':dar' : ''}`;
  let p = bugunler.get(anahtar);
  if (!p) {
    p = (async () => {
      const dosyalar = bugunDosyalari(seviye, dar);
      const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { connection?: { saveData?: boolean } }) : null;
      if (!dosyalar.length || nav?.connection?.saveData) return null;
      const al = (ad: string) =>
        fetch(varlikUrl('bugun', ad)).then((r) => {
          if (!r.ok) throw new Error(`${ad}: ${r.status}`);
          return r.arrayBuffer();
        });
      const [izBuf, ...bufs] = await Promise.all([al('bolge.bin'), ...dosyalar.map((d) => al(d.ad))]);
      const izgara = cozIzgara(izBuf);
      const bolgeler = new Set(dosyalar.map((d) => d.bolge));
      const bayt = bufs.reduce((a, b) => a + b.byteLength, izBuf.byteLength);
      const input: BugunGirdi = {
        heights: new Float32Array(hf.data),
        w: hf.w,
        h: hf.h,
        dosyalar: dosyalar.map((d, i) => ({ bolge: d.bolge, duzey: d.duzey, buf: bufs[i] })),
        alanlar: [...alanlar],
        kara: kiyilar.bugun.map((h) => h.map(([x, z]) => [x, z] as const)),
      };
      try {
        return { ...(await bugunIscisi(input)), bayt, worker: true, izgara, bolgeler };
      } catch {
        // işçi yoksa ana iş parçacığında (tamponlar işçiye aktarıldıysa yeniden indir)
        const { bugunUret } = await import('@/lib/tarih3d/bugun');
        const yeniden = input.dosyalar.every((d) => d.buf.byteLength > 0)
          ? input.dosyalar
          : await Promise.all(
              dosyalar.map(async (d) => ({ bolge: d.bolge, duzey: d.duzey, buf: await (await fetch(varlikUrl('bugun', d.ad))).arrayBuffer() })),
            );
        return { ...bugunUret({ ...input, dosyalar: yeniden }), bayt, worker: false, izgara, bolgeler };
      }
    })().catch(() => null);
    bugunler.set(anahtar, p);
  }
  return p;
}

// ---------------------------------------------------------------- yakın plan (Faz 18, K-79)

export type YakinKurucu = { iste(i: YakinIstek): Promise<GeoArrays | null>; birak(): void };

/**
 * Yakın plan kütlelerini işçide kurar (her biri 15–25 ms; ana iş parçacığında kamera kayarken takılırdı). İşçi
 * sahneyle açılır, sahneyle kapanır. İşçi kurulamazsa ya da hata verirse kütle ana iş parçacığında kurulur.
 */
export function yakinKurucu(): YakinKurucu {
  let w: Worker | null = null;
  let bozuk = false;
  let kapali = false;
  let no = 0;
  const bekleyen = new Map<number, { ok: (g: GeoArrays | null) => void; hata: (e: Error) => void }>();
  const anaIste = async (i: YakinIstek) => (await import('@/lib/tarih3d/yakinPlan')).yakinUret(i);
  const coz = (e: Error) => {
    for (const b of bekleyen.values()) b.hata(e);
    bekleyen.clear();
  };
  const isci = (): Worker | null => {
    if (w || bozuk || typeof Worker === 'undefined') return w;
    try {
      w = new Worker(new URL('../../lib/tarih3d/yakin.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      bozuk = true;
      return null;
    }
    w.onmessage = (e: MessageEvent<{ no: number; ok: true; geo: GeoArrays | null } | { no: number; ok: false; error: string }>) => {
      // Numarasız yanıt: işçi başka bir kodu çalıştırıyor (ör. yanlış önbelleklenmiş başlatıcı). Bekleyenler ana
      // iş parçacığında kurulur, işçi bir daha açılmaz; istek asılı kalmaz.
      if (typeof e.data?.no !== 'number') {
        bozuk = true;
        w?.terminate();
        w = null;
        coz(new Error('işçi beklenmeyen yanıt verdi'));
        return;
      }
      const b = bekleyen.get(e.data.no);
      if (!b) return;
      bekleyen.delete(e.data.no);
      if (e.data.ok) b.ok(e.data.geo);
      else b.hata(new Error(e.data.error));
    };
    w.onerror = (e) => {
      bozuk = true;
      w?.terminate();
      w = null;
      coz(new Error(e.message || 'işçi hatası'));
    };
    return w;
  };
  return {
    async iste(i) {
      if (kapali) return null;
      const ww = isci();
      if (!ww) return anaIste(i);
      const n = ++no;
      try {
        return await new Promise<GeoArrays | null>((ok, hata) => {
          bekleyen.set(n, { ok, hata });
          ww.postMessage({ ...i, no: n });
        });
      } catch {
        return kapali ? null : anaIste(i);
      }
    },
    birak() {
      kapali = true;
      w?.terminate();
      w = null;
      for (const b of bekleyen.values()) b.ok(null);
      bekleyen.clear();
    },
  };
}
