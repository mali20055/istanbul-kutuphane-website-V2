'use client';
// Konular: her konunun kitap sayısı (bir kitap birden çok konuda olabilir). Bir konu seçilince yanında
// en sık birlikte görüldüğü konular ve basım yıllarının bütün kitaplıkla karşılaştırması açılır.
import { useCallback, useMemo, useState } from 'react';
import type { Book } from '@/lib/books/schema';
import type { ChartTheme } from '@/lib/stats/chart-types';
import { topicStats, validYear } from '@/lib/stats/compute';
import { columns, nf, pctText, rankedBars, rankedHeight, tipBox } from '@/lib/stats/options';
import { ButtonLink } from '@/components/ui/Button';
import { Chart, esc } from './Chart';
import { CellLink, DataTable, Figure, Legend } from './parts';
import type { HrefFn } from './shared';

const FEW = 12;
/** Karşılaştırma dilimleri: 1950 öncesi tek dilim (az kitap), sonra on yıllar. */
const BANDS = [{ key: 'once', label: '1950 öncesi', min: -Infinity, max: 1949 }, ...[1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map((d) => ({ key: String(d), label: `${d}’ler`, min: d, max: d + 9 }))];
const shortBand = (label: string) => (label === '1950 öncesi' ? '< 1950' : `’${label.slice(2, 4)}`);

export function TopicsSection({ books, now, href }: { books: readonly Book[]; now: number; href: HrefFn }) {
  const stats = useMemo(() => topicStats(books, now), [books, now]);
  const [picked, setPicked] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const selected = picked && stats.co.has(picked) ? picked : (stats.rows[0]?.key ?? null);
  const shown = useMemo(() => (all ? stats.rows : stats.rows.slice(0, FEW)), [all, stats]);
  const selIdx = shown.findIndex((r) => r.key === selected);

  const build = useCallback(
    (t: ChartTheme) =>
      rankedBars(
        t,
        shown.map((r) => ({ label: r.label, value: r.count, valueText: `${nf.format(r.count)} · ${pctText(r.share)}` })),
        { selected: selIdx, tip: (i) => tipBox(t, { value: `${nf.format(shown[i].count)} kitap`, label: esc(shown[i].label), note: `Kitapların ${pctText(shown[i].share)} kadarı · seçmek için dokun` }) },
      ),
    [shown, selIdx],
  );

  if (!stats.rows.length) {
    return <p className="rounded-l border border-line bg-raised/70 p-5 font-serif text-[17px] text-ink-2">Bu kitaplarda konu bilgisi yok.</p>;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
      <Figure
        title="Konulara göre kitaplar"
        note={
          <>
            Bir kitap birden çok konuda olabilir (ortalama {stats.avgPerBook.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} konu), yüzdelerin toplamı 100’ü geçer.
            {stats.none ? ` ${nf.format(stats.none)} kitapta konu yok.` : ''}
          </>
        }
        table={() => (
          <DataTable
            caption="Konulara göre kitap sayısı"
            cols={[{ label: 'Konu' }, { label: 'Kitap', align: 'right' }, { label: 'Pay', align: 'right' }]}
            rows={stats.rows.map((r) => [<CellLink key="k" href={href({ konu: r.key })}>{r.label}</CellLink>, nf.format(r.count), pctText(r.share)])}
          />
        )}
      >
        <Chart build={build} height={rankedHeight(shown.length)} axis="y" onPick={(i) => shown[i] && setPicked(shown[i].key)} summary={`Konulara göre kitaplar. En çok: ${shown.slice(0, 3).map((r) => `${r.label} ${r.count}`).join(', ')}.`} />
        {stats.rows.length > FEW ? (
          <button type="button" onClick={() => setAll((v) => !v)} className="mt-3 min-h-11 t-ui-s font-bold text-gold hover:text-gold-bright" aria-expanded={all}>
            {all ? 'Daha az göster' : `Bütün konular (${stats.rows.length})`}
          </button>
        ) : null}
      </Figure>
      {selected ? <TopicDetail key={selected} topic={selected} stats={stats} books={books} now={now} href={href} onPick={setPicked} /> : null}
    </div>
  );
}

function TopicDetail({ topic, stats, books, now, href, onPick }: { topic: string; stats: ReturnType<typeof topicStats>; books: readonly Book[]; now: number; href: HrefFn; onPick: (t: string) => void }) {
  const row = stats.rows.find((r) => r.key === topic)!;
  const co = (stats.co.get(topic) ?? []).slice(0, 6);

  const bands = useMemo(() => {
    const mine = stats.decades.get(topic) ?? new Map<number, number>();
    const allDec = new Map<number, number>();
    for (const b of books) if (validYear(b.year, now)) allDec.set(Math.floor(b.year / 10) * 10, (allDec.get(Math.floor(b.year / 10) * 10) ?? 0) + 1);
    const sum = (m: Map<number, number>, min: number, max: number) => [...m].reduce((s, [d, n]) => (d >= min && d <= max ? s + n : s), 0);
    const mineTotal = sum(mine, -Infinity, Infinity) || 1;
    const allTotal = sum(allDec, -Infinity, Infinity) || 1;
    return BANDS.map((b) => {
      const m = sum(mine, b.min, b.max);
      const a = sum(allDec, b.min, b.max);
      return { ...b, mine: m, all: a, mineShare: m / mineTotal, allShare: a / allTotal };
    });
  }, [stats, topic, books, now]);

  const build = useCallback(
    (t: ChartTheme) =>
      columns(
        t,
        bands.map((b) => shortBand(b.label)),
        [
          { name: topic, values: bands.map((b) => b.mineShare) },
          { name: 'Bütün kitaplık', values: bands.map((b) => b.allShare) },
        ],
        {
          percent: true,
          tip: (i) => {
            const b = bands[i];
            return (
              `<div style="font-family:${t.font}"><div style="font-size:13px;color:${t.text2};margin-bottom:4px">${esc(b.label)}</div>` +
              `<div style="display:flex;align-items:center;gap:8px;font-size:14px;color:${t.text}"><span style="width:12px;height:2px;background:${t.c1}"></span><b>${pctText(b.mineShare)}</b> <span style="color:${t.muted}">${esc(topic)} · ${nf.format(b.mine)} kitap</span></div>` +
              `<div style="display:flex;align-items:center;gap:8px;font-size:14px;color:${t.text};margin-top:2px"><span style="width:12px;height:2px;background:${t.c2}"></span><b>${pctText(b.allShare)}</b> <span style="color:${t.muted}">Bütün kitaplık · ${nf.format(b.all)} kitap</span></div></div>`
            );
          },
        },
      ),
    [bands, topic],
  );

  return (
    <section aria-label={`Seçili konu: ${topic}`} className="min-w-0 rounded-l border border-line bg-raised/70 p-4 md:p-6 lg:sticky lg:top-24">
      <p className="t-eyebrow text-muted">Seçili konu</p>
      <div className="mt-1.5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h3 className="font-display text-[28px] font-semibold leading-tight text-ink md:text-[32px]" aria-live="polite">
            {topic}
          </h3>
          <p className="t-ui-s text-ink-2">
            <span className="tabular font-bold text-ink">{nf.format(row.count)}</span> kitap · {pctText(row.share)}
          </p>
        </div>
        <ButtonLink href={href({ konu: topic })} variant="secondary" size="s">
          Envanterde gör
        </ButtonLink>
      </div>

      {co.length ? (
        <>
          <h4 className="mt-6 t-eyebrow text-ink-2">En sık birlikte</h4>
          <ul className="mt-2">
            {co.map((c) => (
              <li key={c.key}>
                <button type="button" onClick={() => onPick(c.key)} className="group block w-full rounded-m py-2 text-left" aria-label={`${c.label}: bu konudaki kitapların ${pctText(c.share)} kadarında. Seç.`}>
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-serif text-[16px] text-ink group-hover:text-gold-bright">{c.label}</span>
                    <span className="shrink-0 t-ui-s tabular text-ink-2">
                      <b className="text-ink">{pctText(c.share)}</b> · {nf.format(c.count)}
                    </span>
                  </span>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
                    <span className="block h-full rounded-full bg-chart-1" style={{ width: `${c.share * 100}%` }} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-1 t-ui-s text-muted">Yüzde: “{topic}” kitaplarının kaçında o konunun da bulunduğu.</p>
        </>
      ) : null}

      <h4 className="mt-6 t-eyebrow text-ink-2">Basım yılları</h4>
      <div className="mt-2">
        <Legend
          items={[
            { label: topic, color: 'var(--chart-1)' },
            { label: 'Bütün kitaplık', color: 'var(--chart-2)' },
          ]}
        />
      </div>
      <Chart build={build} height={190} className="mt-3" summary={`${topic} kitaplarının basım yılları, bütün kitaplıkla karşılaştırmalı (yüzde).`} />
      <p className="mt-2 t-ui-s text-muted">Her dizi kendi içinde yüzde: iki çubuğun farkı, bu konunun hangi yıllarda daha çok basıldığını gösterir.</p>
    </section>
  );
}
