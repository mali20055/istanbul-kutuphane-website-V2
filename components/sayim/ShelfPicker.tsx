'use client';
// Raf seçimi: ISBN ve raf girişinin “Hangi raf?” adımı (K-58) ve fotoğrafla sayımın girişi (K-46). Raflar tek
// listede (tek salon, K-58); rafın etiketindeki karekod da okutulabilir. Hiç raf yoksa 3D plana (“Raf ekle”) gider:
// raflar orada, plandan oluşturulur.
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Barcode, Camera, Clock, FlaskConical, Plus, Printer, QrCode, ScanBarcode, Search, X } from 'lucide-react';
import { useBooks, useHalls, useShelves, useShelvesMap, useSyncStatus } from '@/lib/books/store';
import type { Shelf } from '@/lib/shelves/schema';
import { flatShelves } from '@/lib/shelves/single';
import { formatNumber } from '@/lib/format/number';
import { shelfFromQr } from '@/lib/sayim/scanner';
import { shelvesWithPhotos } from '@/lib/sayim/photo-session';
import { useScanner } from './useScanner';
import { CameraControls } from '@/components/camera/CameraControls';
import { Button, ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import { cn } from '@/lib/utils';

/** Son seçilen raf (bu cihazda): “Kaldığın yerden”. */
export const LAST_SHELF_KEY = 'sayim:sonRaf';

export function rememberShelf(id: string) {
  try {
    localStorage.setItem(LAST_SHELF_KEY, id);
  } catch {
    // önemli değil
  }
}

function QrScan({ onShelf, onClose }: { onShelf: (id: string) => void; onClose: () => void }) {
  const shelves = useShelvesMap();
  const [msg, setMsg] = useState<string | null>(null);
  const { videoRef, state, camera } = useScanner({
    active: true,
    paused: false,
    onCode: (c) => {
      const id = shelfFromQr(c.value);
      if (id && shelves.has(id)) onShelf(id);
      else setMsg(id ? 'Bu etiketin rafı bulunamadı.' : 'Bu bir raf etiketi değil. Rafın kenarındaki karekodu okut.');
    },
  });
  return (
    <div className="relative overflow-hidden rounded-l border border-line bg-[#0b0805]">
      <video ref={videoRef} muted playsInline autoPlay className="aspect-[4/3] w-full object-cover" aria-label="Kamera görüntüsü" />
      <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
        <div className="h-[46%] w-[46%] rounded-m border-2 border-gold-bright/90" />
      </div>
      {state.phase === 'on' && <CameraControls camera={camera} videoRef={videoRef} />}
      <p className="absolute inset-x-0 bottom-0 bg-black/60 px-4 py-2 text-center t-ui-s text-[#f3e9d6]" aria-live="polite">
        {state.phase === 'error' ? 'Kamera açılamadı. Rafı listeden seç.' : (msg ?? 'Raf etiketindeki karekodu çerçeveye getir.')}
      </p>
      <button type="button" onClick={onClose} aria-label="Kapat" className="absolute top-2 right-2 grid h-11 w-11 place-items-center rounded-full bg-black/55 text-[#f3e9d6]">
        <X className="h-5 w-5" aria-hidden />
      </button>
    </div>
  );
}

const TEXT = {
  isbn: {
    title: 'ISBN ve raf girişi',
    lede: 'Hangi raftasın? Rafı seç ya da kenarındaki karekodu okut. Sonra kitapları soldan sağa okut: ISBN, raf ve sıra birlikte yazılır.',
  },
  photo: {
    title: 'Fotoğrafla sayım',
    lede: 'Barkodu olmayan ya da kaydında ISBN eksik kitaplar için: rafı seç, kitapların künye sayfasını sırayla çek. Yapay zekâ okur, katalogla eşleştirir; sen onaylayınca raf, sıra ve ISBN yazılır.',
  },
} as const;

/**
 * `mode`: `isbn` ISBN ve raf girişinin raf adımı, `photo` fotoğrafla sayımın girişi (aynı liste, farklı açıklama
 * ve bağlantılar).
 */
export function ShelfPicker({ mode, onPick }: { mode: 'isbn' | 'photo'; onPick: (id: string) => void }) {
  const halls = useHalls();
  const shelfList = useShelves();
  const books = useBooks();
  const status = useSyncStatus();
  const photo = mode === 'photo';
  const [qr, setQr] = useState(false);
  const [q, setQ] = useState('');
  const [last] = useState(() => {
    try {
      return localStorage.getItem(LAST_SHELF_KEY);
    } catch {
      return null;
    }
  });
  // Bitmemiş fotoğraf oturumları (bu cihazda): rafın yanında "N fotoğraf" diye görünür
  const [photos, setPhotos] = useState<Map<string, number>>(() => new Map());
  useEffect(() => {
    if (!photo) return;
    let alive = true;
    void shelvesWithPhotos().then((m) => alive && setPhotos(m));
    return () => {
      alive = false;
    };
  }, [photo]);

  const shelves = useMemo(() => flatShelves(halls, shelfList), [halls, shelfList]);
  const perShelf = useMemo(() => {
    const m = new Map<string, number>();
    for (const b of books) if (b.location) m.set(b.location, (m.get(b.location) ?? 0) + 1);
    return m;
  }, [books]);
  const placed = useMemo(() => books.filter((b) => !!b.location && shelfList.some((s) => s.id === b.location)).length, [books, shelfList]);
  const pendingTotal = shelves.reduce((n, s) => n + s.pending.length, 0);
  const lastShelf = shelves.find((s) => s.id === last);
  const pct = books.length ? Math.round((placed / books.length) * 100) : 0;
  // Çok raf varsa kodla süz: "a1" → A1-1, A1-2 …
  const needle = q.replace(/\s+/g, '').toLocaleUpperCase('tr-TR');
  const shown = needle ? shelves.filter((s) => s.code.replace(/\s+/g, '').toLocaleUpperCase('tr-TR').startsWith(needle)) : shelves;
  const t = TEXT[mode];
  const back = photo ? undefined : { href: '/panel/isbn', label: 'Raf bilgisi var mı?' };

  if (status.phase === 'ready' && shelves.length === 0) {
    return (
      <>
        <PageHead id={photo ? 'sayim' : 'isbn-giris'} title={t.title} word={WORDS.sayim} plate={photo ? 'fatih' : 'kasimpasa'} inner="max-w-xl px-4" back={back} />
        <div className="mx-auto max-w-xl px-4 pb-10">
          <EmptyState
            title="Sistemde henüz raf yok"
            glyph={photo ? <Camera className="h-12 w-12" aria-hidden /> : <ScanBarcode className="h-12 w-12" aria-hidden />}
            action={
              <>
                <ButtonLink href="/panel/plan" icon={<Plus className="h-4 w-4" aria-hidden />}>
                  Raf ekle
                </ButtonLink>
                <ButtonLink href="/panel/isbn?raf=yok" variant="secondary" icon={<Barcode className="h-4 w-4" aria-hidden />}>
                  Rafsız devam et
                </ButtonLink>
                {photo && (
                  <ButtonLink href="/panel/sayim/fotograf/demo" variant="secondary" icon={<FlaskConical className="h-4 w-4" aria-hidden />}>
                    Önce evdeki kitaplarla dene
                  </ButtonLink>
                )}
              </>
            }
          >
            Raflar 3D kütüphane planında oluşturulur: dolapları yerleştir, gözlerini böl, sonra “rafları plandan oluştur” de ve buraya dön.
            Raflar belli değilken kitapların ISBN’lerini rafsız da girebilirsin.
            {photo && ' Raf gerekmeyen bir deneme de yapabilirsin: evdeki kitaplarınla, kütüphaneye hiçbir şey yazmadan.'}
          </EmptyState>
        </div>
      </>
    );
  }

  const tile = (s: Shelf) => {
    const n = perShelf.get(s.id) ?? 0;
    const ph = photos.get(s.id) ?? 0;
    return (
      <li key={s.id}>
        <button
          type="button"
          onClick={() => onPick(s.id)}
          className={cn(
            'flex min-h-[68px] w-full flex-col justify-center rounded-m border bg-raised/70 px-3 py-2 text-left transition-colors hover:border-gold/70 active:bg-gold/10',
            s.id === last ? 'border-gold/60' : 'border-line',
          )}
        >
          <span className="font-display text-[22px] leading-none text-ink lining-nums tabular-nums">{s.code}</span>
          <span className="mt-1 truncate t-ui-s text-ink-2">
            {n ? `${formatNumber(n)} kitap` : 'boş'}
            {s.pending.length > 0 && <span className="text-gold"> · {formatNumber(s.pending.length)} bekliyor</span>}
            {ph > 0 && <span className="text-gold"> · {formatNumber(ph)} fotoğraf</span>}
          </span>
          {s.label ? <span className="truncate t-ui-s text-muted">{s.label}</span> : null}
        </button>
      </li>
    );
  };

  return (
    <>
      <PageHead id={photo ? 'sayim' : 'isbn-giris'} title={t.title} word={WORDS.sayim} plate={photo ? 'fatih' : 'kasimpasa'} inner="max-w-3xl px-4" lede={t.lede} back={back} />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pb-10">
        <div className="rounded-l border border-line bg-raised p-4">
          <div className="flex items-baseline justify-between t-ui-s text-ink-2">
            <span>
              Rafı belli kitap: <strong className="text-ink tabular-nums">{formatNumber(placed)}</strong> / {formatNumber(books.length)}
            </span>
            <span className="tabular-nums">%{pct}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-card" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Rafı belli kitaplar">
            <div className="h-full rounded-full bg-gold transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {qr ? (
          <QrScan
            onShelf={(id) => {
              setQr(false);
              onPick(id);
            }}
            onClose={() => setQr(false)}
          />
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {lastShelf && (
              <Button size="l" onClick={() => onPick(lastShelf.id)} icon={<ScanBarcode className="h-5 w-5" aria-hidden />}>
                Kaldığın yerden: {lastShelf.code}
              </Button>
            )}
            <Button size="l" variant={lastShelf ? 'secondary' : 'primary'} onClick={() => setQr(true)} icon={<QrCode className="h-5 w-5" aria-hidden />}>
              Raf etiketini okut
            </Button>
          </div>
        )}

        <section aria-labelledby="raf-listesi">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
            <h2 id="raf-listesi" className="t-eyebrow text-muted">
              Raflar · {formatNumber(shelves.length)}
            </h2>
            {shelves.length > 12 ? (
              <label className="relative w-full sm:w-64">
                <span className="sr-only">Raf kodu ara</span>
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Raf kodu: A1, A1-6…"
                  autoCapitalize="characters"
                  autoComplete="off"
                  className="h-11 w-full rounded-m border border-input bg-card pr-3 pl-9 font-sans text-[16px] font-bold uppercase tabular-nums text-ink outline-none placeholder:font-normal placeholder:normal-case placeholder:text-muted focus:border-gold"
                />
              </label>
            ) : null}
          </div>
          {shown.length ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2">{shown.map(tile)}</ul>
          ) : (
            <p className="py-4 text-center t-ui text-ink-2">“{q}” ile başlayan raf yok.</p>
          )}
        </section>

        <div className="flex flex-wrap gap-2">
          {photo ? (
            <>
              <ButtonLink href="/panel/sayim/fotograf/demo" variant="secondary" size="s" icon={<FlaskConical className="h-4 w-4" aria-hidden />}>
                Önce evdeki kitaplarla dene
              </ButtonLink>
              <ButtonLink href="/panel/isbn?raf=sec" variant="ghost" size="s" icon={<ScanBarcode className="h-4 w-4" aria-hidden />}>
                Barkodla say
              </ButtonLink>
            </>
          ) : (
            <ButtonLink href="/panel/sayim/fotograf" variant="ghost" size="s" icon={<Camera className="h-4 w-4" aria-hidden />}>
              Fotoğrafla say (barkodsuz kitaplar)
            </ButtonLink>
          )}
          <ButtonLink href="/panel/isbn?raf=yok" variant="ghost" size="s" icon={<Barcode className="h-4 w-4" aria-hidden />}>
            Rafsız ISBN gir
          </ButtonLink>
          {pendingTotal > 0 && (
            <ButtonLink href="/panel/sayim/bekleyenler" variant="ghost" size="s" icon={<Clock className="h-4 w-4" aria-hidden />}>
              Eşleşme bekleyenler ({formatNumber(pendingTotal)})
            </ButtonLink>
          )}
          <ButtonLink href="/panel/sayim/etiketler" variant="ghost" size="s" icon={<Printer className="h-4 w-4" aria-hidden />}>
            Raf etiketlerini yazdır
          </ButtonLink>
          <ButtonLink href="/panel/plan" variant="ghost" size="s" icon={<Plus className="h-4 w-4" aria-hidden />}>
            Raf ekle
          </ButtonLink>
        </div>
        <p className="px-1 t-ui-s text-muted">
          Hiç okutulmayan kitaplar sonunda katalogda “Raf atanmamış” süzgecinde kalır: kayıp, ödünç ya da yanlış yerdeki kitapların listesi.{' '}
          <Link href="/katalog" className="text-gold underline-offset-2 hover:underline">
            Kataloğa git
          </Link>
        </p>
      </div>
    </>
  );
}
