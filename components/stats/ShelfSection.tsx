'use client';
// Raflar: kitapların ne kadarının rafı belli, salonlara dağılım ve gözlerin doluluğu. Doluluk tahmindir:
// kitap kalınlığı sayfa sayısından, gözün genişliği kütüphane planından (K-30). Plan yoksa yalnız sayılar.
import Link from 'next/link';
import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import type { Book } from '@/lib/books/schema';
import type { Hall, Shelf } from '@/lib/shelves/schema';
import type { ChartTheme } from '@/lib/stats/chart-types';
import { shelfStats, type ShelfRow } from '@/lib/stats/compute';
import { nf, pctText, rankedBars, rankedHeight, tipBox } from '@/lib/stats/options';
import { Chart, esc } from './Chart';
import { CellLink, DataTable, Figure, Meter } from './parts';
import type { HrefFn } from './shared';

const TOP = 15;
const cm = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
const shelfName = (r: ShelfRow) => (r.hall ? `${r.shelf.code} · ${r.hall.name}` : r.shelf.code);

export function ShelfSection({ books, shelves, halls, owner, href }: { books: readonly Book[]; shelves: readonly Shelf[]; halls: readonly Hall[]; owner: boolean; href: HrefFn }) {
  const router = useRouter();
  const s = useMemo(() => shelfStats(books, shelves, halls), [books, shelves, halls]);
  const measured = s.measured > 0;
  const top = useMemo(() => {
    const used = s.rows.filter((r) => r.n > 0);
    return measured
      ? used.filter((r) => r.fill != null).sort((a, b) => b.fill! - a.fill! || b.n - a.n).slice(0, TOP)
      : used.sort((a, b) => b.n - a.n).slice(0, TOP);
  }, [s, measured]);

  const build = useCallback(
    (t: ChartTheme) =>
      rankedBars(
        t,
        top.map((r) => {
          const over = r.fill != null && r.fill > 1;
          return {
            label: shelfName(r),
            value: measured ? Math.min(r.fill ?? 0, 1) : r.n,
            valueText: measured ? `${over ? 'taşıyor · ' : ''}${pctText(r.fill ?? 0)} · ${nf.format(r.n)} kitap` : `${nf.format(r.n)} kitap`,
            color: over ? t.coral : undefined,
          };
        }),
        {
          max: measured ? 1 : undefined,
          tip: (i) => {
            const r = top[i];
            return tipBox(t, {
              value: measured ? `%${Math.round((r.fill ?? 0) * 100)} dolu` : `${nf.format(r.n)} kitap`,
              label: esc(shelfName(r)),
              note: measured ? `${nf.format(r.n)} kitap · ≈ ${cm.format(r.usedCm)} cm / ${cm.format(r.widthCm ?? 0)} cm` : 'Envanterde görmek için dokun',
            });
          },
        },
      ),
    [top, measured],
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start">
      <div className="rounded-l border border-line bg-raised/70 p-4 md:p-6">
        <Meter
          label="Rafı belli olan kitaplar"
          have={s.placed}
          total={s.total}
          href={owner && s.placed < s.total ? href({ akilli: 'raf-yok' }) : undefined}
          hint={owner && s.placed < s.total ? 'Rafı olmayanları gör' : undefined}
        />
        {s.halls.length ? (
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {s.halls.map((h) => (
              <li key={h.hall.id} className="flex items-baseline justify-between gap-3 py-2.5">
                <Link href={`/mekan#salon-${h.hall.id}`} className="min-w-0 font-serif text-[17px] text-ink hover:text-gold">
                  {h.hall.name}
                </Link>
                <span className="shrink-0 t-ui-s tabular text-ink-2">
                  <b className="text-ink">{nf.format(h.n)}</b> kitap · {nf.format(h.shelves)} raf
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-[15px] text-ink-2">
            Henüz salon ya da raf tanımlanmamış.{' '}
            <Link href="/mekan" className="font-bold text-gold hover:text-gold-bright">
              Kütüphane planına git
            </Link>
          </p>
        )}
        {s.shelves && s.placed < s.total ? <p className="mt-3 t-ui-s text-muted">Raf sayımı ilerledikçe bu sayılar dolacak.</p> : null}
      </div>

      {top.length ? (
        <Figure
          title={measured ? 'En dolu raflar' : 'En kalabalık raflar'}
          note={
            measured ? (
              <>Tahmin: kitap kalınlığı sayfa sayısından (sayfa başına ≈ 0,06 mm + kapak), gözün genişliği plandan. {nf.format(s.measured)} rafın plandaki gözü belli.</>
            ) : (
              <>Rafların genişliği kütüphane planında çizilince doluluk oranı da görünür.</>
            )
          }
          table={() => (
            <DataTable
              caption="Raflara göre kitaplar"
              cols={[{ label: 'Raf' }, { label: 'Kitap', align: 'right' }, { label: 'Dolu', align: 'right' }, { label: 'Genişlik', align: 'right' }, { label: 'Doluluk', align: 'right' }]}
              rows={s.rows
                .filter((r) => r.n > 0 || r.widthCm != null)
                .map((r) => [
                  <CellLink key="r" href={href({ raf: r.shelf.id })}>{shelfName(r)}</CellLink>,
                  nf.format(r.n),
                  `≈ ${cm.format(r.usedCm)} cm`,
                  r.widthCm != null ? `${cm.format(r.widthCm)} cm` : '—',
                  r.fill != null ? pctText(r.fill) : '—',
                ])}
            />
          )}
        >
          <Chart build={build} height={rankedHeight(top.length)} axis="y" onPick={(i) => top[i] && router.push(href({ raf: top[i].shelf.id }))} summary={`${measured ? 'En dolu' : 'En kalabalık'} raflar: ${top.slice(0, 3).map((r) => r.shelf.code).join(', ')}.`} />
        </Figure>
      ) : null}
    </div>
  );
}
