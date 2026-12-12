'use client';
// Filtreler (PRODUCT.md §5.3, DESIGN.md §8.6). Her seçenekte mevcut kümedeki sayı (faceted).
import { useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { OWNER_SMART, SIZE_LABEL, type FacetOption, type Facets, type Filters } from '@/lib/search/facets';
import { fold } from '@/lib/search/fold';
import type { SizeClass } from '@/lib/books/schema';
import { useDisplay } from '@/components/book/Text';
import { formatNumber } from '@/lib/format/number';
import { cn } from '@/lib/utils';
import { useIsOwner } from '@/lib/auth/AuthProvider';

function Section({ title, count, children, defaultOpen = true }: { title: string; count?: number; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b border-line py-1 last:border-0">
      <h3>
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex min-h-11 w-full items-center gap-2 text-left">
          <span className="t-eyebrow flex-1 text-ink-2">{title}</span>
          {count ? <span className="rounded-full bg-gold px-1.5 text-xs font-bold text-on-gold">{count}</span> : null}
          <ChevronDown className={cn('h-4 w-4 text-muted transition-transform', open && 'rotate-180')} aria-hidden />
        </button>
      </h3>
      {open ? <div className="pb-3">{children}</div> : null}
    </section>
  );
}

function CheckRow({ label, count, checked, onChange, muted }: { label: ReactNode; count: number; checked: boolean; onChange: () => void; muted?: boolean }) {
  const disabled = count === 0 && !checked;
  return (
    <label className={cn('flex min-h-10 cursor-pointer items-center gap-3 rounded-s px-1.5 hover:bg-card', disabled && 'cursor-default opacity-45 hover:bg-transparent')}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="h-[18px] w-[18px] shrink-0 accent-[var(--gold)]"
      />
      <span className={cn('min-w-0 flex-1 truncate text-[15px]', muted ? 'text-ink-2' : 'text-ink')}>{label}</span>
      <span className="tabular t-ui-s text-muted">{formatNumber(count)}</span>
    </label>
  );
}

function OptionList({
  options,
  selected,
  onToggle,
  searchable,
  label,
  format,
}: {
  options: FacetOption[];
  selected: string[];
  onToggle: (key: string) => void;
  searchable?: boolean;
  label: string;
  format?: (s: string) => string;
}) {
  const [q, setQ] = useState('');
  const [all, setAll] = useState(false);
  const fq = fold(q);
  const list = useMemo(() => {
    const sel = new Set(selected);
    const filtered = fq ? options.filter((o) => fold(o.label).includes(fq)) : options;
    // seçili olanlar her zaman görünür ve üstte
    const chosen = selected.map((k) => filtered.find((o) => o.key === k) ?? { key: k, label: options.find((o) => o.key === k)?.label ?? k, count: 0 });
    return [...chosen.filter((o) => !fq || fold(o.label).includes(fq)), ...filtered.filter((o) => !sel.has(o.key))];
  }, [options, selected, fq]);
  const shown = all || fq ? list.slice(0, 300) : list.slice(0, 8);
  if (!options.length && !selected.length) return <p className="px-1.5 t-ui-s text-muted">Bu sonuçlarda yok.</p>;
  return (
    <div>
      {searchable && options.length > 8 ? (
        <div className="relative mb-1.5">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`${label} ara`}
            aria-label={`${label} ara`}
            className="h-10 w-full rounded-s border border-input bg-card pl-8 pr-2 text-[15px] text-ink outline-none placeholder:text-muted focus:border-gold"
          />
        </div>
      ) : null}
      {shown.map((o) => (
        <CheckRow key={o.key} label={format ? format(o.label) : o.label} count={o.count} checked={selected.includes(o.key)} onChange={() => onToggle(o.key)} />
      ))}
      {!fq && list.length > 8 ? (
        <button type="button" onClick={() => setAll((a) => !a)} className="mt-1 min-h-10 px-1.5 t-ui-s font-bold text-gold">
          {all ? 'Daha az göster' : `Tümünü göster (${formatNumber(list.length)})`}
        </button>
      ) : null}
      {fq && list.length > 300 ? <p className="px-1.5 t-ui-s text-muted">İlk 300 gösteriliyor, aramayı daralt.</p> : null}
    </div>
  );
}

