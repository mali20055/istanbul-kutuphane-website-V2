'use client';
// Yazarlar ve yayınevleri: en çok kitabı olanlar. Satıra dokununca Envanter o ada süzülür.
import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import type { Book } from '@/lib/books/schema';
import type { ChartTheme } from '@/lib/stats/chart-types';
import { nameStats } from '@/lib/stats/compute';
import { nf, pctText, rankedBars, rankedHeight, tipBox } from '@/lib/stats/options';
import { formatName } from '@/lib/format/title';
import { useSettings } from '@/lib/settings';
import { Chart, esc } from './Chart';
import { CellLink, DataTable, Figure } from './parts';
import type { HrefFn } from './shared';

const TOP = 15;

export function NamesSection({ books, href }: { books: readonly Book[]; href: HrefFn }) {
  return (
    <div className="grid gap-5 xl:grid-cols-2 xl:items-start">
      <NameFigure books={books} field="author" href={href} />
      <NameFigure books={books} field="publisher" href={href} />
    </div>
  );
}

function NameFigure({ books, field, href }: { books: readonly Book[]; field: 'author' | 'publisher'; href: HrefFn }) {
  const router = useRouter();
  const { originalSpelling } = useSettings();
  const s = useMemo(() => nameStats(books, field), [books, field]);
  const top = useMemo(() => s.rows.slice(0, TOP).map((r) => ({ ...r, label: formatName(r.name, originalSpelling) })), [s, originalSpelling]);
  const author = field === 'author';
  const link = (key: string) => href(author ? { yazar: key } : { yayinevi: key });

  const build = useCallback(
    (t: ChartTheme) =>
      rankedBars(
        t,
        top.map((r) => ({ label: r.label, value: r.count, valueText: nf.format(r.count) })),
        { tip: (i) => tipBox(t, { value: `${nf.format(top[i].count)} kitap`, label: esc(top[i].label), note: 'Envanterde görmek için dokun' }) },
      ),
    [top],
  );

  if (!s.rows.length) return null;
  const single = s.distinct ? s.singles / s.distinct : 0;

  return (
    <Figure
      title={author ? 'En çok kitabı olan yazarlar' : 'En çok kitabı olan yayınevleri'}
      note={
        <>
          {nf.format(s.distinct)} farklı {author ? 'yazar' : 'yayınevi'}
          {s.singles ? `; ${pctText(single)} kadarının kitaplıkta tek kitabı var.` : '.'}
          {author && s.collective ? ` “Kollektif” ya da “Anonim” yazılı ${nf.format(s.collective)} kitap sıralamaya alınmadı.` : ''}
          {s.missing ? ` ${nf.format(s.missing)} kitapta ${author ? 'yazar' : 'yayınevi'} yazılı değil.` : ''}
        </>
      }
      table={() => (
        <DataTable
          caption={author ? 'Yazarlara göre kitap sayısı (ilk 100)' : 'Yayınevlerine göre kitap sayısı (ilk 100)'}
          cols={[{ label: '#', align: 'right' }, { label: author ? 'Yazar' : 'Yayınevi' }, { label: 'Kitap', align: 'right' }]}
          rows={s.rows.slice(0, 100).map((r, i) => [nf.format(i + 1), <CellLink key="n" href={link(r.key)}>{formatName(r.name, originalSpelling)}</CellLink>, nf.format(r.count)])}
        />
      )}
    >
      <Chart
        build={build}
        height={rankedHeight(top.length)}
        axis="y"
        onPick={(i) => top[i] && router.push(link(top[i].key))}
        summary={`${author ? 'Yazarlar' : 'Yayınevleri'}, kitap sayısına göre ilk ${top.length}: ${top
          .slice(0, 3)
          .map((r) => `${r.label} ${r.count}`)
          .join(', ')}.`}
      />
    </Figure>
  );
}
