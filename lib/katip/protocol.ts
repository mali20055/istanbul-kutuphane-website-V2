// Kâtip istemci ↔ sunucu sözleşmesi (ARCHITECTURE.md §9).
export type Expansion = {
  anahtarKelimeler: string[];
  esAnlamlilar: string[];
  ilgiliAdlar: string[];
  yilAraligi: { min: number | null; max: number | null } | null;
  /** Anlamca en yakın kitaplar (K-21), en yakından uzağa. Vektör araması yapılamadıysa boş. */
  yakinlar: string[];
  /** tamam: vektör araması yapıldı · yok: bu ortamda kapalı · hata: denendi, başarısız (sözcük adaylarıyla devam). */
  vektor: 'tamam' | 'yok' | 'hata';
  /** Model genişletmesi: hata ise terimler boştur, Kâtip sorunun kendi kelimeleriyle devam eder. */
  genisletme?: 'tamam' | 'hata';
  /** Seçim adımına giriş bileti (aynı soru, 15 dk). Ziyaretçide şart (H14). */
  bilet?: string;
};

/** `ozet`: açıklamanın ilk birkaç yüz karakteri (yoksa boş). Fiyat/değer asla gönderilmez. */
export type Candidate = { id: string; ad: string; yazar: string; yayinevi: string; yil: number | null; ozet: string };

export const OZET_LEN = 280;

/** /api/katip/sec akışı: satır başına bir JSON (NDJSON). */
export type PickEvent = { type: 'giris'; metin: string } | { type: 'oneri'; id: string; neden: string } | { type: 'son' } | { type: 'hata'; mesaj: string };

export const MAX_CANDIDATES = 80;
export const MAX_PICKS = 12;
