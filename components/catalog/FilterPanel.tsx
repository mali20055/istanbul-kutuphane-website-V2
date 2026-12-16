'use client';
// Filtreler (PRODUCT.md §5.3, DESIGN.md §8.6). Her seçenekte mevcut kümedeki sayı (faceted).
// Sıra: en çok işe yarayan önde: konu (22 sabit konu, çip), dönem, yazar, yayınevi; bakım süzgeçleri sahibe, en sonda.
import { useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { ERAS, OWNER_SMART, SIZE_LABEL, type FacetOption, type Facets, type Filters } from '@/lib/search/facets';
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
  // "Tümünü göster" 300'er açılır: 1.700 yazarı birden çizmek panelı ağırlaştırır, ama sessizce kesmek de yanlış.
  const [cap, setCap] = useState(300);
  const fq = fold(q);
  const list = useMemo(() => {
    const sel = new Set(selected);
    const filtered = fq ? options.filter((o) => fold(o.label).includes(fq)) : options;
    // seçili olanlar her zaman görünür ve üstte
    const chosen = selected.map((k) => filtered.find((o) => o.key === k) ?? { key: k, label: options.find((o) => o.key === k)?.label ?? k, count: 0 });
    return [...chosen.filter((o) => !fq || fold(o.label).includes(fq)), ...filtered.filter((o) => !sel.has(o.key))];
  }, [options, selected, fq]);
  const shown = all || fq ? list.slice(0, cap) : list.slice(0, 8);
  const rest = list.length - shown.length;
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
      {(all || fq) && rest > 0 ? (
        <button type="button" onClick={() => setCap((c) => c + 300)} className="mt-1 block min-h-10 px-1.5 t-ui-s font-bold text-gold">
          {`${formatNumber(Math.min(300, rest))} tane daha göster (${formatNumber(rest)} kaldı)`}
        </button>
      ) : null}
      {!fq && list.length > 8 ? (
        <button
          type="button"
          onClick={() => {
            setAll((a) => !a);
            setCap(300);
          }}
          className="mt-1 min-h-10 px-1.5 t-ui-s font-bold text-gold"
        >
          {all ? 'Daha az göster' : `Tümünü göster (${formatNumber(list.length)})`}
        </button>
      ) : null}
    </div>
  );
}

/** Dokunulabilir seçim çipi: konu, dönem ve öne çıkanlar için. Mobilde 44px, masaüstünde sıkı. */
function Chip({ label, count, pressed, onClick }: { label: ReactNode; count?: number; pressed: boolean; onClick: () => void }) {
  const disabled = count === 0 && !pressed;
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-11 items-center gap-1.5 rounded-s border px-2.5 text-left text-[14px] leading-tight transition-colors lg:min-h-9',
        pressed
          ? 'border-gold bg-gold font-semibold text-on-gold'
          : 'border-line-strong text-ink hover:border-gold hover:bg-gold/10',
        disabled && 'cursor-default opacity-40 hover:border-line-strong hover:bg-transparent',
      )}
    >
      <span>{label}</span>
      {count != null ? <span className={cn('tabular text-[12px]', pressed ? 'text-on-gold/80' : 'text-muted')}>{formatNumber(count)}</span> : null}
    </button>
  );
}

function TopicChips({ facets, filters, onChange }: { facets: Facets; filters: Filters; onChange: (f: Partial<Filters>) => void }) {
  const [all, setAll] = useState(false);
  const total = facets.topics.length;
  // Seçililer her zaman görünür; gerisi sayıya göre.
  const chosen = filters.topics.map((t) => facets.topics.find((o) => o.key === t) ?? { key: t, label: t, count: 0 });
  const rest = facets.topics.filter((o) => !filters.topics.includes(o.key));
  const shown = all ? rest : rest.slice(0, Math.max(0, 12 - chosen.length));
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {chosen.map((o) => (
          <Chip key={o.key} label={o.label} pressed onClick={() => onChange({ topics: filters.topics.filter((x) => x !== o.key) })} />
        ))}
        {shown.map((o) => (
          <Chip key={o.key} label={o.label} count={o.count} pressed={false} onClick={() => onChange({ topics: [...filters.topics, o.key] })} />
        ))}
      </div>
      {rest.length > shown.length || all ? (
        <button type="button" onClick={() => setAll((a) => !a)} className="mt-1.5 min-h-10 px-0.5 t-ui-s font-bold text-gold">
          {all ? 'Daha az göster' : `Tüm konular (${formatNumber(total)})`}
        </button>
      ) : null}
      <p className="mt-1 t-ui-s text-muted">
        {filters.topics.length > 1 ? 'Seçtiğin konuların hepsini taşıyan kitaplar gösteriliyor.' : 'Birden çok konu seçersen hepsini taşıyan kitaplar kalır.'}
      </p>
    </div>
  );
}

