// Sahne kaydı (Faz 2, K-62): bütün bölümlerin paylaşacağı motorun “dönem” birimi. Her sahne bir yıl, bir veri
// klasörü, kaynak kartları, yapılar, kameralar ve etiketlerden oluşur; şehri bir üretici kurar (Web Worker'da).
// Kurallar (birim test denetler: tests/unit/tarih3d.test.ts):
//  1. Sahnedeki her nesnenin kartı var ve kartın yıl aralığı sahnenin yılını kapsıyor (dönemsiz nesne yok).
//  2. Üretici, yılı tutmayan nesneyi çizmez (çalışırken de koruma: `yildaMi`).
//  3. Etiketler, gemiler ve yapılar kartsız olamaz.
import type { Card, SourceRef } from './kanit';

/** Simge yapı: kit adı, yer, ana eksenin pusula açısı, ev/ağaç giremeyecek yarıçap. */
export type Landmark = {
  id: string;
  card: string;
  kit: string;
  lat: number;
  lon: number;
  bearing: number;
  /** Ev ve ağaçların giremeyeceği yarıçap (metre). */
  clear: number;
  args?: Record<string, number | boolean>;
};

/** Mahalle kümesi (temsilî): merkez, yarıçap, ev sayısı (yoğunluk 1'de), sokak yönü. */
export type Cluster = { lat: number; lon: number; r: number; n: number; angle: number };

/** Gemi grubu: tip, kart, merkez, yayılma (metre), sayı, baş yönü (derece). */
export type ShipGroup = { card: string; type: 'kadirga' | 'karaka'; lat: number; lon: number; spread: number; n: number; heading: number };

/** Sabit kamera: hedef (enlem, boylam, yükseklik), hedefe göre kameranın yönü (pusula), yükseliş açısı, uzaklık. */
export type CameraPreset = { id: string; label: string; lat: number; lon: number; y: number; bearing: number; elevation: number; dist: number };

/** Sahnedeki ad etiketi: yer, yerden yükseklik (metre), seviye (1 her zaman, 2 yalnız yakında). */
export type Label = { card: string; name: string; lat: number; lon: number; h: number; level: 1 | 2 };

export type Kunye = { title: string; line: string; note: string };

/** Sahnenin veri dosyaları (public/tarih3d/<klasör>/): yükselti, renk dokusu, çizgiler. */
export type VeriDosyalari = { dir: string; arazi: string; renk: string; cizgiler: string };

export type SahneTanim = {
  /** Kayıttaki adı; veri klasörü ve önbellek anahtarı. */
  id: string;
  /** Sahnenin yılı: bütün kartlar bunu kapsamalı. */
  year: number;
  kunye: Kunye;
  sources: Record<string, SourceRef>;
  cards: Record<string, Card>;
  landmarks: Landmark[];
  ships: ShipGroup[];
  cameras: CameraPreset[];
  labels: Label[];
  veri: VeriDosyalari;
  /** Şehri kuran üretici (lib/tarih3d/uret.ts içindeki kayıt). */
  uretici: '1453';
};

/** Kart, sahnenin yılında var mı? */
export function yildaMi(card: Card | undefined, year: number): card is Card {
  return !!card && card.period.from <= year && year <= card.period.to;
}

/**
 * Sahne tanımındaki tutarsızlıklar (boşsa sahne geçerli). Kartı olmayan ya da yılı tutmayan nesne, bilinmeyen
 * kaynak, sahne dışına düşen kamera burada yakalanır.
 */
export function denetle(s: SahneTanim): string[] {
  const out: string[] = [];
  const kart = (where: string, id: string) => {
    const c = s.cards[id];
    if (!c) out.push(`${where}: kart yok (${id})`);
    else if (c.period.from > s.year || s.year > c.period.to) out.push(`${where}: ${id} kartı ${s.year} yılını kapsamıyor (${c.period.from}–${c.period.to})`);
  };
  for (const [id, c] of Object.entries(s.cards)) {
    if (c.id !== id) out.push(`kart kimliği uyuşmuyor: ${id} ≠ ${c.id}`);
    if (c.period.from > c.period.to) out.push(`kart ${id}: yıl aralığı ters`);
    for (const cl of c.claims) for (const src of cl.sources) if (!s.sources[src]) out.push(`kart ${id}: bilinmeyen kaynak ${src}`);
  }
  const ids = new Set<string>();
  for (const l of s.landmarks) {
    if (ids.has(l.id)) out.push(`yapı kimliği tekrar: ${l.id}`);
    ids.add(l.id);
    kart(`yapı ${l.id}`, l.card);
  }
  for (const g of s.ships) kart('gemi grubu', g.card);
  for (const l of s.labels) kart(`etiket ${l.name}`, l.card);
  const cams = new Set<string>();
  for (const c of s.cameras) {
    if (cams.has(c.id)) out.push(`kamera kimliği tekrar: ${c.id}`);
    cams.add(c.id);
  }
  return out;
}
