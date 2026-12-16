'use client';
// "Bul" penceresi (Ctrl+K, /, üst çubuktaki arama): her sayfadan, sayfa değiştirmeden "kitaplıkta var mı?".
// Katalogla aynı motor; ilk 8 sonuç önizleme, toplam gerçek. Mobilde tam ekran.
import * as RD from '@radix-ui/react-dialog';
import { useRouter } from 'next/navigation';
import { needLibrary, useIsOwner } from '@/lib/auth/AuthProvider';
import { useMemo, useEffect, useRef, useState } from 'react';
import { BookmarkCheck, BookPlus, CornerDownLeft, Feather, History, ScanBarcode, Search, Shuffle, X } from 'lucide-react';
import { booksStore } from '@/lib/books/store';
import { useQuickSearch } from '@/lib/search/useQuickSearch';
import { FinderResults, resultRowId } from './FinderResults';
import { Semse } from '@/components/ornament/Semse';
import { cn } from '@/lib/utils';
import { useWishes } from '@/lib/wishlist/store';
import { searchWishes } from '@/lib/wishlist/match';

export const OPEN_FINDER_EVENT = 'kitaplik:bul';
const RECENT_KEY = 'kitaplik:son-aramalar';

export function openFinder(q = '') {
  window.dispatchEvent(new CustomEvent(OPEN_FINDER_EVENT, { detail: q }));
}

