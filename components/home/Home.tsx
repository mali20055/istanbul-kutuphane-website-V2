'use client';
// Giriş & Rehber (PRODUCT.md §5.2): kitaplığın kapısı. Tüm sayılar canlı veriden.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { ArrowRight, Feather, ImageOff, Plus, Search, Shuffle } from 'lucide-react';
import { useBooks, useHalls, useShelves, useSyncStatus } from '@/lib/books/store';
import type { Book } from '@/lib/books/schema';
import { formatNumber } from '@/lib/format/number';
import { catalogHref } from '@/lib/catalog/url-state';
import { Cover } from '@/components/book/Cover';
import { AuthorText, TitleText, useDisplay } from '@/components/book/Text';
import { ButtonLink } from '@/components/ui/Button';
import { VarakLine } from '@/components/ornament/VarakLine';
import { Skyline } from '@/components/ornament/Skyline';
import { InstallCard } from '@/components/pwa/InstallCard';

function Stat({ value, label, href }: { value: number | null; label: string; href?: string }) {
  const inner = (
    <>
      <span className="block font-display text-[34px] font-bold leading-none tabular text-ink md:text-[40px]">{value == null ? '—' : formatNumber(value)}</span>
      <span className="mt-1.5 block t-ui-s text-ink-2">{label}</span>
    </>
  );
  return href ? (
    <Link href={href} className="block rounded-m py-1 hover:text-gold">
      {inner}
    </Link>
  ) : (
    <div className="py-1">{inner}</div>
  );
}

