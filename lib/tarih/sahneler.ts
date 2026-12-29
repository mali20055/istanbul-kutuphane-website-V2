// Canlı sahnelerin dizini (scripts/sahneler/dizin.mjs üretir). Kart künyesi, kapanıştaki sahne listesi ve atıflar buradan okunur.
import dizin from './sahne-dizini.json';

export type SahneDuzey = 'belgeli' | 'tahmin' | 'temsili';
export interface SahneKunye {
  ad: string;
  tarih: string;
  duzey: SahneDuzey;
  ozet: string;
  kaynaklar: { ad: string; url?: string }[];
  temsili: string[];
  /** İçine girilebilir mi */
  gez: boolean;
  anlar: string[];
  ic: boolean;
}
export interface SahneAtif {
  eser: string;
  kisi: string;
  kaynak: string;
  lisans: string;
}
export const SAHNELER = dizin.sahneler as Record<string, SahneKunye>;
export const SAHNE_ATIF = dizin.atif as SahneAtif[];
