'use client';
// Otomatik tamamlama: tek değer (yayınevi) ve çip (yazarlar, etiketler). Katlanmış arama, klavyeyle gezinme.
import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { fold } from '@/lib/search/fold';
import { inputClass } from '@/components/ui/Field';
import { formatNumber } from '@/lib/format/number';
import { cn } from '@/lib/utils';

export type Option = { label: string; count: number };

function useMatches(options: Option[], q: string, exclude: string[] = [], limit = 8) {
  return useMemo(() => {
    const fq = fold(q.trim());
    if (!fq) return [];
    const ex = new Set(exclude.map(fold));
    const starts: Option[] = [];
    const contains: Option[] = [];
    for (const o of options) {
      const f = fold(o.label);
      if (ex.has(f) || f === fq) continue;
      if (f.startsWith(fq) || f.split(/\s+/).some((w) => w.startsWith(fq))) starts.push(o);
      else if (f.includes(fq)) contains.push(o);
      if (starts.length >= limit) break;
    }
    return [...starts, ...contains].slice(0, limit);
  }, [options, q, exclude, limit]);
}

function List({ id, items, active, onPick, format }: { id: string; items: Option[]; active: number; onPick: (o: Option) => void; format?: (s: string) => string }) {
  if (!items.length) return null;
  return (
    <ul id={id} role="listbox" className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-m border border-line-strong bg-raised p-1 shadow-lift">
      {items.map((o, i) => (
        <li key={o.label} role="option" aria-selected={i === active}>
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onPick(o)}
            className={cn('flex min-h-11 w-full items-center gap-3 rounded-s px-3 text-left text-[15px]', i === active ? 'bg-gold/15 text-ink' : 'text-ink-2 hover:bg-card')}
          >
            <span className="min-w-0 flex-1 truncate">{format ? format(o.label) : o.label}</span>
            <span className="t-ui-s tabular text-muted">{formatNumber(o.count)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function SingleAutocomplete({
  id,
  value,
  onChange,
  options,
  placeholder,
  format,
  enterKeyHint,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  options: Option[];
  placeholder?: string;
  format?: (s: string) => string;
  enterKeyHint?: 'next' | 'done';
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const items = useMatches(options, open ? value : '');
  const onKey = (e: KeyboardEvent) => {
    if (!items.length) return;
    if (e.key === 'ArrowDown') (e.preventDefault(), setActive((a) => Math.min(items.length - 1, a + 1)));
    else if (e.key === 'ArrowUp') (e.preventDefault(), setActive((a) => Math.max(-1, a - 1)));
    else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      onChange(items[active].label);
      setOpen(false);
    } else if (e.key === 'Escape') setOpen(false);
  };
  return (
    <div className="relative">
      <input
        id={id}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKey}
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        enterKeyHint={enterKeyHint}
        placeholder={placeholder}
        className={inputClass}
      />
      {open ? (
        <List
          id={listId}
          items={items}
          active={active}
          format={format}
          onPick={(o) => {
            onChange(o.label);
            setOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}

export function ChipAutocomplete({
  id,
  values,
  onChange,
  options,
  placeholder,
  format,
  prefix = '',
  label,
}: {
  id?: string;
  values: string[];
  onChange: (v: string[]) => void;
  options: Option[];
  placeholder?: string;
  format?: (s: string) => string;
  prefix?: string;
  label: string;
}) {
  const listId = useId();
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const items = useMatches(options, open ? text : '', values);
  const add = (v: string) => {
    const t = v.trim().replace(/^#/, '');
    if (t && !values.some((x) => fold(x) === fold(t))) onChange([...values, t]);
    setText('');
    setActive(-1);
  };
  return (
    <div className="relative">
      <div className={cn(inputClass, 'flex h-auto min-h-12 flex-wrap items-center gap-1.5 py-1.5 focus-within:border-gold md:min-h-11')}>
        {values.map((v) => (
          <span key={v} className="inline-flex min-h-8 items-center gap-1 rounded-xs bg-gold/15 pl-2 text-[14px] text-ink">
            {prefix}
            {format ? format(v) : v}
            <button type="button" onClick={() => onChange(values.filter((x) => x !== v))} aria-label={`${v} kaldır`} className="grid h-8 w-8 place-items-center text-ink-2 hover:text-coral">
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={text}
          onChange={(e) => {
            const v = e.target.value;
            if (v.endsWith(',') || v.endsWith(';')) add(v.slice(0, -1));
            else {
              setText(v);
              setOpen(true);
              setActive(-1);
            }
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            if (text.trim()) add(text);
            setOpen(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && items.length) (e.preventDefault(), setActive((a) => Math.min(items.length - 1, a + 1)));
            else if (e.key === 'ArrowUp' && items.length) (e.preventDefault(), setActive((a) => Math.max(-1, a - 1)));
            else if (e.key === 'Enter') {
              if (active >= 0 && items[active]) (e.preventDefault(), add(items[active].label));
              else if (text.trim()) (e.preventDefault(), add(text));
            } else if (e.key === 'Backspace' && !text && values.length) onChange(values.slice(0, -1));
          }}
          role="combobox"
          aria-label={label}
          aria-expanded={open && items.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          enterKeyHint="next"
          placeholder={values.length ? '' : placeholder}
          className="h-9 min-w-[8rem] flex-1 bg-transparent text-ink outline-none placeholder:text-muted"
        />
      </div>
      {open ? <List id={listId} items={items} active={active} format={format} onPick={(o) => add(o.label)} /> : null}
    </div>
  );
}
