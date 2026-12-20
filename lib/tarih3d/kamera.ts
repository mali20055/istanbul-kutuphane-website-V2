// Kamera reçeteleri (Faz 2, K-62): belgeseldeki 2B harita görünümünü (`VIEWS`: merkez + genişlik/yükseklik,
// metre) 3B kamera pozuna çevirir; görünümü metnin örtmediği güvenli alana sığdırır; uçuş süresini ve uzak
// atlamayı hesaplar. Saf hesap (three'siz): birim test ve işçi kullanabilir.
// Dayanak: docs/tarih-3b/arastirma/15-etkilesim-anlatim.md §1 (fitCam → setViewOffset) ve §9.2 (İzle kuralları).
import { toXZ } from './geo';

/** Kamera pozu: hedef nokta (yerel x, y, z), hedefe göre yön (pusula, kuzeyden saat yönü), yükseliş, uzaklık. */
export type Poz = { x: number; y: number; z: number; bearing: number; elevation: number; dist: number };

/** Ekranda bir dikdörtgen (piksel). */
export type Kutu = { x: number; y: number; w: number; h: number };

/** 2B haritadaki görünüm: merkez [enlem, boylam], görünmesi gereken alan (metre). */
export type Gorunum = { c: readonly [number, number]; w: number; h: number };

/** Reçete: görünüm + 3B bakış (yön ve yükseliş). Yön 0 = kuzey yukarıda (2B haritayla aynı). */
export type Recete = { view: Gorunum; bearing?: number; elevation?: number; /** hedef noktanın yerden yüksekliği */ y?: number };

const rad = (d: number) => (d * Math.PI) / 180;

/** Kameranın hedefe göre yeri (yerel eksenlerde). */
export function offsetFor(bearing: number, elevation: number, dist: number): [number, number, number] {
  const b = rad(bearing);
  const e = rad(elevation);
  return [Math.cos(e) * Math.sin(b) * dist, Math.sin(e) * dist, -Math.cos(e) * Math.cos(b) * dist];
}

/** Pozdan kamera ve hedef konumu. */
export function pozKonum(p: Poz): { eye: [number, number, number]; target: [number, number, number] } {
  const [ox, oy, oz] = offsetFor(p.bearing, p.elevation, p.dist);
  return { eye: [p.x + ox, p.y + oy, p.z + oz], target: [p.x, p.y, p.z] };
}

/** Kamera ve hedef konumundan poz (elle döndürmeden sonra uçuşun başlangıcı). */
export function konumdanPoz(eye: readonly [number, number, number], target: readonly [number, number, number]): Poz {
  const dx = eye[0] - target[0];
  const dy = eye[1] - target[1];
  const dz = eye[2] - target[2];
  const dist = Math.hypot(dx, dy, dz) || 1;
  const elevation = (Math.asin(Math.max(-1, Math.min(1, dy / dist))) * 180) / Math.PI;
  const bearing = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
  return { x: target[0], y: target[1], z: target[2], bearing, elevation, dist };
}

/**
 * Görünümü güvenli alana sığdıran poz. Yatay görüş açısı ekranın en-boy oranından; görünümün kamera yönüne
 * döndürülmüş kapsayıcı dikdörtgeni alınır; derinlik yükselişle kısalır (eğik bakışta yer sıkışır).
 * `full`: tuvalin boyu; `safe`: görünümün sığacağı kutu (tuvale göre). Merkez kaydırması `viewOffset` ile.
 */
