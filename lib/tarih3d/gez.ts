// “Şehirde gez” (Faz 8, K-69): belgeselin kapanışındaki atlasın 3B kipi. Dört dönem ve otuz yer atlastan
// (`lib/tarih/atlas.ts`) gelir; burada yalnız 3B'nin ihtiyacı olanlar var: her dönemin maketteki yılı ve kamerası,
// yerlerin maketteki konumu ve (gerekirse) kendi yılı, yer araması, klavye ve düğmeyle gezinme adımları.
// Saf modül: birim testler kamera adımlarını, sınırları ve aramayı doğrular.
import { ERAS, PLACES, type EraId, type Place } from '@/lib/tarih/atlas';
import { fold } from '@/lib/search/fold';
import { WORLD_H, WORLD_W, toXZ } from './geo';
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

const sinirla = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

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

export { GEZ_SINIR, adimPoz, tusEylemi, type GezEylem } from './gezAdim';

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
