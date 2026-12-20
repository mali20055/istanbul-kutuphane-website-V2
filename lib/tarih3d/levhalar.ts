// Oran levhaları (Faz 4, K-64): simge yapının eski bir fotoğrafı ya da gravürü, vitrinde modelin yanında. Levha
// açılınca vitrin fotoğrafın yılına gider ve kamera fotoğrafçının durduğu yöne döner; göz, iki silueti aynı açıdan
// karşılaştırır (kubbe ile minare boyu, kule ile gövde oranı). Görseller kamu malı; künyeleri ve dosyaları
// lib/tarih/images.ts'te (Commons'tan, scripts/tarih/images.mjs ile hazırlanır).
import { IMAGES, type FilmImage } from '@/lib/tarih/images';

export type Levha = {
  /** lib/tarih/images.ts'teki görsel. */
  img: string;
  yapi: string;
  /** Vitrinin gideceği yıl (fotoğrafın yılı ya da aralığının ortası). */
  yil: number;
  /** Fotoğrafçının yapıya göre durduğu yön (derece, kuzeyden saat yönünde) ve bakış yüksekliği. */
  bakis: number;
  egim: number;
  /** Neye bakılsın: kısa, somut. */
  not: string;
};

export const LEVHALAR: readonly Levha[] = [
  {
    img: 'abdullah_kopru',
    yapi: 'galatakulesi',
    yil: 1885,
    bakis: 200,
    egim: 10,
    not: 'Kulenin 1875’ten sonraki tepesi: külah yok, gövdenin üstünde ahşap kat.',
  },
  {
    img: 'abdullah_kopru',
    yapi: 'galatakoprusu',
    yil: 1885,
    bakis: 200,
    egim: 12,
    not: 'Eminönü yakasından köprü: dubalar üstünde düz tabliye, iki yanda iskele yapıları.',
  },
  {
    img: 'panorama2014',
    yapi: 'galatakoprusu',
    yil: 2014,
    bakis: 15,
    egim: 8,
    not: 'Galata Kulesi’nden bugünkü köprü (1994): ayaklar üstünde iki katlı tabliye, ortada açılır bölüm.',
  },
  {
    img: 'yenicami1895',
    yapi: 'yenicami',
    yil: 1895,
    bakis: 40,
    egim: 8,
    not: 'Ana kubbe, yarım kubbeler ve iki minarenin boy oranı; minareler avlunun köşelerinde.',
  },
];

export function levhalar(yapiId: string): (Levha & { gorsel: FilmImage })[] {
  return LEVHALAR.filter((l) => l.yapi === yapiId && IMAGES[l.img]).map((l) => ({ ...l, gorsel: IMAGES[l.img] }));
}

/** Commons dosya sayfası (künyede bağlantı). */
export function commonsSayfasi(file: string): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;
}