function YearFilter({ facets, filters, onChange }: { facets: Facets; filters: Filters; onChange: (f: Partial<Filters>) => void }) {
  const max = Math.max(1, ...facets.decades.map((d) => d.count));
  const active = filters.yearMin != null || filters.yearMax != null;
  const inRange = (d: number) => active && (filters.yearMin == null || d + 9 >= filters.yearMin) && (filters.yearMax == null || d <= filters.yearMax);
  const decades = facets.decades.filter((d) => d.decade >= 1800 || d.count > 0);
  const era = ERAS.findIndex((e) => filters.yearMin === e.min && filters.yearMax === e.max);
  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Dönem">
        {ERAS.map((e, i) => (
          <Chip
            key={e.key}
            label={e.label}
            count={facets.eras[i]}
            pressed={era === i}
            onClick={() => onChange(era === i ? { yearMin: null, yearMax: null } : { yearMin: e.min, yearMax: e.max })}
          />
        ))}
      </div>
      {decades.length > 1 ? (
        <div className="mt-4">
          <div className="flex h-14 items-end gap-[2px]" role="group" aria-label="On yıllara göre dağılım; bir sütuna dokun, o on yılı seç">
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
          <div className="mt-1 flex justify-between t-ui-s tabular text-muted" aria-hidden>
            <span>{decades[0].decade}</span>
            <span>{decades[decades.length - 1].decade + 9}</span>
          </div>
        </div>
      ) : null}
      <div className="mt-3 flex items-center gap-2">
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
      {active ? <p className="mt-1.5 t-ui-s text-muted">Yılı bilinmeyen kitaplar bu süzgeçte görünmez.</p> : null}
    </div>
  );
}

const toggle = <T extends string>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
type SmartK = Filters['smart'][number];

export function FilterPanel({ facets, filters, onChange }: { facets: Facets; filters: Filters; onChange: (f: Partial<Filters>) => void }) {
  const d = useDisplay();
  const owner = useIsOwner();
  const smartOf = (k: SmartK) => facets.smart.find((o) => o.key === k);
  const featured = facets.smart.filter((o) => !OWNER_SMART.includes(o.key as SmartK));
  // Bakım süzgeçleri yalnız sahibe; ziyaretçide seçiliyse (eski bağlantı) kaldırabilsin diye görünür.
  const upkeep = OWNER_SMART.filter((k) => owner || filters.smart.includes(k)).map(smartOf).filter((o) => o != null);
  const yearActive = filters.yearMin != null || filters.yearMax != null;
  return (
    <div>
      {facets.topics.length || filters.topics.length ? (
        <Section title="Konu" count={filters.topics.length}>
          <TopicChips facets={facets} filters={filters} onChange={onChange} />
        </Section>
      ) : null}
      <Section title="Dönem" count={yearActive ? 1 : 0}>
        <YearFilter facets={facets} filters={filters} onChange={onChange} />
      </Section>
      <Section title="Yazar" count={filters.authors.length}>
        <OptionList label="Yazar" options={facets.authors} selected={filters.authors} onToggle={(k) => onChange({ authors: toggle(filters.authors, k) })} searchable format={d.name} />
      </Section>
      <Section title="Yayınevi" count={filters.publishers.length}>
        <OptionList label="Yayınevi" options={facets.publishers} selected={filters.publishers} onToggle={(k) => onChange({ publishers: toggle(filters.publishers, k) })} searchable format={d.name} />
      </Section>
      <Section title="Öne çıkanlar" count={filters.smart.filter((k) => !OWNER_SMART.includes(k)).length}>
        <div className="flex flex-wrap gap-1.5">
          {featured.map((o) => (
            <Chip key={o.key} label={o.label} count={o.count} pressed={filters.smart.includes(o.key as SmartK)} onClick={() => onChange({ smart: toggle(filters.smart, o.key as SmartK) })} />
          ))}
        </div>
      </Section>
      {facets.shelves.length || filters.shelves.length ? (
        <Section title="Raf" count={filters.shelves.length} defaultOpen={false}>
          <OptionList label="Raf" options={facets.shelves} selected={filters.shelves} onToggle={(k) => onChange({ shelves: toggle(filters.shelves, k) })} searchable />
        </Section>
      ) : null}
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
      {facets.tags.length || filters.tags.length ? (
        <Section title="Etiketler" count={filters.tags.length} defaultOpen={false}>
          <OptionList label="Etiket" options={facets.tags} selected={filters.tags} onToggle={(k) => onChange({ tags: toggle(filters.tags, k) })} searchable />
        </Section>
      ) : null}
      {upkeep.length ? (
        <Section title="Bakım" count={filters.smart.filter((k) => OWNER_SMART.includes(k)).length} defaultOpen={false}>
          {upkeep.map((o) => (
            <CheckRow
              key={o.key}
              label={o.label}
              count={o.count}
              checked={filters.smart.includes(o.key as SmartK)}
              onChange={() => onChange({ smart: toggle(filters.smart, o.key as SmartK) })}
            />
          ))}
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
    chips.push({
      id: 'y',
      text: ERAS.find((e) => e.min === filters.yearMin && e.max === filters.yearMax)?.label ?? `${filters.yearMin ?? '…'}–${filters.yearMax ?? '…'}`,
      remove: { yearMin: null, yearMax: null },
    });
  for (const s of filters.sizes) chips.push({ id: `z-${s}`, text: SIZE_LABEL[s], remove: { sizes: filters.sizes.filter((x) => x !== s) } });
  for (const r of filters.shelves) chips.push({ id: `r-${r}`, text: `Raf ${shelfCode(r)}`, remove: { shelves: filters.shelves.filter((x) => x !== r) } });
  for (const t of filters.tags) chips.push({ id: `t-${t}`, text: `#${label(facets.tags, t)}`, remove: { tags: filters.tags.filter((x) => x !== t) } });
  for (const t of filters.topics) chips.push({ id: `k-${t}`, text: t, remove: { topics: filters.topics.filter((x) => x !== t) } });
  return chips;
}

