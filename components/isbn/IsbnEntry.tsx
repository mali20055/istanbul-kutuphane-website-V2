'use client';
// Rafsız ISBN girişi (K-56): raflar belli değilken de kitaplara ISBN yazılsın. Barkodu okut ya da ISBN'i yaz →
// kitap ISBN'le, yoksa künyesindeki adla (K-29 kaynakları), o da olmazsa yazdığın adla bulunur → "Bu kitap" →
// kayda YALNIZ ISBN yazılır (merge, geri alınabilir); raf, sıra ve öteki alanlara dokunulmaz.
// Okutmalar bu cihazdaki listede durur: kitap seçilmeden kalanlara sonra dönülür.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Camera, CameraOff, Flashlight, History, ScanBarcode, Trash2, Volume2, VolumeX } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import { useBooks, useBooksMap, useHalls, useShelvesMap, useSyncStatus } from '@/lib/books/store';
import { buildMatchIndex } from '@/lib/sayim/photo-match';
import { byIsbn, byName, verdictOf } from '@/lib/sahaf/check';
import { lookupIsbnAll, type LookupState } from '@/lib/isbn-lookup/client';
import { checkIsbn, formatIsbn, isbnKey, ISBN_REASON } from '@/lib/isbn';
import { feedback, primeAudio, type Code } from '@/lib/sayim/scanner';
import { IsbnWriteError, setIsbn, undoIsbn } from '@/lib/isbn-entry/mutations';
import { LOG_KEY, openEntries, parseLog, serializeLog, touch, type Entry } from '@/lib/isbn-entry/log';
import { writeErrorMessage } from '@/lib/books/write-feedback';
import { formatNumber } from '@/lib/format/number';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { useScanner } from '@/components/sayim/useScanner';
import { CameraView } from '@/components/sayim/CameraView';
import { useDisplay } from '@/components/book/Text';
import { Button, IconButton } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import type { Places } from '@/components/sahaf/SahafResult';
import { cardTitle, IsbnEntryCard } from './IsbnEntryCard';
import { cn } from '@/lib/utils';

const SOUND_KEY = 'isbn-giris:ses';
const SHOWN = 40;
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const timeFmt = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' });
const dayFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' });

function loadLog(): Entry[] {
  try {
    return parseLog(localStorage.getItem(LOG_KEY));
  } catch {
    return [];
  }
}

type Look = LookupState & { offline: boolean };

