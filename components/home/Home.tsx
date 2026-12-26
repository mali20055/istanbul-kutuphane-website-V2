'use client';
// Giriş & Rehber (PRODUCT.md §5.2): kitaplığın kapısı. Tüm sayılar canlı veriden.
// Herkese açık (K-26): metinler ziyaretçiye göre; ekleme ve bakım yalnız sahibe görünür.
// İmza an (K-35): adın kökeninden doğan açılış, NameHero. Oturumun ilk ziyaretinde oynar.
import Link from 'next/link';
import { LazyLink } from '@/components/ui/LazyLink';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Feather, ImageOff, Library, Plus, Shuffle } from 'lucide-react';
import { DEFAULT_COLLECTION } from '@/lib/books/collections';
import { useBooks, useShelves, useSyncStatus } from '@/lib/books/store';
import { useIsOwner } from '@/lib/auth/AuthProvider';
import type { Book } from '@/lib/books/schema';
import { formatNumber } from '@/lib/format/number';
import { catalogHref } from '@/lib/catalog/url-state';
import { Book3D } from '@/components/book/Book3D';
import { AuthorText, useDisplay } from '@/components/book/Text';
import { ButtonLink } from '@/components/ui/Button';
import { Odometer } from '@/components/ui/Odometer';
import { InstallCard } from '@/components/pwa/InstallCard';
import { SearchReveal } from './SearchReveal';
import { ShelfStrip } from './ShelfStrip';
import { DecadeChart } from './DecadeChart';
import { NameHero } from './NameHero';
import { DisplayText } from '@/components/ui/DisplayText';

