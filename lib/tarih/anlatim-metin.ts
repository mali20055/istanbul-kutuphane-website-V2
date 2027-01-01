// Belgeselin sesli anlatımı: hangi metin okunur ve hangi sürümü (K-86).
// Saf mantık; hem sayfa hem üretim betiği (scripts/tarih/anlatim/uret.mjs) buradan okur, bu yüzden yalnız tür içe aktarır.
import type { Beat, Chapter } from './film';

/** Alıntıdan önce okunan giriş: alıntının sahibi ekranda yazar ama metinde geçmez. Boş dize: alıntı okunmaz. */
const ALINTI_GIRIS: Record<string, string> = {
  lygos: 'Yaşlı Plinius şöyle yazar:',
  mandrokles: 'Mandrokles’in adak resminin yazıtı şöyledir:',
  // Alıntı, metnin kendisinde zaten açıklanıyor
  'stin-poli': '',
};

const SIRA = [
  'Birinci', 'İkinci', 'Üçüncü', 'Dördüncü', 'Beşinci', 'Altıncı', 'Yedinci', 'Sekizinci', 'Dokuzuncu', 'Onuncu',
  'On birinci', 'On ikinci', 'On üçüncü', 'On dördüncü', 'On beşinci', 'On altıncı', 'On yedinci', 'On sekizinci', 'On dokuzuncu', 'Yirminci',
];

/** Perdenin okunacak metni. Notlar ve künyeler okunmaz: ekranda kalır. */
export function perdeAnlatimi(b: Pick<Beat, 'id' | 'text' | 'quote'>): string {
  const giris = ALINTI_GIRIS[b.id];
  const alinti = b.quote && giris !== '' ? [giris, b.quote.t].filter(Boolean).join(' ') : '';
  return [alinti, b.text].filter(Boolean).join('\n\n');
}

/** “Biliyor muydunuz?” kutusu: perdenin metninden sonra, ayrı klip olarak okunur (K-90). */
export function kartAnlatimi(b: Pick<Beat, 'card'>): string {
  return b.card ? `Biliyor muydunuz?\n\n${b.card.t}` : '';
}
export const kartKimligi = (id: string) => `${id}-kart`;

/** Bölüm künyesinde yalnız sıra ve ad okunur. */
export function kunyeAnlatimi(ch: Pick<Chapter, 'title'>, ci: number): string {
  return `${SIRA[ci] ?? `${ci + 1}.`} bölüm.\n\n${ch.title}.`;
}

/** Metnin kısa özeti (FNV-1a). Metin sonradan değişirse ses eski kalır; özet tutmayınca o perde sessiz geçer. */
export function metinOzeti(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
}
