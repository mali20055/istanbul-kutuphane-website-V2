// Bir sahnenin verisini indirir ve şehri üretir (işçide; açılamazsa ana iş parçacığında). Sonuç bellekte
// saklanır: aynı sahneye dönmek (belgeselde ileri-geri, kalite değiştirmek) indirme ve üretimi tekrarlamaz.
import { Heightfield } from '@/lib/tarih3d/geo';
import type { SahneTanim } from '@/lib/tarih3d/sahne';
import type { Lines, UretInput, UretOutput } from '@/lib/tarih3d/uret';
import { varlikUrl } from '@/lib/tarih3d/varlik';

export type Ham = { hf: Heightfield; lines: Lines; renk: ImageBitmap | HTMLImageElement };
export type Yuklenen = Ham & { city: UretOutput; ms: number; worker: boolean };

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
      const ham = await hamVeri(s);
      const input: UretInput = { sahne: s.id, heights: new Float32Array(ham.hf.data), w: ham.hf.w, h: ham.hf.h, lines: ham.lines, density, evSayisi };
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
