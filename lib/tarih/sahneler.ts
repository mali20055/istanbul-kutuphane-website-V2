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
/** Birden çok yerinden girilen sahnelerde başlangıç noktasının adı. */
export const GIRIS_ADI: Record<string, string> = {
  'yenikapi-koy': 'Evlerin arası',
  'ayak-izleri': 'Ayak izleri',
  'gemi-koprusu': 'Köprünün başı',
  'dareios-resim': 'Dareios’un oturduğu yamaç',
  mandrokles: 'Mandrokles’in yanı',
  acilis330: 'Sütunun önü',
  anitlar: 'Anıtların arası',
  'kara-surlari': 'Hendeğin üstü',
  'surlar-bugun': 'İki surun arası',
  zincir: 'Zincirin başı',
  'top-atesi': 'Topların yanı',
  'gemiler-karadan': 'Kızak yolu',
  'gemiler-harita': 'Sırtın üstü',
  zonaro: 'Kıyıya inen yamaç',
  'galata-koprusu': 'Köprünün üstü',
  abdullah: 'Fotoğrafçının durduğu yer',
};
export const SAHNE_ATIF = dizin.atif as SahneAtif[];
