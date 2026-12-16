'use client';
// Kayıtların durumu: hangi bilginin kaç kitapta dolu olduğu, ve kitaplığa ekleniş (yalnız tarihi olan kayıtlar).
import Link from 'next/link';
import { useCallback, useMemo } from 'react';
import type { Book } from '@/lib/books/schema';
import type { ChartTheme } from '@/lib/stats/chart-types';
import type { SmartKey } from '@/lib/search/facets';
import { additions, coverage, type CoverageKey } from '@/lib/stats/compute';
import { columns, nf, tipBox } from '@/lib/stats/options';
import { Chart } from './Chart';
import { DataTable, Figure, Meter } from './parts';
import type { HrefFn } from './shared';

/** Eksikleri gösteren süzgeç (yalnız sahip). ISBN için eksik süzgeci yok: çoğu eski kitapta ISBN zaten yoktur. */
const MISSING: Partial<Record<CoverageKey, SmartKey>> = {
  kapak: 'kapak-eksik',
  aciklama: 'aciklama-yok',
  konu: 'konu-yok',
  yil: 'yil-yok',
  sayfa: 'sayfa-yok',
  ebat: 'ebat-yok',
  raf: 'raf-yok',
  fiyat: 'fiyat-yok',
};

const monthShort = new Intl.DateTimeFormat('tr-TR', { month: 'short' });
const monthLong = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' });

export function RecordsSection({ books, shelfIds, now, owner, href }: { books: readonly Book[]; shelfIds: Set<string>; now: number; owner: boolean; href: HrefFn }) {
  const rows = useMemo(() => coverage(books, shelfIds, now, owner), [books, shelfIds, now, owner]);
  return (
    <>
      <div className="rounded-l border border-line bg-raised/70 px-4 py-2 md:px-6 md:py-4">
        <ul className="grid gap-x-10 md:grid-cols-2">
          {rows.map((r) => {
            const k = MISSING[r.key];
            const link = owner && k && r.have < r.total ? href({ akilli: k }) : undefined;
            return (
              <li key={r.key} className="border-b border-line last:border-0 md:[&:nth-last-child(2):nth-child(odd)]:border-0">
                <Meter label={r.label} have={r.have} total={r.total} href={link} hint={link ? `Eksik ${nf.format(r.total - r.have)} kitabı gör` : undefined} />
              </li>
            );
          })}
        </ul>
      </div>
      {owner ? (
        <p className="mt-3 t-ui-s text-muted">
          Şüpheli değerler ve aynı adın farklı yazımları için{' '}
          <Link href="/panel/veri" className="font-bold text-gold hover:text-gold-bright">
            Veri bakımı
          </Link>
          .
        </p>
      ) : null}
      <AdditionsFigure books={books} now={now} />
    </>
  );
}

function AdditionsFigure({ books, now }: { books: readonly Book[]; now: number }) {
  const a = useMemo(() => additions(books, now), [books, now]);
  const cats = useMemo(() => a.months.map((m) => `${monthShort.format(new Date(m.year, m.month, 1))} ’${String(m.year).slice(2)}`), [a]);
  const build = useCallback(
    (t: ChartTheme) =>
      columns(t, cats, [{ name: 'Eklenen', values: a.months.map((m) => m.n) }], {
        labelEvery: t.width < 520 ? Math.ceil(a.months.length / 6) : Math.ceil(a.months.length / 12),
        tip: (i) => tipBox(t, { value: `${nf.format(a.months[i].n)} kitap`, label: monthLong.format(new Date(a.months[i].year, a.months[i].month, 1)) }),
      }),
    [a, cats],
  );
  if (a.dated < 5) return null;
  const first = a.months[0];
  return (
    <Figure
      className="mt-5"
      title="Kitaplığa ekleniş"
      note={
        <>
          Yalnız eklenme tarihi olan {nf.format(a.dated)} kayıt; ilki {monthLong.format(new Date(first.year, first.month, 1))}. Eski toplu aktarımda tarih tutulmamış: {nf.format(a.undated)} kitap bu grafikte
          yok. Son 30 günde {nf.format(a.last30)} kitap eklendi.
        </>
      }
      table={() => (
        <DataTable
          caption="Aylara göre eklenen kitaplar"
          cols={[{ label: 'Ay' }, { label: 'Kitap', align: 'right' }]}
          rows={a.months.map((m) => [monthLong.format(new Date(m.year, m.month, 1)), nf.format(m.n)])}
        />
      )}
    >
      <Chart build={build} height={220} summary={`Aylara göre eklenen kitaplar, ${nf.format(a.dated)} tarihli kayıt.`} />
    </Figure>
  );
}