export function receteyePoz(r: Recete, full: { w: number; h: number }, safe: Kutu, fovDeg: number): Poz {
  const bearing = r.bearing ?? 0;
  const elevation = r.elevation ?? 55;
  const [x, z] = toXZ(r.view.c[0], r.view.c[1]);
  const b = rad(bearing);
  // kameranın gördüğü yatay (ekranda sağ-sol) ve derinlik (ekranda yukarı-aşağı) boyları
  const across = Math.abs(r.view.w * Math.cos(b)) + Math.abs(r.view.h * Math.sin(b));
  const depth = Math.abs(r.view.w * Math.sin(b)) + Math.abs(r.view.h * Math.cos(b));
  const tanV = Math.tan(rad(fovDeg) / 2);
  const aspect = full.w / Math.max(1, full.h);
  const fracW = Math.min(1, Math.max(0.15, safe.w / Math.max(1, full.w)));
  const fracH = Math.min(1, Math.max(0.15, safe.h / Math.max(1, full.h)));
  const dW = across / (2 * tanV * aspect * fracW);
  const dH = (depth * Math.sin(rad(elevation))) / (2 * tanV * fracH);
  const dist = Math.min(26000, Math.max(250, Math.max(dW, dH) * 1.04));
  return { x, y: r.y ?? 0, z, bearing, elevation, dist };
}

/**
 * `camera.setViewOffset(full.w, full.h, ox, oy, full.w, full.h)` için kaydırma: bakılan nokta ekran ortası
 * yerine güvenli alanın ortasına düşer (kamera yerinden oynamaz, yalnız izdüşüm merkezi kayar).
 */
export function viewOffset(full: { w: number; h: number }, safe: Kutu): { ox: number; oy: number } {
  return { ox: full.w / 2 - (safe.x + safe.w / 2), oy: full.h / 2 - (safe.y + safe.h / 2) };
}

/** İki poz arasındaki “uzaklık katsayısı”: yer değişimi (bakış uzaklığına göre) + yakınlaşma oranı. */
export function uzaklikKatsayisi(a: Poz, b: Poz): number {
  const move = Math.hypot(b.x - a.x, b.z - a.z) / Math.max(a.dist, b.dist, 1);
  const zoom = Math.abs(Math.log2(Math.max(b.dist, 1) / Math.max(a.dist, 1)));
  const turn = Math.abs(aciFarki(a.bearing, b.bearing)) / 90;
  return move + zoom + turn;
}

/**
 * Uçuş süresi (ms): `min(2,4 sn, 0,9 + 0,3 × katsayı) / hız`, İzle kipinde anın bekleme süresinin %45'ini aşmaz
 * (okur metne başladığında sahne durmuş olsun; araştırma 15 §9.2).
 */
export function ucusSuresi(a: Poz, b: Poz, hiz = 1, dwellMs?: number): number {
  const s = Math.min(2.4, 0.9 + 0.3 * uzaklikKatsayisi(a, b)) / Math.max(0.25, hiz);
  const ms = s * 1000;
  return Math.round(dwellMs ? Math.min(ms, dwellMs * 0.45) : ms);
}

/** Kısa yoldan açı farkı (−180…180). */
export function aciFarki(a: number, b: number): number {
  return ((((b - a) % 360) + 540) % 360) - 180;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * İki poz arası: hedef doğrusal, yön kısa yoldan, uzaklık logaritmik; uzak yer değişiminde ortada hafif
 * uzaklaşma (yay), böylece kamera yeri “görerek” gider. `t` 0–1; yumuşatma içeride.
 */
export function aradaPoz(a: Poz, b: Poz, t: number): Poz {
  if (t <= 0) return { ...a };
  if (t >= 1) return { ...b };
  const e = ease(t);
  const move = Math.hypot(b.x - a.x, b.z - a.z) / Math.max(a.dist, b.dist, 1);
  const bump = 1 + Math.min(0.6, move * 0.35) * Math.sin(Math.PI * e);
  const logD = Math.log(a.dist) + (Math.log(b.dist) - Math.log(a.dist)) * e;
  return {
    x: a.x + (b.x - a.x) * e,
    y: a.y + (b.y - a.y) * e,
    z: a.z + (b.z - a.z) * e,
    bearing: (a.bearing + aciFarki(a.bearing, b.bearing) * e + 360) % 360,
    elevation: a.elevation + (b.elevation - a.elevation) * e,
    dist: Math.exp(logD) * bump,
  };
}
