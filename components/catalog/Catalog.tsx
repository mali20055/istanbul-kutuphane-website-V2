'use client';
// Dijital Raflar (PRODUCT.md §5.3): uygulamanın kalbi.
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronDown, Feather, LayoutGrid, Library, List, SlidersHorizontal } from 'lucide-react';
import { ALL_COLLECTIONS, useCatalog } from '@/lib/catalog/useCatalog';
import { DEFAULT_COLLECTION, collectionName, collectionShortName, orderCollections } from '@/lib/books/collections';
import { useCatalogUrl, VIEWS, type View } from '@/lib/catalog/url-state';
import { setNavOrder } from '@/lib/catalog/nav-order';
import { pushRecent } from '@/lib/catalog/recent';
import { OWNER_SORTS, SORTS, type SortKey } from '@/lib/search/sort';
import { useIsOwner } from '@/lib/auth/AuthProvider';
import { activeFilterCount } from '@/lib/search/facets';
import { fold } from '@/lib/search/fold';
import { booksStore, useSyncStatus } from '@/lib/books/store';
import { formatNumber } from '@/lib/format/number';
import { FOCUS_SEARCH_EVENT } from '@/lib/nav';
import { updateSettings, useSettings } from '@/lib/settings';
import { useIsDesktop } from '@/lib/hooks/useMediaQuery';
import { SearchBar } from './SearchBar';
import { FilterPanel, chipLabels } from './FilterPanel';
import { Results } from './Results';
import { SelectionBar } from './SelectionBar';
import { RemovableChip } from '@/components/ui/Chip';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { Button, ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { BookRow } from '@/components/book/BookRow';
import { useDisplay } from '@/components/book/Text';
import { cn } from '@/lib/utils';
import { PageHead, WORDS } from '@/components/shell/PageHead';

const VIEW_META: Record<View, { label: string; icon: typeof List }> = {
  izgara: { label: 'Kapak ızgarası', icon: LayoutGrid },
  liste: { label: 'Liste', icon: List },
  raf: { label: 'Ahşap raf', icon: Library },
};

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-6" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[2/3] rounded-s" />
          <div className="skeleton mt-2.5 h-4 w-4/5 rounded-xs" />
          <div className="skeleton mt-1.5 h-3 w-1/2 rounded-xs" />
        </div>
      ))}
    </div>
  );
}

/**
 * Envanter başlığı sayfanın Suspense sınırının dışında, sunucuda çizilir (H16): adres parametresini okuyan
 * katalog istemcide açılırken başlık ilk boyamada görünür.
 */
export function CatalogHead() {
  return (
    <PageHead
      id="envanter"
      title="Envanter"
      word={WORDS.envanter}
      plate="halic"
      lede={<span className="hidden md:inline">Kitaplıktaki her cilt, künyesiyle. Ad, yazar, yayınevi, yıl ya da semtle ara; filtrele, sırala.</span>}
    />
  );
}

/** Katalog JavaScript ile açılana dek (Suspense yedeği, H16): arama kutusu ve kapak ızgarasının yeri. */
export function CatalogFallback() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 md:px-6 xl:px-10" aria-hidden>
      <div className="lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
        <div className="hidden lg:block">
          <div className="skeleton h-64 rounded-l" />
        </div>
        <div>
          <div className="skeleton mb-5 h-12 rounded-m" />
          <GridSkeleton />
        </div>
      </div>
    </div>
  );
}

