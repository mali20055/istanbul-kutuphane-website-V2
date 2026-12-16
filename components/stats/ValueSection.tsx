'use client';
// Değer (yalnız sahip, K-26: fiyatlar gizli): alış ve güncel değer toplamları, dağılım, dönemlere göre
// ortalama ve en değerli kitaplar. Fark yalnız iki değeri de olan kitaplarda hesaplanır.
import Link from 'next/link';
import { useCallback, useMemo } from 'react';
import type { Book } from '@/lib/books/schema';
import type { ChartTheme } from '@/lib/stats/chart-types';
import { valueStats } from '@/lib/stats/compute';
import { columns, nf, pctText, tipBox } from '@/lib/stats/options';
import { formatMoney } from '@/lib/format/number';
import { formatName, formatTitle } from '@/lib/format/title';
import { useSettings } from '@/lib/settings';
import { Cover } from '@/components/book/Cover';
import { Chart, esc } from './Chart';
import { DataTable, Figure, Ledger, Legend } from './parts';

const binLabel = (b: { from: number; to: number | null }) => (b.to == null ? `₺${nf.format(b.from)}+` : `₺${nf.format(b.from)}–${nf.format(b.to)}`);
const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${formatMoney(Math.abs(n))}`;

export function ValueSection({ books, now }: { books: readonly Book[]; now: number }) {
  const v = useMemo(() => valueStats(books, now), [books, now]);
  const { originalSpelling } = useSettings();
  const eras = useMemo(() => v.eras.filter((e) => e.avgBuy != null || e.avgValue != null), [v]);

  const buildBins = useCallback(
    (t: ChartTheme) =>
      columns(t, v.bins.map(binLabel), [{ name: 'Kitap', values: v.bins.map((b) => b.n) }], {
        labelEvery: t.width < 520 ? 2 : 1,
        tip: (i) => tipBox(t, { value: `${nf.format(v.bins[i].n)} kitap`, label: `Güncel değeri ${binLabel(v.bins[i])}` }),
      }),
    [v],
  );
  const buildEras = useCallback(
    (t: ChartTheme) =>
      columns(
        t,
        eras.map((e) => e.label),
        [
          { name: 'Güncel değer', values: eras.map((e) => Math.round(e.avgValue ?? 0)), color: t.c1 },
          { name: 'Alış', values: eras.map((e) => Math.round(e.avgBuy ?? 0)), color: t.c2 },
        ],
        {
          money: true,
          labelEvery: t.width < 520 ? 2 : 1,
          tip: (i) => {
            const e = eras[i];
            const row = (color: string, value: string, label: string) =>
              `<div style="display:flex;align-items:center;gap:8px;font-size:14px;color:${t.text};margin-top:2px"><span style="width:12px;height:2px;background:${color}"></span><b>${value}</b> <span style="color:${t.muted}">${label}</span></div>`;
            return (
              `<div style="font-family:${t.font}"><div style="font-size:13px;color:${t.text2};margin-bottom:4px">${esc(e.label)} · ${nf.format(e.n)} kitap</div>` +
              row(t.c1, formatMoney(e.avgValue), 'ortalama güncel değer') +
              row(t.c2, formatMoney(e.avgBuy), 'ortalama alış') +
              `</div>`
            );
          },
        },
      ),
    [eras],
  );

  if (!v.priced && !v.valued) return <p className="rounded-l border border-line bg-raised/70 p-5 font-serif text-[17px] text-ink-2">Kitaplarda fiyat bilgisi yok.</p>;
  const gainPct = v.gainBase ? v.gain / v.gainBase : null;

  return (
    <>
      <Ledger
        cols="grid-cols-2 xl:grid-cols-4"
        tiles={[
          { label: 'Alış toplamı', value: formatMoney(v.buyTotal), sub: `${nf.format(v.priced)} kitabın alış fiyatı var` },
          { label: 'Güncel değer', value: formatMoney(v.valueTotal), sub: `${nf.format(v.valued)} kitabın güncel değeri var` },
          { label: 'Fark', value: signed(v.gain), sub: gainPct != null ? `${gainPct >= 0 ? '+' : '−'}${pctText(Math.abs(gainPct))} · ikisi de olan ${nf.format(v.both)} kitapta` : undefined },
          { label: 'Ortanca değer', value: formatMoney(v.valueMedian), sub: 'Kitapların yarısı bunun altında' },
        ]}
      />
      <div className="mt-5 grid gap-5 xl:grid-cols-2 xl:items-start">
        <Figure
          title="Güncel değer dağılımı"
          note="Kitaplar güncel değerlerine göre gruplandı (değeri olmayanlar sayılmadı)."
          table={() => <DataTable caption="Güncel değere göre kitaplar" cols={[{ label: 'Değer' }, { label: 'Kitap', align: 'right' }]} rows={v.bins.map((b) => [binLabel(b), nf.format(b.n)])} />}
        >
          <Chart build={buildBins} height={220} summary={`Güncel değer dağılımı, ${nf.format(v.valued)} kitap; ortanca ${formatMoney(v.valueMedian)}.`} />
        </Figure>
        {eras.length ? (
          <Figure
            title="Dönemlere göre ortalama"
            note="Basım dönemine göre kitap başına ortalama alış fiyatı ve güncel değer."
            tools={
              <Legend
                items={[
                  { label: 'Güncel değer', color: 'var(--chart-1)' },
                  { label: 'Alış', color: 'var(--chart-2)' },
                ]}
              />
            }
            table={() => (
              <DataTable
                caption="Dönemlere göre ortalama alış ve güncel değer"
                cols={[{ label: 'Dönem' }, { label: 'Kitap', align: 'right' }, { label: 'Ort. alış', align: 'right' }, { label: 'Ort. değer', align: 'right' }]}
                rows={eras.map((e) => [e.label, nf.format(e.n), formatMoney(e.avgBuy), formatMoney(e.avgValue)])}
              />
            )}
          >
            <Chart build={buildEras} height={230} summary="Basım dönemlerine göre kitap başına ortalama alış fiyatı ve güncel değer." />
          </Figure>
        ) : null}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2 xl:items-start">
        <BookList title="En değerli kitaplar" books={v.top.map((b) => ({ book: b, main: formatMoney(b.currentValue), sub: b.price ? `alış ${formatMoney(b.price)}` : 'alış fiyatı yok' }))} spelling={originalSpelling} />
        {v.gainers.length ? (
          <BookList
            title="En çok değer kazananlar"
            books={v.gainers.map((g) => ({ book: g.book, main: signed(g.gain), sub: `${formatMoney(g.book.price)} → ${formatMoney(g.book.currentValue)}` }))}
            spelling={originalSpelling}
          />
        ) : null}
      </div>
    </>
  );
}

function BookList({ title, books, spelling }: { title: string; books: { book: Book; main: string; sub: string }[]; spelling: boolean }) {
  return (
    <section aria-label={title} className="min-w-0 rounded-l border border-line bg-raised/70 p-4 md:p-6">
      <h3 className="font-serif text-[19px] font-semibold text-ink">{title}</h3>
      <ol className="mt-3 divide-y divide-line">
        {books.map(({ book, main, sub }, i) => (
          <li key={book.id}>
            <Link href={`/kitap/${book.id}`} className="group flex items-center gap-3 py-2.5">
              <span className="w-5 shrink-0 text-right t-ui-s tabular text-muted">{i + 1}</span>
              <span className="w-9 shrink-0">
                <Cover book={book} className="shadow-book" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-serif text-[16px] text-ink group-hover:text-gold-bright">{formatTitle(book.title, spelling)}</span>
                <span className="block truncate t-ui-s text-muted">{book.author ? formatName(book.author, spelling) : 'Yazar bilinmiyor'}</span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block font-sans text-[16px] font-bold tabular text-ink">{main}</span>
                <span className="block t-ui-s tabular text-muted">{sub}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
