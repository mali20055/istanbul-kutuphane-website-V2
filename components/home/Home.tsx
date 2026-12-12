'use client';
// Giriş & Rehber (PRODUCT.md §5.2): kitaplığın kapısı. Tüm sayılar canlı veriden.
// Herkese açık (K-26): metinler ziyaretçiye göre; ekleme ve bakım yalnız sahibe görünür.
// İmza an (MOTION.md İmza 2): oturumun ilk ziyaretinde başlık mürekkeple belirir, siluet çizilir.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Feather, ImageOff, Library, Plus, Shuffle } from 'lucide-react';
import { DEFAULT_COLLECTION } from '@/lib/books/collections';
import { useBooks, useHalls, useShelves, useSyncStatus } from '@/lib/books/store';
import { useIsOwner } from '@/lib/auth/AuthProvider';
import type { Book } from '@/lib/books/schema';
import { formatNumber } from '@/lib/format/number';
import { catalogHref } from '@/lib/catalog/url-state';
import { useCeremony } from '@/lib/motion';
import { Book3D } from '@/components/book/Book3D';
import { AuthorText, useDisplay } from '@/components/book/Text';
import { ButtonLink } from '@/components/ui/Button';
import { InkText } from '@/components/ui/InkText';
import { Odometer } from '@/components/ui/Odometer';
import { VarakLine } from '@/components/ornament/VarakLine';
import { SkylineGrand } from '@/components/ornament/SkylineGrand';
import { InstallCard } from '@/components/pwa/InstallCard';
import { HeroSearch } from './HeroSearch';
import { ShelfStrip } from './ShelfStrip';
import { DecadeChart } from './DecadeChart';
import { DisplayText } from '@/components/ui/DisplayText';