export function Catalog() {
  const { state, set, filters, setFilters, clearFilters } = useCatalogUrl();
  const settings = useSettings();
  const view: View = state.gorunum ?? settings.view;
  const status = useSyncStatus();
  const desktop = useIsDesktop();
  const d = useDisplay();
  const params = useSearchParams();
  const searchRef = useRef<HTMLInputElement>(null);
  const owner = useIsOwner();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [selecting, setSelecting] = useState(false);
  const lastClicked = useRef<string | null>(null);
  const [descOpen, setDescOpen] = useState(false);

  const collection = state.koleksiyon || DEFAULT_COLLECTION;
  const c = useCatalog(state.q, filters, state.sira, collection);
  // Sekmeler yalnız birden çok koleksiyon varken (ya da adres başka bir koleksiyonu gösterirken).
  const collectionKeys = orderCollections([...c.collectionTotals.keys()].filter((k) => (c.collectionTotals.get(k) ?? 0) > 0));
  const showTabs = collectionKeys.length > 1 || collection !== DEFAULT_COLLECTION;
  // Boş bir koleksiyon adresle açıldıysa sekmesi yine görünür; en sonda "Tümü".
  const tabKeys = [...collectionKeys, ...(collectionKeys.includes(collection) || collection === ALL_COLLECTIONS ? [] : [collection]), ALL_COLLECTIONS];
  const setCollection = (k: string) => {
    setSelected(new Set());
    void set({ koleksiyon: k === DEFAULT_COLLECTION ? null : k });
  };
  const nFilters = activeFilterCount(filters);

  // Sıra: detayda önceki/sonraki için
  useEffect(() => setNavOrder(c.books.map((b) => b.id)), [c.books]);

  // Odak isteği (/, Ctrl+K, ?ara=1)
  useEffect(() => {
    const focus = () => {
      window.scrollTo({ top: 0 });
      searchRef.current?.focus();
    };
    if (params.get('ara') === '1' || params.get('odak') === 'ara') focus();
    window.addEventListener(FOCUS_SEARCH_EVENT, focus);
    return () => window.removeEventListener(FOCUS_SEARCH_EVENT, focus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Seçim kipi: en az bir kitap seçiliyken
  const selectMode = selecting && selected.size > 0;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selected.size && !document.querySelector('[role="dialog"]')) setSelected(new Set());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const order = c.books;
  const onToggle = useCallback(
    (id: string, e: { shiftKey: boolean }) => {
      const anchor = lastClicked.current;
      setSelected((prev) => {
        const next = new Set(prev);
        if (e.shiftKey && anchor) {
          const a = order.findIndex((b) => b.id === anchor);
          const b = order.findIndex((x) => x.id === id);
          if (a >= 0 && b >= 0) {
            for (let i = Math.min(a, b); i <= Math.max(a, b); i++) next.add(order[i].id);
            return next;
          }
        }
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
      lastClicked.current = id;
      setSelecting(true);
    },
    [order],
  );
  const onLongPress = useCallback((id: string) => {
    setSelecting(true);
    setSelected((prev) => new Set(prev).add(id));
    lastClicked.current = id;
  }, []);

  // Sorguya uyan yazar/yayınevi önerileri (tek dokunuşla filtre)
  const facets = c.facets;
  const suggestions = useMemo(() => {
    const fq = fold(state.q.trim());
    if (fq.length < 3 || /[:"-]/.test(state.q)) return [];
    const pick = (opts: typeof facets.authors, kind: 'authors' | 'publishers') =>
      opts
        .filter((o) => !filters[kind].includes(o.key) && fold(o.label).split(/\s+/).some((w) => w.startsWith(fq.split(' ')[0])))
        .slice(0, kind === 'authors' ? 3 : 2)
        .map((o) => ({ ...o, kind }));
    return [...pick(facets.authors, 'authors'), ...pick(facets.publishers, 'publishers')];
  }, [state.q, facets, filters]);

  const chips = chipLabels(filters, c.facets, (id) => c.shelves.get(id)?.code ?? '?', d.name);
  // Kitaplar henüz gelmediyse (açılış, kitaplık geç başlatıldı) "bulamadım" denmez (H10).
  const loading = (status.phase === 'loading' || status.phase === 'idle') && c.allBooks === 0;
  const failed = status.phase === 'error' && c.allBooks === 0;
  // Çevrimdışı ilk açılış: önbellek boş. "Kitaplık boş" demek yanlış olur.
  const notYetHere = status.phase === 'ready' && status.fromCache && c.allBooks === 0;
  const scrollKey = useMemo(() => params.toString(), [params]);

  const setView = (v: View) => {
    updateSettings({ view: v });
    void set({ gorunum: v === 'izgara' ? null : v }, { history: 'replace' });
  };

  const filterPanel = <FilterPanel facets={c.facets} filters={filters} onChange={setFilters} />;

  return (
    <>
    <div className="mx-auto max-w-[1440px] px-4 md:px-6 xl:px-10">
      <div className="lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
        {desktop ? (
          <aside aria-label="Filtreler" className="sticky top-[88px] hidden max-h-[calc(100dvh-104px)] self-start overflow-y-auto pr-2 lg:block">
            <div className="mb-1 flex items-center justify-between">
              <h2 className="t-eyebrow text-gold">Filtreler</h2>
              {nFilters ? (
                <button type="button" onClick={clearFilters} className="min-h-9 px-1 t-ui-s font-bold text-gold">
                  Temizle
                </button>
              ) : null}
            </div>
            {filterPanel}
          </aside>
        ) : null}

        <div className="min-w-0">
          <div className="sticky top-[calc(52px+env(safe-area-inset-top))] z-20 -mx-4 bg-bg px-4 pb-2 pt-1 md:-mx-6 md:px-6 lg:top-[65px] lg:mx-0 lg:px-0 lg:pt-0">
            <SearchBar ref={searchRef} value={state.q} onChange={(v) => void set({ q: v || null })} onCommit={() => pushRecent(state.q)} />
            {suggestions.length ? (
              <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
                {suggestions.map((s) => (
                  <button
                    key={s.kind + s.key}
                    type="button"
                    onClick={() => (s.kind === 'authors' ? setFilters({ authors: [...filters.authors, s.key] }) : setFilters({ publishers: [...filters.publishers, s.key] }))}
                    className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-s border border-line-strong px-3 text-sm text-ink-2 hover:border-gold hover:text-ink"
                  >
                    <span className="text-muted">{s.kind === 'authors' ? 'Yazar' : 'Yayınevi'}:</span> {d.name(s.label)}
                    <span className="tabular text-xs text-muted">{s.count}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {showTabs ? (
            <nav aria-label="Koleksiyonlar" className="no-scrollbar -mx-4 mt-2 flex gap-1 overflow-x-auto border-b border-line px-4 md:mx-0 md:px-0">
              {tabKeys.map((k) => {
                const on = k === collection;
                const n = k === ALL_COLLECTIONS ? [...c.collectionCounts.values()].reduce((a, b) => a + b, 0) : (c.collectionCounts.get(k) ?? 0);
                return (
                  <button
                    key={k}
                    type="button"
                    aria-current={on ? 'page' : undefined}
                    onClick={() => setCollection(k)}
                    className={cn(
                      'relative inline-flex min-h-11 shrink-0 items-center gap-1.5 px-3 font-sans text-[15px] transition-colors',
                      on ? 'font-semibold text-gold' : 'text-ink-2 hover:text-ink',
                      on && 'after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:bg-gold',
                    )}
                  >
                    {k === ALL_COLLECTIONS ? 'Tümü' : collectionShortName(k)}
                    <span className="tabular text-[12px] text-muted">{formatNumber(n)}</span>
                  </button>
                );
              })}
            </nav>
          ) : null}

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="mr-auto font-sans text-[15px] text-ink-2" aria-live="polite">
              <strong className="font-display text-[22px] font-bold tabular text-ink">{formatNumber(c.books.length)}</strong> kitap
              {c.books.length !== c.total && !loading ? <span className="text-muted"> / {formatNumber(c.total)}</span> : null}
            </p>
            {!desktop ? (
              <Button variant="secondary" size="s" onClick={() => setFiltersOpen(true)} icon={<SlidersHorizontal className="h-4 w-4" aria-hidden />} className="h-11">
                Filtrele{nFilters ? ` (${nFilters})` : ''}
              </Button>
            ) : null}
            <label className="relative">
              <span className="sr-only">Sıralama</span>
              <select
                value={c.sort}
                onChange={(e) => void set({ sira: e.target.value as SortKey }, { history: 'replace' })}
                className="h-11 appearance-none rounded-m border border-line-strong bg-card pl-3 pr-8 font-sans text-sm text-ink outline-none focus:border-gold"
              >
                {(Object.keys(SORTS) as SortKey[]).filter((k) => owner || !OWNER_SORTS.includes(k)).map((k) => (
                  <option key={k} value={k} disabled={k === 'ilgi' && !c.searching}>
                    {SORTS[k]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            </label>
            <div role="radiogroup" aria-label="Görünüm" className="flex rounded-m border border-line-strong p-0.5">
              {VIEWS.map((v) => {
                const M = VIEW_META[v];
                return (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={view === v}
                    aria-label={M.label}
                    title={M.label}
                    onClick={() => setView(v)}
                    className={cn('grid h-10 w-10 place-items-center rounded-s', view === v ? 'bg-gold/15 text-gold' : 'text-ink-2 hover:text-ink')}
                  >
                    <M.icon className="h-5 w-5" aria-hidden />
                  </button>
                );
              })}
            </div>
          </div>

          {c.relaxed ? (
            <p className="mt-2 rounded-s border-l-2 border-amber bg-amber/10 px-3 py-2 t-ui-s text-ink">
              Tüm kelimeleri içeren kitap yok, en yakın sonuçlar gösteriliyor.
            </p>
          ) : null}

          {c.searching && c.outside > 0 ? (
            <p className="mt-2 flex flex-wrap items-center gap-x-2 t-ui-s text-ink-2">
              Diğer koleksiyonlarda da {formatNumber(c.outside)} sonuç var.
              <button type="button" onClick={() => setCollection(ALL_COLLECTIONS)} className="min-h-9 font-bold text-gold hover:underline">
                Tümünde göster
              </button>
            </p>
          ) : null}

          {chips.length ? (
            <div className="no-scrollbar -mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
              {chips.map((ch) => (
                <RemovableChip key={ch.id} label={ch.text} onRemove={() => setFilters(ch.remove)}>
                  {ch.text}
                </RemovableChip>
              ))}
              <button type="button" onClick={clearFilters} className="min-h-9 shrink-0 px-2 t-ui-s font-bold text-gold">
                Temizle
              </button>
            </div>
          ) : null}

          <div className="mt-4">
            {loading ? (
              <GridSkeleton />
            ) : failed ? (
              <EmptyState
                title="Katalog yüklenemedi."
                action={
                  <Button variant="secondary" onClick={() => booksStore.restart()}>
                    Tekrar dene
                  </Button>
                }
              >
                Bu bir arama sonucu değil: kitaplar sunucudan alınamadı. Bağlantını kontrol edip tekrar dene.
              </EmptyState>
            ) : notYetHere ? (
              <EmptyState title="Katalog bu cihaza henüz inmedi.">
                İnternete bağlanınca kitaplar gelir ve bundan sonra çevrimdışı da açılır.
              </EmptyState>
            ) : c.books.length ? (
              <Results
                books={c.books}
                terms={c.highlightTerms}
                view={view}
                compact={settings.compactGrid}
                shelves={c.shelves}
                scrollKey={scrollKey}
                selecting={selectMode}
                selected={selected}
                onToggle={onToggle}
                onLongPress={onLongPress}
              />
            ) : c.total === 0 && status.phase === 'ready' && c.allBooks > 0 ? (
              <EmptyState
                title={`${collectionName(collection)} koleksiyonunda henüz kitap yok.`}
                action={owner ? <ButtonLink href={`/panel/ekle?koleksiyon=${encodeURIComponent(collection)}`}>Bu koleksiyona kitap ekle</ButtonLink> : undefined}
              >
                {owner ? 'Kitap eklerken koleksiyon olarak bunu seç; burada görünür.' : 'Bu bölüm henüz kataloğa girilmedi.'}
              </EmptyState>
            ) : c.total === 0 && status.phase === 'ready' ? (
              owner ? (
                <EmptyState title="Kitaplık boş." action={<ButtonLink href="/panel/ekle">İlk kitabı ekle</ButtonLink>}>
                  Henüz hiç kitap yok. İlk kaydı eklediğinde burada görünecek.
                </EmptyState>
              ) : (
                <EmptyState title="Katalog şu an boş görünüyor.">
                  Kitaplar henüz yayımlanmamış olabilir; biraz sonra yeniden dene.
                </EmptyState>
              )
            ) : (
              <EmptyState
                title="Bu raflarda bulamadım."
                action={
                  <>
                    {nFilters ? (
                      <Button variant="secondary" onClick={clearFilters}>
                        Filtreleri temizle
                      </Button>
                    ) : null}
                    {state.q ? (
                      <ButtonLink href={`/katip?soru=${encodeURIComponent(state.q)}`} variant="ghost" icon={<Feather className="h-4 w-4" aria-hidden />}>
                        Kâtibe sor
                      </ButtonLink>
                    ) : null}
                  </>
                }
              >
                Yazımı kontrol et ya da daha az kelimeyle dene.
                {c.descriptionOnly.length ? ' Açıklamalarda geçen kitaplar aşağıda.' : ''}
              </EmptyState>
            )}
          </div>

          {c.descriptionOnly.length ? (
            <section className="mt-10 border-t border-line pt-4">
              <button type="button" aria-expanded={descOpen} onClick={() => setDescOpen((o) => !o)} className="flex min-h-11 w-full items-center gap-2 text-left">
                <span className="t-title flex-1 text-ink-2">
                  Açıklamasında geçenler <span className="tabular text-muted">({formatNumber(c.descriptionOnly.length)})</span>
                </span>
                <ChevronDown className={cn('h-5 w-5 text-muted transition-transform', descOpen && 'rotate-180')} aria-hidden />
              </button>
              {descOpen ? (
                <ul className="mt-2">
                  {c.descriptionOnly.slice(0, 200).map((b) => (
                    <li key={b.id} className="border-b border-line">
                      <BookRow book={b} shelfCode={c.shelves.get(b.location)?.code} selecting={false} selected={false} onToggle={onToggle} onLongPress={onLongPress} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}
        </div>
      </div>

      {owner ? (
        <SelectionBar
          ids={[...selected]}
          allCount={c.books.length}
          onClear={() => setSelected(new Set())}
          onSelectAll={() => setSelected(new Set(c.books.map((b) => b.id)))}
        />
      ) : null}

      {!desktop ? (
        <ResponsiveDialog
          open={filtersOpen}
          onOpenChange={setFiltersOpen}
          title="Filtrele"
          tall
          footer={
            <>
              {nFilters ? (
                <Button variant="ghost" onClick={clearFilters} className="!flex-none">
                  Temizle
                </Button>
              ) : null}
              <Button onClick={() => setFiltersOpen(false)}>{formatNumber(c.books.length)} kitabı göster</Button>
            </>
          }
        >
          {filterPanel}
        </ResponsiveDialog>
      ) : null}
    </div>
    </>
  );
}

