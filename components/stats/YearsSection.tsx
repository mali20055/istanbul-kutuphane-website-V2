'use client';
// Basım yılları: on yıllar ya da 1950'den bu yana yıl yıl. Sütuna dokununca Envanter o yıllara süzülür.
import Link from 'next/link';
import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Book } from '@/lib/books/schema';
import type { ChartTheme } from '@/lib/stats/chart-types';
import { yearStats } from '@/lib/stats/compute';
import { columns, nf, tipBox } from '@/lib/stats/options';
import { useSettings } from '@/lib/settings';
import { formatTitle } from '@/lib/format/title';
import { Chart, esc } from './Chart';
import { CellLink, DataTable, Figure, Segmented } from './parts';
import type { HrefFn } from './shared';

type Mode = 'onyil' | 'yil';

export function YearsSection({ books, now, href }: { books: readonly Book[]; now: number; href: HrefFn }) {
  const router = useRouter();
  const { originalSpelling } = useSettings();
  const s = useMemo(() => yearStats(books, now), [books, now]);
  const [mode, setMode] = useState<Mode>('onyil');
  const oldest = useMemo(() => books.reduce<Book | null>((a, b) => (b.year != null && b.year >= 1450 && (!a || b.year < a.year!) ? b : a), null), [books]);

  const points = useMemo(
    () =>
      mode === 'onyil'
        ? s.decades.map((d) => ({ cat: String(d.dec), label: `${d.dec}’ler`, n: d.n, min: d.dec, max: d.dec + 9 }))
        : s.years.map((y) => ({ cat: String(y.year), label: String(y.year), n: y.n, min: y.year, max: y.year })),
    [mode, s],
  );
  const total = points.reduce((a, p) => a + p.n, 0);

  const build = useCallback(
    (t: ChartTheme) =>
      columns(
        t,
        points.map((p) => p.cat),
        [{ name: 'Kitap', values: points.map((p) => p.n) }],
        {
          labelEvery: mode === 'onyil' ? (t.width < 520 ? 3 : 1) : t.width < 520 ? 10 : 5,
          tip: (i) => tipBox(t, { value: `${nf.format(points[i].n)} kitap`, label: esc(points[i].label), note: points[i].n ? 'Envanterde görmek için dokun' : undefined }),
        },
      ),
    [points, mode],
  );

  if (!s.decades.length) return <p className="rounded-l border border-line bg-raised/70 p-5 font-serif text-[17px] text-ink-2">Basım yılı bilinen kitap yok.</p>;

  return (
    <>
      <Figure
        title={mode === 'onyil' ? 'On yıllara göre basım' : `${s.yearsFrom}’den bu yana yıl yıl`}
        note={
          <>
            {mode === 'yil' && s.beforeYears ? `${nf.format(s.beforeYears)} kitap ${s.yearsFrom} öncesinde basılmış; bu görünümde yok. ` : ''}
            {s.unknown ? `${nf.format(s.unknown)} kitabın basım yılı yok ya da hatalı görünüyor; sayılmadı.` : 'Bütün kitapların basım yılı biliniyor.'}
          </>
        }
        tools={
          <Segmented<Mode>
            label="Görünüm"
            value={mode}
            onChange={setMode}
            options={[
              { key: 'onyil', label: 'On yıllar' },
              { key: 'yil', label: 'Yıllar' },
            ]}
          />
        }
        table={() => (
          <DataTable
            caption="Basım yıllarına göre kitap sayısı"
            cols={[{ label: mode === 'onyil' ? 'On yıl' : 'Yıl' }, { label: 'Kitap', align: 'right' }]}
            rows={points.filter((p) => p.n).map((p) => [<CellLink key="y" href={href({ yilmin: p.min, yilmax: p.max })}>{p.label}</CellLink>, nf.format(p.n)])}
          />
        )}
      >
        <Chart
          build={build}
          height={240}
          onPick={(i) => points[i]?.n && router.push(href({ yilmin: points[i].min, yilmax: points[i].max }))}
          summary={`Basım yılları, ${mode === 'onyil' ? 'on yıllara' : 'yıllara'} göre ${nf.format(total)} kitap.${s.peak ? ` En kalabalık on yıl ${s.peak.dec}’ler (${s.peak.n}).` : ''}`}
        />
      </Figure>

      <dl className="mt-5 grid gap-px overflow-hidden rounded-l border border-line bg-line sm:grid-cols-3">
        {s.peak ? (
          <Fact label="En kalabalık on yıl">
            <Link href={href({ yilmin: s.peak.dec, yilmax: s.peak.dec + 9 })} className="hover:text-gold">
              {s.peak.dec}’ler
            </Link>
            <span className="ml-2 t-ui-s text-muted">{nf.format(s.peak.n)} kitap</span>
          </Fact>
        ) : null}
        <Fact label="Harf devriminden önce" hint="1928’den önce basılmış: eski harfli dönem">
          {s.preReform ? (
            <Link href={href({ yilmin: 1450, yilmax: 1927 })} className="hover:text-gold">
              {nf.format(s.preReform)} kitap
            </Link>
          ) : (
            'Yok'
          )}
        </Fact>
        {oldest ? (
          <Fact label="En eski baskı" hint={formatTitle(oldest.title, originalSpelling)}>
            <Link href={`/kitap/${oldest.id}`} className="hover:text-gold">
              {oldest.year}
            </Link>
          </Fact>
        ) : null}
      </dl>
    </>
  );
}

function Fact({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 bg-bg px-4 py-4 md:px-5">
      <dt className="t-eyebrow text-muted">{label}</dt>
      <dd className="mt-1.5 font-display text-[26px] font-semibold leading-tight text-ink">{children}</dd>
      {hint ? <dd className="mt-1 line-clamp-2 t-ui-s text-muted">{hint}</dd> : null}
    </div>
  );
}