export function IsbnEntry() {
  const books = useBooks();
  const booksMap = useBooksMap();
  const status = useSyncStatus();
  const shelves = useShelvesMap();
  const hallList = useHalls();
  const display = useDisplay();
  const places = useMemo<Places>(() => ({ shelves, halls: new Map(hallList.map((h) => [h.id, h])) }), [shelves, hallList]);

  const coarse = useMediaQuery('(pointer: coarse)');
  const [camChoice, setCamChoice] = useState<boolean | null>(null);
  const camOn = camChoice ?? coarse;
  const [sound, setSound] = useState(() => localStorage.getItem(SOUND_KEY) !== '0');
  const [log, setLog] = useState<Entry[]>(loadLog);
  const logRef = useRef(log);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [typedErr, setTypedErr] = useState<string | null>(null);
  const [looks, setLooks] = useState<Record<string, Look>>({});
  const [retry, setRetry] = useState(0);
  const [flash, setFlash] = useState<{ kind: 'ok' | 'attention' | 'same'; n: number } | null>(null);
  const [clash, setClash] = useState<{ book: Book; entryId: string } | null>(null);
  const [searching, setSearching] = useState(false);
  const [clearAsk, setClearAsk] = useState(false);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Liste bu cihazda saklanır (sekme kapansa da kalır)
  useEffect(() => {
    logRef.current = log;
    try {
      localStorage.setItem(LOG_KEY, serializeLog(log));
    } catch {
      // kota ya da özel mod: liste yalnız bu oturumda kalır
    }
  }, [log]);

  const commitLog = (next: Entry[]) => {
    logRef.current = next;
    setLog(next);
  };
  const patch = useCallback((id: string, p: Partial<Entry>) => {
    setLog((l) => {
      const next = l.map((e) => (e.id === id ? { ...e, ...p } : e));
      logRef.current = next;
      return next;
    });
  }, []);

  const signal = useCallback(
    (kind: 'ok' | 'attention' | 'same') => {
      feedback(kind, sound);
      setFlash((f) => ({ kind, n: (f?.n ?? 0) + 1 }));
    },
    [sound],
  );

  const current = currentId ? (log.find((e) => e.id === currentId) ?? null) : null;
  const booksMapRef = useRef(booksMap);
  useEffect(() => {
    booksMapRef.current = booksMap;
  });

  /** Okutulan ya da yazılan ISBN: listeye (ya da listedeki satırına) gider, kartı açılır. */
  const show = useCallback(
    (isbn: string, opts: { quiet?: boolean } = {}) => {
      const cur = logRef.current.find((e) => e.id === currentId);
      if (cur?.isbn === isbn) return; // aynı barkod kamerada durmaya devam ediyor
      const r = touch(logRef.current, isbn, Date.now(), uid);
      commitLog(r.list);
      setCurrentId(r.id);
      if (!opts.quiet) {
        // ISBN kayıtlıysa yapılacak bir şey yok (iki kısa ses); değilse tek ses: okundu, kitabı seç
        const registered = [...booksMapRef.current.values()].some((b) => b.isbn && isbnKey(b.isbn) === isbn);
        signal(registered ? 'same' : 'ok');
      }
      requestAnimationFrame(() => document.getElementById('isbn-kart')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    },
    [currentId, signal],
  );
  const onCode = useCallback(
    (c: Code) => {
      const check = checkIsbn(c.value);
      if (!check.ok) {
        signal('attention');
        toast.error(check.reason === 'isbn-degil' ? 'Bu barkod ISBN değil. Kitabın arkasındaki 978 ya da 979 ile başlayan barkodu okut.' : ISBN_REASON[check.reason]);
        return;
      }
      show(check.isbn);
    },
    [show, signal],
  );

  // Arama kutusuna yazarken ve onay penceresi açıkken okuma durur: arkada başka kitabın barkodu kartı değiştirmesin
  const scanner = useScanner({ active: camOn, paused: !!clash || searching || clearAsk, onCode });

  useEffect(() => {
    const on = () => primeAudio();
    window.addEventListener('pointerdown', on, { once: true });
    window.addEventListener('keydown', on, { once: true });
    return () => {
      window.removeEventListener('pointerdown', on);
      window.removeEventListener('keydown', on);
    };
  }, []);

  // ---- Okutulan ISBN'in sonucu (Sahaf moduyla aynı yol) ----
  const catalogReady = books.length > 0 || status.phase === 'ready';
  const hasCard = !!current;
  const idx = useMemo(() => (hasCard ? buildMatchIndex(books) : null), [books, hasCard]);
  const exactIds = useMemo(() => (current && idx ? byIsbn(current.isbn, idx) : []), [current, idx]);
  const exact = useMemo(() => exactIds.map((id) => booksMap.get(id)).filter((b): b is Book => !!b), [exactIds, booksMap]);
  const needLookup = !!current && !!idx && catalogReady && exactIds.length === 0 && current.status !== 'yazildi';
  const lookIsbn = needLookup ? current.isbn : null;
  useEffect(() => {
    if (!lookIsbn) return;
    let alive = true;
    void lookupIsbnAll(lookIsbn, (s) => setLooks((prev) => ({ ...prev, [s.isbn]: { ...s, offline: !navigator.onLine } })), () => alive);
    return () => {
      alive = false;
    };
  }, [lookIsbn, retry]);
  const look = current ? (looks[current.isbn] ?? null) : null;
  const name = useMemo(() => (current && idx && look && !exactIds.length ? byName(current.isbn, look.candidates, idx) : null), [current, idx, look, exactIds.length]);
  const verdict = verdictOf({ catalogReady, exact: exactIds.length, name, look });

  // ---- Yazma ----
  const write = (book: Book, entry: Entry, replace = false) => {
    let res: ReturnType<typeof setIsbn>;
    try {
      res = setIsbn(book.id, entry.isbn, { replace });
    } catch (e) {
      if (e instanceof IsbnWriteError && e.kind === 'baska' && !replace) {
        setClash({ book, entryId: entry.id });
        return;
      }
      toast.error(e instanceof Error ? e.message : 'Yazılamadı.');
      return;
    }
    const fields: Partial<Entry> = { status: 'yazildi', bookId: book.id, prev: res.write.prev, replaced: replace || undefined, saving: true, queued: false, at: Date.now() };
    let id = entry.id;
    if (entry.status === 'yazildi') {
      // Başka bir nüsha: aynı ISBN için yeni satır
      id = uid();
      commitLog([{ id, isbn: entry.isbn, ...fields } as Entry, ...logRef.current]);
      setCurrentId(id);
    } else patch(id, fields);
    signal('ok');
    const target = id;
    res.saved.then(
      (r) => patch(target, { saving: false, queued: !r.synced }),
      (err: unknown) => {
        patch(target, { saving: false, status: 'hata' });
        signal('attention');
        toast.error(writeErrorMessage(err));
      },
    );
    // Masaüstünde barkod okuyucuyla sıradaki kitap: odak ISBN kutusuna döner
    if (!coarse) requestAnimationFrame(() => inputRef.current?.focus());
  };

  const pick = (book: Book) => {
    if (!current) return;
    if (book.isbn && isbnKey(book.isbn) === current.isbn) {
      toast('Bu kitabın kaydında bu ISBN zaten yazılı.');
      return;
    }
    if (book.isbn) {
      setClash({ book, entryId: current.id });
      return;
    }
    write(book, current);
  };

  const undo = async (e: Entry) => {
    if (!e.bookId || !e.prev) return;
    try {
      const ok = await undoIsbn({ bookId: e.bookId, isbn: e.isbn, prev: e.prev });
      if (ok) {
        patch(e.id, { status: 'geri', queued: false });
        toast('Geri alındı: kitabın ISBN’i eski hâline döndü.');
      } else toast.error('Bu kitabın ISBN’i o zamandan beri değişmiş; geri alınmadı.');
    } catch (err) {
      toast.error(writeErrorMessage(err));
    }
  };

  const submitTyped = () => {
    const c = checkIsbn(typed);
    if (!c.ok) {
      setTypedErr(ISBN_REASON[c.reason]);
      return;
    }
    setTyped('');
    setTypedErr(null);
    show(c.isbn);
  };

  // ---- Liste ve ilerleme ----
  const registered = useCallback((isbn: string) => books.some((b) => b.isbn && isbnKey(b.isbn) === isbn), [books]);
  const counts = useMemo(() => {
    const withIsbn = books.filter((b) => !!b.isbn).length;
    return { withIsbn, total: books.length, written: log.filter((e) => e.status === 'yazildi').length, open: openEntries(log, registered).length };
  }, [books, log, registered]);
  const pct = counts.total ? Math.round((counts.withIsbn / counts.total) * 100) : 0;
  const openSet = useMemo(() => new Set(openEntries(log, registered).map((e) => e.id)), [log, registered]);
  const rows = (onlyOpen ? log.filter((e) => openSet.has(e.id)) : log).slice(0, SHOWN);

  const errorText =
    scanner.state.phase === 'error'
      ? {
          denied: 'Kamera izni verilmedi. Tarayıcı ayarlarından bu siteye kamera izni ver; ya da ISBN’i aşağıya yaz.',
          missing: 'Bu cihazda kamera bulunamadı. ISBN’i aşağıya yazabilirsin.',
          insecure: 'Kamera yalnız güvenli bağlantıda (https) açılır.',
          other: 'Kamera açılamadı. Sayfayı yenile ya da ISBN’i aşağıya yaz.',
          detector: 'Barkod okuyucu yüklenemedi. Bağlantını kontrol et; ISBN’i aşağıya yazabilirsin.',
        }[scanner.state.kind]
      : null;

  const clashBook = clash ? booksMap.get(clash.book.id) : undefined;
  const clashEntry = clash ? log.find((e) => e.id === clash.entryId) : undefined;
  const today = new Date().toDateString();

  const controls = (
    <div className="flex items-center justify-end gap-1">
      {camOn && scanner.torch.available && (
        <IconButton label={scanner.torch.on ? 'Feneri kapat' : 'Feneri aç'} onClick={() => void scanner.toggleTorch()} aria-pressed={scanner.torch.on}>
          <Flashlight className={cn('h-5 w-5', scanner.torch.on && 'text-gold')} aria-hidden />
        </IconButton>
      )}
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
      <Button variant="ghost" size="m" icon={camOn ? <CameraOff className="h-4.5 w-4.5" aria-hidden /> : <Camera className="h-4.5 w-4.5" aria-hidden />} onClick={() => setCamChoice(!camOn)}>
        {camOn ? 'Kamerayı kapat' : 'Kamerayla okut'}
      </Button>
    </div>
  );

  return (
    <>
      <PageHead
        id="isbn-giris"
        className="max-lg:hidden"
        title="ISBN girişi"
        word={WORDS.sayim}
        plate="kasimpasa"
        inner="max-w-[1100px] px-4 md:px-6"
        lede="Raf gerekmez. Kitabın barkodunu okut ya da ISBN’ini yaz, kitabı seç: kayda yalnız ISBN yazılır; rafı ve sırası değişmez."
      />
      <div className="mx-auto grid w-full max-w-[1100px] gap-5 px-4 pt-3 pb-10 md:px-6 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-5 lg:pt-2">
        <div className="flex min-w-0 flex-col gap-3 lg:col-start-1 lg:row-start-1">
          {/* Telefonda başlık üst çubukta (pageTitle); burada yalnız ekran okuyucu için */}
          <h1 className="sr-only lg:hidden">ISBN girişi</h1>
          <div className="rounded-l border border-line bg-raised p-3.5">
            <div className="flex items-baseline justify-between gap-3 t-ui-s text-ink-2">
              <span>
                ISBN’i kayıtlı: <strong className="text-ink tabular-nums">{formatNumber(counts.withIsbn)}</strong> / {formatNumber(counts.total)} kitap
              </span>
              <span className="tabular-nums">%{pct}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-card" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="ISBN’i kayıtlı kitaplar">
              <div className="h-full rounded-full bg-gold transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>

          {controls}

          {camOn ? (
            <CameraView videoRef={scanner.videoRef} phase={scanner.state.phase} errorText={errorText} flash={flash} camera={scanner.camera} onPhoto={scanner.scanFile} />
          ) : (
            <div className="hidden rounded-l border border-dashed border-line px-5 py-6 text-center lg:block">
              <ScanBarcode className="mx-auto mb-2 h-7 w-7 text-gold" aria-hidden />
              <p className="t-ui text-ink">ISBN’i yaz ya da barkod okuyucuyla okut.</p>
              <p className="mt-1 t-ui-s text-ink-2">Bilgisayara takılı barkod okuyucu da çalışır: kutuya odaklan, okut, kitap gelir.</p>
            </div>
          )}

          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              submitTyped();
            }}
            className="flex flex-col gap-1.5"
          >
            <label htmlFor="isbn-giris-kutu" className="t-ui-s text-ink-2">
              ISBN (barkod yoksa künye sayfasında yazar)
            </label>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                id="isbn-giris-kutu"
                value={typed}
                onChange={(e) => {
                  setTyped(e.target.value);
                  setTypedErr(null);
                }}
                inputMode="numeric"
                enterKeyHint="go"
                autoComplete="off"
                autoFocus={!coarse}
                aria-invalid={!!typedErr}
                aria-describedby={typedErr ? 'isbn-giris-hata' : undefined}
                placeholder="978…"
                className="h-12 min-w-0 flex-1 rounded-s border border-input bg-card px-3 text-[18px] tracking-wider text-ink tabular-nums outline-none placeholder:text-muted focus:border-gold aria-[invalid=true]:border-coral"
              />
              <Button type="submit" className="h-12">
                Bul
              </Button>
            </div>
            {typedErr && (
              <p id="isbn-giris-hata" className="t-ui-s text-coral" role="alert">
                {typedErr}
              </p>
            )}
          </form>
        </div>

        <div id="isbn-kart" className="min-w-0 scroll-mt-20 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <p className="sr-only" aria-live="polite">
            {current ? `${formatIsbn(current.isbn)}: ${cardTitle(current, verdict)}` : ''}
          </p>
          {current ? (
            <IsbnEntryCard
              key={current.id}
              entry={current}
              verdict={verdict}
              exact={exact}
              name={name}
              look={look}
              books={booksMap}
              places={places}
              onPick={pick}
              onUndo={() => void undo(current)}
              onRetry={() => setRetry((n) => n + 1)}
              onIsbn={(isbn) => show(isbn)}
              onSearchFocus={setSearching}
            />
          ) : (
            <div className="rounded-l border border-line bg-raised/50 px-5 py-8 text-center">
              <p className="font-serif text-[19px] text-ink">Okuttuğun kitap burada görünür.</p>
              <p className="mx-auto mt-2 max-w-[46ch] t-ui-s leading-relaxed text-ink-2">
                Kitabı ISBN’le, yoksa künyesindeki adla bulup sorarım; “Bu kitap” deyince kayda yalnız ISBN yazılır. Bulamazsam adından birkaç harf yazarsın.
              </p>
            </div>
          )}
        </div>

        {log.length > 0 && (
          <section aria-labelledby="isbn-gecmis" className="min-w-0 lg:col-start-1 lg:row-start-2">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <h2 id="isbn-gecmis" className="t-eyebrow flex items-center gap-2 text-muted">
                <History className="h-3.5 w-3.5" aria-hidden /> Bu cihazda okuttukların
              </h2>
              <Button variant="ghost" size="s" icon={<Trash2 className="h-4 w-4" aria-hidden />} onClick={() => setClearAsk(true)}>
                Listeyi temizle
              </Button>
            </div>
            <p className="mb-2 t-ui-s text-ink-2">
              <strong className="text-ink tabular-nums">{formatNumber(counts.written)}</strong> kitaba ISBN yazıldı
              {counts.open > 0 && (
                <>
                  {' · '}
                  <span className="text-amber">{formatNumber(counts.open)} okutmada kitap seçilmedi</span>
                </>
              )}
            </p>
            {counts.open > 0 && (
              <div className="mb-2 inline-flex rounded-m border border-line p-0.5" role="group" aria-label="Listede göster">
                {[
                  { v: false, l: 'Hepsi' },
                  { v: true, l: 'Kitap seçilmeyenler' },
                ].map((o) => (
                  <button
                    key={o.l}
                    type="button"
                    aria-pressed={onlyOpen === o.v}
                    onClick={() => setOnlyOpen(o.v)}
                    className={cn('min-h-11 rounded-s px-3 t-ui-s', onlyOpen === o.v ? 'bg-card text-ink' : 'text-ink-2 hover:text-ink')}
                  >
                    {o.l}
                  </button>
                ))}
              </div>
            )}
            <ul className="divide-y divide-line">
              {rows.map((e) => {
                const b = e.bookId ? booksMap.get(e.bookId) : undefined;
                const src = looks[e.isbn]?.candidates[0]?.title;
                const isReg = e.status !== 'yazildi' && registered(e.isbn);
                const label =
                  e.status === 'yazildi'
                    ? { t: e.saving ? 'Kaydediliyor' : e.queued ? 'Cihazda' : 'Yazıldı', c: e.queued ? 'border-amber/60 text-amber' : 'border-turquoise/50 text-turquoise' }
                    : isReg
                      ? { t: 'Zaten kayıtlı', c: 'border-line-strong text-ink-2' }
                      : e.status === 'geri'
                        ? { t: 'Geri alındı', c: 'border-line-strong text-muted' }
                        : e.status === 'hata'
                          ? { t: 'Yazılamadı', c: 'border-coral/60 text-coral' }
                          : { t: 'Kitap seçilmedi', c: 'border-amber/60 text-amber' };
                const at = new Date(e.at);
                return (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentId(e.id);
                        requestAnimationFrame(() => document.getElementById('isbn-kart')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
                      }}
                      aria-current={current?.id === e.id || undefined}
                      className={cn('flex min-h-12 w-full items-center gap-3 rounded-s px-2 py-1.5 text-left hover:bg-card', current?.id === e.id && 'bg-card/70')}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate t-ui text-ink">{b ? display.title(b.title) : (src ?? `ISBN ${formatIsbn(e.isbn)}`)}</span>
                        <span className="block t-ui-s tabular-nums text-muted">
                          {b || src ? `${formatIsbn(e.isbn)} · ` : ''}
                          {at.toDateString() === today ? timeFmt.format(at) : dayFmt.format(at)}
                        </span>
                      </span>
                      <span className={cn('shrink-0 rounded-xs border px-1.5 py-0.5 text-[12px] font-bold', label.c)}>{label.t}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {(onlyOpen ? openSet.size : log.length) > SHOWN && (
              <p className="mt-2 px-2 t-ui-s text-muted">Son {formatNumber(SHOWN)} okutma gösteriliyor; listede en çok 300 okutma tutulur.</p>
            )}
          </section>
        )}
      </div>

      <ConfirmDialog
        open={!!clash}
        onOpenChange={(o) => !o && setClash(null)}
        title="Bu kitapta başka bir ISBN kayıtlı"
        description={
          clashBook && clashEntry ? (
            <>
              Kayıtlı: <span className="tabular-nums">{formatIsbn(clashBook.isbn)}</span> · Okutulan: <span className="tabular-nums">{formatIsbn(clashEntry.isbn)}</span>. Çok ciltli
              kitaplarda her cildin, farklı baskılarda her baskının ISBN’i ayrıdır. Değiştirirsen kayıttaki ISBN yenisiyle değişir (geri alınabilir).
            </>
          ) : null
        }
        confirmLabel="Yeni ISBN’i yaz"
        onConfirm={() => {
          const c = clash;
          setClash(null);
          const e = c ? logRef.current.find((x) => x.id === c.entryId) : undefined;
          const b = c ? booksMap.get(c.book.id) : undefined;
          if (e && b) write(b, e, true);
        }}
      />
      <ConfirmDialog
        open={clearAsk}
        onOpenChange={setClearAsk}
        title="Liste temizlensin mi?"
        description="Yalnız bu cihazdaki okutma listesi silinir. Yazılan ISBN’ler kayıtlarda kalır; ama buradan geri alınamaz, kitap seçilmeyen okutmalar da listeden gider."
        confirmLabel="Listeyi temizle"
        danger
        onConfirm={() => {
          setClearAsk(false);
          commitLog([]);
          setCurrentId(null);
          setOnlyOpen(false);
        }}
      />
    </>
  );
}
