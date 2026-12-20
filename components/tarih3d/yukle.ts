// 1453 sahnesinin verisini indirir ve şehri üretir (işçide; açılamazsa ana iş parçacığında).
import { Heightfield } from '@/lib/tarih3d/geo';
import type { Lines, UretInput, UretOutput } from '@/lib/tarih3d/uret';

export type Yuklenen = { hf: Heightfield; city: UretOutput; renk: ImageBitmap | HTMLImageElement; ms: number; worker: boolean };

const BASE = '/tarih3d/1453';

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
async function heights(): Promise<Heightfield> {
  const res = await fetch(`${BASE}/arazi.png`);
  if (!res.ok) throw new Error(`arazi.png: ${res.status}`);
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

export async function yukle(density: number): Promise<Yuklenen> {
  const t0 = performance.now();
  const [hf, lines, renk] = await Promise.all([heights(), fetch(`${BASE}/cizgiler.json`).then((r) => r.json() as Promise<Lines>), image(`${BASE}/renk.webp`)]);
  const input: UretInput = { heights: new Float32Array(hf.data), w: hf.w, h: hf.h, lines, density };
  let city: UretOutput;
  let worker = true;
  try {
    city = await viaWorker(input);
  } catch {
    worker = false;
    const { uret } = await import('@/lib/tarih3d/uret');
    city = uret(input);
  }
  return { hf, city, renk, ms: Math.round(performance.now() - t0), worker };
}
