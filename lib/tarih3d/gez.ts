// “Şehirde gez” (Faz 8, K-69): belgeselin kapanışındaki atlasın 3B kipi. Dört dönem ve otuz yer atlastan
// (`lib/tarih/atlas.ts`) gelir; burada yalnız 3B'nin ihtiyacı olanlar var: her dönemin maketteki yılı ve kamerası,
// yerlerin maketteki konumu ve (gerekirse) kendi yılı, yer araması, klavye ve düğmeyle gezinme adımları.
// Saf modül: birim testler kamera adımlarını, sınırları ve aramayı doğrular.
import { ERAS, PLACES, type EraId, type Place } from '@/lib/tarih/atlas';
import { fold } from '@/lib/search/fold';
import { WORLD_H, WORLD_W, toXZ } from './geo';
import type { Poz } from './kamera';
import type { CameraPreset } from './sahne';

export type GezDonemi = {
  era: EraId;
  /** Maketin gösterdiği yıl (zaman sahnesi): dönemin yerlerinin çoğu ayakta. */
  yil: number;
  /** Dönemin açılış kamerası. */
  kamera: CameraPreset;
  /** Kaydırıcının alt ve üst sınırı (dönemin aralığı; maketin kapsadığı yıllarla kırpılmış). */
  aralik: readonly [number, number];
};

const kamera = (id: string, lat: number, lon: number, dist: number, bearing = 178, elevation = 36): CameraPreset => ({
  id,
  label: '',
  lat,
  lon,
  y: 0,
  bearing,
  elevation,
  dist,
});

/**
 * Dönemlerin yılı: Byzantion için Severus'un yeniden kurduğu şehir (250), Konstantinopolis için 1204 yangınlarından
 * önceki Komnenos şehri (1150; Theodosius limanı henüz su), Kostantiniyye için köprüler ve Tünel'den sonra (1880),
 * İstanbul için bugün.
 */
export const GEZ_DONEMLERI: Readonly<Record<EraId, GezDonemi>> = {
  byzantion: { era: 'byzantion', yil: 250, kamera: kamera('gez-byzantion', 41.004, 29.0, 6200), aralik: [-700, 329] },
  konstantinopolis: { era: 'konstantinopolis', yil: 1150, kamera: kamera('gez-konstantinopolis', 41.0125, 28.952, 6800), aralik: [330, 1452] },
  kostantiniyye: { era: 'kostantiniyye', yil: 1880, kamera: kamera('gez-kostantiniyye', 41.019, 28.963, 8200), aralik: [1453, 1922] },
  istanbul: { era: 'istanbul', yil: 2026, kamera: kamera('gez-istanbul', 41.024, 28.978, 10400), aralik: [1923, 2026] },
};

/** Yerin kendi yılı: dönemin yılında henüz ya da artık görünmeyen yerler. */
const YER_YILI: Readonly<Record<string, number>> = {
  // Ceneviz Galata'sı 1267'den, surları 1303'ten; 1150'de yok
  'galata-ceneviz': 1400,
};

export type GezYeri = Place & { x: number; z: number; yil: number };

export const GEZ_YERLERI: readonly GezYeri[] = PLACES.map((p) => {
  const [x, z] = toXZ(p.ll[0], p.ll[1]);
  return { ...p, x, z, yil: YER_YILI[p.id] ?? GEZ_DONEMLERI[p.era].yil };
});

export const gezYeri = (id: string | null): GezYeri | undefined => (id ? GEZ_YERLERI.find((p) => p.id === id) : undefined);
export const donemYerleri = (era: EraId): GezYeri[] => GEZ_YERLERI.filter((p) => p.era === era);

/** Yer araması: Türkçe katlamayla (ı/i, ş/s…), ad, bugünkü ad ve dönem adında; her sözcük geçmeli. */
export function gezAra(q: string, limit = 12): GezYeri[] {
  const parcalar = fold(q).split(/\s+/u).filter(Boolean);
  if (!parcalar.length) return [];
  const sira = new Map(ERAS.map((e, i) => [e.id, i]));
  const ad = new Map(ERAS.map((e) => [e.id, e.name]));
  return GEZ_YERLERI.map((p) => {
    const ana = fold(p.name);
    const metin = `${ana} ${fold(p.sub)} ${fold(ad.get(p.era))}`;
    if (!parcalar.every((t) => metin.includes(t))) return null;
    // adı sorguyla başlayan önce
    const puan = ana.startsWith(parcalar[0]) ? 0 : ana.includes(parcalar[0]) ? 1 : 2;
    return { p, puan };
  })
    .filter((x): x is { p: GezYeri; puan: number } => !!x)
    .sort((a, b) => a.puan - b.puan || (sira.get(a.p.era) ?? 0) - (sira.get(b.p.era) ?? 0))
    .slice(0, limit)
    .map((x) => x.p);
}

// ---------------------------------------------------------------- gezinme adımları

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

/** Seçilen yere iniş: yer kadrajın ortasında, komşuları da görünür. */
export const YER_YARICAP = 420;

/** Küçük harita: yerel düzlemden kutuya (0–1). */
export function haritaKonum(x: number, z: number): [number, number] {
  return [x / WORLD_W + 0.5, z / WORLD_H + 0.5];
}

/** Küçük haritadaki noktadan (0–1) yerel düzleme. */
export function haritadanXZ(u: number, v: number): [number, number] {
  return [(sinirla(u, 0, 1) - 0.5) * WORLD_W, (sinirla(v, 0, 1) - 0.5) * WORLD_H];
}
