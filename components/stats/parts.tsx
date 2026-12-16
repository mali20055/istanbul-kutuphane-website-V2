'use client';
// İstatistik sayfasının ortak parçaları: bölüm, şekil (grafik ↔ tablo), sayı defteri, ölçer, açıklama.
import Link from 'next/link';
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { BarChart3, Table2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { pctText } from '@/lib/stats/options';
import { formatNumber } from '@/lib/format/number';

export function StatSection({ id, eyebrow, title, intro, children }: { id: string; eyebrow: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-baslik`} className="scroll-mt-24 pt-14 first:pt-8 md:pt-20">
      <p className="t-eyebrow text-gold">{eyebrow}</p>
      <h2 id={`${id}-baslik`} className="mt-1.5 font-display text-[30px] font-semibold leading-none text-ink md:text-[38px]">
        {title}
      </h2>
      {intro ? <div className="mt-3 max-w-[68ch] font-serif text-[17px] leading-relaxed text-ink-2">{intro}</div> : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** Her grafiğin tablo ikizi (dataviz: erişilebilirlik). Düğme grafikle tablo arasında geçer. */
export function Figure({ title, note, table, children, className, tools }: { title: string; note?: ReactNode; table: () => ReactNode; children: ReactNode; className?: string; tools?: ReactNode }) {
  const [asTable, setAsTable] = useState(false);
  const hid = useId();
  return (
    <figure aria-labelledby={hid} className={cn('min-w-0 rounded-l border border-line bg-raised/70 p-4 md:p-6', className)}>
      <div className="flex items-start justify-between gap-3">
        <figcaption className="min-w-0 pt-1.5">
          <h3 id={hid} className="font-serif text-[19px] font-semibold leading-snug text-ink">
            {title}
          </h3>
          {note ? <div className="mt-1 t-ui-s text-muted">{note}</div> : null}
        </figcaption>
        <button
          type="button"
          aria-pressed={asTable}
          onClick={() => setAsTable((v) => !v)}
          className="-mr-2 -mt-1 inline-flex h-11 shrink-0 items-center gap-1.5 rounded-m px-3 t-ui-s text-ink-2 hover:bg-card hover:text-gold"
        >
          {asTable ? <BarChart3 className="h-4 w-4" aria-hidden /> : <Table2 className="h-4 w-4" aria-hidden />}
          {asTable ? 'Grafik' : 'Tablo'}
        </button>
      </div>
      {tools ? <div className="mt-3">{tools}</div> : null}
      <div className="mt-4">{asTable ? table() : children}</div>
    </figure>
  );
}

export type Col = { label: string; align?: 'left' | 'right' };

export function DataTable({ cols, rows, caption, maxH = 440 }: { cols: Col[]; rows: ReactNode[][]; caption: string; maxH?: number }) {
  return (
    <div className="overflow-auto rounded-m border border-line" style={{ maxHeight: maxH }}>
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 z-[1] bg-card">
          <tr>
            {cols.map((c) => (
              <th key={c.label} scope="col" className={cn('px-3 py-2 t-ui-s font-bold text-ink-2', c.align === 'right' && 'text-right')}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r, i) => (
            <tr key={i} className="hover:bg-card/60">
              {r.map((cell, j) => (
                <td key={j} className={cn('px-3 py-2 align-top text-[15px] text-ink', cols[j]?.align === 'right' && 'text-right tabular whitespace-nowrap')}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Tablo hücresinde bağlantı: kataloğa ya da kitaba. */
export function CellLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-ink underline decoration-line-strong underline-offset-4 hover:text-gold hover:decoration-gold">
      {children}
    </Link>
  );
}

export type Tile = { label: string; value: ReactNode; sub?: ReactNode };

/** Sayı defteri: kıl çizgilerle bölünmüş tek panel (eşit kart ızgarası değil). */
export function Ledger({ tiles, cols = 'grid-cols-2 md:grid-cols-3 xl:grid-cols-6' }: { tiles: Tile[]; cols?: string }) {
  return (
    <dl className={cn('grid gap-px overflow-hidden rounded-l border border-line bg-line', cols)}>
      {tiles.map((t) => (
        <div key={t.label} className="flex min-w-0 flex-col bg-bg px-4 py-4 md:px-5 md:py-5">
          <dt className="t-eyebrow text-muted">{t.label}</dt>
          <dd className="mt-2 font-display text-[32px] font-bold leading-none text-ink md:text-[38px]">{t.value}</dd>
          {t.sub ? <dd className="mt-2 t-ui-s text-muted">{t.sub}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

/** Yatay ölçer: oran izi + sayı. Renk tek dizi rengi; metin metin renginde. */
export function Meter({ label, have, total, href, hint }: { label: string; have: number; total: number; href?: string; hint?: string }) {
  const r = total ? have / total : 0;
  const body = (
    <>
      <span className="flex items-baseline justify-between gap-3">
        <span className={cn('font-serif text-[17px] text-ink', href && 'group-hover:text-gold-bright')}>{label}</span>
        <span className="shrink-0 t-ui-s tabular text-ink-2">
          <span className="font-bold text-ink">{pctText(r)}</span> · {formatNumber(have)} / {formatNumber(total)}
        </span>
      </span>
      <span className="mt-2 block h-2 overflow-hidden rounded-full bg-line" aria-hidden>
        <span className="block h-full rounded-full bg-chart-1" style={{ width: `${Math.round(r * 1000) / 10}%` }} />
      </span>
      {hint ? <span className="mt-1.5 block t-ui-s text-muted">{hint}</span> : null}
    </>
  );
  return href ? (
    <Link href={href} className="group block rounded-m py-2.5" aria-label={`${label}: ${pctText(r)}, ${formatNumber(have)} / ${formatNumber(total)}. ${hint ?? ''}`}>
      {body}
    </Link>
  ) : (
    <div className="py-2.5">{body}</div>
  );
}

/** İki dizinin açıklaması: dikdörtgen işaret (çubuk) + metin renginde ad. */
export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1">
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-2 t-ui-s text-ink-2">
          <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: it.color }} aria-hidden />
          {it.label}
        </li>
      ))}
    </ul>
  );
}

/** Seçenek düğmeleri (on yıl/yıl gibi): radyo grubu, ok tuşlarıyla gezilir (seçili olan tek sekme durağı). */
export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { key: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = (options.findIndex((o) => o.key === value) + d + options.length) % options.length;
    onChange(options[i].key);
    (e.currentTarget.querySelectorAll('button')[i] as HTMLButtonElement | undefined)?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKey} className="inline-flex rounded-m border border-line p-0.5">
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          role="radio"
          aria-checked={value === o.key}
          tabIndex={value === o.key ? 0 : -1}
          onClick={() => onChange(o.key)}
          className={cn('min-h-11 rounded-s px-4 t-ui-s font-bold', value === o.key ? 'bg-gold text-on-gold' : 'text-ink-2 hover:text-ink')}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
