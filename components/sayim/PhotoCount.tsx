'use client';
/* eslint-disable @next/next/no-img-element -- yerel önizleme (object URL), sunucuya gitmez */
// Fotoğrafla raf sayımı: rafı seç → kitapların künye sayfasını sırayla çek → arka planda okunur ve katalogla
// eşleştirilir → kontrol listesinde onayla → tek seferde kaydet (raf, sıra, eksikse ISBN). Hiçbir şey kendiliğinden
// yazılmaz; her kayıt toplu olarak geri alınabilir. Fotoğraflar yalnız bu cihazda durur, "Bitir" ile silinir.
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookPlus,
  Camera,
  Check,
  CircleAlert,
  Flashlight,
  ImagePlus,
  Images,
  Loader2,
  RotateCcw,
  ScanBarcode,
  Search,
  SkipForward,
  Trash2,
  WifiOff,
} from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import { useBooks, useBooksMap, useHalls, useShelvesMap } from '@/lib/books/store';
import type { Shelf } from '@/lib/shelves/schema';
import { formatIsbn } from '@/lib/isbn';
import { formatNumber } from '@/lib/format/number';
import { fullTitle, hasUsefulRead, type KunyeRead } from '@/lib/kunye/read';
import { preparePhoto, prepareCanvas, type Prepared } from '@/lib/kunye/client';
import { capture, openPhotoCamera } from '@/lib/kunye/camera';
import { cameraErrorKind, setTorch, torchSupported, type CameraErrorKind } from '@/lib/sayim/scanner';
import { buildMatchIndex, type MatchNote, type Reason } from '@/lib/sayim/photo-match';
import { countRows, review, toPlace, type Row } from '@/lib/sayim/photo-review';
import { nextPos, placeMany, undoMany } from '@/lib/sayim/mutations';
import { loadLastSave, makeLastSave, storeLastSave, type LastSave, type PhotoItem } from '@/lib/sayim/photo-session';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { usePhotoSession } from './usePhotoSession';
import { MatchSheet, type MatchRequest } from './MatchSheet';
import { Button, ButtonLink, IconButton } from '@/components/ui/Button';
import { ConfirmDialog, ResponsiveDialog } from '@/components/ui/Dialog';
import { Cover } from '@/components/book/Cover';
import { useDisplay } from '@/components/book/Text';
import { cn } from '@/lib/utils';

type Filter = 'hepsi' | 'karar' | 'hazir' | 'kayitli';
type PRow = Row<PhotoItem>;

const NEEDS_DECISION = new Set<PRow['kind']>(['aday', 'yok', 'okunamadi', 'hata']);

const REASON: Record<Reason, string> = { isbn: 'ISBN', ad: 'ad', yazar: 'yazar', yayinevi: 'yayınevi', yil: 'yıl', cilt: 'cilt' };

// ------------------------------------------------------------------ küçük parçalar

