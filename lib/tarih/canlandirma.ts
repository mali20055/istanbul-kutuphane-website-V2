// Canlandırma videoları (K-89): anlatım bitince sahnenin yerini alan kısa, yapay zekâ ile üretilmiş temsilî görüntüler.
// Dosyalar public/tarih/video/canli-<kimlik>-*; istemleri ve hazırlama betiği scripts/tarih/canlandirma'da.

export const CANLI = {
  hipodrom: { ad: 'Hipodrom’da araba yarışı, 500 dolayları', ms: 8000, genis: true },
  gemiler: { ad: 'Gemiler karadan yürütülüyor, 21–22 Nisan 1453 gecesi', ms: 8000, genis: true },
  // genis: 2560 × 1440 sürümü var (Topaz ile netleştirildi). İlk karesi gravür haritanın kendisi: kamera video açılmadan önce bu kadraja uçar
  fatih: { ad: 'Fatih’in şehri, 1475 dolayları', ms: 9500, genis: true, kadraj: { ll: [41.0118, 28.983], en: 1900, yon: 146, egim: 32 } },
} as const satisfies Record<string, { ad: string; ms: number; genis?: boolean; kadraj?: Kadraj }>;
export type CanliId = keyof typeof CANLI;
export const CANLI_ETIKET = 'Temsilî · yapay zekâ ile üretildi';

/** Videonun ilk karesinin alındığı harita bakışı. */
export interface Kadraj {
  ll: readonly [number, number];
  en: number;
  yon: number;
  egim: number;
}
/** O karenin ekranı: 1280 × 720, konu metnin sağındaki güvenli alanda. */
export const KARE = { vw: 1280, vh: 720, safe: { x: 557.6, y: 100, w: 634.4, h: 508 } } as const;

/** Haritanın videonun ilk karesine uçuşu (ms). */
export const UCUS = 2800;
/** Video bitmeden bu kadar önce sıradaki sahneye geçilir: son kare donup beklemez (ms). */
export const CIKIS = 1500;

/** İzlerken videonun perdeye kattığı süre (ms). */
export const canliSuresi = (id: CanliId): number => CANLI[id].ms - CIKIS + ('kadraj' in CANLI[id] ? UCUS : 0);

export interface Kutu {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Videonun ekrandaki yeri: yatay ekranda bütün ekran; dik ekranda enine dolan 5:4'lük kutu (dört at da kadrajda kalsın). */
export function canliKutusu(vw: number, vh: number): Kutu {
  if (vw / vh >= 1.15) return { x: 0, y: 0, w: vw, h: vh };
  const h = Math.round(Math.min(vh * 0.6, vw * 0.8));
  return { x: 0, y: Math.round((vh - h) * 0.42), w: vw, h };
}
