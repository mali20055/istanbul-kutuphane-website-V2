'use client';
// Koleksiyon seçimi (K-28): tek seçimli düğme grubu. Form ve toplu işlem aynı bileşeni kullanır.
import { Check } from 'lucide-react';
import { COLLECTIONS, DEFAULT_COLLECTION, collectionName, isKnownCollection } from '@/lib/books/collections';
import { cn } from '@/lib/utils';

const LAST_KEY = 'son-koleksiyon';

/** Yeni kitapta varsayılan: adresteki ?koleksiyon=, yoksa en son kullanılan, yoksa İstanbul. */
export function initialCollection(param: string | null): string {
  if (param && isKnownCollection(param)) return param;
  try {
    const last = localStorage.getItem(LAST_KEY);
    if (last && isKnownCollection(last)) return last;
  } catch {}
  return DEFAULT_COLLECTION;
}

export function rememberCollection(key: string) {
  try {
    localStorage.setItem(LAST_KEY, key);
  } catch {}
}

export function CollectionPicker({ id, value, onChange, counts }: { id?: string; value: string; onChange: (key: string) => void; counts?: Map<string, number> }) {
  // Kayıtta bilinmeyen bir anahtar varsa o da seçenek olarak kalır (kaybolmasın).
  const options = isKnownCollection(value) ? COLLECTIONS : [...COLLECTIONS, { key: value, name: collectionName(value), hint: '' }];
  return (
    <div id={id} role="radiogroup" aria-label="Koleksiyon" className="flex flex-wrap gap-2">
      {options.map((c) => {
        const on = c.key === value;
        return (
          <button
            key={c.key}
            type="button"
            role="radio"
            aria-checked={on}
            title={c.hint || undefined}
            onClick={() => onChange(c.key)}
            className={cn(
              'inline-flex min-h-11 items-center gap-1.5 rounded-s border px-3 text-[15px] transition-colors',
              on ? 'border-gold bg-gold font-semibold text-on-gold' : 'border-line-strong text-ink hover:border-gold hover:bg-gold/10',
            )}
          >
            {on ? <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden /> : null}
            {c.name}
            {counts ? <span className={cn('tabular text-[12px]', on ? 'text-on-gold/80' : 'text-muted')}>{(counts.get(c.key) ?? 0).toLocaleString('tr-TR')}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