function readRecent(): string[] {
  try {
    return (JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') as string[]).slice(0, 6);
  } catch {
    return [];
  }
}

export function rememberSearch(q: string) {
  const t = q.trim();
  if (t.length < 2) return;
  try {
    const list = [t, ...readRecent().filter((x) => x.toLocaleLowerCase('tr-TR') !== t.toLocaleLowerCase('tr-TR'))].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    /* özel mod */
  }
}

export function Finder() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const r = useQuickSearch(q, 8);

  useEffect(() => {
    const on = (e: Event) => {
      needLibrary();
      setQ((e as CustomEvent<string>).detail ?? '');
      setActive(0);
      setRecent(readRecent());
      setOpen(true);
    };
    window.addEventListener(OPEN_FINDER_EVENT, on);
    return () => window.removeEventListener(OPEN_FINDER_EVENT, on);
  }, []);

  const rows = r.empty ? 0 : r.total ? r.hits.length + 1 : r.descriptionOnly.length;

  const owner = useIsOwner();
  // Sahip: aranan listesinde de bakılır (pencere açıkken dinlenir)
  const wishes = useWishes(owner && open);
  const wishMatches = useMemo(() => (owner ? searchWishes(wishes, q) : []), [owner, wishes, q]);
  const pick = (href: string) => {
    rememberSearch(q);
    setOpen(false);
    router.push(href);
  };

  const actions = [
    ...(owner ? [{ icon: BookPlus, label: 'Yeni kitap ekle', hint: 'N', href: '/panel/ekle' }] : []),
    { icon: ScanBarcode, label: 'Sahaf modu: barkodla bak', hint: '', href: '/sahaf' },
    { icon: Feather, label: 'Kâtibe bir konu sor', hint: 'G K', href: '/katip' },
    {
      icon: Shuffle,
      label: 'Raftan rastgele bir kitap',
      hint: '',
      href: () => {
        const all = booksStore.all();
        return all.length ? `/kitap/${all[Math.floor(Math.random() * all.length)].id}` : '/katalog';
      },
    },
  ];

  return (
    <RD.Root open={open} onOpenChange={setOpen}>
      <RD.Portal>
        <RD.Overlay className="anim-fade fixed inset-0 z-50 bg-[var(--scrim)] backdrop-blur-[6px]" />
        <RD.Content
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            input.current?.focus();
            input.current?.select();
          }}
          className={cn(
            'finder-pop fixed z-50 flex flex-col overflow-hidden bg-raised outline-none',
            'inset-0 md:inset-auto md:left-1/2 md:top-[11vh] md:max-h-[76vh] md:w-[min(720px,calc(100%-3rem))] md:-translate-x-1/2 md:rounded-l md:border md:border-line-strong md:shadow-lift',
          )}
        >
          <RD.Title className="sr-only">Kitaplıkta bul</RD.Title>
          <RD.Description className="sr-only">Ad, yazar, yayınevi, raf kodu ya da yıl yaz. Oklarla seç, Enter ile aç.</RD.Description>
          <div className="safe-top border-b border-line">
            <div className="flex h-16 items-center gap-2 pl-4 pr-2 md:h-[68px] md:pl-5">
              <Search className="h-5.5 w-5.5 shrink-0 text-gold" aria-hidden />
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActive((a) => (rows ? (a + 1) % rows : 0));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActive((a) => (rows ? (a - 1 + rows) % rows : 0));
                  } else if (e.key === 'Enter') {
                    e.preventDefault();
                    if (!q.trim()) return;
                    if (r.total) {
                      const b = r.hits[active];
                      pick(b ? `/kitap/${b.id}` : `/katalog?q=${encodeURIComponent(q)}`);
                    } else if (r.descriptionOnly[active]) pick(`/kitap/${r.descriptionOnly[active].id}`);
                    else pick(`/katip?soru=${encodeURIComponent(q)}`);
                  }
                }}
                role="combobox"
                aria-expanded={rows > 0}
                aria-controls="bul-liste"
                aria-activedescendant={rows ? resultRowId('bul', active) : undefined}
                aria-autocomplete="list"
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder="Kitaplıkta ara: ad, yazar, yayınevi…"
                className="h-full min-w-0 flex-1 bg-transparent font-serif text-[19px] text-ink outline-none placeholder:text-muted md:text-[21px]"
              />
              <RD.Close className="grid h-11 shrink-0 place-items-center rounded-m px-3 font-sans text-[15px] font-medium text-ink-2 hover:bg-card hover:text-ink md:w-11 md:px-0" aria-label="Kapat">
                <span className="md:hidden">Kapat</span>
                <X className="hidden h-5 w-5 md:block" aria-hidden />
              </RD.Close>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
            {r.empty ? (
              <div className="px-2 py-3 md:px-3">
                {recent.length ? (
                  <section className="px-2 pb-3 md:px-2">
                    <h3 className="t-eyebrow mb-2 flex items-center gap-2 text-muted">
                      <History className="h-3.5 w-3.5" aria-hidden /> Son aramalar
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {recent.map((s) => (
                        <button key={s} type="button" onClick={() => setQ(s)} className="min-h-10 rounded-s border border-line-strong px-3 text-[15px] text-ink-2 hover:border-gold/60 hover:text-ink">
                          {s}
                        </button>
                      ))}
                    </div>
                  </section>
                ) : null}
                <ul className="border-t border-line pt-2">
                  {actions.map((a) => (
                    <li key={a.label}>
                      <button
                        type="button"
                        onClick={() => pick(typeof a.href === 'function' ? a.href() : a.href)}
                        className="flex min-h-12 w-full items-center gap-3 rounded-m px-3 text-left text-[15px] text-ink-2 hover:bg-card hover:text-ink"
                      >
                        <a.icon className="h-5 w-5 text-gold" aria-hidden />
                        <span className="flex-1">{a.label}</span>
                        {a.hint ? <kbd className="hidden rounded-xs border border-line-strong px-1.5 font-sans text-xs text-muted md:inline">{a.hint}</kbd> : null}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 px-3 pb-2 t-ui-s leading-relaxed text-muted">
                  İpucu: <span className="text-ink-2">yazar:koçu</span>, <span className="text-ink-2">raf:A-3</span>, <span className="text-ink-2">1950-1970</span> ya da{' '}
                  <span className="text-ink-2">-kollektif</span> gibi yazabilirsin.
                </p>
              </div>
            ) : (
              <>
                {wishMatches.length > 0 && (
                  <section aria-labelledby="bul-aranan" className="border-b border-line px-4 py-3 md:px-5">
                    <h3 id="bul-aranan" className="t-eyebrow mb-1 flex items-center gap-2 text-gold">
                      <BookmarkCheck className="h-3.5 w-3.5" aria-hidden /> Aranan listende
                    </h3>
                    <ul>
                      {wishMatches.map((w) => (
                        <li key={w.id} className="flex items-center gap-3 py-1">
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-serif text-[16px] text-ink">{w.title}</span>
                            {w.author ? <span className="block truncate t-ui-s text-ink-2">{w.author}</span> : null}
                          </span>
                          <button
                            type="button"
                            onClick={() => pick(`/panel/ekle?${new URLSearchParams(w.isbn ? { aranan: w.id, isbn: w.isbn } : { aranan: w.id })}`)}
                            className="min-h-11 shrink-0 rounded-m border border-gold/60 px-3 font-sans text-[14px] font-bold text-gold hover:bg-gold/10"
                          >
                            Aldım
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                <FinderResults r={r} active={active} onHover={setActive} onPick={pick} prefix="bul" />
              </>
            )}
          </div>

          <div className="hidden items-center gap-4 border-t border-line px-5 py-2.5 t-ui-s text-muted md:flex">
            <span className="flex items-center gap-1.5">
              <kbd className="rounded-xs border border-line-strong px-1 font-sans text-[11px]">↑</kbd>
              <kbd className="rounded-xs border border-line-strong px-1 font-sans text-[11px]">↓</kbd> seç
            </span>
            <span className="flex items-center gap-1.5">
              <CornerDownLeft className="h-3.5 w-3.5" aria-hidden /> aç
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="rounded-xs border border-line-strong px-1 font-sans text-[11px]">Esc</kbd> kapat
            </span>
            <Semse className="ml-auto h-4 w-4 text-gold/60" />
          </div>
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}
