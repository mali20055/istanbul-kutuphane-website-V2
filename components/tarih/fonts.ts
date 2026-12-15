// Belgeselin okuma harfi (K-39): Literata. Ekran için çizilmiş, x-yüksekliği EB Garamond'dan ~%25 büyük
// (0,51 em / 0,41 em). Yalnız /tarih kullanır: öteki sayfaların harfleri değişmedi (DESIGN.md §4).
// Türkçe harfler için latin + latin-ext.
//
// Boyut: optik boyut ekseni (opsz) dosyaları ikiye katlıyordu (4 dosya, 404 KB); eksensiz değişken kesim
// (ağırlık 200–900) 192 KB. Önceden yüklenmez (açılışın en büyük öğesiyle yarışmasın); sayfa açılınca boşta
// ısıtılır (Film.tsx), ilk anlatım perdesine gelindiğinde hazırdır. Gelene kadar ölçüleri eşlenmiş yedek görünür.
import { Literata } from 'next/font/google';

export const filmRead = Literata({
  subsets: ['latin', 'latin-ext'],
  style: ['normal', 'italic'],
  variable: '--font-film',
  display: 'swap',
  preload: false,
});

/** Okuma harfinin dört dosyasını (düz/italik × latin/latin-ext) arka planda indir. */
export function warmFilmFont() {
  if (!('fonts' in document)) return;
  // Yalnız asıl aile: listedeki yedek yüz `local()` ile tanımlı, cihazda yoksa load() boşuna reddeder.
  const fam = filmRead.style.fontFamily.split(',')[0];
  for (const st of ['', 'italic ']) document.fonts.load(`${st}400 18px ${fam}`, 'Aa İıŞşĞğ').catch(() => {});
}
