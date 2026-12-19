'use client';
// Rafsız ISBN girişi (K-56): raflar belli değilken de kitaplara ISBN yazılsın. Barkodu okut ya da ISBN'i yaz →
// kitap ISBN'le, yoksa künyesindeki adla (K-29 kaynakları), o da olmazsa yazdığın adla bulunur → "Bu kitap" →
// kayda YALNIZ ISBN yazılır (merge, geri alınabilir); raf, sıra ve öteki alanlara dokunulmaz.
// Künye fotoğrafı (K-57): künye sayfası aynı kameradan çekilir, yapay zekâ adı/yazarı/ISBN'i okur, kitap künyedeki
// adla eşleştirilir. Sıra serbest: barkod önce okutulduysa künye ona bağlanır, künye önce çekildiyse ardından okutulan
// barkod ona bağlanır; künyede tek ISBN varsa barkodsuz da olur (lib/isbn-entry/kunye.ts). Yazma yine tek dokunuşla.
// Okutmalar bu cihazdaki listede durur: kitap seçilmeden kalanlara sonra dönülür.
// Raflı giriş (K-58, raf sayımıyla birleşti): ekran bir rafa bağlıdır (`shelf`). ISBN'i kayıtlı kitap okutulunca
// hemen o rafa, sıradaki numaraya konur (raf sayımı gibi); kayıtlı değilse aynı kartla bulunur, “Bu kitap” deyince
// ISBN, raf ve sıra birlikte yazılır. Okutulan satır sırasını okutulduğu anda ayırır: kitap sonra seçilse de doğru
// yere konur. Barkodsuz kitap adıyla bulunup rafa konur. Rafın karekodu okutulunca o rafa geçilir.
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { BookX, Camera, CameraOff, FileText, Flashlight, History, ImagePlus, ScanBarcode, Trash2, Volume2, VolumeX } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import type { Shelf } from '@/lib/shelves/schema';
import { booksStore, useBooks, useBooksMap, useHalls, useShelvesMap, useSyncStatus } from '@/lib/books/store';
import { buildMatchIndex, matchRead } from '@/lib/sayim/photo-match';
import { byIsbn, byName, verdictOf } from '@/lib/sahaf/check';
import { lookupIsbnAll, type LookupState } from '@/lib/isbn-lookup/client';
import { checkIsbn, formatIsbn, isbnKey, ISBN_REASON } from '@/lib/isbn';
import { feedback, primeAudio, shelfFromQr, type Code } from '@/lib/sayim/scanner';
import { findByIsbn, nextPos, placeBook, placementIsCurrent, undoPlacement } from '@/lib/sayim/mutations';
import { IsbnWriteError, setIsbn, undoIsbn } from '@/lib/isbn-entry/mutations';
import { LOG_KEY, MAX_ENTRIES, nextShelfPos, openEntries, parseLog, serializeLog, touch, touchShelf, type Entry } from '@/lib/isbn-entry/log';
import { kunyeTarget, routeRead, usableKunye } from '@/lib/isbn-entry/kunye';
import type { KunyeRead } from '@/lib/kunye/read';
import { capture } from '@/lib/kunye/camera';
import { prepareCanvas, preparePhoto, readPhotos, ReadError, type Prepared, type ReadErrorKind } from '@/lib/kunye/client';
import { writeErrorMessage } from '@/lib/books/write-feedback';
import { formatNumber } from '@/lib/format/number';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { useScanner } from '@/components/sayim/useScanner';
import { CameraView } from '@/components/sayim/CameraView';
import { useDisplay } from '@/components/book/Text';
import { Button, ButtonLink, IconButton } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { IsbnClash } from '@/components/sayim/IsbnClash';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import type { Places } from '@/components/sahaf/SahafResult';
import { cardTitle, IsbnEntryCard } from './IsbnEntryCard';
import { PendingKunyeCard, type KunyeUi, type PendingKunye } from './KunyeParts';
import { cn } from '@/lib/utils';

const SOUND_KEY = 'isbn-giris:ses';
const SHOWN = 40;
/** Okuma işinin hedefi: okutma kimliği ya da bekleyen künye. */
const PENDING = '~bekleyen';
/** Barkodsuz kitap kartı (raflı): henüz listede satırı yok; kitap seçilince satır açılır. */
const BARE = '~barkodsuz';
/** "Künyeyi çek"e yönlendiren ipucu: çekince kapanır. */
const HINT_TOAST = 'kunye-ipucu';
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
/** Olay anındaki saat. (React derleyicisi künye okumasından raflı okutmaya giden zinciri çizimde sanıyor.) */
const nowMs = () => Date.now();
const timeFmt = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' });
const dayFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' });
/** Bu ekranda okuma kendiliğinden yinelenmez (fotoğrafla sayımdaki gibi kuyruk yok): "Yeniden dene" ile denenir. */
const READ_ERR: Partial<Record<ReadErrorKind, string>> = {
  ag: 'Bağlantı yok; künye okunamadı. Bağlantı gelince yeniden dene.',
  sinir: 'Yapay zekânın okuma sınırına gelindi. Biraz bekleyip yeniden dene.',
  sunucu: 'Künye okunamadı: sunucu yanıt vermedi. Yeniden dene.',
};

function loadLog(): Entry[] {
  try {
    return parseLog(localStorage.getItem(LOG_KEY));
  } catch {
    return [];
  }
}