function YearFilter({ facets, filters, onChange }: { facets: Facets; filters: Filters; onChange: (f: Partial<Filters>) => void }) {
  const max = Math.max(1, ...facets.decades.map((d) => d.count));
  const inRange = (d: number) =>
    (filters.yearMin == null || d + 9 >= filters.yearMin) && (filters.yearMax == null || d <= filters.yearMax) && (filters.yearMin != null || filters.yearMax != null);
  const decades = facets.decades.filter((d) => d.decade >= 1800 || d.count > 0);
  return (
    <div>
      {decades.length ? (
        <div className="mb-3 flex h-16 items-end gap-[2px]" role="group" aria-label="On yıllara göre dağılım">
          {decades.map((d) => (
            <button
              key={d.decade}
              type="button"
              title={`${d.decade}'ler: ${formatNumber(d.count)} kitap`}
              aria-label={`${d.decade}'ler, ${d.count} kitap`}
              onClick={() => onChange({ yearMin: d.decade, yearMax: d.decade + 9 })}
              className={cn('min-w-[4px] flex-1 rounded-t-[2px] transition-colors', inRange(d.decade) ? 'bg-gold' : 'bg-line-strong hover:bg-gold/60')}
              style={{ height: `${Math.max(6, (d.count / max) * 100)}%` }}
            />
          ))}
        </div>
      ) : null}
      <div className="flex items-center gap-2">
        <input
          type="number"
          inputMode="numeric"
          aria-label="En erken yıl"
          placeholder={facets.yearRange ? String(facets.yearRange[0]) : 'en erken'}
          value={filters.yearMin ?? ''}
          onChange={(e) => onChange({ yearMin: e.target.value ? Number(e.target.value) : null })}
          className="h-10 w-full min-w-0 rounded-s border border-input bg-card px-2.5 text-[15px] tabular text-ink outline-none focus:border-gold"
        />
        <span className="text-muted">–</span>
        <input
          type="number"
          inputMode="numeric"
          aria-label="En geç yıl"
          placeholder={facets.yearRange ? String(facets.yearRange[1]) : 'en geç'}
          value={filters.yearMax ?? ''}
          onChange={(e) => onChange({ yearMax: e.target.value ? Number(e.target.value) : null })}
          className="h-10 w-full min-w-0 rounded-s border border-input bg-card px-2.5 text-[15px] tabular text-ink outline-none focus:border-gold"
        />
      </div>
      <p className="mt-1.5 t-ui-s text-muted">Yılı bilinmeyen kitaplar yıl filtresinde görünmez.</p>
    </div>
  );
}

