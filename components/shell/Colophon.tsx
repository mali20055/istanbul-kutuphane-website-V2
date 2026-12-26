'use client';
// Künye (K-36): el yazmalarının son sayfasındaki ketebe gibi. Kitaplığın adı, sayısı, gezinti, görsellerin
// kaynağı ve bugünün tarihi iki takvimle. En sonda yazmaların bitiş sözü تمّت (temmet: "tamamlandı").
// Tek imza anı sayfa başlığıdır; künye sakin durur (süs yalnız ince varak çizgisi).
import Link from 'next/link';
import { LazyLink, isHeavyRoute } from '@/components/ui/LazyLink';
import { useMemo } from 'react';
import { useBooks } from '@/lib/books/store';
import { formatNumber } from '@/lib/format/number';
import { Semse } from '@/components/ornament/Semse';
import { VarakLine } from '@/components/ornament/VarakLine';
import { useHydrated } from '@/lib/hooks/useHydrated';

const LINKS = [
  { href: '/katalog', label: 'Envanter' },
  { href: '/katip', label: 'Kâtip' },
  { href: '/mekan', label: 'Kütüphane' },
  { href: '/istatistik', label: 'İstatistik' },
  { href: '/tarih', label: 'Şehrin Hikâyesi' },
  { href: '/gez', label: 'Serbest gezinme' },
  { href: '/ayarlar', label: 'Ayarlar' },
] as const;

function twoCalendars(d: Date): { miladi: string; hicri: string } {
  const miladi = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  try {
    const parts = new Intl.DateTimeFormat('tr-TR-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(d);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
    const day = Number(get('day'));
    const hicri = day && get('month') && get('year') ? `${day} ${get('month')} ${get('year')}` : '';
    return { miladi, hicri };
  } catch {
    return { miladi, hicri: '' };
  }
}

export function Colophon() {
  const books = useBooks();
  // Bugünün tarihi sunucuda değil tarayıcıda: sayfa derleme anında çizilir, tarih ondan sonra gelir (H16)
  const hydrated = useHydrated();
  const today = useMemo(() => (hydrated ? twoCalendars(new Date()) : null), [hydrated]);
  return (
    <footer className="colophon" aria-labelledby="kunye-baslik">
      <VarakLine />
      <div className="mx-auto flex max-w-[760px] flex-col items-center px-5 pb-4 pt-10 text-center md:pt-12">
        <Semse className="h-8 w-8 text-gold" />
        <h2 id="kunye-baslik" className="colophon-name mt-3">
          İSTANBUL KİTAPLIĞI
        </h2>
        <p className="mt-2 font-serif text-[16px] text-ink-2">
          Kişisel bir İstanbul kitaplığı{books.length ? <> · <span className="tabular">{formatNumber(books.length)}</span> cilt</> : null}
        </p>
        <nav aria-label="Künye bağlantıları" className="mt-4">
          <ul className="flex flex-wrap justify-center gap-x-1 gap-y-0">
            {LINKS.map((l) => {
              const L = isHeavyRoute(l.href) ? LazyLink : Link;
              return (
              <li key={l.href}>
                <L href={l.href} className="colophon-link">
                  {l.label}
                </L>
              </li>
              );
            })}
          </ul>
        </nav>
        <p className="mt-5 max-w-[64ch] text-[13px] leading-relaxed text-muted">
          Levhalar: Giovanni Andrea Vavassore, <i className="font-serif">Byzantium sive Constantinopolis</i> (≈1535, Germanisches Nationalmuseum); Melchior Lorichs,
          İstanbul panoraması (1559, Leiden Üniversitesi Kütüphanesi; 1902 tıpkıbasımı). Kamu malı, Wikimedia Commons.
        </p>
        <p className="mt-4 flex min-h-[1.5em] flex-wrap items-baseline justify-center gap-x-3 gap-y-1 font-serif text-[15px] text-ink-2">
          <span>{today?.miladi}</span>
          {today?.hicri ? (
            <>
              <span aria-hidden className="text-gold/70">
                ·
              </span>
              <span title="Hicrî takvim (Ümmü'l-Kurâ hesabı); yere göre bir gün oynayabilir">{today.hicri}</span>
            </>
          ) : null}
        </p>
        <p className="colophon-temmet mt-3" title="temmet: “tamamlandı”, el yazmalarının bitiş sözü">
          <span lang="ota" dir="rtl">
            تمّت
          </span>
        </p>
      </div>
    </footer>
  );
}
