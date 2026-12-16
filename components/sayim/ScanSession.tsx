'use client';
// Raf sayımı oturumu: raf sabit, kitaplar art arda okutulur. Bilinen ISBN → anında yerleşir; bilinmeyen →
// "Bu kitap hangisi?" (birkaç harf) ya da "Sonra eşleştir" (sıra ayrılır, kuyruğa). Her satır geri alınabilir.
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, BookX, Camera, Copy, Flashlight, Keyboard, RotateCcw, ScanBarcode, TriangleAlert, Volume2, VolumeX } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import { booksStore, useBooksMap, useHalls, useShelvesMap } from '@/lib/books/store';
import type { Shelf } from '@/lib/shelves/schema';
import { checkIsbn, formatIsbn, isbnKey, ISBN_REASON } from '@/lib/isbn';
import { addPending, dropPending, findByIsbn, nextPos, placeBook, placementIsCurrent, undoPlacement, type Placement } from '@/lib/sayim/mutations';
import { feedback, primeAudio, shelfFromQr, type Code } from '@/lib/sayim/scanner';
import { formatNumber } from '@/lib/format/number';
import { useScanner } from './useScanner';
import { MatchSheet, type MatchRequest } from './MatchSheet';
import { IsbnClash } from './IsbnClash';
import { CameraView } from './CameraView';
import { Button, IconButton } from '@/components/ui/Button';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { Cover } from '@/components/book/Cover';
import { useDisplay } from '@/components/book/Text';
import { cn } from '@/lib/utils';

type Status = 'placed' | 'moved' | 'same' | 'pending' | 'resolved' | 'undone' | 'error';
export type LogItem = {
  id: string;
  at: number;
  status: Status;
  isbn: string | null;
  bookId?: string;
  pos?: number;
  fromShelf?: string;
  placement?: Placement;
  pendingKey?: string;
  saving?: boolean;
  /** Yazma cihazda kuyrukta: sunucu onayı gelmedi, bağlantı gelince gönderilecek (H4). */
  queued?: boolean;
};

const SOUND_KEY = 'sayim:ses';
const logKey = (shelfId: string) => `sayim:kayit:${shelfId}`;

function loadLog(shelfId: string): LogItem[] {
  try {
    const raw = sessionStorage.getItem(logKey(shelfId));
    return raw ? (JSON.parse(raw) as LogItem[]).map((l) => ({ ...l, saving: false })) : [];
  } catch {
    return [];
  }
}

const uid = () => Math.random().toString(36).slice(2, 10);

function LogRow({ item, book, shelvesCode, onUndo, onOtherCopy, onResolve }: {
  item: LogItem;
  book?: Book;
  shelvesCode: string;
  onUndo: () => void;
  onOtherCopy: () => void;
  onResolve: () => void;
}) {
  const d = useDisplay();
  const label: Record<Status, string> = {
    placed: 'Yerleşti',
    moved: `${item.fromShelf ?? 'Başka raf'}’den taşındı`,
    same: 'Zaten bu rafta',
    pending: 'Eşleşme bekliyor',
    resolved: 'Bekleyenlerde eşleştirildi',
    undone: 'Geri alındı',
    error: 'Kaydedilemedi',
  };
  const tone = item.status === 'error' ? 'text-coral' : item.status === 'pending' || item.status === 'same' ? 'text-gold' : item.status === 'undone' ? 'text-muted' : 'text-ink-2';
  return (
    <li className={cn('flex items-center gap-3 py-2', item.status === 'undone' && 'opacity-55')}>
      <span className="w-10 shrink-0 text-center font-display text-[20px] leading-none text-gold lining-nums tabular-nums" aria-label={item.pos ? `${item.pos}. sıra` : undefined}>
        {item.pos ?? '·'}
      </span>
      <div className="w-8 shrink-0">{book ? <Cover book={book} /> : <div className="grid aspect-[2/3] place-items-center rounded-xs border border-dashed border-line text-muted"><ScanBarcode className="h-4 w-4" aria-hidden /></div>}</div>
      <div className="min-w-0 flex-1">
        <p className={cn('truncate font-serif text-[15px] text-ink', item.status === 'undone' && 'line-through')}>
          {book ? d.title(book.title) : item.isbn ? `ISBN ${formatIsbn(item.isbn)}` : 'Barkodsuz kitap'}
        </p>
        <p className={cn('flex items-center gap-1 truncate t-ui-s', tone)}>
          {item.saving ? 'Kaydediliyor…' : label[item.status]}
          {!item.saving && item.queued && item.status !== 'undone' && item.status !== 'error' ? <span className="text-amber"> · cihazda, gönderilecek</span> : null}
          {item.status !== 'pending' && item.status !== 'undone' && item.pos != null && <span className="text-muted"> · {shelvesCode} · {item.pos}</span>}
        </p>
      </div>
      {item.status === 'pending' && (
        <Button size="s" variant="secondary" onClick={onResolve}>
          Eşleştir
        </Button>
      )}
      {item.status === 'same' && (
        <Button size="s" variant="ghost" icon={<Copy className="h-4 w-4" aria-hidden />} onClick={onOtherCopy}>
          Başka nüsha
        </Button>
      )}
      {(item.status === 'placed' || item.status === 'moved' || item.status === 'pending') && !item.saving && (
        <IconButton label="Geri al" size="s" onClick={onUndo}>
          <RotateCcw className="h-4 w-4" aria-hidden />
        </IconButton>
      )}
    </li>
  );
}