export function Home() {
  const allBooks = useBooks();
  // Ana sayfa İstanbul koleksiyonunu anlatır (K-28); bakım sayıları bütün kitaplıktan.
  const books = useMemo(() => allBooks.filter((b) => b.collection === DEFAULT_COLLECTION), [allBooks]);
  const shelves = useShelves();
  const status = useSyncStatus();
  const router = useRouter();
  const d = useDisplay();
  const owner = useIsOwner();
  const ready = status.phase === 'ready' || books.length > 0;
  // Rastgele kitap yalnız kitaplar gelince çizilir; sunucu çiziminde (H16) kitap yok, uyuşmazlık olmaz.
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


  return (
    <div className="relative">
      {/* ---------- Kapı: adın kökeni (K-35) ---------- */}
      <NameHero
        eyebrow={
          <>
            <span className="h-px w-10 bg-gold/50" aria-hidden />
            <span className="tabular">{ready ? `${formatNumber(stats.total)} cilt` : '…'}</span>
            <span className="h-px w-10 bg-gold/50" aria-hidden />
          </>
        }
      >
        <div className="mt-7 flex flex-wrap justify-center gap-3 md:mt-9">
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
      </NameHero>

      {/* ---------- Arama: aşağı kaydırınca belirir ---------- */}
      <SearchReveal />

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

        {/* ---------- Raftan bir kitap ---------- */}
        <section aria-labelledby="raftan" className="relative mt-14">
          <div className="lamp-pool" style={{ width: 'min(520px, 95%)', left: 'clamp(140px, 16%, 220px)', top: '-6%' }} aria-hidden />
          <div className="relative flex items-end justify-between gap-4">
            <div>
              <p className="t-eyebrow text-gold/90">Rastgele</p>
              <h2 id="raftan" className="mt-1.5 font-display text-[30px] font-semibold leading-none text-ink md:text-[38px]">
                Raftan bir kitap
              </h2>
            </div>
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
            <div key={random.id} className="anim-rise relative mt-5 flex items-center gap-5 md:gap-10">
              <div className="w-[40%] max-w-[230px] shrink-0">
                <Book3D book={random} restY={28} onActivate={() => router.push(`/kitap/${random.id}`)} />
              </div>
              <Link href={`/kitap/${random.id}`} className="group min-w-0">
                <p className="font-display text-[24px] font-semibold leading-tight text-ink group-hover:text-gold-bright md:text-[34px]">
                  <DisplayText text={d.title(random.title)} />
                </p>
                <p className="mt-1.5 text-[16px] text-ink-2 md:text-[18px]">
                  <AuthorText author={random.author} />
                </p>
                <p className="mt-0.5 t-ui-s text-muted">{[random.publisher ? d.name(random.publisher) : '', random.year ?? ''].filter(Boolean).join(' · ')}</p>
              </Link>
            </div>
          ) : (
            <div className="mt-5 flex items-center gap-5" aria-hidden>
              <div className="skeleton aspect-[2/3] w-[40%] max-w-[230px] rounded-s" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-6 w-4/5 rounded-xs" />
                <div className="skeleton h-4 w-1/2 rounded-xs" />
              </div>
            </div>
          )}
        </section>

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
            <SectionHead eyebrow="Basım yılları" title="Yüzyıllar boyunca" more={{ href: '/istatistik', label: 'Bütün istatistikler' }} />
            <DecadeChart books={books} />
          </section>
        ) : null}

        {/* ---------- Belgesel: Şehrin Hikâyesi (/tarih) ---------- */}
        <section aria-labelledby="sehrin-hikayesi" className="mt-16">
          <LazyLink
            href="/tarih"
            className="group relative block overflow-hidden rounded-l border border-line bg-[#0d0a07] focus-visible:outline-offset-4"
          >
            {/* Videonun son karesi: gerçek yükseltiden tarihî yarımada (K-37) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/tarih/video/ucus-1.avif"
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-[1.6s] ease-[var(--ease-silk)] group-hover:scale-[1.03] motion-reduce:transition-none"
            />
            <span className="absolute inset-0 bg-[linear-gradient(90deg,rgb(10_7_5/.92)_0%,rgb(10_7_5/.7)_45%,transparent_85%)]" aria-hidden />
            <span className="relative flex min-h-[220px] flex-col justify-center px-6 py-8 md:min-h-[280px] md:px-10">
              <span className="t-eyebrow text-[#d9ae48]">Belgesel · on yedi bölüm</span>
              <span id="sehrin-hikayesi" className="mt-2 font-display text-[32px] font-semibold leading-none text-[#f3e6cc] md:text-[44px]">
                Şehrin Hikâyesi
              </span>
              <span className="mt-3 max-w-md font-serif text-[17px] leading-relaxed text-[#e4d3b4]">
                Bir mağaradaki çakmaktaşından on beş milyonluk metropole: aynı burun, yirmi yedi yüzyıl, onlarca ad.
              </span>
              <span className="mt-5 inline-flex min-h-11 items-center gap-2 font-sans text-[15px] font-bold text-[#f1d27a]">
                İzle <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </span>
          </LazyLink>
          <LazyLink href="/gez" className="mt-2 flex min-h-14 items-center justify-between gap-4 rounded-l border border-line px-6 py-4 hover:border-gold">
            <span>
              <span className="block font-display text-2xl font-semibold">Serbest gezinme</span>
              <span className="text-muted">Dört dönemde sokakları dolaş, 2026 İstanbul’unu makette incele.</span>
            </span>
            <ArrowRight className="shrink-0 text-gold" aria-hidden />
          </LazyLink>
        </section>

        <div className="mt-16 grid gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          {shelves.length || owner ? (
          <section>
            <SectionHead eyebrow="Mekân" title="Raf planı" />
            {shelves.length ? (
              <Link href="/mekan" className="lamp-hover mt-1 flex min-h-16 items-center gap-3 rounded-m border border-line bg-raised/80 px-4 py-3 hover:border-gold/60">
                <span className="h-8 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-serif text-[17px] font-medium text-ink">Kütüphane</span>
                  <span className="block t-ui-s text-muted">
                    {formatNumber(shelves.length)} raf
                    {ready ? ` · ${formatNumber(allBooks.length - stats.noShelf)} kitap rafında` : ''}
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-muted" aria-hidden />
              </Link>
            ) : (
              <div className="mt-1 flex items-center gap-4 rounded-m border border-dashed border-line-strong px-5 py-4">
                <Library className="h-8 w-8 shrink-0 text-gold/70" strokeWidth={1.2} aria-hidden />
                <p className="flex-1 text-[15px] text-ink-2">Henüz raf tanımlamadın. Raflar 3D kütüphane planında oluşturulur; sonra her kitabın yeri burada görünür.</p>
                <Link href="/panel/plan" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 font-sans text-[15px] font-bold text-gold">
                  Raf ekle <ArrowRight className="h-4 w-4" aria-hidden />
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
