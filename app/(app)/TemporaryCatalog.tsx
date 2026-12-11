'use client';
// GEÇİCİ (Faz 1): gerçek veriyi doğrulamak için sade katalog. Faz 2'de uygulama kabuğu ve rotalar,
// Faz 4'te asıl arama motoru (lib/search) gelince bu dosya silinir. Görsel kalite bu fazın konusu değil.
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { LogOut } from 'lucide-react';
import { Cover } from '@/components/book/Cover';
import { useBooks, useSyncStatus, type SyncStatus } from '@/lib/books/store';
import type { Book } from '@/lib/books/schema';
import { signOut } from '@/lib/auth/session';
import { DATA_SOURCE } from '@/lib/firebase/config';

const PAGE = 60;
const nf = new Intl.NumberFormat('tr-TR');

/** Basit Türkçe katlama. Asıl normalizer Faz 4'te (SEARCH.md); bu sadece geçici doğrulama içindir. */
function fold(s: string): string {
  return s
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i')
    .replace(/['’`]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function statusText(s: SyncStatus, count: number): string {
  if (s.phase === 'error') return `Veri okunamadı: ${s.error ?? 'bilinmeyen hata'}`;
  if (s.phase !== 'ready') return 'Kitaplar yükleniyor…';
  const n = `${nf.format(count)} kitap`;
  if (s.hasPendingWrites) return `${n} · değişiklikler gönderiliyor`;
  if (s.fromCache) return `${n} · çevrimdışı kopya`;
  return `${n} · güncel`;
}

export function TemporaryCatalog() {
  const books = useBooks();
  const status = useSyncStatus();
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  const [limit, setLimit] = useState(PAGE);
  const [leaving, setLeaving] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const haystack = useMemo(
    () => new Map(books.map((b) => [b.id, fold(`${b.title} ${b.author} ${b.publisher} ${b.year ?? ''}`)])),
    [books],
  );
  const results: Book[] = useMemo(() => {
    const terms = fold(deferred).split(' ').filter(Boolean);
    if (!terms.length) return books;
    return books.filter((b) => {
      const h = haystack.get(b.id) ?? '';
      return terms.every((t) => h.includes(t));
    });
  }, [books, haystack, deferred]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setLimit((l) => l + PAGE);
    }, { rootMargin: '800px' });
    io.observe(el);
    return () => io.disconnect();
  }, [results.length]);

  const visible = results.slice(0, limit);

  return (
    <div className="min-h-dvh bg-[#140D08] text-[#EFE3CF]">
      {process.env.NODE_ENV !== 'production' && DATA_SOURCE !== 'live' ? (
        <p className="bg-[#5A3A10] px-4 py-2 text-center font-serif text-sm text-[#FBEFD3]">
          Geliştirme modu: {DATA_SOURCE === 'fixture' ? 'örnek veri (gerçek koleksiyon değil)' : 'Firebase emülatörü'}
        </p>
      ) : null}

      <header className="sticky top-0 z-10 border-b border-[#8A6B2E]/50 bg-[#140D08]/95 px-4 py-3 backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-serif text-xl font-semibold text-[#F3E7CF]" style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}>
              İstanbul Kitaplığı
            </h1>
            <p className="font-serif text-xs text-[#C9B79C]" role="status" aria-live="polite">
              {statusText(status, books.length)}
            </p>
          </div>
          <button
            type="button"
            disabled={leaving}
            onClick={async () => {
              setLeaving(true);
              await signOut();
            }}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#8A6B2E] px-4 font-serif text-sm text-[#E8D9BC] hover:bg-[#2A1A10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B84A] disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            Çıkış
          </button>
          <div className="w-full">
            <label htmlFor="gecici-arama" className="sr-only">
              Kitap ara
            </label>
            <input
              id="gecici-arama"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE);
              }}
              placeholder="Ad, yazar, yayınevi veya yıl"
              autoComplete="off"
              className="h-11 w-full rounded-lg border border-[#8A6B2E] bg-[#1E140D] px-4 text-base text-[#F3E7CF] outline-none placeholder:text-[#9C8A72] focus-visible:border-[#E0B84A] focus-visible:ring-2 focus-visible:ring-[#E0B84A]/50"
            />
            {deferred.trim() && status.phase === 'ready' ? (
              <p className="mt-1 font-serif text-xs text-[#C9B79C]">{nf.format(results.length)} sonuç</p>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8">
        {status.phase === 'ready' && results.length === 0 ? (
          <p className="py-16 text-center font-serif text-[#C9B79C]">
            {books.length === 0 ? 'Kitaplıkta henüz kayıt yok.' : 'Bu aramayla eşleşen kitap yok.'}
          </p>
        ) : null}

        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {visible.map((b, i) => (
            <li key={b.id} className="min-w-0">
              <article>
                <Cover book={b} priority={i < 6} />
                <h2 className="mt-2 line-clamp-2 font-serif text-sm font-semibold leading-snug text-[#F3E7CF]">{b.title}</h2>
                <p className="mt-0.5 line-clamp-1 font-serif text-xs text-[#C9B79C]">
                  {[b.author, b.year ?? null].filter(Boolean).join(' · ')}
                </p>
                {b.coverStatus === 'missing' ? (
                  <p className="mt-0.5 font-serif text-[11px] text-[#D9A58C]">Kapak eksik</p>
                ) : null}
              </article>
            </li>
          ))}
        </ul>
        <div ref={sentinel} aria-hidden className="h-px" />
        {visible.length < results.length ? (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setLimit((l) => l + PAGE)}
              className="h-11 rounded-lg border border-[#8A6B2E] px-5 font-serif text-sm text-[#E8D9BC] hover:bg-[#2A1A10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B84A]"
            >
              Daha fazla göster ({nf.format(results.length - visible.length)} kaldı)
            </button>
          </div>
        ) : null}
      </main>
    </div>
  );
}
