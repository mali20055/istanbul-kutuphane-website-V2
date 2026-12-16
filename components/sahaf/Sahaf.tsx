'use client';
// Sahaf modu (Ö1): kitabın arkasındaki barkodu okut, "bende var mı?" sorusunun cevabı hemen gelsin.
// Herkese açık: ziyaretçi de kullanır (yalnız okur). Sahip ayrıca ISBN'i kayda yazabilir, aranan listesini görür.
// Okuma cihazda: katalog bellekte, ISBN kaynaklarına tarayıcıdan sorulur. Çevrimdışı da ISBN ve ad araması çalışır.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Camera, CameraOff, Flashlight, History, ScanBarcode, Volume2, VolumeX } from 'lucide-react';
import { useIsOwner } from '@/lib/auth/AuthProvider';
import { useBooks, useBooksMap, useHalls, useShelvesMap, useSyncStatus } from '@/lib/books/store';
import { useWishes } from '@/lib/wishlist/store';
import { buildMatchIndex } from '@/lib/sayim/photo-match';
import { buildWishIndex, byIsbn, byName, wishHits } from '@/lib/sahaf/check';
import { lookupIsbnAll, type LookupState } from '@/lib/isbn-lookup/client';
import type { IsbnCandidate } from '@/lib/isbn-lookup/sources';
import { checkIsbn, formatIsbn, ISBN_REASON } from '@/lib/isbn';
import { feedback, primeAudio, type Code } from '@/lib/sayim/scanner';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { useScanner } from '@/components/sayim/useScanner';
import { useDisplay } from '@/components/book/Text';
import { CameraView } from '@/components/sayim/CameraView';
import { Button, IconButton } from '@/components/ui/Button';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import { WishDialog } from '@/components/wishlist/WishDialog';
import { SahafResult, VERDICT_SHORT, type Places, type Verdict } from './SahafResult';
import { cn } from '@/lib/utils';

type Entry = { id: string; isbn: string; at: number };

const SOUND_KEY = 'sahaf:ses';
const HISTORY_KEY = 'sahaf:gecmis';
const MAX_HISTORY = 30;

function loadHistory(): Entry[] {
  try {
    const v = JSON.parse(sessionStorage.getItem(HISTORY_KEY) ?? '[]') as Entry[];
    return Array.isArray(v) ? v.filter((e) => e && typeof e.isbn === 'string').slice(0, MAX_HISTORY) : [];
  } catch {
    return [];
  }
}

const timeFmt = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' });