export function Home() {
  const allBooks = useBooks();
  // Ana sayfa İstanbul koleksiyonunu anlatır (K-28); bakım sayıları bütün kitaplıktan.
  const books = useMemo(() => allBooks.filter((b) => b.collection === DEFAULT_COLLECTION), [allBooks]);
  const halls = useHalls();
  const shelves = useShelves();
  const status = useSyncStatus();
  const router = useRouter();
  const d = useDisplay();
  const ceremony = useCeremony('ana-sayfa');
  const owner = useIsOwner();
  const ready = status.phase === 'ready' || books.length > 0;
  // (app) sayfaları yalnızca istemcide çizilir (AuthGate), rastgelelik hidrasyon sorunu yaratmaz.
  const [seed, setSeed] = useState<number>(() => Math.random());

  const stats = useMemo(() => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const shelfIds = new Set(shelves.map((s) => s.id));
    const authors = new Set<string>();
    const publishers = new Set<string>();
    for (const b of books) {
      for (const a of b.authors) authors.add(a.toLocaleLowerCase('tr-TR'));
      if (b.publisher) publishers.add(b.publisher.toLocaleLowerCase('tr-TR'));
    }
    return {
      total: books.length,
      authors: authors.size,
      publishers: publishers.size,
      thisMonth: books.filter((b) => b.createdAt != null && b.createdAt >= monthStart).length,
      missing: allBooks.filter((b) => b.coverStatus === 'missing').length,
      noShelf: allBooks.filter((b) => !shelfIds.has(b.location)).length,
      recent: books
        .filter((b) => b.createdAt != null)
        .sort((a, b) => b.createdAt! - a.createdAt!)
        .slice(0, 18),
    };
  }, [books, allBooks, shelves]);

  const random = useMemo<Book | null>(() => {
    if (!books.length) return null;
    const withCover = books.filter((b) => b.coverStatus === 'ok');
    const pool = withCover.length ? withCover : books;
    return pool[Math.floor(seed * pool.length)] ?? null;
  }, [books, seed]);

  const shelfCount = (hallId: string) => shelves.filter((s) => s.hallId === hallId).length;

  return (
    <div className="relative">
      {/* ---------- Kapı: başlık, anlık arama, raftan bir kitap ---------- */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 pb-6 pt-7 md:px-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16 lg:pb-2 lg:pt-16 xl:px-10">
          <div className="relative z-[2]">
            <p className="t-eyebrow flex items-center gap-3 text-gold">
              <span>Dersaadet Kitaplığı</span>
              <span className="h-px w-10 bg-gold/50" aria-hidden />
              <span className="tabular text-ink-2">{ready ? `${formatNumber(stats.total)} cilt` : '…'}</span>
            </p>
            <h1 className="mt-4 font-display text-[44px] font-bold leading-[0.98] tracking-[-0.01em] text-ink sm:text-[56px] lg:text-[76px] xl:text-[84px]">
              <InkText text="Aradığın kitap" play={ceremony} />
              <br />
              <span className="italic text-gold-bright">
                <InkText text="burada" play={ceremony} baseDelay={260} />
              </span>{' '}
              <InkText text="mı?" play={ceremony} baseDelay={420} />
            </h1>
            <p className="mt-4 max-w-[34ch] font-serif text-[18px] leading-snug text-ink-2 lg:text-[20px]">
              İstanbul üzerine özel bir kitaplık. Adından, yazarından ya da yayınevinden birkaç harf yeter; yazdıkça raflar cevap verir.
            </p>
            <HeroSearch className="mt-6 lg:mt-8" />
            <div className="mt-4 flex flex-wrap gap-3">
              {owner ? (
                <ButtonLink href="/panel/ekle" icon={<Plus className="h-4.5 w-4.5" aria-hidden />}>
                  Kitap Ekle
                </ButtonLink>
              ) : (
                <ButtonLink href="/katalog" icon={<BookOpen className="h-4.5 w-4.5" aria-hidden />}>
                  Envantere göz at
                </ButtonLink>
              )}
              <ButtonLink href="/katip" variant="secondary" icon={<Feather className="h-4.5 w-4.5" aria-hidden />}>
                Kâtibe sor
              </ButtonLink>
            </div>
          </div>

          <aside aria-label="Raftan bir kitap" className="relative z-[2] mx-auto flex w-full max-w-sm flex-col items-center lg:max-w-none lg:pt-4">
            <div className="lamp-pool" aria-hidden />
            <div className="flex w-full items-center justify-between">
              <h2 className="t-eyebrow text-gold">Raftan bir kitap</h2>
              <button
                type="button"
                onClick={() => setSeed(Math.random())}
                aria-label="Başka bir kitap çek"
                title="Başka bir kitap çek"
                className="grid h-11 w-11 place-items-center rounded-m text-ink-2 hover:bg-card hover:text-gold"
              >
                <Shuffle className="h-5 w-5" aria-hidden />
              </button>
            </div>
            {random ? (
              <div key={random.id} className="anim-rise mt-2 flex w-full flex-row items-center gap-5 lg:flex-col lg:gap-6">
                <div className="w-[44%] shrink-0 lg:w-[58%] lg:max-w-[250px]">
                  <Book3D book={random} restY={28} priority onActivate={() => router.push(`/kitap/${random.id}`)} />
                </div>
                <Link href={`/kitap/${random.id}`} className="group min-w-0 lg:text-center">
                  <p className="font-display text-[23px] font-semibold leading-tight text-ink group-hover:text-gold-bright lg:text-[26px]"><DisplayText text={d.title(random.title)} /></p>
                  <p className="mt-1.5 text-[15px] text-ink-2">
                    <AuthorText author={random.author} />
                  </p>
                  <p className="mt-0.5 t-ui-s text-muted">{[random.publisher ? d.name(random.publisher) : '', random.year ?? ''].filter(Boolean).join(' · ')}</p>
                </Link>
              </div>
            ) : (
              <div className="mt-2 flex w-full items-center gap-5 lg:flex-col" aria-hidden>
                <div className="skeleton aspect-[2/3] w-[44%] rounded-s lg:w-[58%] lg:max-w-[250px]" />
                <div className="flex-1 space-y-2 lg:w-2/3">
                  <div className="skeleton h-6 w-4/5 rounded-xs" />
                  <div className="skeleton h-4 w-1/2 rounded-xs" />
                </div>
              </div>
            )}
          </aside>
        </div>

        <div className="pointer-events-none relative -mt-2 lg:-mt-16">
          <SkylineGrand draw={ceremony} className="mx-auto block h-[92px] w-full max-w-[1440px] text-gold/40 sm:h-[130px] lg:h-[190px]" />
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 md:px-6 xl:px-10">
        {/* ---------- Defter: canlı sayılar ---------- */}
        <dl className="relative grid grid-cols-2 border-y border-line md:grid-cols-4">
          {[
            { v: stats.total, l: 'cilt', href: '/katalog', id: 'cilt' },
            { v: stats.authors, l: 'yazar', href: catalogHref({ sira: 'yazar' }), id: 'yazar' },
            { v: stats.publishers, l: 'yayınevi', href: '/katalog', id: 'yayinevi' },
            { v: stats.thisMonth, l: 'bu ay eklenen', href: stats.thisMonth ? catalogHref({ akilli: 'son-30' }) : undefined, id: 'bu-ay' },
          ].map((s, i) => (
            <div key={s.l} className={`relative py-5 md:py-7 ${i % 2 ? 'pl-5 md:pl-8' : ''} ${i >= 2 ? 'border-t border-line md:border-t-0' : ''} ${i > 0 ? 'md:border-l md:border-line md:pl-8' : ''}`}>
              <dt className="sr-only">{s.l}</dt>
              <dd>
                {s.href ? (
                  <Link href={s.href} className="group block">
                    <StatInner ready={ready} v={s.v} l={s.l} id={s.id} />
                  </Link>
                ) : (
                  <StatInner ready={ready} v={s.v} l={s.l} id={s.id} />
                )}
              </dd>
            </div>
          ))}
        </dl>

        {/* ---------- Son eklenenler: ahşap raf ---------- */}
        {stats.recent.length ? (
          <section className="mt-14">
            <SectionHead eyebrow="Yeni gelenler" title="Son eklenenler" more={{ href: catalogHref({ sira: 'eklenme' }), label: 'Tümü' }} />
            <ShelfStrip books={stats.recent} />
          </section>
        ) : null}

        {/* ---------- Yüzyıllar boyunca ---------- */}
        {ready && books.length ? (
          <section className="mt-16">
            <SectionHead eyebrow="Basım yılları" title="Yüzyıllar boyunca" />
            <DecadeChart books={books} />
          </section>
        ) : null}

        <div className="mt-16 grid gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          {halls.length || owner ? (
          <section>
            <SectionHead eyebrow="Mekân" title={halls.length === 1 ? 'Raf planı' : 'Salonlar'} />
            {halls.length ? (
              <ul className="mt-1 grid gap-3 sm:grid-cols-2">
                {halls.map((h) => (
                  <li key={h.id}>
                    <Link href={`/mekan#salon-${h.id}`} className="lamp-hover flex min-h-16 items-center gap-3 rounded-m border border-line bg-raised/80 px-4 py-3 hover:border-gold/60">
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
              <div className="mt-1 flex items-center gap-4 rounded-m border border-dashed border-line-strong px-5 py-4">
                <Library className="h-8 w-8 shrink-0 text-gold/70" strokeWidth={1.2} aria-hidden />
                <p className="flex-1 text-[15px] text-ink-2">Henüz salon ve raf tanımlamadın. Tanımlayınca her kitabın yeri burada görünür.</p>
                <Link href="/mekan" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 font-sans text-[15px] font-bold text-gold">
                  Tanımla <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            )}
          </section>
          ) : null}

          {owner && ready && (stats.missing || stats.noShelf) ? (
            <section aria-label="Bakım" className="rounded-l border border-line bg-raised/80 p-5">
              <h2 className="t-eyebrow text-gold">Bakım</h2>
              <ul className="mt-2 divide-y divide-line">
                {stats.missing ? (
                  <li>
                    <Link href={catalogHref({ koleksiyon: 'tumu', akilli: 'kapak-eksik' })} className="flex min-h-12 items-center gap-3 py-2 text-[15px] text-ink hover:text-gold">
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
                    <Link href={catalogHref({ koleksiyon: 'tumu', akilli: 'raf-yok' })} className="flex min-h-12 items-center gap-3 py-2 text-[15px] text-ink hover:text-gold">
                      <Library className="h-5 w-5 shrink-0 text-amber" aria-hidden />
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
        <VarakLine withSeal className="mx-auto mt-16 max-w-xs" />
      </div>
    </div>
  );
}

function StatInner({ ready, v, l, id }: { ready: boolean; v: number; l: string; id: string }) {
  return (
    <>
      <span className="block font-display text-[38px] font-bold leading-none text-ink transition-colors group-hover:text-gold-bright md:text-[52px]">
        {ready ? <Odometer value={v} id={id} /> : '—'}
      </span>
      <span className="mt-2 flex items-center gap-1.5 t-ui-s text-ink-2">
        {l}
        <ArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" aria-hidden />
      </span>
    </>
  );
}

function SectionHead({ eyebrow, title, more }: { eyebrow: string; title: string; more?: { href: string; label: string } }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <p className="t-eyebrow text-gold/90">{eyebrow}</p>
        <h2 className="mt-1.5 font-display text-[30px] font-semibold leading-none text-ink md:text-[38px]">{title}</h2>
      </div>
      {more ? (
        <Link href={more.href} className="group inline-flex min-h-11 items-center gap-1.5 font-sans text-[15px] font-bold text-gold">
          {more.label} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}