const toggle = <T extends string>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export function FilterPanel({ facets, filters, onChange }: { facets: Facets; filters: Filters; onChange: (f: Partial<Filters>) => void }) {
  const d = useDisplay();
  const owner = useIsOwner();
  // Ziyaretçi bakım süzgeçlerini görmez (seçiliyse, örn. eski bir bağlantıdan, kaldırabilsin diye kalır).
  const smart = owner ? facets.smart : facets.smart.filter((o) => !OWNER_SMART.includes(o.key as never) || filters.smart.includes(o.key as never));
  return (
    <div>
      <Section title="Akıllı filtreler" count={filters.smart.length}>
        {smart.map((o) => (
          <CheckRow
            key={o.key}
            label={o.label}
            count={o.count}
            checked={filters.smart.includes(o.key as never)}
            onChange={() => onChange({ smart: toggle(filters.smart, o.key as Filters['smart'][number]) })}
          />
        ))}
      </Section>
      <Section title="Yazar" count={filters.authors.length}>
        <OptionList label="Yazar" options={facets.authors} selected={filters.authors} onToggle={(k) => onChange({ authors: toggle(filters.authors, k) })} searchable format={d.name} />
      </Section>
      <Section title="Yayınevi" count={filters.publishers.length}>
        <OptionList label="Yayınevi" options={facets.publishers} selected={filters.publishers} onToggle={(k) => onChange({ publishers: toggle(filters.publishers, k) })} searchable format={d.name} />
      </Section>
      <Section title="Yayın yılı" count={filters.yearMin != null || filters.yearMax != null ? 1 : 0}>
        <YearFilter facets={facets} filters={filters} onChange={onChange} />
      </Section>
      <Section title="Ebat" count={filters.sizes.length} defaultOpen={false}>
        {(Object.keys(SIZE_LABEL) as SizeClass[]).map((k) => (
          <CheckRow
            key={k}
            label={SIZE_LABEL[k]}
            count={facets.sizes.find((o) => o.key === k)?.count ?? 0}
            checked={filters.sizes.includes(k)}
            onChange={() => onChange({ sizes: toggle(filters.sizes, k) })}
          />
        ))}
      </Section>
      {facets.shelves.length || filters.shelves.length ? (
        <Section title="Raf" count={filters.shelves.length} defaultOpen={false}>
          <OptionList label="Raf" options={facets.shelves} selected={filters.shelves} onToggle={(k) => onChange({ shelves: toggle(filters.shelves, k) })} searchable />
        </Section>
      ) : null}
      {facets.tags.length || filters.tags.length ? (
        <Section title="Etiketler" count={filters.tags.length} defaultOpen={false}>
          <OptionList label="Etiket" options={facets.tags} selected={filters.tags} onToggle={(k) => onChange({ tags: toggle(filters.tags, k) })} searchable />
        </Section>
      ) : null}
      {facets.topics.length || filters.topics.length ? (
        <Section title="Konu" count={filters.topics.length} defaultOpen={false}>
          <OptionList label="Konu" options={facets.topics} selected={filters.topics} onToggle={(k) => onChange({ topics: toggle(filters.topics, k) })} searchable />
        </Section>
      ) : null}
    </div>
  );
}

/** Seçili filtre çiplerinin etiketleri. */
export function chipLabels(filters: Filters, facets: Facets, shelfCode: (id: string) => string, name: (s: string) => string) {
  const label = (opts: FacetOption[], k: string) => opts.find((o) => o.key === k)?.label ?? k;
  const chips: { id: string; text: string; remove: Partial<Filters> }[] = [];
  for (const s of filters.smart) chips.push({ id: `s-${s}`, text: label(facets.smart, s), remove: { smart: filters.smart.filter((x) => x !== s) } });
  for (const a of filters.authors) chips.push({ id: `a-${a}`, text: name(label(facets.authors, a)), remove: { authors: filters.authors.filter((x) => x !== a) } });
  for (const p of filters.publishers) chips.push({ id: `p-${p}`, text: name(label(facets.publishers, p)), remove: { publishers: filters.publishers.filter((x) => x !== p) } });
  if (filters.yearMin != null || filters.yearMax != null)
    chips.push({ id: 'y', text: `${filters.yearMin ?? '…'}–${filters.yearMax ?? '…'}`, remove: { yearMin: null, yearMax: null } });
  for (const s of filters.sizes) chips.push({ id: `z-${s}`, text: SIZE_LABEL[s], remove: { sizes: filters.sizes.filter((x) => x !== s) } });
  for (const r of filters.shelves) chips.push({ id: `r-${r}`, text: `Raf ${shelfCode(r)}`, remove: { shelves: filters.shelves.filter((x) => x !== r) } });
  for (const t of filters.tags) chips.push({ id: `t-${t}`, text: `#${label(facets.tags, t)}`, remove: { tags: filters.tags.filter((x) => x !== t) } });
  for (const t of filters.topics) chips.push({ id: `k-${t}`, text: t, remove: { topics: filters.topics.filter((x) => x !== t) } });
  return chips;
}

