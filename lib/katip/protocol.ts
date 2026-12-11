// Kâtip istemci ↔ sunucu sözleşmesi (ARCHITECTURE.md §9).
export type Expansion = {
  anahtarKelimeler: string[];
  esAnlamlilar: string[];
  ilgiliAdlar: string[];
  yilAraligi: { min: number | null; max: number | null } | null;
};

/** `ozet`: açıklamanın ilk birkaç yüz karakteri (yoksa boş). Fiyat/değer asla gönderilmez. */
export type Candidate = { id: string; ad: string; yazar: string; yayinevi: string; yil: number | null; ozet: string };

export const OZET_LEN = 280;

/** /api/katip/sec akışı: satır başına bir JSON (NDJSON). */
export type PickEvent = { type: 'giris'; metin: string } | { type: 'oneri'; id: string; neden: string } | { type: 'son' } | { type: 'hata'; mesaj: string };

export const MAX_CANDIDATES = 150;
export const MAX_PICKS = 12;
