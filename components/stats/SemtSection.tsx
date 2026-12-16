'use client';
// Semtler: kitap adlarında en çok geçen semtler. Yalnız ad sayılır (açıklama değil); tıklayınca Envanter'de aranır.
import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Book } from '@/lib/books/schema';
import type { ChartTheme } from '@/lib/stats/chart-types';
import { semtStats } from '@/lib/stats/compute';
import { semtsInTitle, type Semt } from '@/lib/stats/semtler';
import { nf, rankedBars, rankedHeight, tipBox } from '@/lib/stats/options';
import { Chart, esc } from './Chart';
import { CellLink, DataTable, Figure } from './parts';
import type { HrefFn } from './shared';

const SIDE: Record<Semt['side'], string> = { avrupa: 'Avrupa yakası', anadolu: 'Anadolu yakası', su: 'Boğaz, Haliç, Adalar' };
const FEW = 12;

export function SemtSection({ books, href }: { books: readonly Book[]; href: HrefFn }) {
  const router = useRouter();
  const s = useMemo(() => semtStats(books), [books]);
  const [all, setAll] = useState(false);
  const shown = useMemo(() => (all ? s.rows : s.rows.slice(0, FEW)), [all, s]);
  const sides = useMemo(() => {
    const n: Record<Semt['side'], number> = { avrupa: 0, anadolu: 0, su: 0 };
    for (const b of books) for (const side of new Set(semtsInTitle(b.title).map((x) => x.side))) n[side]++;
    return n;
  }, [books]);
  const link = (semt: Semt) => href({ q: semt.name });

  const build = useCallback(
    (t: ChartTheme) =>
      rankedBars(
        t,
        shown.map((r) => ({ label: r.semt.name, value: r.count, valueText: nf.format(r.count) })),
        {
          tip: (i) =>
            tipBox(t, {
              value: `${nf.format(shown[i].count)} kitap`,
              label: esc(shown[i].semt.name),
              note: shown[i].semt.forms.length > 1 ? `Sayılan yazımlar: ${esc(shown[i].semt.forms.join(', '))}` : 'Envanterde aramak için dokun',
            }),
        },
      ),
    [shown],
  );

  if (!s.rows.length) return <p className="rounded-l border border-line bg-raised/70 p-5 font-serif text-[17px] text-ink-2">Kitap adlarında bilinen bir semt adı geçmiyor.</p>;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
      <Figure
        title="Adında en çok geçen semtler"
        note={<>{nf.format(s.books)} kitabın adında en az bir semt geçiyor. Yalnız kitap adı sayıldı; Bebek, Moda gibi başka anlamı da olan adlar listede yok.</>}
        table={() => (
          <DataTable
            caption="Kitap adlarında geçen semtler"
            cols={[{ label: 'Semt' }, { label: 'Yaka' }, { label: 'Kitap', align: 'right' }]}
            rows={s.rows.map((r) => [<CellLink key="s" href={link(r.semt)}>{r.semt.name}</CellLink>, SIDE[r.semt.side], nf.format(r.count)])}
          />
        )}
      >
        <Chart build={build} height={rankedHeight(shown.length)} axis="y" onPick={(i) => shown[i] && router.push(link(shown[i].semt))} summary={`Adında en çok geçen semtler: ${shown.slice(0, 3).map((r) => `${r.semt.name} ${r.count}`).join(', ')}.`} />
        {s.rows.length > FEW ? (
          <button type="button" onClick={() => setAll((v) => !v)} className="mt-3 min-h-11 t-ui-s font-bold text-gold hover:text-gold-bright" aria-expanded={all}>
            {all ? 'Daha az göster' : `Bütün semtler (${s.rows.length})`}
          </button>
        ) : null}
      </Figure>
      <dl className="grid gap-px overflow-hidden rounded-l border border-line bg-line">
        {(Object.keys(SIDE) as Semt['side'][]).map((k) => (
          <div key={k} className="bg-bg px-5 py-4">
            <dt className="t-eyebrow text-muted">{SIDE[k]}</dt>
            <dd className="mt-1.5 font-display text-[30px] font-bold leading-none text-ink">
              {nf.format(sides[k])} <span className="font-sans text-[15px] font-medium text-ink-2">kitap</span>
            </dd>
          </div>
        ))}
        <div className="bg-bg px-5 py-3 t-ui-s text-muted">Adında iki yakadan semt geçen kitap ikisinde de sayılır.</div>
      </dl>
    </div>
  );
}
