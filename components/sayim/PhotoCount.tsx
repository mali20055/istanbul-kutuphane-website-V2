'use client';
/* eslint-disable @next/next/no-img-element -- yerel önizleme (object URL), sunucuya gitmez */
// Fotoğrafla raf sayımı: rafı seç → kitapların künye sayfasını sırayla çek → arka planda okunur ve katalogla
// eşleştirilir → kontrol listesinde onayla → tek seferde kaydet (raf, sıra, eksikse ISBN). Hiçbir şey kendiliğinden
// yazılmaz; her kayıt toplu olarak geri alınabilir. Fotoğraflar yalnız bu cihazda durur, "Bitir" ile silinir.
// Deneme kipi (`demo`, K-53): aynı ekran, ama kütüphaneye hiçbir şey yazılmaz; kayıt bu cihazdaki deneme listesine.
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
  FlaskConical,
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
  X,
} from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import { useBooks, useBooksMap, useHalls, useShelvesMap } from '@/lib/books/store';
import type { Shelf } from '@/lib/shelves/schema';
import { formatIsbn } from '@/lib/isbn';
import { formatNumber } from '@/lib/format/number';
import { fullTitle, hasUsefulRead, type KunyeRead } from '@/lib/kunye/read';
import { preparePhoto, prepareCanvas, type Prepared } from '@/lib/kunye/client';
import { capture } from '@/lib/kunye/camera';
import { cameraCaps, NO_CAMERA, openRearCamera, stopStream, useCameraApi, type CameraInfo } from '@/lib/camera/open';
import { CameraControls, FocusHelp } from '@/components/camera/CameraControls';
import { cameraErrorKind, feedback, primeAudio, setTorch, type CameraErrorKind, type Code } from '@/lib/sayim/scanner';
import { buildMatchIndex, type MatchNote, type Reason } from '@/lib/sayim/photo-match';
import { barcodeIsbn, barcodeState, chosenIsbn, countRows, effectiveRead, review, toPlace, type BarcodeState, type Row } from '@/lib/sayim/photo-review';
import { nextPos, placeMany, undoMany, type PlaceItem } from '@/lib/sayim/mutations';
import { demoNextPos, isDemoId, type DemoState } from '@/lib/sayim/photo-demo';
import { loadLastSave, makeLastSave, storeLastSave, type LastSave, type PhotoItem } from '@/lib/sayim/photo-session';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { usePhotoSession } from './usePhotoSession';
import { MatchSheet, type MatchRequest } from './MatchSheet';
import { IsbnScanDialog } from './IsbnScanDialog';
import { useBarcodeWatch } from './useBarcodeWatch';
import { Button, ButtonLink, IconButton } from '@/components/ui/Button';
import { ConfirmDialog, ResponsiveDialog } from '@/components/ui/Dialog';
import { Cover } from '@/components/book/Cover';
import { useDisplay } from '@/components/book/Text';
import { cn } from '@/lib/utils';

type Filter = 'hepsi' | 'karar' | 'hazir' | 'kayitli';
type PRow = Row<PhotoItem>;

const NEEDS_DECISION = new Set<PRow['kind']>(['aday', 'yok', 'okunamadi', 'hata']);

/** Künye kamerasında barkod okuma (K-55): çekimden sonra bekleme süresi, sonucun şeritte kalma süresi, tercih. */
const WATCH_MS = 30_000;
const RESULT_MS = 20_000;
const BARCODE_PREF = 'sayim:foto-barkod:v1';
type Watch = { key: number; id: string | null; until: number; done: boolean; note: string | null };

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

/** Barkodla doğrulamanın kısa sözü: kamera şeridinde ve bildirimde (K-55). */
function barcodeMessage(st: BarcodeState): { ok: boolean; text: string } {
  switch (st.kind) {
    case 'ayni':
      return { ok: true, text: 'barkod künyedeki ISBN ile aynı.' };
    case 'farkli':
      return { ok: false, text: 'barkod künyedeki ISBN’den farklı; aşağıdaki listede hangisi olduğunu seç.' };
    case 'yalniz':
      return { ok: true, text: 'künyede ISBN okunamadı; ISBN barkoddan alındı.' };
    case 'bekliyor':
      return { ok: true, text: 'barkod okundu; künye okununca karşılaştırılacak.' };
  }
}

/** Kamera şeridinde gösterilen barkod okuması: hangi kitap, bekleniyor mu, sonuç. */
type WatchView = { pos: number | null; scanning: boolean; note: string | null; state: BarcodeState | null };

function BarcodeChip({ view }: { view: WatchView }) {
  const msg = view.state ? barcodeMessage(view.state) : null;
  const who = view.pos != null ? `${view.pos}. kitap` : 'Bu kitap';
  const attention = !!view.note || (msg ? !msg.ok : false);
  const Icon = msg?.ok ? Check : attention ? CircleAlert : ScanBarcode;
  const text = view.note ?? msg?.text ?? 'kitabı çevir, arkadaki barkodu göster.';
  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center" role="status" aria-live="polite">
      <p className="flex max-w-full items-start gap-2 rounded-m bg-black/72 px-3 py-2 t-ui-s text-[#f3e9d6] shadow-book">
        <Icon className={cn('mt-0.5 h-4 w-4 shrink-0 text-gold-bright', view.scanning && !view.note && 'animate-pulse')} aria-hidden />
        <span>
          <strong className="font-bold">{who}:</strong> {text}
          {view.state && <span className="block text-[#f3e9d6]/80 tabular-nums">ISBN {formatIsbn(view.state.barcode)}</span>}
        </span>
      </p>
    </div>
  );
}

