'use client';
// Sahnenin ölçüleri: görüntü alanı (area) ve görselin sığdırıldığı güvenli alan (safe).
// Masaüstünde metin solda, görsel sağda; telefonda görsel üstte, metin altta. Sinema kipinde uygulama çerçevesi yok.
import type { Rect } from '@/lib/tarih/timeline';

export interface Rects {
  vw: number;
  vh: number;
  desktop: boolean;
  area: Rect;
  safe: Rect;
}

const h = (sel: string) => (document.querySelector(sel) as HTMLElement | null)?.offsetHeight ?? 0;

export function measure(sinema: boolean): Rects {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const desktop = vw >= 1024;
  if (desktop) {
    const top = sinema ? 0 : 64;
    const colRight = Math.min(Math.max(28, vw * 0.055), 96) + Math.min(vw * 0.34, 540) + 28;
    return {
      vw,
      vh,
      desktop,
      area: { x: 0, y: top, w: vw, h: vh - top },
      safe: { x: colRight + 24, y: top + 36, w: Math.max(240, vw - colRight - 24 - 88), h: Math.max(200, vh - top - 36 - 112) },
    };
  }
  const top = sinema ? 0 : h('[data-chrome="mhead"]') || 52;
  const areaH = Math.round((vh - top) * (vw > vh ? 0.72 : 0.56));
  return {
    vw,
    vh,
    desktop,
    area: { x: 0, y: top, w: vw, h: areaH },
    safe: { x: 14, y: top + 14, w: vw - 28, h: areaH - 24 },
  };
}