export function Sahaf() {
  const owner = useIsOwner();
  const books = useBooks();
  const booksMap = useBooksMap();
  const status = useSyncStatus();
  const shelves = useShelvesMap();
  const hallList = useHalls();
  const wishes = useWishes(owner);
  const display = useDisplay();
  const places = useMemo<Places>(() => ({ shelves, halls: new Map(hallList.map((h) => [h.id, h])) }), [shelves, hallList]);

  const coarse = useMediaQuery('(pointer: coarse)');
  const [camChoice, setCamChoice] = useState<boolean | null>(null);
  const camOn = camChoice ?? coarse;
  const [sound, setSound] = useState(() => localStorage.getItem(SOUND_KEY) === '1');
  const [typed, setTyped] = useState('');
  const [typedErr, setTypedErr] = useState<string | null>(null);
  const [history, setHistory] = useState<Entry[]>(loadHistory);
  const [current, setCurrent] = useState<Entry | null>(null);
  const [looks, setLooks] = useState<Record<string, LookupState & { offline: boolean }>>({});
  const [wishSeed, setWishSeed] = useState<{ open: boolean; seed?: IsbnCandidate }>({ open: false });
  const [flash, setFlash] = useState<{ kind: 'ok' | 'attention' | 'same'; n: number } | null>(null);

  const show = useCallback((isbn: string) => {
    const e: Entry = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, isbn, at: Date.now() };
    setCurrent(e);
    setHistory((h) => {
      const next = [e, ...h.filter((x) => x.isbn !== isbn)].slice(0, MAX_HISTORY);
      try {
        sessionStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        /* özel mod */
      }
      return next;
    });
    // Sonuç telefonda kameranın altında: göz oraya gitsin
    requestAnimationFrame(() => document.getElementById('sahaf-sonuc')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  }, []);

  const onCode = useCallback(
    (c: Code) => {
      const check = checkIsbn(c.value);
      if (!check.ok) {
        feedback('attention', sound);
        setFlash((f) => ({ kind: 'attention', n: (f?.n ?? 0) + 1 }));
        toast.error(check.reason === 'isbn-degil' ? 'Bu barkod ISBN değil. Kitabın arkasındaki 978 ya da 979 ile başlayan barkodu okut.' : ISBN_REASON[check.reason]);
        return;
      }
      setFlash((f) => ({ kind: 'same', n: (f?.n ?? 0) + 1 }));
      show(check.isbn);
    },
    [show, sound],
  );

  const scanner = useScanner({ active: camOn, paused: wishSeed.open, onCode });

  useEffect(() => {
    const on = () => primeAudio();
    window.addEventListener('pointerdown', on, { once: true });
    return () => window.removeEventListener('pointerdown', on);
  }, []);

  // ISBN kaynaklarına sor (yalnız katalogda ISBN'le bulunamayan için). Yanıtlar geldikçe sonuç güncellenir.
  const catalogReady = books.length > 0 || status.phase === 'ready';
  const hasIndexNeed = current != null || history.length > 0;
  const idx = useMemo(() => (hasIndexNeed ? buildMatchIndex(books) : null), [books, hasIndexNeed]);
  const exact = useMemo(() => (current && idx ? byIsbn(current.isbn, idx) : []), [current, idx]);
  const needLookup = !!current && !!idx && catalogReady && exact.length === 0;
  const lookIsbn = needLookup ? current.isbn : null;
  // "Tekrar dene": kaynaklara ulaşılamadıysa aynı ISBN yeniden sorulur (başarısız sorgu akılda tutulmaz)
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!lookIsbn) return;
    let alive = true;
    void lookupIsbnAll(lookIsbn, (s) => setLooks((prev) => ({ ...prev, [s.isbn]: { ...s, offline: !navigator.onLine } })), () => alive);
    return () => {
      alive = false;
    };
  }, [lookIsbn, retry]);

  const look = current ? (looks[current.isbn] ?? null) : null;
  const name = useMemo(() => (current && idx && look && !exact.length ? byName(current.isbn, look.candidates, idx) : null), [current, idx, look, exact.length]);
  const wishIdx = useMemo(() => (owner && wishes.length ? buildWishIndex(wishes) : null), [owner, wishes]);
  const wishMap = useMemo(() => new Map(wishes.map((w) => [w.id, w])), [wishes]);
  const wishHit = useMemo(() => (current && wishIdx ? wishHits(current.isbn, look?.candidates ?? [], wishIdx) : []), [current, wishIdx, look]);

  const unreachable = !!look?.done && Object.values(look.status).every((s) => s === 'failed');
  const verdict: Verdict = !catalogReady
    ? 'yukleniyor'
    : exact.length
      ? 'var'
      : name?.kind === 'adiyla'
        ? 'adiyla'
        : !look?.done
          ? // Kaynaklar yanıtlarken bulunan güçlü sonuç beklemez; zayıf olan son yanıtı bekler
            'bakiliyor'
          : name?.kind === 'benzer'
            ? 'benzer'
            : name?.kind === 'eslesmedi'
              ? 'eslesmedi'
              : unreachable
                ? look.offline
                  ? 'baglanti'
                  : 'ulasilamadi'
                : 'bilinmiyor';

  // Sonuç belli olunca bir kez ses ve titreşim: var → tek ince ses; eşleşmedi → iki pes ses.
  const announced = useRef<string | null>(null);
  useEffect(() => {
    if (!current || verdict === 'bakiliyor' || verdict === 'yukleniyor' || announced.current === current.id) return;
    announced.current = current.id;
    feedback(verdict === 'var' || verdict === 'adiyla' || wishHit.some((h) => h.sure) ? 'ok' : 'attention', sound);
  }, [current, verdict, wishHit, sound]);

  // Geçmişteki her ISBN'in kısa sonucu (yalnız eldeki bilgilerle; yeni sorgu açmaz)
  const historyRows = useMemo(
    () =>
      history.slice(0, 12).map((e) => {
        const ids = idx ? byIsbn(e.isbn, idx) : [];
        const l = looks[e.isbn];
        const n = !ids.length && idx && l?.done ? byName(e.isbn, l.candidates, idx) : null;
        const wished = !ids.length && n?.kind !== 'adiyla' && !!wishIdx && wishHits(e.isbn, l?.candidates ?? [], wishIdx).some((h) => h.sure);
        const label = ids.length
          ? VERDICT_SHORT.var
          : n?.kind === 'adiyla'
            ? VERDICT_SHORT.adiyla
            : wished
              ? 'Aranan'
              : n?.kind === 'benzer'
                ? VERDICT_SHORT.benzer
                : l?.done
                  ? VERDICT_SHORT.eslesmedi
                  : null;
        const b = ids.length ? booksMap.get(ids[0]) : undefined;
        const title = b ? b.title : (l?.candidates[0]?.title ?? null);
        return { e, label, title, fromBook: !!b, good: !!ids.length || n?.kind === 'adiyla', wished };
      }),
    [history, idx, looks, booksMap, wishIdx],
  );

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

  return (
    <>
      <PageHead
        id="sahaf"
        className="max-lg:hidden"
        title="Sahaf modu"
        word={WORDS.sahaf}
        plate="halic"
        inner="max-w-[1100px] px-4 md:px-6"
        lede="Kitabın arkasındaki barkodu okut ya da ISBN’i yaz: kitaplıkta var mı, varsa hangi rafta, hemen söyler. ISBN’i kayıtlı olmayan kitapları adından bulur."
      />
      <div className="mx-auto grid w-full max-w-[1100px] gap-5 px-4 pb-10 pt-3 md:px-6 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-5 lg:pt-2">
        <div className="flex min-w-0 flex-col gap-3 lg:col-start-1 lg:row-start-1">
          <h1 className="sr-only lg:hidden">Sahaf modu</h1>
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

          {camOn ? (
            <CameraView videoRef={scanner.videoRef} phase={scanner.state.phase} errorText={errorText} flash={flash} camera={scanner.camera} onPhoto={scanner.scanFile} />
          ) : (
            <div className="hidden rounded-l border border-dashed border-line px-5 py-6 text-center lg:block">
              <ScanBarcode className="mx-auto mb-2 h-7 w-7 text-gold" aria-hidden />
              <p className="t-ui text-ink">ISBN’i yaz ya da barkod okuyucuyla okut.</p>
              <p className="mt-1 t-ui-s text-ink-2">Bilgisayara takılı barkod okuyucu da çalışır: kutuya odaklan, okut, sonuç gelir.</p>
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
            <label htmlFor="sahaf-isbn" className="t-ui-s text-ink-2">
              ISBN
            </label>
            <div className="flex gap-2">
              <input
                id="sahaf-isbn"
                value={typed}
                onChange={(e) => {
                  setTyped(e.target.value);
                  setTypedErr(null);
                }}
                inputMode="numeric"
                enterKeyHint="search"
                autoComplete="off"
                autoFocus={!coarse}
                aria-invalid={!!typedErr}
                aria-describedby={typedErr ? 'sahaf-isbn-hata' : undefined}
                placeholder="978…"
                className="h-12 min-w-0 flex-1 rounded-s border border-input bg-card px-3 text-[18px] tracking-wider text-ink tabular-nums outline-none placeholder:text-muted focus:border-gold aria-[invalid=true]:border-coral"
              />
              <Button type="submit" className="h-12">
                Bak
              </Button>
            </div>
            {typedErr && (
              <p id="sahaf-isbn-hata" className="t-ui-s text-coral" role="alert">
                {typedErr}
              </p>
            )}
          </form>

        </div>

        <div className="min-w-0 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start" aria-live="polite">
          {current ? (
            <SahafResult
              key={current.id}
              isbn={current.isbn}
              verdict={verdict}
              exact={exact}
              name={name}
              look={look}
              books={booksMap}
              places={places}
              owner={owner}
              wishes={wishMap}
              wishHit={wishHit}
              onAddWish={(seed) => setWishSeed({ open: true, seed })}
              onRetry={() => setRetry((n) => n + 1)}
            />
          ) : (
            <div className="rounded-l border border-line bg-raised/50 px-5 py-8 text-center">
              <p className="font-serif text-[19px] text-ink">Okuttuğun kitabın sonucu burada görünür.</p>
              <p className="mx-auto mt-2 max-w-[44ch] t-ui-s leading-relaxed text-ink-2">
                Kitapların çoğunun ISBN’i kayıtlı değil. O zaman künyesi bulunup kitaplıkta adıyla aranır; hiçbir şey çıkmazsa adını yazıp sen ararsın.
              </p>
            </div>
          )}
        </div>
        {historyRows.length > 0 && (
          <section aria-labelledby="sahaf-gecmis" className="min-w-0 lg:col-start-1 lg:row-start-2">
            <h2 id="sahaf-gecmis" className="t-eyebrow mb-1 flex items-center gap-2 text-muted">
              <History className="h-3.5 w-3.5" aria-hidden /> Bu oturumda okuttukların
            </h2>
            <ul className="divide-y divide-line">
              {historyRows.map(({ e, label, title, fromBook, good, wished }) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => show(e.isbn)}
                    aria-current={current?.isbn === e.isbn || undefined}
                    className={cn('flex min-h-12 w-full items-center gap-3 rounded-s px-2 text-left hover:bg-card', current?.isbn === e.isbn && 'bg-card/70')}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate t-ui text-ink">{title ? (fromBook ? display.title(title) : title) : formatIsbn(e.isbn)}</span>
                      <span className="block t-ui-s tabular-nums text-muted">
                        {title ? `${formatIsbn(e.isbn)} · ` : ''}
                        {timeFmt.format(e.at)}
                      </span>
                    </span>
                    {label && (
                      <span className={cn('shrink-0 rounded-xs border px-1.5 py-0.5 text-[12px] font-bold', good ? 'border-turquoise/50 text-turquoise' : wished ? 'border-gold/60 text-gold' : 'border-line-strong text-ink-2')}>{label}</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {owner && (
        <WishDialog
          open={wishSeed.open}
          onOpenChange={(o) => setWishSeed((s) => ({ ...s, open: o }))}
          seed={
            wishSeed.seed
              ? {
                  title: wishSeed.seed.subtitle ? `${wishSeed.seed.title}: ${wishSeed.seed.subtitle}` : wishSeed.seed.title,
                  author: wishSeed.seed.authors.join(', '),
                  publisher: wishSeed.seed.publisher,
                  year: wishSeed.seed.year,
                  isbn: current?.isbn ?? '',
                }
              : { isbn: current?.isbn ?? '' }
          }
        />
      )}
    </>
  );
}
