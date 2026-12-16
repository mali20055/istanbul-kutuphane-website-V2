'use client';
// Arama çubuğu (DESIGN.md §8.4): 52px, büyüteç, temizle, sorgu dili ipucu, son aramalar.
import { forwardRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { CircleHelp, History, ScanBarcode, Search, X } from 'lucide-react';
import { clearRecent, getRecent } from '@/lib/catalog/recent';
import { cn } from '@/lib/utils';

const HINTS: [string, string][] = [
  ['yazar:koçu', 'Sadece yazar adında ara'],
  ['yayınevi:yky', 'Sadece yayınevinde'],
  ['ad:boğaziçi', 'Sadece kitap adında'],
  ['yıl:1990-2000', 'Yıl aralığı (yıl:<1950, yıl:2010)'],
  ['"tam ifade"', 'Kelimeler yan yana'],
  ['-hariç', 'Bu kelimeyi içerenleri çıkar'],
  ['raf:A-03', 'Raf kodu'],
];

type Props = { value: string; onChange: (v: string) => void; onCommit: () => void };

export const SearchBar = forwardRef<HTMLInputElement, Props>(function SearchBar({ value, onChange, onCommit }, ref) {
  const [focused, setFocused] = useState(false);
  const [help, setHelp] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => {
    if (focused) setRecent(getRecent());
  }, [focused]);
  const showRecent = focused && !value && recent.length > 0;

  return (
    <div className="relative" role="search">
      <div
        className={cn(
          'flex h-13 items-center rounded-m border bg-card transition-[border-color,box-shadow]',
          focused ? 'border-gold glow-gold' : 'border-input',
        )}
      >
        <Search className="ml-3.5 h-5 w-5 shrink-0 text-muted" aria-hidden />
        <input
          ref={ref}
          type="search"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Kitaplıkta ara"
          placeholder="Ad, yazar, yayınevi…"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onCommit();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              onCommit();
              (e.target as HTMLInputElement).blur();
            }
            if (e.key === 'Escape') {
              if (value) onChange('');
              else (e.target as HTMLInputElement).blur();
            }
          }}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[16px] text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        {value ? (
          <button type="button" onClick={() => onChange('')} aria-label="Aramayı temizle" className="grid h-11 w-11 shrink-0 place-items-center rounded-m text-ink-2 hover:text-ink">
            <X className="h-5 w-5" aria-hidden />
          </button>
        ) : null}
        <Link
          href="/sahaf"
          aria-label="Barkodla bak (Sahaf modu)"
          title="Barkodla bak (Sahaf modu)"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-m text-muted hover:text-ink"
        >
          <ScanBarcode className="h-5 w-5" aria-hidden />
        </Link>
        <button
          type="button"
          onClick={() => setHelp((h) => !h)}
          aria-expanded={help}
          aria-label="Arama ipuçları"
          className="mr-1 grid h-11 w-11 shrink-0 place-items-center rounded-m text-muted hover:text-ink"
        >
          <CircleHelp className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {showRecent ? (
        <div className="anim-fade absolute inset-x-0 top-full z-30 mt-1.5 rounded-m border border-line-strong bg-raised p-1.5 shadow-lift">
          <div className="flex items-center justify-between px-2.5 py-1">
            <span className="t-eyebrow text-muted">Son aramalar</span>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                clearRecent();
                setRecent([]);
              }}
              className="min-h-9 rounded-s px-2 t-ui-s text-ink-2 hover:text-ink"
            >
              Temizle
            </button>
          </div>
          <ul>
            {recent.map((r) => (
              <li key={r}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onChange(r)}
                  className="flex min-h-11 w-full items-center gap-3 rounded-s px-2.5 text-left text-[15px] text-ink hover:bg-card"
                >
                  <History className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                  <span className="truncate">{r}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {help ? (
        <div className="anim-fade mt-2 rounded-m border border-line bg-raised p-3">
          <p className="mb-2 t-ui-s text-ink-2">Büyük/küçük harf ve Türkçe karakter fark etmez: “cagaloglu” = “Cağaloğlu”. Yazım hatası tolere edilir.</p>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {HINTS.map(([k, v]) => (
              <li key={k} className="flex items-baseline gap-2 text-[14px]">
                <button
                  type="button"
                  onClick={() => onChange((value ? value + ' ' : '') + k)}
                  className="shrink-0 rounded-xs bg-card px-1.5 py-0.5 font-mono text-[13px] text-gold hover:bg-gold/10"
                >
                  {k}
                </button>
                <span className="text-ink-2">{v}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
});
