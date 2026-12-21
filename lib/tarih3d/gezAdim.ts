// “Şehirde gez” gezinme adımları (Faz 8, K-69): klavye ve ekran düğmeleri sürüklemenin karşılığıdır (WCAG 2.5.7).
// Motor da kullandığı için atlas metinlerinden ayrı, küçük bir modül.
import { WORLD_H, WORLD_W } from './geo';
import type { Poz } from './kamera';

export type GezEylem = 'ileri' | 'geri' | 'sol' | 'sag' | 'yaklas' | 'uzaklas' | 'solaDon' | 'sagaDon' | 'egYukari' | 'egAsagi';

/** Kameranın sınırları: maket kutusunun içi, yere çok gömülmeden, şehrin bütününü görecek kadar uzak. */
export const GEZ_SINIR = { minDist: 180, maxDist: 14000, minElev: 12, maxElev: 80 } as const;

const sinirla = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
const rad = (d: number) => (d * Math.PI) / 180;

/**
 * Bir gezinme adımı: kaydırma ekrana göre (ileri = bakış yönünde), uzaklığın beşte biri kadar; yaklaşma 0,72 kat;
 * dönme 20°; eğim 8°. Sonuç maket kutusunun ve kamera sınırlarının içinde.
 */
export function adimPoz(p: Poz, e: GezEylem): Poz {
  const b = rad(p.bearing);
  // kameradan hedefe, yerde (bearing kameranın hedefe göre yönü)
  const fx = -Math.sin(b);
  const fz = Math.cos(b);
  const rx = -fz;
  const rz = fx;
  const step = p.dist * 0.2;
  let { x, z, bearing, elevation, dist } = p;
  switch (e) {
    case 'ileri':
      x += fx * step;
      z += fz * step;
      break;
    case 'geri':
      x -= fx * step;
      z -= fz * step;
      break;
    case 'sag':
      x += rx * step;
      z += rz * step;
      break;
    case 'sol':
      x -= rx * step;
      z -= rz * step;
      break;
    case 'yaklas':
      dist *= 0.72;
      break;
    case 'uzaklas':
      dist /= 0.72;
      break;
    // bakış yönü (pusula) = bearing + 180: sola dönmek bakışı saat yönünün tersine çevirir
    case 'solaDon':
      bearing -= 20;
      break;
    case 'sagaDon':
      bearing += 20;
      break;
    case 'egYukari':
      elevation += 8;
      break;
    case 'egAsagi':
      elevation -= 8;
      break;
  }
  return {
    x: sinirla(x, -WORLD_W / 2, WORLD_W / 2),
    y: p.y,
    z: sinirla(z, -WORLD_H / 2, WORLD_H / 2),
    bearing: ((bearing % 360) + 360) % 360,
    elevation: sinirla(elevation, GEZ_SINIR.minElev, GEZ_SINIR.maxElev),
    dist: sinirla(dist, GEZ_SINIR.minDist, GEZ_SINIR.maxDist),
  };
}

/** Klavye: oklar ve WASD kaydırır, + − yaklaştırır, Q E döndürür, Page Up/Down eğer. Yazı alanındayken hiçbiri. */
export function tusEylemi(key: string): GezEylem | null {
  switch (key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      return 'ileri';
    case 'ArrowDown':
    case 's':
    case 'S':
      return 'geri';
    case 'ArrowLeft':
    case 'a':
    case 'A':
      return 'sol';
    case 'ArrowRight':
    case 'd':
    case 'D':
      return 'sag';
    case '+':
    case '=':
      return 'yaklas';
    case '-':
    case '_':
      return 'uzaklas';
    case 'q':
    case 'Q':
      return 'solaDon';
    case 'e':
    case 'E':
      return 'sagaDon';
    case 'PageUp':
      return 'egYukari';
    case 'PageDown':
      return 'egAsagi';
    default:
      return null;
  }
}