/** Blob görüntüsü: adres efektte kurulur ve bırakılır (bellek sızmaz, durum güncellemesi yok). */
function BlobImg({ blob, alt, className }: { blob: Blob; alt: string; className?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    if (ref.current) ref.current.src = u;
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return <img ref={ref} alt={alt} className={className} decoding="async" />;
}

function Thumb({ blob, onOpen, label }: { blob: Blob; onOpen?: () => void; label: string }) {
  const img = <BlobImg blob={blob} alt="" className="h-full w-full object-cover" />;
  const cls = 'block aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-xs border border-line bg-card';
  return onOpen ? (
    <button type="button" onClick={onOpen} aria-label={label} className={cn(cls, 'hover:border-gold focus-visible:border-gold')}>
      {img}
    </button>
  ) : (
    <span className={cls}>{img}</span>
  );
}

function PhotoViewer({ item, onClose }: { item: PhotoItem | null; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<string | null>(null);
  if ((item?.id ?? null) !== seen) {
    setSeen(item?.id ?? null);
    setI(0);
  }
  const shot = item?.shots[i] ?? null;
  return (
    <ResponsiveDialog
      open={!!item}
      onOpenChange={(o) => !o && onClose()}
      title={item ? `${item.pos}. sıradaki fotoğraf` : ''}
      description={item && item.shots.length > 1 ? `${item.shots.length} kare` : undefined}
      width="max-w-2xl"
      tall
    >
      <div className="flex flex-col gap-3">
        {shot && <BlobImg blob={shot} alt="Künye fotoğrafı" className="max-h-[70dvh] w-full rounded-m object-contain" />}
        {item && item.shots.length > 1 && (
          <div className="flex gap-2">
            {item.shots.map((_, k) => (
              <Button key={k} size="s" variant={k === i ? 'secondary' : 'ghost'} onClick={() => setI(k)} aria-pressed={k === i}>
                {k + 1}. kare
              </Button>
            ))}
          </div>
        )}
      </div>
    </ResponsiveDialog>
  );
}

const CAMERA_ERROR: Record<CameraErrorKind, string> = {
  denied: 'Kamera izni verilmedi. Tarayıcı ayarlarından izin ver ya da “Fotoğraf seç” ile telefonun kamerasını kullan.',
  missing: 'Bu cihazda kamera bulunamadı. “Fotoğraf seç” ile dosyadan ekleyebilirsin.',
  insecure: 'Kamera yalnız güvenli bağlantıda (https) açılır.',
  other: 'Kamera açılamadı. Sayfayı yenile ya da “Fotoğraf seç”i kullan.',
};

/** Uygulama içi kamera: tek dokunuşla çek, sayfadan çıkmadan sıradakine geç. */
function PhotoCamera({ onShot, extraLabel, onExtra, extraDisabled, galleryInput }: {
  onShot: (r: { blob: Blob } | { canvas: HTMLCanvasElement }) => void;
  extraLabel: string;
  onExtra: () => void;
  extraDisabled: boolean;
  galleryInput: ReactNode;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [phase, setPhase] = useState<'starting' | 'on' | { error: CameraErrorKind }>('starting');
  const [torch, setTorchState] = useState({ available: false, on: false });
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(0);

  useEffect(() => {
    let stopped = false;
    let lock: WakeLockSentinel | null = null;
    const takeLock = async () => {
      try {
        if (document.visibilityState === 'visible') lock = (await navigator.wakeLock?.request('screen')) ?? null;
      } catch {
        // önemli değil
      }
    };
    const onVisible = () => void (document.visibilityState === 'visible' && takeLock());
    openPhotoCamera()
      .then((s) => {
        if (stopped) return s.getTracks().forEach((t) => t.stop());
        streamRef.current = s;
        const v = videoRef.current;
        if (v) {
          v.srcObject = s;
          void v.play().catch(() => {});
        }
        setTorchState({ available: torchSupported(s), on: false });
        setPhase('on');
        void takeLock();
        document.addEventListener('visibilitychange', onVisible);
      })
      .catch((e: unknown) => !stopped && setPhase({ error: cameraErrorKind(e) }));
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release().catch(() => {});
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  const shoot = async () => {
    const v = videoRef.current;
    if (!v || busy || phase !== 'on') return;
    setBusy(true);
    try {
      const r = await capture(v, streamRef.current);
      setFlash((n) => n + 1);
      navigator.vibrate?.(20);
      onShot(r);
    } catch {
      toast.error('Fotoğraf çekilemedi. Bir daha dene.');
    } finally {
      setBusy(false);
    }
  };

  const error = typeof phase === 'object' ? CAMERA_ERROR[phase.error] : null;
  return (
    <div className="flex flex-col gap-3">
      <div className="relative mx-auto aspect-[3/4] max-h-[56dvh] w-full overflow-hidden rounded-l border border-line bg-[#0b0805] shadow-book">
        <video ref={videoRef} muted playsInline autoPlay className="absolute inset-0 h-full w-full object-cover" aria-label="Kamera görüntüsü" />
        {/* Sayfa çerçevesi: künye sayfası dik durur */}
        <div className="pointer-events-none absolute inset-[7%]" aria-hidden>
          {['left-0 top-0 border-l-2 border-t-2 rounded-tl-m', 'right-0 top-0 border-r-2 border-t-2 rounded-tr-m', 'left-0 bottom-0 border-l-2 border-b-2 rounded-bl-m', 'right-0 bottom-0 border-r-2 border-b-2 rounded-br-m'].map((c) => (
            <span key={c} className={cn('absolute h-7 w-7 border-gold-bright/90', c)} />
          ))}
        </div>
        {flash > 0 && <div key={flash} className="photo-flash pointer-events-none absolute inset-0 bg-white" aria-hidden />}
        {phase !== 'on' && (
          <div className="absolute inset-0 grid place-items-center bg-black/55 p-6 text-center">
            <p className="max-w-[30ch] t-ui text-[#f3e9d6]">{error ?? 'Kamera açılıyor…'}</p>
          </div>
        )}
        {torch.available && (
          <IconButton
            label={torch.on ? 'Feneri kapat' : 'Feneri aç'}
            aria-pressed={torch.on}
            className="absolute top-2 right-2 bg-black/55 text-[#f3e9d6] hover:bg-black/70"
            onClick={async () => {
              try {
                await setTorch(streamRef.current, !torch.on);
                setTorchState((t) => ({ ...t, on: !t.on }));
              } catch {
                setTorchState({ available: false, on: false });
              }
            }}
          >
            <Flashlight className={cn('h-5 w-5', torch.on && 'text-gold-bright')} aria-hidden />
          </IconButton>
        )}
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="justify-self-start">{galleryInput}</div>
        <button
          type="button"
          onClick={() => void shoot()}
          disabled={phase !== 'on' || busy}
          aria-label="Fotoğraf çek"
          className="grid h-[76px] w-[76px] place-items-center rounded-full border-4 border-gold bg-raised shadow-book transition-transform active:scale-95 disabled:opacity-50"
        >
          <span className={cn('h-[56px] w-[56px] rounded-full bg-gold', busy && 'animate-pulse')} />
        </button>
        <Button variant="ghost" className="h-11 justify-self-end px-2 text-[13px] whitespace-normal" onClick={onExtra} disabled={extraDisabled} icon={<ImagePlus className="h-4 w-4 shrink-0" aria-hidden />}>
          {extraLabel}
        </Button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ satırlar

function ReadSummary({ read }: { read: KunyeRead }) {
  const parts = [read.authors.join(', '), read.publisher, read.year ? String(read.year) : null].filter(Boolean);
  return (
    <div className="min-w-0">
      <p className="line-clamp-2 font-serif text-[15px] leading-snug text-ink">{fullTitle(read) || <span className="text-muted">Ad okunamadı</span>}</p>
      {parts.length > 0 && <p className="truncate t-ui-s text-ink-2">{parts.join(' · ')}</p>}
      {read.isbns.length > 0 && <p className="t-ui-s text-muted tabular-nums">ISBN {read.isbns.map(formatIsbn).join(', ')}</p>}
    </div>
  );
}

function BookLine({ book, shelves, here }: { book: Book; shelves: Map<string, Shelf>; here: string }) {
  const d = useDisplay();
  const from = book.location && book.location !== here ? shelves.get(book.location)?.code ?? book.location : null;
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <div className="w-9 shrink-0">
        <Cover book={book} />
      </div>
      <div className="min-w-0">
        <p className="line-clamp-2 font-serif text-[15px] leading-snug font-medium text-ink">{d.title(book.title)}</p>
        <p className="truncate t-ui-s text-ink-2">
          {book.author ? d.name(book.author) : 'Yazarı yok'}
          {book.year != null && <span className="text-muted"> · {book.year}</span>}
          {from && <span className="text-gold"> · şimdi {from} rafında</span>}
          {!from && book.location === here && book.shelfPos != null && <span className="text-muted"> · şimdi {book.shelfPos}. sırada</span>}
        </p>
      </div>
    </div>
  );
}

function Notes({ notes, item, onPickIsbn }: { notes: MatchNote[]; item: PhotoItem; onPickIsbn: (isbn: string) => void }) {
  const text: Partial<Record<MatchNote, string>> = {
    tekrar: 'Bu kitap başka bir fotoğrafa da eşleşti: aynı kitabı iki kez çekmiş olabilirsin.',
    nusha: 'Aynı eserin başka nüshası; bu fotoğraf diğer kayda verildi.',
    isbnFarkli: 'Kayıtta başka bir ISBN var (başka baskı olabilir); ISBN değiştirilmeyecek.',
    isbnTutmadi: 'Okunan ISBN’in son hanesi tutmuyor; ISBN yazılmayacak.',
    adFarkli: 'ISBN bir kayıtla tuttu ama okunan ad ona benzemiyor; kontrol et.',
  };
  const shown = notes.filter((n) => text[n]);
  return (
    <>
      {shown.map((n) => (
        <p key={n} className="flex items-start gap-1.5 t-ui-s text-gold">
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {text[n]}
        </p>
      ))}
      {notes.includes('cokluIsbn') && item.read && (
        <div className="flex flex-wrap items-center gap-1.5 t-ui-s text-ink-2">
          <span>Künyede {item.read.isbns.length} ISBN var; hangisi bu kitabın?</span>
          {item.read.isbns.map((i) => (
            <Button key={i} size="s" variant={item.isbnPick === i ? 'secondary' : 'ghost'} className="h-9 tabular-nums" aria-pressed={item.isbnPick === i} onClick={() => onPickIsbn(i)}>
              {formatIsbn(i)}
            </Button>
          ))}
        </div>
      )}
    </>
  );
}

type RowActions = {
  open: (it: PhotoItem) => void;
  choose: (it: PhotoItem, bookId: string) => void;
  search: (it: PhotoItem) => void;
  skip: (it: PhotoItem) => void;
  unskip: (it: PhotoItem) => void;
  remove: (it: PhotoItem) => void;
  move: (it: PhotoItem, dir: -1 | 1) => void;
  retry: (it: PhotoItem) => void;
  extraShot: (it: PhotoItem) => void;
  pickIsbn: (it: PhotoItem, isbn: string) => void;
  addHref: (it: PhotoItem) => string;
};

function ReviewRow({ row, books, shelves, shelf, online, a, first, last }: {
  row: PRow;
  books: Map<string, Book>;
  shelves: Map<string, Shelf>;
  shelf: Shelf;
  online: boolean;
  a: RowActions;
  first: boolean;
  last: boolean;
}) {
  const d = useDisplay();
  const it = row.item;
  const saved = row.kind === 'kayitli';
  let body: ReactNode = null;
  let status: ReactNode = null;
  let tone = 'text-ink-2';
  const actions: ReactNode[] = [];

  switch (row.kind) {
    case 'okunuyor':
      status = it.status === 'okunuyor' ? (
        <span className="inline-flex items-center gap-1.5">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> Okunuyor…
        </span>
      ) : !online ? (
        'Bağlantı bekleniyor'
      ) : (
        (it.error ?? 'Sırada')
      );
      body = <p className="t-ui text-muted">Künye okunacak</p>;
      break;
    case 'hata':
      tone = 'text-coral';
      status = it.error ?? 'Okunamadı';
      body = <p className="t-ui text-ink-2">Fotoğraf sunucuya ulaşamadı.</p>;
      actions.push(
        <Button key="r" size="s" variant="secondary" className="h-11" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={() => a.retry(it)}>
          Yeniden dene
        </Button>,
        <Button key="s" size="s" variant="ghost" className="h-11" icon={<Search className="h-4 w-4" aria-hidden />} onClick={() => a.search(it)}>
          Elle seç
        </Button>,
      );
      break;
    case 'hazir': {
      const book = books.get(row.bookId);
      tone = 'text-ink-2';
      status = row.auto ? (
        <span>
          Eşleşti
          {row.result?.candidates[0]?.reasons.length ? <span className="text-muted"> · {row.result.candidates[0].reasons.map((r) => REASON[r]).join(', ')} tuttu</span> : null}
        </span>
      ) : (
        'Sen seçtin'
      );
      body = (
        <div className="flex flex-col gap-1.5">
          {book ? <BookLine book={book} shelves={shelves} here={shelf.id} /> : <p className="t-ui text-coral">Kayıt bulunamadı (silinmiş olabilir).</p>}
          {row.isbn && <p className="t-ui-s text-gold tabular-nums">ISBN eklenecek: {formatIsbn(row.isbn)}</p>}
          {row.result && <Notes notes={row.result.notes} item={it} onPickIsbn={(i) => a.pickIsbn(it, i)} />}
        </div>
      );
      actions.push(
        <Button key="c" size="s" variant="ghost" className="h-11" icon={<Search className="h-4 w-4" aria-hidden />} onClick={() => a.search(it)}>
          Değiştir
        </Button>,
      );
      break;
    }
    case 'aday': {
      tone = 'text-gold';
      status = 'Hangisi?';
      const ids = row.result.candidates.map((c) => c.id).filter((id) => books.has(id)).slice(0, 3);
      body = (
        <div className="flex flex-col gap-1.5">
          {it.read && <ReadSummary read={it.read} />}
          <Notes notes={row.result.notes} item={it} onPickIsbn={(i) => a.pickIsbn(it, i)} />
          {ids.length > 0 && (
            <ul className="mt-1 flex flex-col gap-1" aria-label="Olası kayıtlar">
              {ids.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => a.choose(it, id)}
                    className="w-full rounded-m border border-line bg-raised px-2 py-1.5 text-left hover:border-gold focus-visible:border-gold active:bg-gold/10"
                  >
                    <BookLine book={books.get(id)!} shelves={shelves} here={shelf.id} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      );
      actions.push(
        <Button key="s" size="s" variant="ghost" className="h-11" icon={<Search className="h-4 w-4" aria-hidden />} onClick={() => a.search(it)}>
          Başka kitap ara
        </Button>,
        <ButtonLink key="e" size="s" variant="ghost" className="h-11" href={a.addHref(it)} icon={<BookPlus className="h-4 w-4" aria-hidden />}>
          Katalogda yok
        </ButtonLink>,
      );
      break;
    }
    case 'yok':
      tone = 'text-gold';
      status = 'Katalogda bulunamadı';
      body = it.read ? <ReadSummary read={it.read} /> : null;
      actions.push(
        <ButtonLink key="e" size="s" variant="secondary" className="h-11" href={a.addHref(it)} icon={<BookPlus className="h-4 w-4" aria-hidden />}>
          Kitabı ekle
        </ButtonLink>,
        <Button key="s" size="s" variant="ghost" className="h-11" icon={<Search className="h-4 w-4" aria-hidden />} onClick={() => a.search(it)}>
          Katalogda ara
        </Button>,
      );
      break;
    case 'okunamadi':
      tone = 'text-coral';
      status = 'Künye okunamadı';
      body = (
        <p className="t-ui-s text-ink-2">
          {it.read?.isKunye === false
            ? 'Bu fotoğrafta künye sayfası görünmüyor. Kitabı iç kapağın arkasından aç.'
            : 'Yazılar seçilemedi. Daha yakından, gölgesiz ve net çek ya da kitabı elle seç.'}
          {it.read && it.read.badIsbns.length > 0 && <span className="block text-muted tabular-nums">Okunan ama tutmayan ISBN: {it.read.badIsbns.join(', ')}</span>}
        </p>
      );
      actions.push(
        <Button key="x" size="s" variant="secondary" className="h-11" icon={<ImagePlus className="h-4 w-4" aria-hidden />} onClick={() => a.extraShot(it)} disabled={it.shots.length >= 3}>
          Bir kare daha
        </Button>,
        <Button key="s" size="s" variant="ghost" className="h-11" icon={<Search className="h-4 w-4" aria-hidden />} onClick={() => a.search(it)}>
          Elle seç
        </Button>,
      );
      break;
    case 'atla':
      status = 'Atlandı · sırası boş kalır';
      tone = 'text-muted';
      body = it.read && hasUsefulRead(it.read) ? <ReadSummary read={it.read} /> : null;
      actions.push(
        <Button key="u" size="s" variant="ghost" className="h-11" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={() => a.unskip(it)}>
          Geri al
        </Button>,
      );
      break;
    case 'kayitli': {
      const book = books.get(row.bookId);
      status = (
        <span className="inline-flex items-center gap-1">
          <Check className="h-3.5 w-3.5" aria-hidden /> {row.added ? 'Eklendi ve rafa kondu' : 'Kaydedildi'}
        </span>
      );
      body = book ? (
        <p className="line-clamp-1 font-serif text-[15px] text-ink">{d.title(book.title)}</p>
      ) : (
        <p className="t-ui-s text-muted">Kayıt</p>
      );
      break;
    }
  }
  if (!saved && row.kind !== 'atla') {
    actions.push(
      <Button key="k" size="s" variant="ghost" className="h-11" icon={<SkipForward className="h-4 w-4" aria-hidden />} onClick={() => a.skip(it)}>
        Atla
      </Button>,
    );
  }

  return (
    <li className={cn('flex gap-3 py-3', (row.kind === 'atla' || saved) && 'opacity-70')}>
      <div className="flex w-14 shrink-0 flex-col items-center gap-1.5">
        <span className="font-display text-[22px] leading-none text-gold lining-nums tabular-nums" aria-label={`${it.pos}. sıra`}>
          {it.pos}
        </span>
        <Thumb blob={it.thumb} label={`${it.pos}. fotoğrafı büyüt`} onOpen={() => a.open(it)} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className={cn('t-ui-s font-medium', tone)}>{status}</p>
        {body}
        {actions.length > 0 && <div className="-ml-2 flex flex-wrap items-center gap-x-1 gap-y-1">{actions}</div>}
      </div>
      {!saved && (
        <div className="flex shrink-0 flex-col items-center gap-0.5">
          <IconButton label={`${it.pos}. fotoğrafı bir öne al`} size="s" onClick={() => a.move(it, -1)} disabled={first}>
            <ArrowUp className="h-4 w-4" aria-hidden />
          </IconButton>
          <IconButton label={`${it.pos}. fotoğrafı bir sona al`} size="s" onClick={() => a.move(it, 1)} disabled={last}>
            <ArrowDown className="h-4 w-4" aria-hidden />
          </IconButton>
          <IconButton label={`${it.pos}. fotoğrafı sil`} size="s" onClick={() => a.remove(it)}>
            <Trash2 className="h-4 w-4" aria-hidden />
          </IconButton>
        </div>
      )}
    </li>
  );
}

// ------------------------------------------------------------------ ana bileşen

export function PhotoCount({ shelf }: { shelf: Shelf }) {
  const router = useRouter();
  const params = useSearchParams();
  const books = useBooks();
  const booksMap = useBooksMap();
  const shelves = useShelvesMap();
  const halls = useHalls();
  const hall = halls.find((h) => h.id === shelf.hallId);
  const s = usePhotoSession(shelf.id);
  // Dokunmatik cihazda kamera açık başlar; masaüstünde dosya seçimi öne çıkar
  const coarse = useMediaQuery('(pointer: coarse)');
  const [cameraChoice, setCamera] = useState<boolean | null>(null);
  const camera = cameraChoice ?? coarse;
  const [target, setTarget] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('hepsi');
  const [viewer, setViewer] = useState<PhotoItem | null>(null);
  const [match, setMatch] = useState<(MatchRequest & { itemId: string }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [last, setLast] = useState<LastSave | null>(() => (typeof window === 'undefined' ? null : loadLastSave(shelf.id)));
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const [preparing, setPreparing] = useState(0);

  // Kitap formundan dönüş: yeni eklenen kitap o fotoğrafa bağlanır (form rafı ve sırayı zaten yazdı)
  const eklenen = params.get('eklenen');
  const oge = params.get('oge');
  const loaded = s.items !== null;
  const { update } = s;
  const handled = useRef('');
  useEffect(() => {
    if (!eklenen || !oge || !loaded || handled.current === `${oge}:${eklenen}`) return;
    handled.current = `${oge}:${eklenen}`;
    update(oge, { choice: { kind: 'eklendi', id: eklenen } });
    router.replace(`/panel/sayim/fotograf?raf=${encodeURIComponent(shelf.id)}`, { scroll: false });
  }, [eklenen, oge, loaded, update, router, shelf.id]);

  const index = useMemo(() => buildMatchIndex(books), [books]);
  const rows = useMemo(() => (s.items ? review(s.items, index, shelf.id) : []), [s.items, index, shelf.id]);
  const counts = countRows(rows);
  const plan = toPlace(rows);
  const firstPos = useMemo(() => nextPos(shelf.id), [shelf.id, books]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Çekilen ya da seçilen fotoğrafları sırayla hazırla ve ekle (sıra çekim sırasıdır). */
  const enqueue = useCallback(
    (work: () => Promise<Prepared>, into: string | null) => {
      setPreparing((n) => n + 1);
      chain.current = chain.current
        .then(async () => {
          const p = await work();
          if (into) {
            if (!s.addShot(into, p)) toast.error('Bu fotoğrafa en çok 3 kare eklenebilir.');
          } else s.add([p], nextPos(shelf.id));
        })
        .catch(() => toast.error('Fotoğraf hazırlanamadı. Başka bir fotoğraf dene.'))
        .finally(() => setPreparing((n) => n - 1));
    },
    [s, shelf.id],
  );

  const onShot = (r: { blob: Blob } | { canvas: HTMLCanvasElement }) => {
    const into = target;
    setTarget(null);
    enqueue(() => ('blob' in r ? preparePhoto(r.blob) : prepareCanvas(r.canvas)), into);
    if (into) toast('Kare eklendi; yeniden okunacak.');
  };

  const onFiles = (files: FileList | File[] | null) => {
    const list = [...(files ?? [])].filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name));
    if (!list.length) return;
    // Dosya adına göre sırala: telefon galerisinden toplu seçimde çekim sırası korunur
    list.sort((x, y) => x.lastModified - y.lastModified || x.name.localeCompare(y.name, 'tr'));
    const into = target;
    setTarget(null);
    list.forEach((f, i) => enqueue(() => preparePhoto(f), i === 0 ? into : null));
  };

  const lastItem = s.items?.length ? s.items[s.items.length - 1] : null;
  const extraFor = (it: PhotoItem) => {
    setTarget(it.id);
    if (!camera) fileRef.current?.click();
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const actions: RowActions = {
    open: setViewer,
    choose: (it, id) => s.update(it.id, { choice: { kind: 'kitap', id } }),
    search: (it) =>
      setMatch({
        itemId: it.id,
        isbn: it.read?.isbns.length === 1 ? it.read.isbns[0] : null,
        shelfId: shelf.id,
        pos: it.pos,
        seed: it.read?.title ?? '',
        title: 'Bu fotoğraftaki kitap hangisi?',
        addHref: addHref(it),
      }),
    skip: (it) => s.update(it.id, { choice: { kind: 'atla' } }),
    unskip: (it) => s.update(it.id, { choice: null }),
    remove: (it) => s.remove(it.id),
    move: (it, dir) => s.move(it.id, dir),
    retry: (it) => s.retry(it.id),
    extraShot: extraFor,
    pickIsbn: (it, isbn) => s.update(it.id, { isbnPick: it.isbnPick === isbn ? null : isbn }),
    addHref: (it) => addHref(it),
  };

  function addHref(it: PhotoItem) {
    const q = new URLSearchParams({ raf: shelf.id, sira: String(it.pos), kunye: it.id, donus: 'foto' });
    if (it.read?.isbns.length === 1) q.set('isbn', it.read.isbns[0]);
    return `/panel/ekle?${q}`;
  }

  const save = async () => {
    if (!plan.length || saving) return;
    setSaving(true);
    const ids = rows.filter((r) => r.kind === 'hazir').map((r) => r.item.id);
    try {
      const { placements, saved } = placeMany(shelf.id, plan);
      // Yazma yerelde hemen görünür; satırlar kaydedildi olarak işaretlenir (sunucu onayı arkadan gelir)
      for (const r of rows) if (r.kind === 'hazir') s.update(r.item.id, { savedBook: r.bookId });
      const rec = makeLastSave(placements, ids);
      setLast(rec);
      storeLastSave(shelf.id, rec);
      const res = await saved;
      navigator.vibrate?.(25);
      if (res.synced) toast.success(`${formatNumber(plan.length)} kitap ${shelf.code} rafına kaydedildi.`);
      else toast(`${formatNumber(plan.length)} kitap bu cihaza kaydedildi; bağlantı gelince gönderilecek.`, { duration: 7000 });
    } catch {
      // Yazma reddedildi: satırlar yeniden "hazır" olur
      for (const id of ids) s.update(id, { savedBook: null });
      setLast(null);
      storeLastSave(shelf.id, null);
      toast.error('Kaydedilemedi. Bağlantını kontrol edip yeniden dene; seçimlerin duruyor.');
    } finally {
      setSaving(false);
    }
  };

  const undoLast = async () => {
    if (!last) return;
    try {
      const r = await undoMany(last.placements);
      for (const id of last.items) s.update(id, { savedBook: null });
      setLast(null);
      storeLastSave(shelf.id, null);
      if (r.skipped) toast(`${formatNumber(r.undone)} kitap geri alındı; ${formatNumber(r.skipped)} kitap o zamandan beri başka yere konduğu için dokunulmadı.`, { duration: 8000 });
      else toast.success(`${formatNumber(r.undone)} kitabın kaydı geri alındı.`);
    } catch {
      toast.error('Geri alınamadı. Bağlantını kontrol et.');
    }
  };

  const finish = async () => {
    await s.clear();
    storeLastSave(shelf.id, null);
    setLast(null);
    router.push(`/panel/sayim?raf=${encodeURIComponent(shelf.id)}`);
  };

  const visible = rows.filter((r) =>
    filter === 'hepsi' ? true : filter === 'karar' ? NEEDS_DECISION.has(r.kind) : filter === 'hazir' ? r.kind === 'hazir' : r.kind === 'kayitli',
  );
  const decide = counts.aday + counts.yok + counts.okunamadi + counts.hata;
  const total = s.items?.length ?? 0;
  const moving = plan.filter((p) => {
    const b = booksMap.get(p.bookId);
    return b?.location && b.location !== shelf.id;
  }).length;
  const isbnCount = plan.filter((p) => p.isbn).length;
  const unsaved = rows.filter((r) => r.kind !== 'kayitli' && r.kind !== 'atla').length;
  const nextSlot = Math.max(firstPos, ...(s.items ?? []).map((x) => x.pos + 1));
  const targetItem = target ? s.items?.find((x) => x.id === target) : null;

  const gallery = (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="image/*,.heic,.heif"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          onFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <Button variant="ghost" className="h-11 px-2 text-[13px]" onClick={() => fileRef.current?.click()} icon={<Images className="h-4 w-4" aria-hidden />}>
        Galeriden
      </Button>
    </>
  );

  return (
    <div
      className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 pt-3 pb-8 lg:max-w-3xl"
      onDragOver={(e) => {
        if (![...e.dataTransfer.types].includes('Files')) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        onFiles(e.dataTransfer.files);
      }}
    >
      <header className="flex items-center gap-2">
        <Link href={`/panel/sayim?raf=${encodeURIComponent(shelf.id)}`} className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-m text-ink-2 hover:bg-card" aria-label="Barkodla sayıma dön">
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate t-ui-s tracking-[.14em] text-gold uppercase">Fotoğrafla sayım{halls.length > 1 && hall ? ` · ${hall.name}` : ''}</p>
          <h1 className="font-display text-[30px] leading-none text-ink lining-nums tabular-nums">{shelf.code}</h1>
        </div>
        <ButtonLink href={`/panel/sayim?raf=${encodeURIComponent(shelf.id)}`} variant="ghost" size="s" className="h-11" icon={<ScanBarcode className="h-4 w-4" aria-hidden />}>
          Barkodla
        </ButtonLink>
      </header>

      {total === 0 && (
        <ol className="grid gap-2 rounded-l border border-line bg-raised p-4 t-ui text-ink-2">
          <li>
            <strong className="text-ink">1.</strong> Raftaki ilk kitaptan başla, soldan sağa. Kitabı <strong className="text-ink">künye sayfasından</strong> aç: iç kapağın arkası, ISBN ve basım yılının yazdığı sayfa.
          </li>
          <li>
            <strong className="text-ink">2.</strong> Sayfa çerçeveyi doldursun, yazılar net olsun. Çek, sıradaki kitaba geç; okuma arkada sürer.
          </li>
          <li>
            <strong className="text-ink">3.</strong> Bitince aşağıdaki listeye bak: eşleşenleri onayla, karar bekleyenleri seç, sonra tek seferde kaydet.
          </li>
        </ol>
      )}

      {targetItem && (
        <p className="flex items-center justify-between gap-2 rounded-m border border-gold/40 bg-gold/8 px-3 py-2 t-ui-s text-ink-2">
          <span>Sıradaki çekim {targetItem.pos}. fotoğrafa eklenecek.</span>
          <Button size="s" variant="ghost" className="h-9" onClick={() => setTarget(null)}>
            Vazgeç
          </Button>
        </p>
      )}

      {camera ? (
        <PhotoCamera
          onShot={onShot}
          galleryInput={gallery}
          extraLabel="Aynı kitaba kare"
          extraDisabled={!lastItem || lastItem.shots.length >= 3 || !!lastItem.savedBook}
          onExtra={() => lastItem && setTarget(lastItem.id)}
        />
      ) : (
        <div className={cn('grid gap-3 rounded-l border border-dashed p-5 text-center', dragging ? 'border-gold bg-gold/8' : 'border-line')}>
          <Images className="mx-auto h-8 w-8 text-gold" aria-hidden />
          <p className="t-ui text-ink">Künye fotoğraflarını buraya bırak ya da seç.</p>
          <p className="t-ui-s text-ink-2">Dosyalar çekim sırasına göre dizilir; sıra raftaki sıradır. Gerekirse oklarla düzeltirsin.</p>
          <div className="flex flex-wrap justify-center gap-2">
            {gallery}
            <Button variant="secondary" onClick={() => setCamera(true)} icon={<Camera className="h-4 w-4" aria-hidden />}>
              Kamerayı aç
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 t-ui-s text-ink-2" aria-live="polite">
        <span>
          <strong className="text-ink tabular-nums">{formatNumber(total)}</strong> fotoğraf
          {preparing > 0 && <span className="text-muted"> · {formatNumber(preparing)} hazırlanıyor</span>}
          {counts.okunuyor > 0 && <span className="text-muted"> · {formatNumber(counts.okunuyor)} okunuyor</span>}
        </span>
        <span className="tabular-nums">
          Sıradaki sıra: <strong className="text-gold">{nextSlot}</strong>
        </span>
      </div>

      {!s.online && (
        <p className="flex items-center gap-2 rounded-m border border-line bg-raised px-3 py-2 t-ui-s text-ink-2">
          <WifiOff className="h-4 w-4 shrink-0 text-gold" aria-hidden /> Bağlantı yok. Çekmeye devam et; fotoğraflar bağlantı gelince okunur.
        </p>
      )}
      {s.halt && (
        <div className="flex items-start gap-2 rounded-m border border-coral/50 bg-coral/8 px-3 py-2 t-ui-s text-ink">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-coral" aria-hidden />
          <div className="flex-1">
            {s.halt.text}
            {s.halt.kind === 'yetki' ? (
              <Link href="/panel" className="ml-1 text-gold underline-offset-2 hover:underline">
                Giriş yap
              </Link>
            ) : null}
          </div>
          <Button size="s" variant="ghost" className="h-9" onClick={s.resume}>
            Yeniden dene
          </Button>
        </div>
      )}
      {s.storeError && <p className="t-ui-s text-coral">Fotoğraflar bu cihaza kaydedilemiyor (gizli pencere ya da dolu depolama). Sayfayı kapatırsan kaybolur.</p>}

      {total > 0 && (
        <section aria-labelledby="kontrol-baslik" className="flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="kontrol-baslik" className="t-ui-s tracking-[.14em] text-gold uppercase">
              Kontrol
            </h2>
            <p className="t-ui-s text-ink-2">
              {formatNumber(counts.hazir)} hazır · {formatNumber(counts.aday)} hangisi? · {formatNumber(counts.yok)} katalogda yok · {formatNumber(counts.okunamadi + counts.hata)} okunamadı
            </p>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-3" role="group" aria-label="Süz">
            {(
              [
                ['hepsi', `Tümü (${formatNumber(total)})`],
                ['karar', `Karar bekliyor (${formatNumber(decide)})`],
                ['hazir', `Hazır (${formatNumber(counts.hazir)})`],
                ['kayitli', `Kaydedildi (${formatNumber(counts.kayitli)})`],
              ] as const
            ).map(([k, label]) => (
              <Button key={k} size="s" variant={filter === k ? 'secondary' : 'ghost'} className="h-10 shrink-0" aria-pressed={filter === k} onClick={() => setFilter(k)}>
                {label}
              </Button>
            ))}
          </div>
          {visible.length === 0 ? (
            <p className="rounded-m border border-dashed border-line px-4 py-6 text-center t-ui text-ink-2">Bu süzgeçte fotoğraf yok.</p>
          ) : (
            <ul className="divide-y divide-line">
              {visible.map((r) => {
                const i = rows.indexOf(r);
                return (
                  <ReviewRow
                    key={r.item.id}
                    row={r}
                    books={booksMap}
                    shelves={shelves}
                    shelf={shelf}
                    online={s.online}
                    a={actions}
                    first={i === 0 || rows[i - 1]?.kind === 'kayitli'}
                    last={i === rows.length - 1 || rows[i + 1]?.kind === 'kayitli'}
                  />
                );
              })}
            </ul>
          )}
        </section>
      )}

      {(plan.length > 0 || last) && (
        <div className="sticky bottom-[calc(76px+env(safe-area-inset-bottom))] z-10 flex flex-col gap-2 rounded-l border border-line-strong bg-raised/95 p-3 shadow-lift backdrop-blur-sm lg:bottom-4">
          {plan.length > 0 && (
            <>
              <p className="t-ui-s text-ink-2">
                <strong className="text-ink">{formatNumber(plan.length)} kitap</strong> {shelf.code} rafına sırasıyla yazılacak
                {isbnCount > 0 && <> · {formatNumber(isbnCount)} ISBN eklenecek</>}
                {moving > 0 && <> · {formatNumber(moving)} kitap başka raftan taşınacak</>}
                {decide > 0 && <span className="text-gold"> · {formatNumber(decide)} fotoğraf karar bekliyor (sonra kaydedebilirsin)</span>}
              </p>
              <Button size="l" onClick={() => void save()} loading={saving} icon={<Check className="h-5 w-5" aria-hidden />}>
                Kaydet ({formatNumber(plan.length)} kitap)
              </Button>
            </>
          )}
          {last && plan.length === 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="t-ui-s text-ink-2">
                Son kayıt: <strong className="text-ink">{formatNumber(last.placements.length)} kitap</strong>
              </p>
              <div className="flex gap-1">
                <Button size="s" variant="ghost" className="h-11" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={() => void undoLast()}>
                  Geri al
                </Button>
                <Button size="s" variant="secondary" className="h-11" onClick={() => setConfirmFinish(true)}>
                  Bitir
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
      {total > 0 && !last && plan.length === 0 && (
        <Button variant="ghost" className="self-center" onClick={() => setConfirmFinish(true)} icon={<Trash2 className="h-4 w-4" aria-hidden />}>
          Fotoğrafları sil ve bitir
        </Button>
      )}

      <p className="flex items-start gap-2 t-ui-s text-muted">
        <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        Fotoğraflar yalnız okunmak için gönderilir, sunucuda saklanmaz; bu cihazda da “Bitir” deyince silinir. Kitaplara yalnız raf, sıra ve (eksikse) ISBN yazılır.
      </p>

      <PhotoViewer item={viewer} onClose={() => setViewer(null)} />
      <MatchSheet
        request={match}
        shelfCode={shelf.code}
        pos={match?.pos ?? null}
        onPick={(b) => {
          if (match) s.update(match.itemId, { choice: { kind: 'kitap', id: b.id } });
          setMatch(null);
        }}
        onClose={() => setMatch(null)}
      />
      <ConfirmDialog
        open={confirmFinish}
        onOpenChange={setConfirmFinish}
        title="Fotoğraflar silinsin mi?"
        description={
          unsaved > 0
            ? `Kaydedilen kitaplar etkilenmez. Henüz kaydedilmemiş ${formatNumber(unsaved)} fotoğraf da silinir.`
            : 'Kaydedilen kitaplar etkilenmez; yalnız bu cihazdaki fotoğraflar silinir.'
        }
        confirmLabel="Sil ve bitir"
        danger={unsaved > 0}
        onConfirm={finish}
      />
    </div>
  );
}