function ManualIsbn({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (isbn: string) => void }) {
  const [v, setV] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const submit = () => {
    const c = checkIsbn(v);
    if (!c.ok) {
      setErr(ISBN_REASON[c.reason]);
      return;
    }
    setV('');
    setErr(null);
    onSubmit(c.isbn);
  };
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title="ISBN'i yaz"
      description="Barkod okunmuyorsa kitabın arkasındaki ya da künye sayfasındaki numarayı gir."
      footer={
        <Button className="w-full" onClick={submit}>
          Devam
        </Button>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          autoFocus
          inputMode="numeric"
          autoComplete="off"
          aria-label="ISBN"
          aria-invalid={!!err}
          aria-describedby={err ? 'isbn-hata' : undefined}
          value={v}
          onChange={(e) => {
            setV(e.target.value);
            setErr(null);
          }}
          placeholder="978…"
          className="h-12 w-full rounded-m border border-input bg-raised px-3 text-[18px] tracking-wider text-ink tabular-nums focus:border-gold focus:outline-none"
        />
        {err && (
          <p id="isbn-hata" className="mt-2 t-ui-s text-coral">
            {err}
          </p>
        )}
      </form>
    </ResponsiveDialog>
  );
}

export function ScanSession({ shelf, onSwitchShelf }: { shelf: Shelf; onSwitchShelf: (id: string) => void }) {
  const books = useBooksMap();
  const shelves = useShelvesMap();
  const halls = useHalls();
  const hall = halls.find((h) => h.id === shelf.hallId);
  const [log, setLog] = useState<LogItem[]>(() => (typeof window === 'undefined' ? [] : loadLog(shelf.id)));
  const [match, setMatch] = useState<MatchRequest | null>(null);
  // iPhone: bip sesi için ses bağlamı ilk dokunuşta açılır
  useEffect(() => {
    const on = () => primeAudio();
    window.addEventListener('pointerdown', on, { once: true });
    window.addEventListener('keydown', on, { once: true });
    return () => {
      window.removeEventListener('pointerdown', on);
      window.removeEventListener('keydown', on);
    };
  }, []);
  const [manual, setManual] = useState(false);
  const [clash, setClash] = useState<{ book: Book; req: MatchRequest } | null>(null);
  const [flash, setFlash] = useState<{ kind: 'ok' | 'attention' | 'same'; n: number } | null>(null);
  const [sound, setSound] = useState(() => typeof window !== 'undefined' && localStorage.getItem(SOUND_KEY) !== '0');
  const issued = useRef(0);

  useEffect(() => {
    try {
      sessionStorage.setItem(logKey(shelf.id), JSON.stringify(log.slice(0, 80).map(({ saving: _s, ...l }) => l)));
    } catch {
      // kota: önemli değil
    }
  }, [log, shelf.id]);

  const signal = useCallback(
    (kind: 'ok' | 'attention' | 'same') => {
      feedback(kind, sound);
      setFlash((f) => ({ kind, n: (f?.n ?? 0) + 1 }));
    },
    [sound],
  );

  const patch = (id: string, p: Partial<LogItem>) => setLog((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const push = (item: LogItem) => setLog((l) => [item, ...l].slice(0, 200));

  const takePos = () => {
    const p = nextPos(shelf.id, issued.current);
    issued.current = p;
    return p;
  };

  /** Kitabı bu rafa yerleştirir; yazma beklenmez (satır "kaydediliyor" → sonuç). */
  const place = (book: Book, isbn: string | null, opts: { pendingKey?: string; pos?: number | null; logId?: string } = {}) => {
    const pos = opts.pos ?? takePos();
    if (opts.pos != null && opts.pos > issued.current) issued.current = opts.pos;
    const from = book.location && book.location !== shelf.id ? shelves.get(book.location)?.code ?? 'başka raf' : undefined;
    const writeIsbn = isbn && book.isbn !== isbn ? isbn : null;
    const { placement, saved } = placeBook(book.id, shelf.id, pos, writeIsbn, opts.pendingKey);
    const id = opts.logId ?? uid();
    const item: LogItem = { id, at: Date.now(), status: from ? 'moved' : 'placed', isbn, bookId: book.id, pos, fromShelf: from, placement, saving: true };
    if (opts.logId) patch(id, item);
    else push(item);
    signal('ok');
    saved.then(
      (r) => patch(id, { saving: false, queued: !r.synced }),
      () => {
        patch(id, { saving: false, status: 'error' });
        signal('attention');
        toast.error('Kaydedilemedi. Bağlantını kontrol edip yeniden okut.');
      },
    );
  };

  const handleIsbn = (isbn: string) => {
    const matches = findByIsbn(isbn);
    if (!matches.length) {
      signal('attention');
      setMatch({ isbn, shelfId: shelf.id });
      return;
    }
    const here = matches.filter((b) => b.location === shelf.id && b.shelfPos != null);
    const elsewhere = matches.filter((b) => !(b.location === shelf.id && b.shelfPos != null));
    if (here.length) {
      // Aynı kitabı yeniden okutmuş olabilir ya da ikinci nüsha: kullanıcı satırdan "Başka nüsha" der.
      signal('same');
      push({ id: uid(), at: Date.now(), status: 'same', isbn, bookId: here[0].id, pos: here[0].shelfPos ?? undefined });
      return;
    }
    place(elsewhere[0], isbn);
  };

  const onCode = (c: Code) => {
    const qr = shelfFromQr(c.value);
    if (qr) {
      if (qr === shelf.id) return;
      const s = shelves.get(qr);
      if (!s) {
        toast.error('Bu etiketin rafı kitaplıkta yok (silinmiş olabilir).');
        return;
      }
      toast(`Raf değişti: ${s.code}`);
      onSwitchShelf(qr);
      return;
    }
    const check = checkIsbn(c.value);
    if (!check.ok) {
      signal('attention');
      toast.error(check.reason === 'isbn-degil' ? 'Bu barkod ISBN değil. Kitabın arkasındaki 978/979 ile başlayan barkodu okut.' : ISBN_REASON[check.reason]);
      return;
    }
    handleIsbn(check.isbn);
  };

  // Pencere açıkken (eşleştirme, elle ISBN, ISBN çakışması) okutma durur: arkada başka kitap okunmasın
  const scanner = useScanner({ active: true, paused: !!match || manual || !!clash, onCode });

  const onPick = (book: Book) => {
    const req = match;
    if (!req) return;
    setMatch(null);
    if (req.isbn && book.isbn && isbnKey(book.isbn) !== req.isbn) {
      setClash({ book, req });
      return;
    }
    place(book, req.isbn, { pendingKey: req.pendingKey, pos: req.pos ?? null, logId: req.pendingKey ? log.find((l) => l.pendingKey === req.pendingKey)?.id : undefined });
  };

  const later = () => {
    const req = match;
    if (!req?.isbn) return;
    setMatch(null);
    const pos = takePos();
    const { key, saved } = addPending(shelf.id, req.isbn, pos);
    const id = uid();
    push({ id, at: Date.now(), status: 'pending', isbn: req.isbn, pos, pendingKey: key, saving: true });
    saved.then(
      (r) => patch(id, { saving: false, queued: !r.synced }),
      () => patch(id, { saving: false, status: 'error' }),
    );
  };

  const undo = async (item: LogItem) => {
    if (item.placement && !placementIsCurrent(item.placement)) {
      toast.error('Bu kitap o zamandan beri başka bir yere konmuş. Geri almak o işlemi bozar; gerekirse kitabın sayfasından düzelt.');
      return;
    }
    try {
      if (item.status === 'pending' && item.pendingKey) await dropPending(shelf.id, item.pendingKey);
      else if (item.placement) await undoPlacement(item.placement);
      patch(item.id, { status: 'undone' });
      // Son verilen sıra geri alındıysa yeniden kullanılabilir.
      if (item.pos === issued.current) issued.current = Math.max(0, item.pos - 1);
    } catch {
      toast.error('Geri alınamadı. Bağlantını kontrol et.');
    }
  };

  const errorText =
    scanner.state.phase === 'error'
      ? {
          denied: 'Kamera izni verilmedi. Tarayıcı ayarlarından bu siteye kamera izni ver; ya da ISBN’i elle yaz.',
          missing: 'Bu cihazda kamera bulunamadı. ISBN’i elle yazabilirsin.',
          insecure: 'Kamera yalnız güvenli bağlantıda (https) açılır.',
          other: 'Kamera açılamadı. Sayfayı yenile ya da ISBN’i elle yaz.',
          detector: 'Barkod okuyucu yüklenemedi. Bağlantını kontrol et; ISBN’i elle yazabilirsin.',
        }[scanner.state.kind]
      : null;

  const pendingNow = new Set((shelves.get(shelf.id) ?? shelf).pending.map((p) => p.key));
  const onShelf = [...books.values()].filter((b) => b.location === shelf.id);
  const counted = onShelf.filter((b) => b.shelfPos != null).length;
  // Yerel yazma anında depoya yansır; kayıttaki son sıra ise yazma yansımadan önceki anı kapatır.
  const next = Math.max(nextPos(shelf.id), ...log.filter((l) => l.status !== 'undone' && l.pos != null).map((l) => l.pos! + 1));

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-4 pt-3 pb-8">
      <header className="flex items-center gap-2">
        <Link href="/panel/sayim" className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-m text-ink-2 hover:bg-card" aria-label="Raf seçimine dön">
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate t-ui-s tracking-[.14em] text-gold uppercase">{halls.length > 1 && hall ? hall.name : 'Raf sayımı'}</p>
          <h1 className="font-display text-[30px] leading-none text-ink lining-nums tabular-nums">{shelf.code}</h1>
        </div>
        {scanner.torch.available && (
          <IconButton label={scanner.torch.on ? 'Feneri kapat' : 'Feneri aç'} onClick={() => void scanner.toggleTorch()} aria-pressed={scanner.torch.on}>
            <Flashlight className={cn('h-5 w-5', scanner.torch.on && 'text-gold')} aria-hidden />
          </IconButton>
        )}
        <Link
          href={`/panel/sayim/fotograf?raf=${encodeURIComponent(shelf.id)}`}
          className="grid h-11 w-11 place-items-center rounded-m text-ink-2 hover:bg-card hover:text-ink"
          aria-label="Fotoğrafla say (barkodsuz kitaplar)"
          title="Fotoğrafla say (barkodsuz kitaplar)"
        >
          <Camera className="h-5 w-5" aria-hidden />
        </Link>
        <IconButton
          label={sound ? 'Sesi kapat' : 'Sesi aç'}
          aria-pressed={sound}
          onClick={() => {
            const v = !sound;
            setSound(v);
            localStorage.setItem(SOUND_KEY, v ? '1' : '0');
          }}
        >
          {sound ? <Volume2 className="h-5 w-5" aria-hidden /> : <VolumeX className="h-5 w-5" aria-hidden />}
        </IconButton>
      </header>

      <CameraView videoRef={scanner.videoRef} phase={scanner.state.phase} errorText={errorText} flash={flash} />

      <p className="flex items-center justify-between t-ui-s text-ink-2" aria-live="polite">
        <span>
          Bu rafta <strong className="text-ink tabular-nums">{formatNumber(counted)}</strong> kitap sayıldı
          {shelf.pending.length > 0 && (
            <>
              {' · '}
              <span className="text-gold">{formatNumber(shelf.pending.length)} bekliyor</span>
            </>
          )}
        </span>
        <span className="tabular-nums">
          Sıradaki: <strong className="text-gold">{next}</strong>
        </span>
      </p>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" icon={<Keyboard className="h-4 w-4" aria-hidden />} onClick={() => setManual(true)}>
          ISBN yaz
        </Button>
        <Button variant="secondary" icon={<BookX className="h-4 w-4" aria-hidden />} onClick={() => setMatch({ isbn: null, shelfId: shelf.id })}>
          Barkodsuz kitap
        </Button>
      </div>

      <section aria-label="Bu oturumda okutulanlar" className="mt-1">
        {log.length === 0 ? (
          <div className="rounded-l border border-dashed border-line px-5 py-6 text-center">
            <ScanBarcode className="mx-auto mb-2 h-7 w-7 text-gold" aria-hidden />
            <p className="t-ui text-ink">Raftaki ilk kitaptan başla, soldan sağa.</p>
            <p className="mt-1 t-ui-s text-ink-2">Arkasındaki barkodu çerçeveye getir; okununca telefon titrer, sıradakine geçersin.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
              {log.map((raw) => {
              // Bekleyen okutma başka yerde (Bekleyenler ekranı, başka cihaz) eşleştirildiyse satır bayat kalmasın
              const item: LogItem =
                raw.status === 'pending' && !raw.saving && raw.pendingKey && !pendingNow.has(raw.pendingKey) ? { ...raw, status: 'resolved' } : raw;
              return (
              <LogRow
                key={item.id}
                item={item}
                book={item.bookId ? books.get(item.bookId) : undefined}
                shelvesCode={shelf.code}
                onUndo={() => void undo(item)}
                onResolve={() => item.isbn && setMatch({ isbn: item.isbn, pendingKey: item.pendingKey, pos: item.pos ?? null, shelfId: shelf.id })}
                onOtherCopy={() => {
                  scanner.forget();
                  setMatch({ isbn: item.isbn, exclude: findByIsbn(item.isbn ?? '').map((b) => b.id), shelfId: shelf.id });
                }}
              />
              );
            })}
          </ul>
        )}
      </section>

      <MatchSheet
        request={match}
        shelfCode={shelf.code}
        pos={match ? (match.pos ?? next) : null}
        onPick={onPick}
        onLater={match && !match.pendingKey ? later : undefined}
        onClose={() => setMatch(null)}
      />
      <ManualIsbn
        open={manual}
        onClose={() => setManual(false)}
        onSubmit={(isbn) => {
          setManual(false);
          handleIsbn(isbn);
        }}
      />
      <IsbnClash
        clash={clash && clash.req.isbn ? { book: clash.book, isbn: clash.req.isbn } : null}
        onReplace={() => {
          if (!clash) return;
          setClash(null);
          place(clash.book, clash.req.isbn, { pendingKey: clash.req.pendingKey, pos: clash.req.pos ?? null });
        }}
        onKeep={() => {
          if (!clash) return;
          setClash(null);
          place(clash.book, null, { pendingKey: clash.req.pendingKey, pos: clash.req.pos ?? null });
        }}
        onCancel={() => setClash(null)}
      />
      <p className="mt-2 flex items-start gap-2 t-ui-s text-muted">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        Sıra numarası okutma sırasıdır. Rafı soldan sağa, üst kattan alta doğru okut.
      </p>
      <span className="sr-only" aria-live="assertive">
        {log[0] && log[0].status !== 'undone' ? `${log[0].pos ?? ''} ${booksStore.get(log[0].bookId ?? '')?.title ?? ''}` : ''}
      </span>
    </div>
  );
}