type Look = LookupState & { offline: boolean };
/** Süren ya da yeniden denenecek künye okuması. `bound`: künye önce çekildi, barkod ondan sonra okutuldu. */
type Job = { target: string; photos: Blob[]; ac: AbortController; thumb: Blob; bound?: boolean };
/** `pos`: raflı satırın sırası verilir (kitap zaten bu raftaysa onun sırası). */
type ShowOpts = { quiet?: boolean; via?: 'barkod' | 'kunye'; kunye?: KunyeRead; pos?: number };

/**
 * `shelf`: raflı giriş (null: rafsız, yalnız ISBN). `onShelf`: rafın karekodu okutuldu, o rafa geç.
 */
export function IsbnEntry({ shelf, onShelf }: { shelf: Shelf | null; onShelf: (id: string) => void }) {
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
  const currentIdRef = useRef<string | null>(null);
  const [typed, setTyped] = useState('');
  const [typedErr, setTypedErr] = useState<string | null>(null);
  const [looks, setLooks] = useState<Record<string, Look>>({});
  const [retry, setRetry] = useState(0);
  const [flash, setFlash] = useState<{ kind: 'ok' | 'attention' | 'same'; n: number } | null>(null);
  const [clash, setClash] = useState<{ book: Book; entryId: string } | null>(null);
  /** Raflı satırda seçilen kitapta başka ISBN kayıtlı: değiştir / eskisi kalsın / vazgeç. */
  const [shelfClash, setShelfClash] = useState<{ book: Book; entry: Entry } | null>(null);
  /** Barkodsuz kitap kartı (raflı). */
  const [bare, setBare] = useState<Entry | null>(null);
  const shelfRef = useRef(shelf);
  const [searching, setSearching] = useState(false);
  const [clearAsk, setClearAsk] = useState(false);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // ---- Künye (K-57) ----
  const [pending, setPendingState] = useState<PendingKunye | null>(null);
  const pendingRef = useRef<PendingKunye | null>(null);
  const [kui, setKui] = useState<Record<string, KunyeUi>>({});
  const [thumbs, setThumbs] = useState<Record<string, Blob>>({});
  const [busyJob, setBusyJob] = useState<string | null>(null);
  const [shooting, setShooting] = useState(false);
  const jobs = useRef(new Map<string, Job>());
  /** Kartın "Künyesini çek" düğmesiyle istenen okutma (bir sonraki çekim ona bağlanır). */
  const kunyeFor = useRef<string | null>(null);
  const shutterRef = useRef<HTMLButtonElement>(null);
  const nativeRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Liste bu cihazda saklanır (sekme kapansa da kalır)
  useEffect(() => {
    logRef.current = log;
    try {
      localStorage.setItem(LOG_KEY, serializeLog(log));
    } catch {
      // kota ya da özel mod: liste yalnız bu oturumda kalır
    }
  }, [log]);

  // Sayfadan çıkınca süren okumalar bırakılır
  useEffect(() => {
    const js = jobs.current;
    return () => {
      for (const j of js.values()) j.ac.abort();
      js.clear();
    };
  }, []);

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
  const focusEntry = (id: string | null) => {
    currentIdRef.current = id;
    setCurrentId(id);
  };
  const setPending = (p: PendingKunye | null) => {
    pendingRef.current = p;
    setPendingState(p);
  };
  const clearKui = (id: string) =>
    setKui((k) => {
      if (!(id in k)) return k;
      const n = { ...k };
      delete n[id];
      return n;
    });
  /** Bekleyen künyeyi bırakır (okunuyorsa okuma da durur). */
  const dropPending = () => {
    const p = pendingRef.current;
    if (!p) return;
    const j = jobs.current.get(p.job);
    if (j?.target === PENDING) {
      j.ac.abort();
      jobs.current.delete(p.job);
      setBusyJob((b) => (b === p.job ? null : b));
    }
    setPending(null);
  };

  const signal = useCallback(
    (kind: 'ok' | 'attention' | 'same') => {
      feedback(kind, sound);
      setFlash((f) => ({ kind, n: (f?.n ?? 0) + 1 }));
    },
    [sound],
  );

  const current = currentId ? (log.find((e) => e.id === currentId) ?? null) : null;
  const booksMapRef = useRef(booksMap);
  const shelvesRef = useRef(shelves);
  const bareRef = useRef(bare);
  useEffect(() => {
    booksMapRef.current = booksMap;
    shelvesRef.current = shelves;
    shelfRef.current = shelf;
    bareRef.current = bare;
  });
  /** Bu rafta sıradaki numara (kayıtlar + bu cihazda ayrılmış sıralar). */
  const takePos = (shelfId: string) => nextShelfPos(logRef.current, shelfId, nextPos(shelfId));
  const isRegistered = (isbn: string) => [...booksMapRef.current.values()].some((b) => b.isbn && isbnKey(b.isbn) === isbn);
  const scrollCard = () => requestAnimationFrame(() => document.getElementById('isbn-kart')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));

  /**
   * Okutulan ya da künyeden okunan ISBN: listeye (ya da listedeki satırına) gider, kartı açılır. Bekleyen künye
   * varsa (künye önce çekildi) bu ISBN onun kitabıdır: künye bu okutmaya bağlanır.
   */
  function show(isbn: string, opts: ShowOpts = {}): string {
    const pend = opts.via === 'kunye' ? null : pendingRef.current;
    const cur = logRef.current.find((e) => e.id === currentIdRef.current);
    if (!pend && opts.via !== 'kunye' && cur?.isbn === isbn) {
      // Aynı barkod kamerada durmaya devam ediyor. ISBN künyeden okunmuştu: barkod onu doğruladı.
      if (cur.fromKunye) {
        patch(cur.id, { fromKunye: false });
        signal('ok');
        toast.success('Barkod künyedeki ISBN’le aynı.');
      }
      return cur.id;
    }
    const existed = logRef.current.some((e) => e.isbn === isbn);
    const sh = shelfRef.current;
    const r = sh ? touchShelf(logRef.current, isbn, Date.now(), uid, sh.id, () => opts.pos ?? takePos(sh.id)) : touch(logRef.current, isbn, Date.now(), uid);
    setBare(null);
    const extra: Partial<Entry> = {};
    if (opts.via === 'kunye') {
      if (opts.kunye) extra.kunye = opts.kunye;
      if (!existed) extra.fromKunye = true;
    } else extra.fromKunye = false;
    if (pend) {
      if (pend.state === 'okundu' && pend.read) extra.kunye = pend.read;
      const j = jobs.current.get(pend.job);
      if (pend.state === 'okunuyor' && j) {
        // Künye hâlâ okunuyor: bitince bu okutmaya bağlanır
        j.target = r.id;
        j.bound = true;
        setKui((k) => ({ ...k, [r.id]: { job: pend.job, state: 'okunuyor' } }));
      } else if (j) jobs.current.delete(pend.job);
      if (pend.thumb && (pend.state === 'okundu' || pend.state === 'okunuyor')) setThumbs((t) => ({ ...t, [r.id]: pend.thumb! }));
      setPending(null);
    }
    commitLog(r.list.map((e) => (e.id === r.id ? { ...e, ...extra } : e)));
    focusEntry(r.id);
    // ISBN kayıtlıysa yapılacak bir şey yok (iki kısa ses); değilse tek ses: okundu, kitabı seç
    if (!opts.quiet) signal(isRegistered(isbn) ? 'same' : 'ok');
    scrollCard();
    return r.id;
  }

  /**
   * Okutulan (yazılan, künyeden okunan) ISBN'in yolu. Rafsız: kart. Raflı: ISBN kayıtlı değilse kart (sırası
   * ayrılır); kayıtlı kitap bu raftaysa “zaten bu rafta” (iki kısa ses); değilse kitap hemen rafa, sıradakine konur.
   */
  function scan(isbn: string, opts: ShowOpts = {}): string {
    const sh = shelfRef.current;
    const cur = logRef.current.find((e) => e.id === currentIdRef.current);
    // Aynı barkod kamerada kaldıkça yeniden sayılmaz (show yalnız kartı tutar)
    if (!sh || (!pendingRef.current && opts.via !== 'kunye' && cur?.isbn === isbn)) return show(isbn, opts);
    const matches = findByIsbn(isbn);
    if (!matches.length) return show(isbn, opts);
    const here = matches.find((b) => b.location === sh.id && b.shelfPos != null);
    if (here) {
      const id = show(isbn, { ...opts, quiet: true, pos: here.shelfPos ?? undefined });
      signal('same');
      // Az önce konmuş kitabın satırı yeniden açılır (kart “Rafa kondu” der): yeniden konmadığı söylenir
      if (logRef.current.find((x) => x.id === id)?.status === 'yazildi') toast(`Zaten bu rafta: ${here.shelfPos}. sıra.`, { id: 'ayni-raf' });
      return id;
    }
    // Birden çok nüsha: önce rafı belli olmayan nüsha
    const book = matches.find((b) => !shelvesRef.current.has(b.location)) ?? matches[0];
    const id = show(isbn, { ...opts, quiet: true });
    const e = logRef.current.find((x) => x.id === id);
    if (e) place(book, e, null);
    return id;
  }

  const onCode = (c: Code) => {
    // Rafın karekodu: o rafa geçilir (rafsız girişteyken de: raflı girişe geçilir)
    const qr = shelfFromQr(c.value);
    if (qr) {
      if (qr === shelfRef.current?.id) return;
      const s = shelves.get(qr);
      if (!s) {
        signal('attention');
        toast.error('Bu etiketin rafı kitaplıkta yok (silinmiş olabilir).');
        return;
      }
      signal('ok');
      shelfRef.current = s;
      toast(`Raf ${s.code}`, { id: 'raf-degisti', description: shelfRef.current ? 'Kitaplar artık bu rafa konur.' : 'Raflı girişe geçildi: kitaplar bu rafa konur.' });
      onShelf(qr);
      return;
    }
    const check = checkIsbn(c.value);
    if (!check.ok) {
      signal('attention');
      toast.error(check.reason === 'isbn-degil' ? 'Bu barkod ISBN değil. Kitabın arkasındaki 978 ya da 979 ile başlayan barkodu okut.' : ISBN_REASON[check.reason]);
      return;
    }
    scan(check.isbn);
  };

  // Arama kutusuna yazarken ve onay penceresi açıkken okuma durur: arkada başka kitabın barkodu kartı değiştirmesin
  const scanner = useScanner({ active: camOn, paused: !!clash || !!shelfClash || searching || clearAsk, onCode });
  const camLive = camOn && scanner.state.phase === 'on';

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
  const hasCard = !!current || !!pending || !!bare;
  const idx = useMemo(() => (hasCard ? buildMatchIndex(books) : null), [books, hasCard]);
  const exactIds = useMemo(() => (current?.isbn && idx ? byIsbn(current.isbn, idx) : []), [current, idx]);
  const exact = useMemo(() => exactIds.map((id) => booksMap.get(id)).filter((b): b is Book => !!b), [exactIds, booksMap]);
  // Raflı satır: bu ISBN'li kitap zaten satırın rafında mı?
  const here = current?.shelfId ? (exact.find((b) => b.location === current.shelfId && b.shelfPos != null) ?? null) : null;
  // Künyede ad okunduysa kaynaklara bakılmaz: kitabın adı zaten elde
  const needLookup = !!current?.isbn && !!idx && catalogReady && exactIds.length === 0 && current.status !== 'yazildi' && !current.kunye?.title;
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
  // Künyedeki adla eşleştirme (fotoğrafla sayımın eşleştiricisi)
  const ckunye = current?.kunye;
  // Yalnız ad okunduysa: künyede yalnız ISBN okunduysa kitap o ISBN'le (kaynaklardaki adla) aranır
  const km = useMemo(() => (usableKunye(ckunye) && ckunye.title && idx ? matchRead(ckunye, idx) : null), [ckunye, idx]);
  const pread = pending?.read;
  const preview = useMemo(() => {
    if (!pread || !idx) return null;
    const m = matchRead(pread, idx);
    const n = m.kind === 'kesin' ? 1 : m.kind === 'aday' ? 3 : 0;
    return m.candidates
      .slice(0, n)
      .map((c) => booksMap.get(c.id))
      .filter((b): b is Book => !!b);
  }, [pread, idx, booksMap]);

  // ---- Künye çekimi ve okuma ----
  async function runJob(job: string) {
    const j = jobs.current.get(job);
    if (!j) return;
    setBusyJob(job);
    let read: KunyeRead;
    try {
      read = await readPhotos(j.photos, { signal: j.ac.signal });
    } catch (e) {
      setBusyJob((b) => (b === job ? null : b));
      if (j.ac.signal.aborted || jobs.current.get(job) !== j) return;
      const re = e instanceof ReadError ? e : null;
      const ui = { state: 'hata' as const, err: re ? (READ_ERR[re.kind] ?? re.message) : 'Künye okunamadı.', retry: !!re?.retryable };
      if (!ui.retry) jobs.current.delete(job);
      signal('attention');
      if (j.target === PENDING) {
        if (pendingRef.current?.job === job) setPending({ job, thumb: j.thumb, ...ui });
      } else setKui((k) => ({ ...k, [j.target]: { job, ...ui } }));
      return;
    }
    setBusyJob((b) => (b === job ? null : b));
    if (jobs.current.get(job) !== j) return; // vazgeçildi
    jobs.current.delete(job);
    finishRead(job, j, read);
  }

  function finishRead(job: string, j: Job, read: KunyeRead) {
    const isPending = j.target === PENDING;
    if (isPending && pendingRef.current?.job !== job) return;
    const target = isPending ? null : (logRef.current.find((e) => e.id === j.target) ?? null);
    if (!isPending && !target) return; // liste temizlendi
    const route = routeRead(target, read, { bound: j.bound });
    if (target && route.kind !== 'okunamadi') clearKui(target.id);
    // Künye başka kitabın çıktı: çekimde karta konan küçük görüntü kalkar
    if (target && (route.kind === 'yeni' || route.kind === 'bekle'))
      setThumbs((t) => {
        if (t[target.id] !== j.thumb) return t;
        const n = { ...t };
        delete n[target.id];
        return n;
      });
    switch (route.kind) {
      case 'okunamadi':
        signal('attention');
        if (target) setKui((k) => ({ ...k, [target.id]: { state: 'okunamadi' } }));
        else setPending({ job, state: 'okunamadi', thumb: j.thumb });
        return;
      case 'bagla':
        patch(route.id, { kunye: read });
        setThumbs((t) => ({ ...t, [route.id]: j.thumb }));
        signal('ok');
        if (currentIdRef.current === route.id) scrollCard();
        return;
      case 'yeni': {
        if (isPending) setPending(null);
        const id = scan(route.isbn, { via: 'kunye', kunye: read });
        setThumbs((t) => ({ ...t, [id]: j.thumb }));
        if (route.ayri) toast(`Künyedeki ISBN (${formatIsbn(route.isbn)}) az önce okuttuğun barkoddan (${formatIsbn(route.ayri)}) farklı; ayrı kitap sayıldı.`);
        return;
      }
      case 'bekle':
        setPending({ job, state: 'okundu', read, isbns: route.isbns, ayri: route.ayri, thumb: j.thumb });
        signal('ok');
        scrollCard();
    }
  }

  function startRead(prep: Prepared[]) {
    if (!prep.length || busyJob) return;
    const job = uid();
    // Barkodsuz kart açıkken ya da barkodsuz satırda künye bekleyen künye olur (kitap ondan seçilir)
    const cur = bareRef.current ? null : (logRef.current.find((e) => e.id === currentIdRef.current && !!e.isbn) ?? null);
    setBare(null);
    // Bekleyen künye varken yeni çekim onun yerine geçer (elde başka kitap var ya da yeniden çekiliyor)
    const target = pendingRef.current ? null : kunyeTarget(cur, nowMs(), isRegistered, kunyeFor.current);
    kunyeFor.current = null;
    const thumb = prep[0].thumb;
    jobs.current.set(job, { target: target ?? PENDING, photos: prep.map((p) => p.send), ac: new AbortController(), thumb });
    if (target) {
      setKui((k) => ({ ...k, [target]: { job, state: 'okunuyor' } }));
      setThumbs((t) => ({ ...t, [target]: thumb }));
    } else {
      dropPending();
      setPending({ job, state: 'okunuyor', thumb });
    }
    scrollCard();
    void runJob(job);
  }

  function retryJob(job: string | undefined) {
    const j = job ? jobs.current.get(job) : undefined;
    if (!job || !j || busyJob) return;
    j.ac = new AbortController();
    if (j.target === PENDING) setPending({ job, state: 'okunuyor', thumb: j.thumb });
    else setKui((k) => ({ ...k, [j.target]: { job, state: 'okunuyor' } }));
    void runJob(job);
  }

  /** Canlı kameradan künye fotoğrafı (barkod okuması sürer). Android'de tam çözünürlüklü fotoğraf alınır. */
  async function shoot() {
    const v = scanner.videoRef.current;
    if (!v || shooting || busyJob) return;
    primeAudio();
    toast.dismiss(HINT_TOAST);
    setShooting(true);
    try {
      const r = await capture(v, (v.srcObject as MediaStream | null) ?? null);
      setFlash((f) => ({ kind: 'ok', n: (f?.n ?? 0) + 1 }));
      navigator.vibrate?.(20);
      startRead(['blob' in r ? await preparePhoto(r.blob) : await prepareCanvas(r.canvas)]);
    } catch {
      toast.error('Fotoğraf çekilemedi. Bir daha dene ya da telefonun kamerasıyla çek.');
    } finally {
      setShooting(false);
    }
  }

  async function fromFiles(files: FileList | null) {
    const list = [...(files ?? [])].slice(0, 3);
    if (!list.length || busyJob) return;
    setShooting(true);
    try {
      startRead(await Promise.all(list.map((f) => preparePhoto(f))));
    } catch {
      toast.error('Fotoğraf açılamadı. Başka bir fotoğraf dene.');
    } finally {
      setShooting(false);
    }
  }

  /** "Künyeyi çek": kamera açıksa ondan, değilse telefonun kamerası (dokunmatik) ya da dosya seçimi. */
  const kunyeAction = () => {
    if (camLive) void shoot();
    else if (coarse) nativeRef.current?.click();
    else fileRef.current?.click();
  };
  /** Kartın "Künyesini çek" düğmesi: çekim bu okutmaya bağlanır. Kamera açıksa kameraya kaydırılır. */
  const kunyeForCurrent = () => {
    kunyeFor.current = currentIdRef.current;
    if (camLive) {
      document.getElementById('kunye-cek')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      shutterRef.current?.focus({ preventScroll: true });
      toast('Künye sayfasını kameraya tut, “Künyeyi çek”e bas.', { id: HINT_TOAST });
    } else kunyeAction();
  };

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
      focusEntry(id);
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

  /**
   * Raflı satır: kitap satırın rafına, satırın sırasına konur (`isbnToWrite` verilmişse ISBN de yazılır). Satır
   * listede değilse (barkodsuz kart), zaten yazılmışsa (başka nüsha), sırası yoksa ya da sırası o arada başka bir
   * kitapça tutulmuşsa yeni satır, yeni sıra açılır. Kitap zaten bu raftaysa yeri değişmez.
   */
  function place(book: Book, entry: Entry, isbnToWrite: string | null) {
    const shelfId = entry.shelfId ?? shelfRef.current?.id;
    if (!shelfId) return;
    const already = book.location === shelfId && book.shelfPos != null;
    if (already && !isbnToWrite) {
      toast(`Bu kitap zaten bu rafta (${book.shelfPos}. sıra).`);
      return;
    }
    // Barkodsuz kart listede değil; yazılmış satıra başka nüsha konuyorsa o satır kalır: ikisinde de yeni satır
    const newRow = !logRef.current.some((x) => x.id === entry.id) || entry.status === 'yazildi';
    const taken = (n: number) => booksStore.all().some((b) => b.id !== book.id && b.location === shelfId && b.shelfPos === n);
    const keepPos = !newRow && entry.shelfId === shelfId && entry.pos != null && !taken(entry.pos);
    const pos = already ? book.shelfPos! : keepPos ? entry.pos! : takePos(shelfId);
    const from = book.location && book.location !== shelfId ? shelvesRef.current.get(book.location)?.code : undefined;
    let res: ReturnType<typeof placeBook>;
    try {
      res = placeBook(book.id, shelfId, pos, isbnToWrite);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Rafa konamadı.');
      return;
    }
    const fields: Partial<Entry> = { status: 'yazildi', bookId: book.id, placement: res.placement, from, shelfId, pos, saving: true, queued: false, at: Date.now() };
    let id = entry.id;
    if (newRow) {
      id = uid();
      commitLog([{ id, isbn: entry.isbn, ...(entry.kunye && { kunye: entry.kunye }), ...fields } as Entry, ...logRef.current].slice(0, MAX_ENTRIES));
    } else patch(id, fields);
    focusEntry(id);
    setBare(null);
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
    if (!coarse) requestAnimationFrame(() => inputRef.current?.focus());
  }

  /** Kart için seçilen kitap. Raflı satır rafa konur; rafsız satıra yalnız ISBN yazılır. */
  const pickFor = (entry: Entry, book: Book) => {
    if (entry.shelfId) {
      if (!entry.isbn || (book.isbn && isbnKey(book.isbn) === entry.isbn)) place(book, entry, null);
      else if (book.isbn) setShelfClash({ book, entry });
      else place(book, entry, entry.isbn);
      return;
    }
    if (book.isbn && isbnKey(book.isbn) === entry.isbn) {
      toast('Bu kitabın kaydında bu ISBN zaten yazılı.');
      return;
    }
    if (book.isbn) {
      setClash({ book, entryId: entry.id });
      return;
    }
    write(book, entry);
  };
  const pick = (book: Book) => {
    const e = bare ?? current;
    if (e) pickFor(e, book);
  };

  /** Barkodsuz kitap kartı: kitap adıyla bulunur, ISBN yazılmadan bu rafa konur. */
  const openBare = () => {
    const sh = shelfRef.current;
    if (!sh) return;
    dropPending();
    setBare({ id: BARE, isbn: '', at: Date.now(), status: 'acik', shelfId: sh.id });
    scrollCard();
    requestAnimationFrame(() => document.getElementById('isbn-ara-')?.focus({ preventScroll: true }));
  };

  const undo = async (e: Entry) => {
    if (e.placement) {
      if (!placementIsCurrent(e.placement)) {
        toast.error('Bu kitap o zamandan beri başka bir yere konmuş; geri alınmadı.');
        return;
      }
      try {
        await undoPlacement(e.placement);
        patch(e.id, { status: 'geri', queued: false });
        toast('Geri alındı: kitap eski yerine döndü.');
      } catch (err) {
        toast.error(writeErrorMessage(err));
      }
      return;
    }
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
    scan(c.isbn);
  };

  // ---- Liste ve ilerleme ----
  const registered = useCallback((isbn: string) => books.some((b) => b.isbn && isbnKey(b.isbn) === isbn), [books]);
  const counts = useMemo(() => {
    const withIsbn = books.filter((b) => !!b.isbn).length;
    const written = log.filter((e) => e.status === 'yazildi');
    const placed = written.filter((e) => !!e.shelfId).length;
    return { withIsbn, total: books.length, placed, written: written.length - placed, open: openEntries(log, registered).length };
  }, [books, log, registered]);
  // Raflı kip: raftaki kitaplar ve sıradaki numara (bu cihazda ayrılmış sıralar dahil)
  const shelfInfo = useMemo(() => {
    if (!shelf) return null;
    let n = 0;
    let max = 0;
    for (const b of books)
      if (b.location === shelf.id) {
        n++;
        if (b.shelfPos != null && b.shelfPos > max) max = b.shelfPos;
      }
    for (const q of shelf.pending) if (q.pos != null && q.pos > max) max = q.pos;
    return { n, next: nextShelfPos(log, shelf.id, Math.floor(max) + 1) };
  }, [books, log, shelf]);
  const shelfCode = (id: string | undefined) => (id ? (shelves.get(id)?.code ?? 'silinmiş raf') : null);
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

  const cardEntry = pending ? null : (bare ?? current);
  const clashBook = clash ? booksMap.get(clash.book.id) : undefined;
  const clashEntry = clash ? log.find((e) => e.id === clash.entryId) : undefined;
  const today = new Date().toDateString();
  const reading = !!busyJob;
  const announce = pending
    ? { okunuyor: 'Künye okunuyor', okundu: 'Künye okundu; barkodu okut', okunamadi: 'Künye okunamadı', hata: 'Künye okunamadı' }[pending.state]
    : cardEntry
      ? `${cardEntry.isbn ? formatIsbn(cardEntry.isbn) : 'Barkodsuz kitap'}: ${cardTitle(cardEntry, verdict, km, !!here)}`
      : '';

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

  const kunyeBar = (
    <div id="kunye-cek" className="flex scroll-mt-24 flex-col gap-1.5">
      <div className="flex gap-2">
        <Button
          ref={shutterRef}
          variant="secondary"
          className="h-12 min-w-0 flex-1"
          loading={shooting}
          disabled={reading}
          icon={<FileText className="h-4.5 w-4.5" aria-hidden />}
          onClick={kunyeAction}
        >
          {reading ? 'Künye okunuyor…' : camLive || coarse ? 'Künyeyi çek' : 'Künye fotoğrafı seç'}
        </Button>
        {camLive && (
          <Button variant="ghost" className="h-12 shrink-0 px-3 text-[14px]" disabled={reading || shooting} icon={<ImagePlus className="h-4 w-4" aria-hidden />} onClick={() => nativeRef.current?.click()}>
            Telefonun kamerasıyla
          </Button>
        )}
      </div>
      <p className="t-ui-s leading-relaxed text-muted">
        {camLive
          ? 'Barkod kendiliğinden okunur. Kitap bulunamazsa künye sayfasını (iç kapağın arkası) kameraya tut, “Künyeyi çek”e bas: yapay zekâ adını okur, kitabı bulur.'
          : 'Künye sayfasının (iç kapağın arkası) fotoğrafından yapay zekâ adı, yazarı ve ISBN’i okur; kitabı kitaplıkta bulur.'}
      </p>
      <input
        ref={nativeRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          void fromFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/*,.heic,.heif"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          void fromFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );

  return (
    <>
      <PageHead
        id="isbn-giris"
        className="max-lg:hidden"
        title="ISBN ve raf girişi"
        word={WORDS.sayim}
        plate="kasimpasa"
        inner="max-w-[1100px] px-4 md:px-6"
        lede={
          shelf
            ? `Raf ${shelf.code}: barkodu okut; kitap bu rafa, sıradaki numaraya konur. ISBN’i kayıtlı değilse kitabı seç: ISBN de yazılır.`
            : 'Rafsız giriş. Barkodu okut ya da künyeyi çek, kitabı seç: kayda yalnız ISBN yazılır; rafı ve sırası değişmez.'
        }
      />
      <div className="mx-auto grid w-full max-w-[1100px] gap-5 px-4 pt-3 pb-10 md:px-6 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-5 lg:pt-2">
        <div className="flex min-w-0 flex-col gap-3 lg:col-start-1 lg:row-start-1">
          {/* Telefonda başlık üst çubukta (pageTitle); burada yalnız ekran okuyucu için */}
          <h1 className="sr-only lg:hidden">{shelf ? `ISBN ve raf girişi: raf ${shelf.code}` : 'ISBN girişi (rafsız)'}</h1>
          {shelf && shelfInfo ? (
            <div className="rounded-l border border-gold/40 bg-raised p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="t-eyebrow text-muted">Raf</p>
                  <p className="font-serif text-[30px] leading-tight font-semibold text-gold-bright tabular-nums">{shelf.code}</p>
                  {shelf.label && <p className="truncate t-ui-s text-ink-2">{shelf.label}</p>}
                </div>
                <ButtonLink href="/panel/isbn?raf=sec" variant="secondary" size="m" className="shrink-0">
                  Rafı değiştir
                </ButtonLink>
              </div>
              <p className="mt-2 t-ui-s text-ink-2">
                Bu rafta <strong className="text-ink tabular-nums">{formatNumber(shelfInfo.n)}</strong> kitap · Sıradaki:{' '}
                <strong className="text-ink tabular-nums">{formatNumber(shelfInfo.next)}</strong>. sıra
              </p>
              <p className="mt-1 t-ui-s leading-relaxed text-muted">
                Sıra, okutma sırasıdır: rafı soldan sağa okut. Başka rafa geçmek için o rafın etiketini okutman yeter.
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-l border border-line bg-raised/60 px-3.5 py-2.5">
              <p className="t-ui-s text-ink-2">
                <span className="font-medium text-ink">Rafsız giriş</span> · yalnız ISBN yazılır
              </p>
              <ButtonLink href="/panel/isbn" variant="ghost" size="s" className="shrink-0">
                Değiştir
              </ButtonLink>
            </div>
          )}
          <div className={cn('rounded-l border border-line bg-raised p-3.5', shelf && 'hidden')}>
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

          {kunyeBar}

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
          {shelf && (
            <Button variant="ghost" className="self-start" icon={<BookX className="h-4.5 w-4.5" aria-hidden />} onClick={openBare}>
              Barkodsuz kitap: adıyla bul
            </Button>
          )}
          {shelf && (
            <p className="t-ui-s text-muted">
              Barkodsuz kitap çoksa{' '}
              <Link href={`/panel/sayim/fotograf?raf=${encodeURIComponent(shelf.id)}`} className="text-gold underline-offset-2 hover:underline">
                fotoğrafla say
              </Link>
              : yapay zekâ künyeleri okur, kitapları bulur.
            </p>
          )}
        </div>

        <div id="isbn-kart" className="min-w-0 scroll-mt-20 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <p className="sr-only" aria-live="polite">
            {announce}
          </p>
          {pending ? (
            <PendingKunyeCard
              key={pending.job}
              p={pending}
              preview={preview}
              places={places}
              onChoose={(isbn) => {
                const p = pendingRef.current;
                setPending(null);
                const id = scan(isbn, { via: 'kunye', kunye: p?.read });
                if (p?.thumb) setThumbs((t) => ({ ...t, [id]: p.thumb! }));
              }}
              shelfCode={shelf?.code}
              onPlace={
                shelf
                  ? (b) => {
                      const p = pendingRef.current;
                      setPending(null);
                      place(b, { id: BARE, isbn: '', at: Date.now(), status: 'acik', shelfId: shelf.id, ...(p?.read && { kunye: p.read }) }, null);
                    }
                  : undefined
              }
              onBare={shelf ? openBare : undefined}
              onCancel={dropPending}
              onRetake={kunyeAction}
              onRetry={() => retryJob(pending.job)}
            />
          ) : cardEntry ? (
            <IsbnEntryCard
              key={cardEntry.id}
              entry={cardEntry}
              shelfCode={shelfCode(cardEntry.shelfId)}
              nextPos={cardEntry.shelfId && cardEntry.shelfId === shelf?.id ? shelfInfo?.next : undefined}
              here={bare ? null : here}
              verdict={verdict}
              exact={exact}
              name={name}
              look={look}
              books={booksMap}
              places={places}
              onPick={pick}
              onUndo={() => void undo(cardEntry)}
              onRetry={() => setRetry((n) => n + 1)}
              onIsbn={(isbn) => scan(isbn)}
              onClose={bare ? () => setBare(null) : undefined}
              onSearchFocus={setSearching}
              km={km}
              kunyeUi={kui[cardEntry.id]}
              thumb={thumbs[cardEntry.id]}
              onKunye={kunyeForCurrent}
              onKunyeRetry={() => retryJob(kui[cardEntry.id]?.job)}
            />
          ) : (
            <div className="rounded-l border border-line bg-raised/50 px-5 py-8 text-center">
              <p className="font-serif text-[19px] text-ink">Okuttuğun kitap burada görünür.</p>
              {shelf ? (
                <p className="mx-auto mt-2 max-w-[46ch] t-ui-s leading-relaxed text-ink-2">
                  ISBN’i kayıtlı kitap okutulunca hemen bu rafa, sıradaki numaraya konur. Kayıtlı değilse kitabı künyesindeki ya da yazdığın adla bulup sorarım; “Bu kitap” deyince
                  ISBN de yazılır. Barkodu olmayan kitabı adıyla bulup rafa koyabilirsin.
                </p>
              ) : (
                <p className="mx-auto mt-2 max-w-[46ch] t-ui-s leading-relaxed text-ink-2">
                  Kitabı ISBN’le, künyesindeki adla ya da yazdığın adla bulup sorarım; “Bu kitap” deyince kayda yalnız ISBN yazılır. Barkodu olmayan kitapta künyeyi çekmen yeter:
                  künyede ISBN yazıyorsa o kullanılır.
                </p>
              )}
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
              {[
                (counts.placed > 0 || shelf) && (
                  <span key="r">
                    <strong className="text-ink tabular-nums">{formatNumber(counts.placed)}</strong> kitap rafa kondu
                  </span>
                ),
                (counts.written > 0 || !shelf) && (
                  <span key="i">
                    <strong className="text-ink tabular-nums">{formatNumber(counts.written)}</strong> kitaba ISBN yazıldı
                  </span>
                ),
                counts.open > 0 && (
                  <span key="o" className="text-amber">
                    {formatNumber(counts.open)} okutmada kitap seçilmedi
                  </span>
                ),
              ]
                .filter(Boolean)
                .map((x, i) => (
                  <span key={i}>
                    {i > 0 && ' · '}
                    {x}
                  </span>
                ))}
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
                const src = e.kunye?.title ?? (e.isbn ? looks[e.isbn]?.candidates[0]?.title : undefined);
                const isReg = e.status !== 'yazildi' && !!e.isbn && registered(e.isbn);
                const onShelf = isReg && !!e.shelfId && books.some((x) => x.location === e.shelfId && !!x.isbn && isbnKey(x.isbn) === e.isbn);
                const label =
                  e.status === 'yazildi'
                    ? {
                        t: e.saving ? 'Kaydediliyor' : e.queued ? 'Cihazda' : e.shelfId ? (e.from ? 'Taşındı' : 'Rafa kondu') : 'Yazıldı',
                        c: e.queued ? 'border-amber/60 text-amber' : 'border-turquoise/50 text-turquoise',
                      }
                    : !e.shelfId && isReg
                      ? { t: 'Zaten kayıtlı', c: 'border-line-strong text-ink-2' }
                      : e.status === 'geri'
                        ? { t: 'Geri alındı', c: 'border-line-strong text-muted' }
                        : e.status === 'hata'
                          ? { t: 'Yazılamadı', c: 'border-coral/60 text-coral' }
                          : onShelf
                            ? { t: 'Zaten bu rafta', c: 'border-line-strong text-ink-2' }
                            : isReg
                              ? { t: 'Zaten kayıtlı', c: 'border-line-strong text-ink-2' }
                              : { t: 'Kitap seçilmedi', c: 'border-amber/60 text-amber' };
                const at = new Date(e.at);
                const code = shelfCode(e.shelfId);
                return (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => {
                        dropPending();
                        setBare(null);
                        focusEntry(e.id);
                        scrollCard();
                      }}
                      aria-current={cardEntry?.id === e.id ? true : undefined}
                      className={cn('flex min-h-12 w-full items-center gap-3 rounded-s px-2 py-1.5 text-left hover:bg-card', cardEntry?.id === e.id && 'bg-card/70')}
                    >
                      {e.shelfId && (
                        <span
                          className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-s border border-line-strong px-1 t-ui font-semibold text-ink tabular-nums"
                          aria-label={e.pos != null ? `${e.pos}. sıra` : undefined}
                        >
                          {e.pos ?? '–'}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate t-ui text-ink">
                          {b ? display.title(b.title) : src ? display.title(src) : e.isbn ? `ISBN ${formatIsbn(e.isbn)}` : 'Barkodsuz kitap'}
                        </span>
                        <span className="block t-ui-s tabular-nums text-muted">
                          {code ? `${code} · ` : ''}
                          {b || src || !e.isbn ? `${e.isbn ? formatIsbn(e.isbn) : 'barkodsuz'} · ` : ''}
                          {e.fromKunye ? 'künyeden · ' : ''}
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
      <IsbnClash
        clash={shelfClash ? { book: booksMap.get(shelfClash.book.id) ?? shelfClash.book, isbn: shelfClash.entry.isbn } : null}
        onReplace={() => {
          const c = shelfClash;
          setShelfClash(null);
          const b = c ? booksMap.get(c.book.id) : undefined;
          if (c && b) place(b, logRef.current.find((x) => x.id === c.entry.id) ?? c.entry, c.entry.isbn);
        }}
        onKeep={() => {
          const c = shelfClash;
          setShelfClash(null);
          const b = c ? booksMap.get(c.book.id) : undefined;
          if (c && b) place(b, logRef.current.find((x) => x.id === c.entry.id) ?? c.entry, null);
        }}
        onCancel={() => setShelfClash(null)}
      />
      <ConfirmDialog
        open={clearAsk}
        onOpenChange={setClearAsk}
        title="Liste temizlensin mi?"
        description="Yalnız bu cihazdaki okutma listesi silinir. Yazılan ISBN’ler ve raflar kayıtlarda kalır; ama buradan geri alınamaz, kitap seçilmeyen okutmalar da listeden gider."
        confirmLabel="Listeyi temizle"
        danger
        onConfirm={() => {
          setClearAsk(false);
          for (const [k, j] of jobs.current) {
            j.ac.abort();
            jobs.current.delete(k);
          }
          setBusyJob(null);
          setPending(null);
          setBare(null);
          setKui({});
          setThumbs({});
          commitLog([]);
          focusEntry(null);
          setOnlyOpen(false);
        }}
      />
    </>
  );
}
