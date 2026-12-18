'use client';
// Raf sayımı girişi: raf seç (ya da raf etiketini okut) → oturum. Raf URL'de (?raf=) durur: yenileyince kaybolmaz.
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Barcode, Camera, Clock, FlaskConical, Printer, QrCode, ScanBarcode, X } from 'lucide-react';
import { useBooks, useHalls, useShelves, useShelvesMap, useSyncStatus } from '@/lib/books/store';
import type { Shelf } from '@/lib/shelves/schema';
import { formatNumber } from '@/lib/format/number';
import { shelfFromQr } from '@/lib/sayim/scanner';
import { shelvesWithPhotos } from '@/lib/sayim/photo-session';
import { useScanner } from './useScanner';
import { CameraControls } from '@/components/camera/CameraControls';
import { ScanSession } from './ScanSession';
import { Button, ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHead, WORDS } from '@/components/shell/PageHead';

const LAST_KEY = 'sayim:sonRaf';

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

/** Raf seçimi. `photo`: fotoğrafla sayımın girişi (aynı liste, farklı yönlendirme ve açıklama). */
export function Picker({ onPick, photo = false }: { onPick: (id: string) => void; photo?: boolean }) {
  const halls = useHalls();
  const shelves = useShelves();
  const books = useBooks();
  const status = useSyncStatus();
  const [qr, setQr] = useState(false);
  const [last] = useState(() => (typeof window === 'undefined' ? null : localStorage.getItem(LAST_KEY)));
  // Bitmemiş fotoğraf oturumları (bu cihazda): rafın yanında "N fotoğraf" diye görünür
  const [photos, setPhotos] = useState<Map<string, number>>(() => new Map());
  useEffect(() => {
    let alive = true;
    void shelvesWithPhotos().then((m) => alive && setPhotos(m));
    return () => {
      alive = false;
    };
  }, []);

  const stats = useMemo(() => {
    const m = new Map<string, { total: number; counted: number }>();
    let counted = 0;
    for (const b of books) {
      if (b.shelfPos != null) counted++;
      if (!b.location) continue;
      const s = m.get(b.location) ?? { total: 0, counted: 0 };
      s.total++;
      if (b.shelfPos != null) s.counted++;
      m.set(b.location, s);
    }
    return { perShelf: m, counted };
  }, [books]);
  const pendingTotal = shelves.reduce((n, s) => n + s.pending.length, 0);
  const lastShelf = shelves.find((s) => s.id === last);
  const pct = books.length ? Math.round((stats.counted / books.length) * 100) : 0;

  if (status.phase === 'ready' && shelves.length === 0) {
    return (
      <>
      <PageHead
        id="sayim"
        title={photo ? 'Fotoğrafla sayım' : 'Raf sayımı'}
        word={WORDS.sayim}
        plate="fatih"
        inner="max-w-xl px-4"
        lede={photo ? 'Rafı seç, kitapların künye sayfasını sırayla çek. Yapay zekâ okur, katalogla eşleştirir; sen onaylayınca yazılır.' : 'Rafı seç, sonra kitapları soldan sağa okut. Raf ve sıra her kitaba kendiliğinden yazılır.'}
      />
      <div className="mx-auto max-w-xl px-4 pb-10">
        <EmptyState
          title="Önce rafları tanımla"
          glyph={photo ? <Camera className="h-12 w-12" aria-hidden /> : <ScanBarcode className="h-12 w-12" aria-hidden />}
          action={
            <>
              <ButtonLink href="/mekan">Salon ve raf ekle</ButtonLink>
              <ButtonLink href="/panel/isbn" variant="secondary" icon={<Barcode className="h-4 w-4" aria-hidden />}>
                Raf olmadan ISBN gir
              </ButtonLink>
              {photo && (
                <ButtonLink href="/panel/sayim/fotograf/demo" variant="secondary" icon={<FlaskConical className="h-4 w-4" aria-hidden />}>
                  Önce evdeki kitaplarla dene
                </ButtonLink>
              )}
            </>
          }
        >
          Sayım raf raf yapılır. Mekân sayfasında salonları ve rafları kodlarıyla (A-01, A-02…) ekle, sonra buraya dön. Raflar henüz belli
          değilse kitapların ISBN’lerini raf olmadan da girebilirsin.
          {photo && ' Raf gerekmeyen bir deneme de yapabilirsin: evdeki kitaplarınla, kütüphaneye hiçbir şey yazmadan.'}
        </EmptyState>
      </div>
      </>
    );
  }

  const row = (s: Shelf) => {
    const st = stats.perShelf.get(s.id);
    return (
      <li key={s.id}>
        <button
          type="button"
          onClick={() => onPick(s.id)}
          className="flex min-h-14 w-full items-center gap-3 rounded-m px-3 py-2 text-left hover:bg-card active:bg-gold/10"
        >
          <span className="w-20 shrink-0 font-display text-[22px] leading-none text-ink lining-nums tabular-nums">{s.code}</span>
          <span className="min-w-0 flex-1 truncate t-ui-s text-ink-2">
            {st?.counted ? `${formatNumber(st.counted)} sayıldı` : 'Henüz sayılmadı'}
            {s.pending.length > 0 && <span className="text-gold"> · {formatNumber(s.pending.length)} bekliyor</span>}
            {(photos.get(s.id) ?? 0) > 0 && <span className="text-gold"> · {formatNumber(photos.get(s.id)!)} fotoğraf</span>}
            {s.label && <span className="text-muted"> · {s.label}</span>}
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted" aria-hidden />
        </button>
      </li>
    );
  };

  return (
    <>
    <PageHead
      id="sayim"
      title={photo ? 'Fotoğrafla sayım' : 'Raf sayımı'}
      word={WORDS.sayim}
      plate="fatih"
      inner="max-w-xl px-4"
      lede={
        photo
          ? 'Barkodu olmayan ya da kaydında ISBN eksik kitaplar için: rafı seç, kitapların künye sayfasını sırayla çek. Yapay zekâ okur, katalogla eşleştirir; sen onaylayınca raf, sıra ve ISBN yazılır.'
          : 'Hangi raftasın? Rafı seç, sonra kitapları soldan sağa okut. Raf ve sıra her kitaba kendiliğinden yazılır.'
      }
    />
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 pb-10">

      <div className="rounded-l border border-line bg-raised p-4">
        <div className="flex items-baseline justify-between t-ui-s text-ink-2">
          <span>
            Sayılan kitap: <strong className="text-ink tabular-nums">{formatNumber(stats.counted)}</strong> / {formatNumber(books.length)}
          </span>
          <span className="tabular-nums">%{pct}</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-card" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Sayım ilerlemesi">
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
        <div className="grid gap-2">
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

      <div className="flex flex-wrap gap-2">
        {photo ? (
          <>
            <ButtonLink href="/panel/sayim/fotograf/demo" variant="secondary" size="s" icon={<FlaskConical className="h-4 w-4" aria-hidden />}>
              Önce evdeki kitaplarla dene
            </ButtonLink>
            <ButtonLink href="/panel/sayim" variant="ghost" size="s" icon={<ScanBarcode className="h-4 w-4" aria-hidden />}>
              Barkodla say
            </ButtonLink>
          </>
        ) : (
          <ButtonLink href="/panel/sayim/fotograf" variant="ghost" size="s" icon={<Camera className="h-4 w-4" aria-hidden />}>
            Fotoğrafla say (barkodsuz kitaplar)
          </ButtonLink>
        )}
        <ButtonLink href="/panel/isbn" variant="ghost" size="s" icon={<Barcode className="h-4 w-4" aria-hidden />}>
          Raf olmadan ISBN gir
        </ButtonLink>
        <ButtonLink href="/panel/sayim/bekleyenler" variant="ghost" size="s" icon={<Clock className="h-4 w-4" aria-hidden />}>
          Eşleşme bekleyenler{pendingTotal > 0 && ` (${formatNumber(pendingTotal)})`}
        </ButtonLink>
        <ButtonLink href="/panel/sayim/etiketler" variant="ghost" size="s" icon={<Printer className="h-4 w-4" aria-hidden />}>
          Raf etiketlerini yazdır
        </ButtonLink>
      </div>

      {halls.map((h) => {
        const list = shelves.filter((s) => s.hallId === h.id);
        if (!list.length) return null;
        return (
          <section key={h.id} aria-labelledby={`salon-${h.id}`}>
            <h2 id={`salon-${h.id}`} className={cn('mb-1 px-3 t-ui-s tracking-[.14em] text-gold uppercase', halls.length === 1 && 'sr-only')}>
              {h.name}
            </h2>
            <ul className="divide-y divide-line rounded-l border border-line bg-raised/60">{list.map(row)}</ul>
          </section>
        );
      })}
      {(() => {
        const orphans = shelves.filter((s) => !halls.some((h) => h.id === s.hallId));
        return orphans.length ? (
          <section aria-label="Salonsuz raflar">
            <h2 className="mb-1 px-3 t-ui-s tracking-[.14em] text-gold uppercase">Salonsuz</h2>
            <ul className="divide-y divide-line rounded-l border border-line bg-raised/60">{orphans.map(row)}</ul>
          </section>
        ) : null;
      })()}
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

export function Sayim() {
  const params = useSearchParams();
  const router = useRouter();
  const shelves = useShelvesMap();
  const status = useSyncStatus();
  const shelfId = params.get('raf');
  const shelf = shelfId ? shelves.get(shelfId) : undefined;

  const go = (id: string) => {
    try {
      localStorage.setItem(LAST_KEY, id);
    } catch {
      // önemli değil
    }
    router.push(`/panel/sayim?raf=${encodeURIComponent(id)}`);
  };

  if (shelfId && !shelf) {
    if (status.phase !== 'ready' || !shelves.size) return <p className="px-4 py-10 text-center t-ui text-ink-2">Raflar yükleniyor…</p>;
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <EmptyState title="Bu raf bulunamadı" action={<ButtonLink href="/panel/sayim">Raf seç</ButtonLink>}>
          Silinmiş ya da başka bir kitaplığa ait olabilir.
        </EmptyState>
      </div>
    );
  }
  if (shelf) return <ScanSession key={shelf.id} shelf={shelf} onSwitchShelf={go} />;
  return <Picker onPick={go} />;
}
