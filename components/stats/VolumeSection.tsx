'use client';
// Sayfa sayısı ve ebat: kitapların hacmi. Ebat sınıfları küçükten büyüğe (sıralı), en sık ölçüler tablo.
import Link from 'next/link';
import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import type { Book } from '@/lib/books/schema';
import type { ChartTheme } from '@/lib/stats/chart-types';
import { pageStats, sizeStats } from '@/lib/stats/compute';
import { columns, nf, pctText, rankedBars, rankedHeight, tipBox } from '@/lib/stats/options';
import { SIZE_LABEL } from '@/lib/search/facets';
import { formatTitle } from '@/lib/format/title';
import { useSettings } from '@/lib/settings';
import { Chart, esc } from './Chart';
import { CellLink, DataTable, Figure } from './parts';
import type { HrefFn } from './shared';

const binLabel = (b: { from: number; to: number | null }) => (b.to == null ? `${nf.format(b.from)}+` : `${nf.format(b.from)}–${nf.format(b.to)}`);

export function VolumeSection({ books, href }: { books: readonly Book[]; href: HrefFn }) {
  return (
    <div className="grid gap-5 xl:grid-cols-2 xl:items-start">
      <PagesFigure books={books} />
      <SizeFigure books={books} href={href} />
    </div>
  );
}

function PagesFigure({ books }: { books: readonly Book[] }) {
  const { originalSpelling } = useSettings();
  const s = useMemo(() => pageStats(books), [books]);
  const build = useCallback(
    (t: ChartTheme) =>
      columns(
        t,
        s.bins.map(binLabel),
        [{ name: 'Kitap', values: s.bins.map((b) => b.n) }],
        { labelEvery: t.width < 520 ? 2 : 1, tip: (i) => tipBox(t, { value: `${nf.format(s.bins[i].n)} kitap`, label: `${binLabel(s.bins[i])} sayfa`, note: s.known ? `Sayfası bilinenlerin ${pctText(s.bins[i].n / s.known)} kadarı` : undefined }) },
      ),
    [s],
  );
  if (!s.known) return null;
  return (
    <Figure
      title="Sayfa sayısı"
      note={
        <>
          Ortanca {nf.format(Math.round(s.median ?? 0))} sayfa, ortalama {nf.format(Math.round(s.mean ?? 0))}.{s.unknown ? ` ${nf.format(s.unknown)} kitabın sayfa sayısı yok.` : ''}
        </>
      }
      table={() => (
        <DataTable
          caption="Sayfa sayısına göre kitaplar"
          cols={[{ label: 'Sayfa' }, { label: 'Kitap', align: 'right' }, { label: 'Pay', align: 'right' }]}
          rows={s.bins.map((b) => [binLabel(b), nf.format(b.n), pctText(b.n / s.known)])}
        />
      )}
    >
      <Chart build={build} height={220} summary={`Sayfa sayısı dağılımı, ${nf.format(s.known)} kitap; ortanca ${Math.round(s.median ?? 0)} sayfa.`} />
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {s.thickest ? <Extreme label="En kalın" book={s.thickest} spelling={originalSpelling} /> : null}
        {s.thinnest ? <Extreme label="En ince" book={s.thinnest} spelling={originalSpelling} /> : null}
      </dl>
    </Figure>
  );
}

function Extreme({ label, book, spelling }: { label: string; book: Book; spelling: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="t-eyebrow text-muted">{label}</dt>
      <dd className="mt-1 text-[15px] text-ink">
        <Link href={`/kitap/${book.id}`} className="font-serif hover:text-gold">
          <span className="tabular font-bold">{nf.format(book.pages ?? 0)}</span> sayfa · <span className="italic">{formatTitle(book.title, spelling)}</span>
        </Link>
      </dd>
    </div>
  );
}

function SizeFigure({ books, href }: { books: readonly Book[]; href: HrefFn }) {
  const router = useRouter();
  const s = useMemo(() => sizeStats(books), [books]);
  const known = s.classes.reduce((a, c) => a + c.n, 0);
  const build = useCallback(
    (t: ChartTheme) =>
      rankedBars(
        t,
        s.classes.map((c) => ({ label: SIZE_LABEL[c.key], value: c.n, valueText: `${nf.format(c.n)} · ${pctText(known ? c.n / known : 0)}` })),
        { tip: (i) => tipBox(t, { value: `${nf.format(s.classes[i].n)} kitap`, label: esc(SIZE_LABEL[s.classes[i].key]), note: 'Envanterde görmek için dokun' }) },
      ),
    [s, known],
  );
  if (!known) return null;
  return (
    <Figure
      title="Ebat"
      note={<>Kitabın boyuna göre, küçükten büyüğe.{s.unknown ? ` ${nf.format(s.unknown)} kitabın ebatı yazılı değil ya da okunamadı.` : ''}</>}
      table={() => (
        <DataTable
          caption="Ebat sınıflarına göre kitaplar"
          cols={[{ label: 'Ebat' }, { label: 'Kitap', align: 'right' }, { label: 'Pay', align: 'right' }]}
          rows={s.classes.map((c) => [<CellLink key="e" href={href({ ebat: c.key })}>{SIZE_LABEL[c.key]}</CellLink>, nf.format(c.n), pctText(known ? c.n / known : 0)])}
        />
      )}
    >
      <Chart build={build} height={rankedHeight(s.classes.length)} axis="y" onPick={(i) => s.classes[i]?.n && router.push(href({ ebat: s.classes[i].key }))} summary={`Ebat sınıfları: ${s.classes.map((c) => `${SIZE_LABEL[c.key]} ${c.n}`).join(', ')}.`} />
      {s.exact.length ? (
        <div className="mt-5">
          <h4 className="t-eyebrow text-ink-2">En sık ölçüler</h4>
          <ol className="mt-2 grid grid-cols-2 gap-x-6 sm:grid-cols-3">
            {s.exact.slice(0, 9).map((e) => (
              <li key={e.label} className="flex items-baseline justify-between gap-2 border-b border-line py-1.5 text-[15px]">
                <span className="text-ink">{e.label}</span>
                <span className="t-ui-s tabular text-muted">{nf.format(e.n)}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </Figure>
  );
}
