'use client';
// Basım yıllarının on yıllara dağılımı (gerçek veri). Her sütun kataloğu o on yıla süzer.
// Yılı olmayan ya da gelecekte görünen kayıtlar sayılmaz, altta dürüstçe belirtilir.
import Link from 'next/link';
import { useMemo, useState, type CSSProperties } from 'react';
import type { Book } from '@/lib/books/schema';
import { catalogHref } from '@/lib/catalog/url-state';
import { formatNumber } from '@/lib/format/number';
import { useDisplay } from '@/components/book/Text';
import { cn } from '@/lib/utils';

const THIS_YEAR = new Date().getFullYear();

export function DecadeChart({ books }: { books: Book[] }) {
  const d = useDisplay();
  const [hover, setHover] = useState<number | null>(null);
  const data = useMemo(() => {
    const counts = new Map<number, number>();
    let unknown = 0;
    let oldest: Book | null = null;
    for (const b of books) {
      if (b.year == null || b.year < 1000 || b.year > THIS_YEAR) {
        unknown++;
        continue;
      }
      const dec = Math.floor(b.year / 10) * 10;
      counts.set(dec, (counts.get(dec) ?? 0) + 1);
      if (!oldest || b.year < oldest.year!) oldest = b;
    }
    if (!counts.size) return null;
    const keys = [...counts.keys()];
    const from = Math.min(...keys);
    const to = Math.floor(THIS_YEAR / 10) * 10;
    const decades: { dec: number; n: number }[] = [];
    for (let y = from; y <= to; y += 10) decades.push({ dec: y, n: counts.get(y) ?? 0 });
    const max = Math.max(...decades.map((x) => x.n));
    const peak = decades.reduce((a, b) => (b.n > a.n ? b : a));
    return { decades, max, unknown, oldest, peak };
  }, [books]);

  if (!data) return null;
  const { decades, max, unknown, oldest, peak } = data;
  const cur = hover != null ? decades[hover] : null;
  const step = decades.length > 18 ? 3 : decades.length > 10 ? 2 : 1;

  return (
    <div className="rounded-l border border-line bg-raised/70 p-5 md:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="font-serif text-[17px] text-ink-2" aria-live="polite">
          {cur ? (
            <>
              <span className="font-display text-[26px] font-bold tabular text-gold-bright">{cur.dec}’ler</span>
              <span className="ml-2">
                {cur.n ? (
                  <>
                    <strong className="tabular text-ink">{formatNumber(cur.n)}</strong> kitap
                  </>
                ) : (
                  'bu on yıldan kitap yok'
                )}
              </span>
            </>
          ) : (
            <>
              En kalabalık on yıl <span className="font-display text-[26px] font-bold tabular text-gold-bright">{peak.dec}’ler</span>
              <span className="ml-2">
                (<span className="tabular">{formatNumber(peak.n)}</span> kitap)
              </span>
            </>
          )}
        </p>
        {oldest ? (
          <Link href={`/kitap/${oldest.id}`} className="t-ui-s text-muted hover:text-gold">
            En eski: <span className="tabular text-ink-2">{oldest.year}</span> · <span className="italic">{d.title(oldest.title)}</span>
          </Link>
        ) : null}
      </div>

      <ol className="decades mt-6 flex h-36 items-end gap-[3px] md:h-44 md:gap-2" onMouseLeave={() => setHover(null)}>
        {decades.map((x, i) => (
          <li key={x.dec} className="flex h-full min-w-0 flex-1 flex-col justify-end">
            <Link
              href={x.n ? catalogHref({ yilmin: x.dec, yilmax: x.dec + 9 }) : '#'}
              aria-disabled={!x.n}
              tabIndex={x.n ? undefined : -1}
              onClick={(e) => !x.n && e.preventDefault()}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              aria-label={`${x.dec}’ler: ${x.n} kitap`}
              className="group relative block h-full outline-offset-2"
            >
              <span
                className={cn('decade-bar absolute inset-x-0 bottom-0 rounded-t-[2px]', hover === i ? 'bar-on' : x.n ? 'bar-fill' : 'bg-line !border-0')}
                style={{ height: `${x.n ? Math.max(3, (x.n / max) * 100) : 1.5}%`, '--i': i } as CSSProperties}
              />
            </Link>
          </li>
        ))}
      </ol>
      <div className="mt-2 flex gap-[3px] md:gap-2" aria-hidden>
        {decades.map((x, i) => (
          <span key={x.dec} className={cn('min-w-0 flex-1 text-center font-sans text-[11px] tabular text-muted', i % step && 'invisible')}>
            {i % step ? '' : `’${String(x.dec).slice(2)}`}
          </span>
        ))}
      </div>
      {unknown ? (
        <p className="mt-4 t-ui-s text-muted">
          <span className="tabular">{formatNumber(unknown)}</span> kitabın basım yılı yok ya da hatalı görünüyor; grafikte sayılmadı.
        </p>
      ) : null}
    </div>
  );
}