function Strip({ title, books, more }: { title: string; books: Book[]; more?: { href: string; label: string } }) {
  if (!books.length) return null;
  return (
    <section className="mt-10">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="t-display-m text-ink">{title}</h2>
        {more ? (
          <Link href={more.href} className="inline-flex min-h-11 items-center gap-1 t-ui-s font-bold text-gold">
            {more.label} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        ) : null}
      </div>
      <ul className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 md:-mx-6 md:px-6 xl:mx-0 xl:px-0">
        {books.map((b) => (
          <li key={b.id} className="w-[124px] shrink-0 snap-start md:w-[140px]">
            <Link href={`/kitap/${b.id}`} className="group block">
              <div className="hover-lift rounded-s">
                <Cover book={b} className="shadow-book cover-spine" />
              </div>
              <p className="mt-2 line-clamp-2 t-card text-[14px] text-ink">
                <TitleText title={b.title} />
              </p>
              <p className="truncate t-ui-s text-ink-2">
                <AuthorText author={b.author} />
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Home() {
  const books = useBooks();
  const halls = useHalls();
  const shelves = useShelves();
  const status = useSyncStatus();
  const router = useRouter();
  const d = useDisplay();
  const ready = status.phase === 'ready' || books.length > 0;
  // (app) sayfaları yalnızca istemcide çizilir (AuthGate), rastgelelik hidrasyon sorunu yaratmaz.
  const [seed, setSeed] = useState<number | null>(() => Math.random());

  const stats = useMemo(() => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const shelfIds = new Set(shelves.map((s) => s.id));
    return {
      total: books.length,
      thisMonth: books.filter((b) => b.createdAt != null && b.createdAt >= monthStart).length,
      missing: books.filter((b) => b.coverStatus === 'missing').length,
      noShelf: books.filter((b) => !shelfIds.has(b.location)).length,
      recent: books
        .filter((b) => b.createdAt != null)
        .sort((a, b) => b.createdAt! - a.createdAt!)
        .slice(0, 14),
    };
  }, [books, shelves]);

  const random = useMemo(() => {
    if (seed == null || !books.length) return null;
    const withCover = books.filter((b) => b.coverStatus === 'ok');
    const pool = withCover.length ? withCover : books;
    return pool[Math.floor(seed * pool.length)];
  }, [books, seed]);

  const shelfCount = (hallId: string) => shelves.filter((s) => s.hallId === hallId).length;

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-5 md:px-6 lg:pt-10 xl:px-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
        <div>
          <p className="t-eyebrow text-gold">Dersaadet kitaplığı</p>
          <h1 className="mt-2 t-display-l text-ink">Bu kitap bende var mı?</h1>
          <form
            role="search"
            className="mt-5"
            onSubmit={(e) => {
              e.preventDefault();
              const q = new FormData(e.currentTarget).get('q');
              router.push(catalogHref({ q: typeof q === 'string' ? q : '' }));
            }}
          >
            <label className="flex h-14 items-center rounded-m border border-input bg-card transition-[border-color,box-shadow] focus-within:border-gold focus-within:glow-gold">
              <Search className="ml-4 h-5 w-5 shrink-0 text-muted" aria-hidden />
              <span className="sr-only">Kitaplıkta ara</span>
              <input
                name="q"
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                placeholder="Ad, yazar ya da yayınevi yaz"
                onChange={(e) => {
                  if (e.target.value.trim()) router.push(`/katalog?q=${encodeURIComponent(e.target.value)}&ara=1`);
                }}
                className="h-full min-w-0 flex-1 bg-transparent px-3 text-[17px] text-ink outline-none placeholder:text-muted"
              />
            </label>
          </form>
          <div className="mt-4 flex flex-wrap gap-3">
            <ButtonLink href="/ekle" icon={<Plus className="h-4.5 w-4.5" aria-hidden />}>
              Kitap Ekle
            </ButtonLink>
            <ButtonLink href="/katip" variant="secondary" icon={<Feather className="h-4.5 w-4.5" aria-hidden />}>
              Kâtibe sor
            </ButtonLink>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4 border-y border-line py-4">
            <Stat value={ready ? stats.total : null} label="kitap" href="/katalog" />
            <Stat value={ready ? stats.thisMonth : null} label="bu ay eklenen" href={stats.thisMonth ? catalogHref({ akilli: 'son-30' }) : undefined} />
            <Stat value={ready ? stats.missing : null} label="kapağı eksik" href={stats.missing ? catalogHref({ akilli: 'kapak-eksik' }) : undefined} />
          </div>
        </div>

        <aside aria-label="Raftan bir kitap" className="rounded-l border border-line bg-raised p-5">
          <div className="flex items-center justify-between">
            <h2 className="t-eyebrow text-gold">Raftan bir kitap</h2>
            <button type="button" onClick={() => setSeed(Math.random())} aria-label="Başka bir kitap" className="grid h-11 w-11 place-items-center rounded-m text-ink-2 hover:bg-card hover:text-ink">
              <Shuffle className="h-5 w-5" aria-hidden />
            </button>
          </div>
          {random ? (
            <Link href={`/kitap/${random.id}`} className="mt-2 flex gap-4">
              <div className="w-28 shrink-0 md:w-32">
                <Cover book={random} className="shadow-book cover-spine" priority />
              </div>
              <div className="min-w-0 self-center">
                <p className="font-display text-[24px] font-semibold leading-tight text-ink">
                  <TitleText title={random.title} />
                </p>
                <p className="mt-1.5 text-[15px] text-ink-2">
                  <AuthorText author={random.author} />
                </p>
                <p className="mt-0.5 t-ui-s text-muted">
                  {random.publisher ? d.name(random.publisher) : ''}
                  {random.year ? ` · ${random.year}` : ''}
                </p>
              </div>
            </Link>
          ) : (
            <div className="mt-2 flex gap-4" aria-hidden>
              <div className="skeleton aspect-[2/3] w-28 rounded-s md:w-32" />
              <div className="flex-1 space-y-2 self-center">
                <div className="skeleton h-6 w-4/5 rounded-xs" />
                <div className="skeleton h-4 w-1/2 rounded-xs" />
              </div>
            </div>
          )}
          <Skyline className="mt-5 h-8 w-full text-gold/35" />
        </aside>
      </div>

      <Strip title="Son eklenenler" books={stats.recent} more={{ href: `${catalogHref({})}?sira=eklenme`, label: 'Tümü' }} />

      <div className="mt-10 grid gap-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section>
          <h2 className="t-display-m text-ink">Salonlar</h2>
          {halls.length ? (
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {halls.map((h) => (
                <li key={h.id}>
                  <Link href={`/mekan#salon-${h.id}`} className="flex min-h-16 items-center gap-3 rounded-m border border-line bg-raised px-4 py-3 hover:border-gold/60">
                    <span className="h-8 w-1.5 shrink-0 rounded-full" style={{ background: h.color ?? 'var(--gold)' }} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-serif text-[17px] font-medium text-ink">{h.name}</span>
                      <span className="block t-ui-s text-muted">
                        {h.floor ? `${h.floor} · ` : ''}
                        {formatNumber(shelfCount(h.id))} raf
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Link href="/mekan" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-bold text-gold">
              Salon ve rafları tanımla <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </section>

        {ready && (stats.missing || stats.noShelf) ? (
          <section aria-label="Bakım" className="rounded-l border border-line bg-raised p-5">
            <h2 className="t-eyebrow text-gold">Bakım</h2>
            <ul className="mt-2 divide-y divide-line">
              {stats.missing ? (
                <li>
                  <Link href={catalogHref({ akilli: 'kapak-eksik' })} className="flex min-h-12 items-center gap-3 py-2 text-[15px] text-ink hover:text-gold">
                    <ImageOff className="h-5 w-5 shrink-0 text-amber" aria-hidden />
                    <span className="flex-1">
                      <strong className="tabular">{formatNumber(stats.missing)}</strong> kitabın kapağı eksik
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted" aria-hidden />
                  </Link>
                </li>
              ) : null}
              {stats.noShelf && shelves.length ? (
                <li>
                  <Link href={catalogHref({ akilli: 'raf-yok' })} className="flex min-h-12 items-center gap-3 py-2 text-[15px] text-ink hover:text-gold">
                    <span className="grid h-5 w-5 shrink-0 place-items-center font-sans text-xs font-bold text-amber">R</span>
                    <span className="flex-1">
                      <strong className="tabular">{formatNumber(stats.noShelf)}</strong> kitap rafa atanmamış
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted" aria-hidden />
                  </Link>
                </li>
              ) : null}
            </ul>
          </section>
        ) : null}
      </div>
      <div className="mt-10 max-w-xl">
        <InstallCard />
      </div>
      <VarakLine withSeal className="mx-auto mt-14 max-w-xs" />
    </div>
  );
}