/** Ayar anahtarı (Ayarlar'daki biçimde). */
function Switch({ checked, onChange, label, desc, icon }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc: string; icon: ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-m border border-line bg-raised/60 px-3 py-2">
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block t-ui text-ink">{label}</span>
        <span className="block t-ui-s text-ink-2">{desc}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)]',
          checked ? 'border-gold bg-gold' : 'border-input bg-card',
        )}
      >
        <span className={cn('absolute top-0.5 h-5.5 w-5.5 rounded-full transition-transform', checked ? 'translate-x-[22px] bg-on-gold' : 'translate-x-0.5 bg-ink-2')} />
      </span>
    </label>
  );
}

/**
 * Uygulama içi kamera: tek dokunuşla çek, sayfadan çıkmadan sıradakine geç. Doğru lensle açılır; lens, 2× ve
 * dokunarak netleme düğmeleri, altında "Netlemiyor mu?" (telefonun kendi kamerasıyla çekme yolu) var (K-54).
 * Barkod (K-55): açıksa çekimden sonra kitap çevrilince arkadaki barkod aynı kameradan okunur.
 */
function PhotoCamera({ onShot, onFiles, extraLabel, onExtra, extraDisabled, galleryInput, barcode, suspended }: {
  onShot: (r: { blob: Blob } | { canvas: HTMLCanvasElement }) => void;
  onFiles: (files: File[]) => void;
  extraLabel: string;
  onExtra: () => void;
  extraDisabled: boolean;
  galleryInput: ReactNode;
  barcode: { on: boolean; setOn: (v: boolean) => void; watch: WatchView | null; onCodes: (codes: Code[]) => void };
  /** Kamera başka pencerede (barkod okutma): bu görüntü açılmaz, yer tutulur. */
  suspended?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [phase, setPhase] = useState<'starting' | 'on' | { error: CameraErrorKind }>('starting');
  const [torch, setTorchState] = useState({ available: false, on: false });
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(0);
  const [info, setInfo] = useState<CameraInfo>(NO_CAMERA);
  // Lens değişince kamera yeniden açılır
  const [lensKey, setLensKey] = useState(0);
  const camera = useCameraApi(streamRef, info, setInfo, () => {
    setPhase('starting');
    setLensKey((k) => k + 1);
  });
  useBarcodeWatch(videoRef, phase === 'on' && barcode.on && !!barcode.watch?.scanning, barcode.onCodes);

  useEffect(() => {
    if (suspended) return;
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
    openRearCamera('photo')
      .then(({ stream: s, lenses, lensId }) => {
        if (stopped) return stopStream(s);
        streamRef.current = s;
        const v = videoRef.current;
        if (v) {
          v.srcObject = s;
          void v.play().catch(() => {});
        }
        const caps = cameraCaps(s);
        setInfo({ lenses, lensId, caps, zoom: caps.zoom ? Math.max(1, caps.zoom.min) : 1 });
        setTorchState({ available: caps.torch, on: false });
        setPhase('on');
        void takeLock();
        document.addEventListener('visibilitychange', onVisible);
      })
      .catch((e: unknown) => !stopped && setPhase({ error: cameraErrorKind(e) }));
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release().catch(() => {});
      stopStream(streamRef.current);
      streamRef.current = null;
    };
  }, [lensKey, suspended]);

  const shoot = async () => {
    const v = videoRef.current;
    if (!v || busy || phase !== 'on') return;
    // iPhone: barkod okununca bip çalabilsin diye ses bu dokunuşta açılır
    if (barcode.on) primeAudio();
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
        {phase === 'on' && <CameraControls camera={camera} videoRef={videoRef} />}
        {phase === 'on' && barcode.on && barcode.watch && <BarcodeChip view={barcode.watch} />}
        {flash > 0 && <div key={flash} className="photo-flash pointer-events-none absolute inset-0 bg-white" aria-hidden />}
        {phase !== 'on' && (
          <div className="absolute inset-0 grid place-items-center bg-black/55 p-6 text-center">
            <p className="max-w-[30ch] t-ui text-[#f3e9d6]">{suspended ? 'Kamera barkod penceresinde.' : (error ?? 'Kamera açılıyor…')}</p>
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
      <Switch
        checked={barcode.on}
        onChange={barcode.setOn}
        icon={<ScanBarcode className="h-5 w-5 shrink-0 text-gold" aria-hidden />}
        label="Çektikten sonra barkodu da oku"
        desc="Künyeyi çek, kitabı çevir, arkadaki barkodu göster: künyedeki ISBN doğrulanır."
      />
      <FocusHelp purpose="photo" camera={phase === 'on' ? camera : null} onFiles={onFiles} />
    </div>
  );
}

// ------------------------------------------------------------------ satırlar

/** "Kitabı ekle": gerçek sayımda kitap formuna bağlantı, denemede deneme listesine ekleme penceresi. */
type AddTarget = { href: string } | { onClick: () => void };

function AddButton({ target, variant, children }: { target: AddTarget; variant: 'secondary' | 'ghost'; children: ReactNode }) {
  const icon = <BookPlus className="h-4 w-4" aria-hidden />;
  return 'href' in target ? (
    <ButtonLink size="s" variant={variant} className="h-11" href={target.href} icon={icon}>
      {children}
    </ButtonLink>
  ) : (
    <Button size="s" variant={variant} className="h-11" onClick={target.onClick} icon={icon}>
      {children}
    </Button>
  );
}

const CONFIDENCE: Record<KunyeRead['confidence'], string> = { yuksek: 'net', orta: 'yer yer zor', dusuk: 'çoğu okunamadı' };

/** Denemede: yapay zekânın künyeden okuduğu her şey (okuma kalitesini değerlendirmek için). */
function ReadDetail({ read, ms }: { read: KunyeRead; ms?: number }) {
  const rows: [string, string | null][] = [
    ['Ad', fullTitle(read) || null],
    ['Yazar', read.authors.join(', ') || null],
    ['Çeviren', read.translators.join(', ') || null],
    ['Yayınevi', [read.publisher, read.place].filter(Boolean).join(', ') || null],
    ['Yıl', read.year ? `${read.year}${read.firstYear && read.firstYear !== read.year ? ` (ilk basım ${read.firstYear})` : ''}` : null],
    ['Baskı', read.edition],
    ['ISBN', read.isbns.map(formatIsbn).join(', ') || null],
    ['Tutmayan ISBN', read.badIsbns.join(', ') || null],
    ['Sayfa', read.pages ? formatNumber(read.pages) : null],
    ['Cilt', read.volume ? String(read.volume) : null],
    ['Dizi', read.series],
  ];
  return (
    <details className="group rounded-m border border-line bg-card/60 px-3 py-1.5">
      <summary className="flex min-h-9 cursor-pointer list-none items-center justify-between gap-2 t-ui-s text-ink-2 [&::-webkit-details-marker]:hidden">
        <span>
          Yapay zekânın okuduğu
          <span className="text-muted">
            {' · '}yazı {CONFIDENCE[read.confidence]}
            {ms ? ` · ${formatNumber(Math.round(ms / 100) / 10)} sn` : ''}
          </span>
        </span>
        <span className="text-gold group-open:hidden">Göster</span>
        <span className="hidden text-gold group-open:inline">Gizle</span>
      </summary>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 pt-1 pb-1.5 t-ui-s">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className={cn('min-w-0 break-words', v ? 'text-ink' : 'text-muted')}>{v ?? 'okunmadı'}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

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

function BookLine({ book, shelves, here, origin }: { book: Book; shelves: Map<string, Shelf>; here: string; origin?: boolean }) {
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
        {origin && <p className="t-ui-s text-muted">{isDemoId(book.id) ? 'Evdeki kitaplar listenden' : 'Katalogdaki kayıt (yalnız okunur)'}</p>}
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
      {notes.includes('cokluIsbn') && item.read && !item.barcode && (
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

/** Satırda barkodla doğrulamanın sonucu (K-55). Farkta ISBN, kullanıcı seçene kadar yazılmaz. */
function BarcodeLine({ item, onPick }: { item: PhotoItem; onPick: (isbn: string) => void }) {
  const st = barcodeState(item);
  if (!st) return null;
  const code = <span className="tabular-nums">{formatIsbn(st.barcode)}</span>;
  switch (st.kind) {
    case 'ayni':
      return (
        <p className="flex items-start gap-1.5 t-ui-s text-turquoise">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>Barkodla doğrulandı: künyedeki ISBN ile aynı ({code})</span>
        </p>
      );
    case 'yalniz':
      return (
        <p className="flex items-start gap-1.5 t-ui-s text-ink-2">
          <ScanBarcode className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" aria-hidden />
          <span>
            ISBN barkoddan: {code}
            <span className="text-muted">{item.status === 'hata' ? ' · künye okunamadı' : ' · künyede ISBN okunamadı'}</span>
          </span>
        </p>
      );
    case 'bekliyor':
      return (
        <p className="flex items-start gap-1.5 t-ui-s text-ink-2">
          <ScanBarcode className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" aria-hidden />
          <span>
            Barkod okundu: {code}
            <span className="text-muted"> · künye okununca karşılaştırılacak</span>
          </span>
        </p>
      );
    case 'farkli': {
      const options = [{ isbn: st.barcode, label: 'Barkoddaki' }, ...st.kunye.map((isbn) => ({ isbn, label: 'Künyedeki' }))];
      return (
        <div className={cn('flex flex-col gap-2 rounded-m border px-2.5 py-2 t-ui-s', st.use ? 'border-line bg-card/50' : 'border-gold/45 bg-gold/8')}>
          <p className="flex items-start gap-1.5 text-gold">
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>
              {st.use ? 'Barkod künyedeki ISBN’den farklıydı.' : 'Barkod künyedeki ISBN’den farklı. Hangisi bu kitabın?'}
              <span className="block text-ink-2">
                {st.use ? 'Seçtiğin ISBN yazılacak.' : 'Barkod yanlışlıkla başka kitaptan okunmuş olabilir. Sen seçene kadar ISBN yazılmaz.'}
              </span>
            </span>
          </p>
          <div className="grid gap-1.5 sm:grid-cols-2" role="radiogroup" aria-label={`${item.pos}. kitabın ISBN’i`}>
            {options.map((o) => {
              const on = st.use === o.isbn;
              return (
                <button
                  key={o.isbn}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => !on && onPick(o.isbn)}
                  className={cn(
                    'flex min-h-11 items-center gap-2.5 rounded-m border px-3 py-1.5 text-left transition-colors',
                    on ? 'border-gold bg-gold/12' : 'border-line-strong bg-raised hover:border-gold/70',
                  )}
                >
                  <span aria-hidden className={cn('grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border-2', on ? 'border-gold' : 'border-ink-2/60')}>
                    {on && <span className="h-2 w-2 rounded-full bg-gold" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-muted">{o.label}</span>
                    <span className="block text-ink tabular-nums">{formatIsbn(o.isbn)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }
  }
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
  add: (it: PhotoItem) => AddTarget;
  verify: (it: PhotoItem) => void;
  unbarcode: (it: PhotoItem) => void;
};

/** Denemede satırın ek bilgisi: kaydedilenin "gerçekte" ne olacağı, okuma ayrıntısı. */
type DemoRow = { note: (bookId: string, added: boolean) => ReactNode };

function ReviewRow({ row, books, shelves, shelf, online, a, first, last, demo }: {
  row: PRow;
  books: Map<string, Book>;
  shelves: Map<string, Shelf>;
  shelf: Shelf;
  online: boolean;
  a: RowActions;
  first: boolean;
  last: boolean;
  demo?: DemoRow;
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
          {book ? <BookLine book={book} shelves={shelves} here={shelf.id} origin={!!demo} /> : <p className="t-ui text-coral">Kayıt bulunamadı (silinmiş olabilir).</p>}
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
                    <BookLine book={books.get(id)!} shelves={shelves} here={shelf.id} origin={!!demo} />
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
        <AddButton key="e" variant="ghost" target={a.add(it)}>
          Katalogda yok
        </AddButton>,
      );
      break;
    }
    case 'yok':
      tone = 'text-gold';
      status = 'Katalogda bulunamadı';
      body = it.read ? <ReadSummary read={it.read} /> : null;
      actions.push(
        <AddButton key="e" variant="secondary" target={a.add(it)}>
          Kitabı ekle
        </AddButton>,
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
          <Check className="h-3.5 w-3.5" aria-hidden /> {demo ? (row.added ? 'Deneme listesine eklendi' : 'Denemede kaydedildi') : row.added ? 'Eklendi ve rafa kondu' : 'Kaydedildi'}
        </span>
      );
      body = (
        <>
          {book ? <p className="line-clamp-1 font-serif text-[15px] text-ink">{d.title(book.title)}</p> : <p className="t-ui-s text-muted">Kayıt</p>}
          {demo?.note(row.bookId, row.added)}
        </>
      );
      break;
    }
  }
  const open = !saved && row.kind !== 'atla';
  if (open && it.barcode && it.status === 'hata' && row.kind !== 'hata') {
    // Künye okunamadı ama barkodla eşleşti: künyeyi yeniden okutmak da mümkün
    actions.push(
      <Button key="r" size="s" variant="ghost" className="h-11" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={() => a.retry(it)}>
        Künyeyi yeniden oku
      </Button>,
    );
  }
  if (open) {
    actions.push(
      it.barcode ? (
        <Button key="b" size="s" variant="ghost" className="h-11" icon={<X className="h-4 w-4" aria-hidden />} onClick={() => a.unbarcode(it)}>
          Barkodu kaldır
        </Button>
      ) : (
        <Button key="b" size="s" variant="ghost" className="h-11" icon={<ScanBarcode className="h-4 w-4" aria-hidden />} onClick={() => a.verify(it)}>
          {it.read?.isbns.length ? 'Barkodla doğrula' : 'Barkodu okut'}
        </Button>
      ),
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
        {open && <BarcodeLine item={it} onPick={(i) => a.pickIsbn(it, i)} />}
        {demo && it.read && <ReadDetail read={it.read} ms={it.readMs} />}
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

/** Deneme kipi (K-53): kütüphaneye hiçbir şey yazılmaz; eşleştirme deneme listesiyle (istenirse katalogla da). */
export type PhotoDemo = {
  state: DemoState;
  /** Deneme listesindeki kitaplar, katalog kaydı biçiminde. */
  books: Book[];
  /** Denemede kaydet: yalnız deneme listesine (katalog kitapları için not). Aynı kitap iki kez seçildiyse hata. */
  save: (plan: PlaceItem[], photoIds: string[]) => void;
  undo: () => void;
  reset: () => void;
  /** "Kitabı ekle": deneme listesine ekleme penceresi; eklenince `done(kimlik)`. */
  requestAdd: (it: PhotoItem, done: (id: string) => void) => void;
  /** Evdeki kitaplar paneli. */
  panel: ReactNode;
};

export function PhotoCount({ shelf, demo }: { shelf: Shelf; demo?: PhotoDemo }) {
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
  const [last, setLast] = useState<LastSave | null>(() => (typeof window === 'undefined' || demo ? null : loadLastSave(shelf.id)));
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const [preparing, setPreparing] = useState(0);
  // Barkodla doğrulama (K-55): künye kamerasında çekimden sonra; satırdan ayrı pencereyle
  const [barcodeOn, setBarcodeOnState] = useState(() => {
    try {
      return typeof window === 'undefined' || window.localStorage.getItem(BARCODE_PREF) !== '0';
    } catch {
      return true;
    }
  });
  const [watch, setWatch] = useState<Watch | null>(null);
  const watchRef = useRef<Watch | null>(null);
  useEffect(() => {
    watchRef.current = watch;
  });
  // Bekleme (ya da sonucu gösterme) süresi dolunca şerit kalkar
  useEffect(() => {
    if (!watch) return;
    const t = window.setTimeout(() => setWatch((w) => (w === watch ? null : w)), Math.max(0, watch.until - Date.now()));
    return () => window.clearTimeout(t);
  }, [watch]);
  const [verifyId, setVerifyId] = useState<string | null>(null);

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

  // Denemede eşleştirme: deneme listesi + (açıksa) katalog. Katalog yalnız okunur.
  const demoState = demo?.state ?? null;
  const demoList = demo?.books ?? null;
  const withCatalog = demoState?.catalog ?? true;
  const matchBooks = useMemo(() => (!demoList ? books : withCatalog ? [...books, ...demoList] : demoList), [books, demoList, withCatalog]);
  const allBooks = useMemo(() => {
    if (!demoList) return booksMap;
    const m = new Map(booksMap);
    for (const b of demoList) m.set(b.id, b);
    return m;
  }, [booksMap, demoList]);
  const index = useMemo(() => buildMatchIndex(matchBooks), [matchBooks]);
  const rows = useMemo(() => (s.items ? review(s.items, index, shelf.id) : []), [s.items, index, shelf.id]);
  const counts = countRows(rows);
  const plan = toPlace(rows);
  const firstPos = useMemo(() => (demoState ? demoNextPos(demoState) : nextPos(shelf.id)), [shelf.id, books, demoState]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Çekilen ya da seçilen fotoğrafları sırayla hazırla ve ekle (sıra çekim sırasıdır). */
  /** Yeni fotoğrafın kimliğiyle sonuçlanır (var olana kare eklendiyse ya da hazırlanamadıysa null). */
  const enqueue = useCallback(
    (work: () => Promise<Prepared>, into: string | null): Promise<string | null> => {
      setPreparing((n) => n + 1);
      const done = chain.current
        .then(async () => {
          const p = await work();
          if (into) {
            if (!s.addShot(into, p)) toast.error('Bu fotoğrafa en çok 3 kare eklenebilir.');
            return null;
          }
          return s.add([p], demoState ? demoNextPos(demoState) : nextPos(shelf.id))[0] ?? null;
        })
        .catch(() => {
          toast.error('Fotoğraf hazırlanamadı. Başka bir fotoğraf dene.');
          return null;
        })
        .finally(() => setPreparing((n) => n - 1));
      chain.current = done;
      return done;
    },
    [s, shelf.id, demoState],
  );

  const onShot = (r: { blob: Blob } | { canvas: HTMLCanvasElement }) => {
    const into = target;
    setTarget(null);
    const added = enqueue(() => ('blob' in r ? preparePhoto(r.blob) : prepareCanvas(r.canvas)), into);
    if (into) {
      toast('Kare eklendi; yeniden okunacak.');
      return;
    }
    if (!barcodeOn) return setWatch(null);
    // Yeni kitap: barkodu bu kitaba bağlanmak üzere beklenir (fotoğraf hazırlanınca okuma başlar)
    const key = Date.now();
    setWatch({ key, id: null, until: key + WATCH_MS, done: false, note: null });
    void added.then((id) => setWatch((w) => (w?.key !== key ? w : id ? { ...w, id } : null)));
  };

  const setBarcodeOn = (on: boolean) => {
    setBarcodeOnState(on);
    if (!on) setWatch(null);
    try {
      window.localStorage.setItem(BARCODE_PREF, on ? '1' : '0');
    } catch {
      // gizli pencere: bu oturumluk
    }
  };

  /** Künye kamerası barkod gördü: ISBN ise bekleyen kitaba bağlanır. */
  const onCodes = (codes: Code[]) => {
    const w = watchRef.current;
    if (!w?.id || w.done) return;
    const id = w.id;
    const warn = (note: string) => {
      feedback('attention', true);
      setWatch((x) => (x?.key === w.key ? { ...x, note } : x));
    };
    const isbn = codes.map((c) => barcodeIsbn(c.value)).find((x): x is string => !!x);
    if (!isbn) {
      // Raf etiketi (QR) sessizce geçilir; fiyat, dergi ya da ürün barkodu söylenir
      if (codes.some((c) => c.format !== 'qr_code')) warn('bu barkod ISBN değil (fiyat ya da dergi barkodu olabilir). Arkadaki 978 ile başlayan barkodu göster.');
      return;
    }
    const other = s.current().find((x) => x.id !== id && x.barcode === isbn);
    if (other) return warn(`bu barkod ${other.pos}. fotoğrafa bağlı. Bu kitabın kendi barkodunu göster.`);
    if (!s.setBarcode(id, isbn)) return;
    // Künye okunmuş ve ISBN farklıysa dikkat sesi (künye sonra okunursa şerit kendiliğinden güncellenir)
    const it = s.current().find((x) => x.id === id);
    feedback(it && barcodeState(it)?.kind === 'farkli' ? 'attention' : 'ok', true);
    setWatch((x) => (x?.key === w.key ? { ...x, done: true, note: null, until: Date.now() + RESULT_MS } : x));
  };

  /** Satırdan "Barkodla doğrula": okunan barkod o fotoğrafa bağlanır, sonuç bildirilir. */
  const onVerified = (raw: string) => {
    const id = verifyId;
    const isbn = barcodeIsbn(raw);
    if (!id || !isbn) return;
    setVerifyId(null);
    const other = s.current().find((x) => x.id !== id && x.barcode === isbn);
    if (!s.setBarcode(id, isbn)) return;
    const it = s.current().find((x) => x.id === id);
    const st = it ? barcodeState(it) : null;
    if (!it || !st) return;
    const msg = barcodeMessage(st);
    const text = `${it.pos}. kitap: ${msg.text}`;
    if (other) toast.warning(`${text} Aynı barkod ${other.pos}. fotoğrafta da var; biri yanlış olabilir.`, { duration: 8000 });
    else if (msg.ok) toast.success(text);
    else toast.warning(text, { duration: 8000 });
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
        isbn: chosenIsbn(it),
        shelfId: shelf.id,
        pos: it.pos,
        seed: effectiveRead(it)?.title ?? '',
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
    add: (it) => (demo ? { onClick: () => requestAdd(it) } : { href: addHref(it) }),
    verify: (it) => setVerifyId(it.id),
    unbarcode: (it) => s.setBarcode(it.id, null),
  };

  /** Denemede "Kitabı ekle": deneme listesine eklenir, fotoğraf "eklendi" olur (gerçekte form rafa ve sıraya yazar). */
  function requestAdd(it: PhotoItem) {
    demo?.requestAdd(it, (id) => s.update(it.id, { choice: { kind: 'eklendi', id } }));
  }

  function addHref(it: PhotoItem) {
    const q = new URLSearchParams({ raf: shelf.id, sira: String(it.pos), kunye: it.id, donus: 'foto' });
    const isbn = chosenIsbn(it);
    if (isbn) q.set('isbn', isbn);
    return `/panel/ekle?${q}`;
  }

  /** Denemede kaydet: kütüphaneye yazılmaz, yalnız bu cihazdaki deneme listesine. */
  const saveDemo = (d: PhotoDemo) => {
    const ids = rows.filter((r) => r.kind === 'hazir').map((r) => r.item.id);
    try {
      d.save(plan, ids);
    } catch {
      toast.error('Aynı kitap iki fotoğrafa seçilmiş; birini değiştir.');
      return;
    }
    for (const r of rows) if (r.kind === 'hazir') s.update(r.item.id, { savedBook: r.bookId });
    navigator.vibrate?.(25);
    toast.success(`Denemede ${formatNumber(plan.length)} kitap kaydedildi. Kütüphaneye hiçbir şey yazılmadı.`);
  };

  const save = async () => {
    if (!plan.length || saving) return;
    if (demo) return saveDemo(demo);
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
    if (demo) {
      const items = demo.state.last?.items ?? [];
      demo.undo();
      for (const id of items) s.update(id, { savedBook: null });
      toast.success('Son deneme kaydı geri alındı.');
      return;
    }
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
    if (demo) {
      // Gerçek akış sayfadan çıkar; denemede sayfada kalınır, onay penceresini kapat.
      await s.clear();
      demo.reset();
      setConfirmFinish(false);
      setFilter('hepsi');
      setTarget(null);
      setWatch(null);
      setVerifyId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast('Deneme sıfırlandı. Evdeki kitaplar listen duruyor.');
      return;
    }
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
  const catalogInPlan = demo ? plan.filter((p) => !isDemoId(p.bookId)).length : 0;
  const lastCount = demo ? (demo.state.last ? demo.state.last.items.length : null) : last ? last.placements.length : null;
  const hasLast = lastCount != null;
  const demoRow: DemoRow | undefined = demo
    ? {
        note: (bookId) => {
          if (isDemoId(bookId)) {
            const b = demo.state.books.find((x) => x.id === bookId);
            if (!b) return null;
            const isbn = b.isbn || b.savedIsbn;
            return (
              <p className="t-ui-s text-ink-2 tabular-nums">
                Deneme listende: {b.pos != null ? `${b.pos}. sıra` : 'sırası yok'}
                {isbn ? ` · ISBN ${formatIsbn(isbn)}` : ''}
                {b.savedIsbn ? <span className="text-gold"> · künyeden yazıldı</span> : null}
              </p>
            );
          }
          const r = demo.state.results[bookId];
          if (!r) return null;
          return (
            <p className="t-ui-s text-ink-2 tabular-nums">
              Gerçek sayımda: {r.pos}. sıra{r.isbn ? ` · ISBN ${formatIsbn(r.isbn)} eklenecekti` : ''}. <span className="text-muted">Katalogdaki kayda dokunulmadı.</span>
            </p>
          );
        },
      }
    : undefined;
  const unsaved = rows.filter((r) => r.kind !== 'kayitli' && r.kind !== 'atla').length;
  const nextSlot = Math.max(firstPos, ...(s.items ?? []).map((x) => x.pos + 1));
  const targetItem = target ? s.items?.find((x) => x.id === target) : null;
  const watchItem = watch?.id ? (s.items?.find((x) => x.id === watch.id) ?? null) : null;
  const watchState = watch?.done && watchItem ? barcodeState(watchItem) : null;
  // Fotoğraf silindiyse ya da barkodu kaldırıldıysa şerit kalkar
  const watchView: WatchView | null =
    watch && (!watch.id || watchItem) && (!watch.done || watchState)
      ? { pos: watchItem?.pos ?? null, scanning: !watch.done && !!watch.id, note: watch.note, state: watchState }
      : null;
  const verifyItem = verifyId ? (s.items?.find((x) => x.id === verifyId) ?? null) : null;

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
      {demo ? (
        <header className="flex items-center gap-2">
          <Link href="/panel/sayim/fotograf" className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-m text-ink-2 hover:bg-card" aria-label="Fotoğrafla sayıma dön">
            <ArrowLeft className="h-5 w-5" aria-hidden />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate t-ui-s tracking-[.14em] text-gold uppercase">Fotoğrafla sayım · deneme</p>
            <h1 className="font-display text-[30px] leading-none text-ink">Deneme rafı</h1>
          </div>
        </header>
      ) : (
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
      )}

      {demo && (
        <div className="flex items-start gap-2.5 rounded-l border border-gold/45 bg-gold/8 px-4 py-3 t-ui-s text-ink-2">
          <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
          <p>
            <strong className="text-ink">Deneme: kütüphaneye hiçbir şey yazılmaz.</strong> Künyeler gerçekten okunur (yapay zekâ), eşleştirme gerçek sayımdakiyle aynı hesaplanır. Kaydettiklerin yalnız bu cihazdaki deneme listesine gider.
          </p>
        </div>
      )}
      {demo?.panel}

      {total === 0 && demo && (
        <ol className="grid gap-2 rounded-l border border-line bg-raised p-4 t-ui text-ink-2">
          <li>
            <strong className="text-ink">1.</strong> Evden 5–10 kitabı yan yana diz, bir rafmış gibi. İstersen önce birkaçının adını ve yazarını yukarıdaki listeye yaz: katalogdaki kayıtlar gibi, ISBN&apos;siz.
          </li>
          <li>
            <strong className="text-ink">2.</strong> Soldan sağa, her kitabı <strong className="text-ink">künye sayfasından</strong> aç (iç kapağın arkası) ve çek. Sayfa çerçeveyi doldursun, yazı net olsun.
          </li>
          <li>
            <strong className="text-ink">3.</strong> Aşağıdaki listede neyin okunduğuna ve hangi kayıtla eşleştiğine bak. “Denemede kaydet” de: gerçekte neyin yazılacağını görürsün.
          </li>
        </ol>
      )}
      {total === 0 && !demo && (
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
          key={verifyItem ? 'beklemede' : 'acik'}
          suspended={!!verifyItem}
          barcode={{ on: barcodeOn, setOn: setBarcodeOn, watch: watchView, onCodes }}
          onShot={onShot}
          onFiles={onFiles}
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
                    books={allBooks}
                    shelves={shelves}
                    shelf={shelf}
                    online={s.online}
                    a={actions}
                    demo={demoRow}
                    first={i === 0 || rows[i - 1]?.kind === 'kayitli'}
                    last={i === rows.length - 1 || rows[i + 1]?.kind === 'kayitli'}
                  />
                );
              })}
            </ul>
          )}
        </section>
      )}

      {(plan.length > 0 || hasLast) && (
        <div className="sticky bottom-[calc(76px+env(safe-area-inset-bottom))] z-10 flex flex-col gap-2 rounded-l border border-line-strong bg-raised/95 p-3 shadow-lift backdrop-blur-sm lg:bottom-4">
          {plan.length > 0 && (
            <>
              {demo ? (
                <p className="t-ui-s text-ink-2">
                  <strong className="text-ink">{formatNumber(plan.length)} kitap</strong> deneme rafına sırasıyla konacak
                  {isbnCount > 0 && <> · {formatNumber(isbnCount)} ISBN eklenecek</>}
                  {catalogInPlan > 0 && <> · {formatNumber(catalogInPlan)} tanesi katalogdaki gerçek kayıt: ona dokunulmaz, yalnız ne yazılacağı gösterilir</>}
                  {decide > 0 && <span className="text-gold"> · {formatNumber(decide)} fotoğraf karar bekliyor</span>}
                </p>
              ) : (
                <p className="t-ui-s text-ink-2">
                  <strong className="text-ink">{formatNumber(plan.length)} kitap</strong> {shelf.code} rafına sırasıyla yazılacak
                  {isbnCount > 0 && <> · {formatNumber(isbnCount)} ISBN eklenecek</>}
                  {moving > 0 && <> · {formatNumber(moving)} kitap başka raftan taşınacak</>}
                  {decide > 0 && <span className="text-gold"> · {formatNumber(decide)} fotoğraf karar bekliyor (sonra kaydedebilirsin)</span>}
                </p>
              )}
              <Button size="l" onClick={() => void save()} loading={saving} icon={<Check className="h-5 w-5" aria-hidden />}>
                {demo ? 'Denemede kaydet' : 'Kaydet'} ({formatNumber(plan.length)} kitap)
              </Button>
            </>
          )}
          {hasLast && plan.length === 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="t-ui-s text-ink-2">
                {demo ? 'Son deneme kaydı' : 'Son kayıt'}: <strong className="text-ink">{formatNumber(lastCount)} kitap</strong>
              </p>
              <div className="flex gap-1">
                <Button size="s" variant="ghost" className="h-11" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={() => void undoLast()}>
                  Geri al
                </Button>
                <Button size="s" variant="secondary" className="h-11" onClick={() => setConfirmFinish(true)}>
                  {demo ? 'Baştan başla' : 'Bitir'}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
      {total > 0 && !hasLast && plan.length === 0 && (
        <Button variant="ghost" className="self-center" onClick={() => setConfirmFinish(true)} icon={<Trash2 className="h-4 w-4" aria-hidden />}>
          {demo ? 'Fotoğrafları sil, baştan başla' : 'Fotoğrafları sil ve bitir'}
        </Button>
      )}

      <p className="flex items-start gap-2 t-ui-s text-muted">
        <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        {demo
          ? 'Fotoğraflar yalnız okunmak için gönderilir, sunucuda saklanmaz. Deneme kütüphanedeki hiçbir kitaba yazmaz; deneme listesi yalnız bu cihazda durur.'
          : 'Fotoğraflar yalnız okunmak için gönderilir, sunucuda saklanmaz; bu cihazda da “Bitir” deyince silinir. Kitaplara yalnız raf, sıra ve (eksikse) ISBN yazılır.'}
      </p>

      <PhotoViewer item={viewer} onClose={() => setViewer(null)} />
      <IsbnScanDialog
        open={!!verifyItem}
        onClose={() => setVerifyId(null)}
        title={verifyItem ? `${verifyItem.pos}. kitabın barkodu` : 'Barkodu okut'}
        description="Kitabın arka kapağındaki barkodu çerçeveye yatay tut. Künyeden okunan ISBN’le karşılaştırılır."
        onIsbn={onVerified}
      />
      <MatchSheet
        request={match}
        shelfCode={shelf.code}
        pos={match?.pos ?? null}
        onPick={(b) => {
          if (match) s.update(match.itemId, { choice: { kind: 'kitap', id: b.id } });
          setMatch(null);
        }}
        onClose={() => setMatch(null)}
        extra={demoList ?? undefined}
        catalog={withCatalog}
        onAdd={
          demo
            ? () => {
                const it = match ? s.items?.find((x) => x.id === match.itemId) : null;
                setMatch(null);
                if (it) requestAdd(it);
              }
            : undefined
        }
      />
      <ConfirmDialog
        open={confirmFinish}
        onOpenChange={setConfirmFinish}
        title={demo ? 'Deneme baştan başlasın mı?' : 'Fotoğraflar silinsin mi?'}
        description={
          demo
            ? 'Fotoğraflar ve denemede yapılan kayıtlar (sıralar, künyeden yazılan ISBN’ler) silinir. Evdeki kitaplar listen kalır.'
            : unsaved > 0
              ? `Kaydedilen kitaplar etkilenmez. Henüz kaydedilmemiş ${formatNumber(unsaved)} fotoğraf da silinir.`
              : 'Kaydedilen kitaplar etkilenmez; yalnız bu cihazdaki fotoğraflar silinir.'
        }
        confirmLabel={demo ? 'Baştan başla' : 'Sil ve bitir'}
        danger={!demo && unsaved > 0}
        onConfirm={finish}
      />
    </div>
  );
}
