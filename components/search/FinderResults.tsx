'use client';
// Anlık arama sonuç listesi (Bul penceresi + ana sayfa). Klavyeyle gezilir: etkin satır `active`.
import Link from 'next/link';
import { ArrowRight, BookOpenText, Feather } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import type { QuickResult } from '@/lib/search/useQuickSearch';
import { booksStore, useShelvesMap } from '@/lib/books/store';
import { formatNumber } from '@/lib/format/number';
import { catalogHref } from '@/lib/catalog/url-state';
import { DEFAULT_COLLECTION, collectionName } from '@/lib/books/collections';
import { Cover } from '@/components/book/Cover';
import { AuthorText, TitleText } from '@/components/book/Text';
import { cn } from '@/lib/utils';

export function resultRowId(prefix: string, i: number) {
  return `${prefix}-satir-${i}`;
}

export function FinderResults({
  r,
  active,
  onHover,
  onPick,
  prefix,
  compact,
}: {
  r: QuickResult;
  active: number;
  onHover: (i: number) => void;
  onPick: (href: string) => void;
  prefix: string;
  compact?: boolean;
}) {
  const shelves = useShelvesMap();
  const status = booksStore.useStatus();
  const loaded = booksStore.useList().length > 0;
  const q = r.query.trim();
  const more = r.total - r.hits.length;
  const allIndex = r.hits.length;

  // Katalog henüz gelmediyse ya da alınamadıysa "bulamadım" yanlış olur (H10): durum dürüstçe söylenir.
  if (!r.total && !loaded && status.phase !== 'ready') {
    const failed = status.phase === 'error';
    return (
      <div className="px-4 py-6 text-center md:px-6" role="status">
        <p className="font-display text-[22px] font-semibold leading-tight text-ink">{failed ? 'Katalog yüklenemedi.' : 'Katalog hazırlanıyor…'}</p>
        <p className="mx-auto mt-1.5 max-w-sm text-[15px] text-ink-2">
          {failed ? 'Bu bir arama sonucu değil. Bağlantını kontrol edip tekrar dene.' : 'Kitaplar yükleniyor; arama birazdan sonuç verecek.'}
        </p>
        {failed ? (
          <button type="button" onClick={() => booksStore.restart()} className="mt-4 inline-flex min-h-11 items-center rounded-m border border-gold/60 px-4 font-sans font-bold text-gold hover:bg-gold/10">
            Tekrar dene
          </button>
        ) : null}
      </div>
    );
  }

  if (!r.total) {
    return (
      <div className="px-4 py-6 text-center md:px-6">
        <p className="font-display text-[26px] font-semibold leading-tight text-ink">Bu raflarda bulamadım.</p>
        <p className="mx-auto mt-1.5 max-w-sm text-[15px] text-ink-2">
          Yazımı kontrol et ya da daha kısa yaz: <span className="text-ink">“{q.split(/\s+/)[0]}”</span> gibi tek bir kelime çoğu zaman yeter.
        </p>
        {r.descriptionOnly.length ? (
          <ul className="mx-auto mt-5 max-w-md text-left">
            <li className="t-eyebrow mb-2 text-muted">Açıklamasında geçenler</li>
            {r.descriptionOnly.map((b, i) => (
              <Row key={b.id} b={b} i={i} prefix={prefix} active={active === i} onHover={onHover} onPick={onPick} terms={r.terms} shelf={shelves.get(b.location)?.code} compact />
            ))}
          </ul>
        ) : null}
        <button
          type="button"
          onClick={() => onPick(`/katip?soru=${encodeURIComponent(q)}`)}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-m border border-gold/60 px-4 font-sans font-bold text-gold hover:bg-gold/10"
        >
          <Feather className="h-4.5 w-4.5" aria-hidden /> Kâtibe sor
        </button>
      </div>
    );
  }

  return (
    <div>
      <p className="flex items-baseline justify-between gap-3 px-4 pb-1.5 pt-3 md:px-5" aria-live="polite">
        <span className="t-ui-s text-ink-2">
          <strong className="font-display text-[19px] font-bold tabular text-gold">{formatNumber(r.total)}</strong> kitap
          {r.relaxed ? <span className="ml-1.5 text-amber">· tüm kelimeler birlikte geçmiyor, en yakınlar</span> : null}
        </span>
        {r.descriptionOnly.length && !compact ? <span className="t-ui-s text-muted">+ açıklamada geçenler</span> : null}
      </p>
      <ul role="listbox" aria-label="Sonuçlar" id={`${prefix}-liste`}>
        {r.hits.map((b, i) => (
          <Row key={b.id} b={b} i={i} prefix={prefix} active={active === i} onHover={onHover} onPick={onPick} terms={r.terms} shelf={shelves.get(b.location)?.code} compact={compact} />
        ))}
        <li role="option" id={resultRowId(prefix, allIndex)} aria-selected={active === allIndex}>
          <button
            type="button"
            onMouseEnter={() => onHover(allIndex)}
            onClick={() => onPick(catalogHref({ koleksiyon: 'tumu', q }))}
            className={cn(
              'flex w-full items-center gap-3 border-t border-line px-4 py-3 text-left md:px-5',
              active === allIndex ? 'bg-card text-gold' : 'text-ink-2 hover:text-ink',
            )}
          >
            <BookOpenText className="h-5 w-5 shrink-0" aria-hidden />
            <span className="flex-1 text-[15px]">
              {more > 0 ? (
                <>
                  <strong className="tabular">{formatNumber(r.total)}</strong> sonucun tamamı katalogda
                </>
              ) : (
                'Katalogda süzerek aç'
              )}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </li>
      </ul>
    </div>
  );
}

function Row({
  b,
  i,
  prefix,
  active,
  onHover,
  onPick,
  terms,
  shelf,
  compact,
}: {
  b: Book;
  i: number;
  prefix: string;
  active: boolean;
  onHover: (i: number) => void;
  onPick: (href: string) => void;
  terms: string[];
  shelf?: string;
  compact?: boolean;
}) {
  return (
    <li role="option" id={resultRowId(prefix, i)} aria-selected={active}>
      <Link
        href={`/kitap/${b.id}`}
        onMouseEnter={() => onHover(i)}
        onClick={(e) => {
          e.preventDefault();
          onPick(`/kitap/${b.id}`);
        }}
        className={cn(
          'relative flex items-center gap-3.5 px-4 py-2 md:px-5',
          active ? 'bg-card' : 'hover:bg-card/60',
        )}
      >
        <span className={cn('absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-gold transition-opacity', active ? 'opacity-100' : 'opacity-0')} aria-hidden />
        <span className={cn('shrink-0', compact ? 'w-8' : 'w-10')}>
          <Cover book={b} className="!rounded-xs shadow-book" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-1 font-serif text-[16px] font-medium leading-snug text-ink">
            <TitleText title={b.title} terms={terms} />
          </span>
          <span className="line-clamp-1 t-ui-s text-ink-2">
            <AuthorText author={b.author} terms={terms} />
            {b.year ? <span className="tabular text-muted"> · {b.year}</span> : null}
            {/* İstanbul dışındaki koleksiyonlar adıyla belirtilir (K-28): arama hepsinde yapılır. */}
            {b.collection !== DEFAULT_COLLECTION ? <span className="text-amber"> · {collectionName(b.collection)}</span> : null}
          </span>
        </span>
        {shelf ? (
          <span className="shrink-0 rounded-xs border border-gold/50 px-1.5 py-0.5 font-sans text-xs font-bold tabular text-gold">{shelf}</span>
        ) : null}
      </Link>
    </li>
  );
}
