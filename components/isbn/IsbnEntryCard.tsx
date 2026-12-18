'use client';
// Rafsız ISBN girişinin sonuç kartı (K-56): okutulan ISBN hangi kitabın? Sahaf moduyla aynı sonuç (ISBN kayıtlı,
// adıyla tutuyor, benzerler, eşleşmedi), ama her kitapta "Bu kitap" düğmesi var: seçince kayda yalnız ISBN yazılır.
// Ekran hiçbir zaman "yok" demez: kaynaklar bilmiyorsa adı yazıp kitaplıkta aranır (CLAUDE.md §1).
// Künye fotoğrafı (K-57): künyesi okunmuş okutmada kitap künyedeki adla eşleştirilir (fotoğrafla sayımın eşleştiricisi);
// bulunamayan kitapta "Künyesini çek" çağrısı çıkar.
// Raflı satır (K-58): seçilen kitap satırın rafına ve sırasına konur (ISBN'i yoksa ISBN de yazılır). Barkodsuz kitap
// (ISBN'siz satır) yalnız adıyla bulunur.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BookCheck, BookPlus, Check, CheckCircle2, ChevronDown, CircleHelp, CloudUpload, Copy, Library, Loader2, RotateCcw, Search, SearchX, TriangleAlert, WifiOff, X } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import type { NameResult, Verdict } from '@/lib/sahaf/check';
import type { LookupState } from '@/lib/isbn-lookup/client';
import type { Entry } from '@/lib/isbn-entry/log';
import { isbnAgreement, usableKunye } from '@/lib/isbn-entry/kunye';
import type { MatchKind, MatchResult } from '@/lib/sayim/photo-match';
import { checkIsbn, formatIsbn, isbnKey } from '@/lib/isbn';
import { formatNumber } from '@/lib/format/number';
import { useQuickSearch } from '@/lib/search/useQuickSearch';
import { Cover } from '@/components/book/Cover';
import { useDisplay } from '@/components/book/Text';
import { Button, ButtonLink } from '@/components/ui/Button';
import { infoLine, placeOf, Sources, type Places } from '@/components/sahaf/SahafResult';
import { KunyeBox, KunyeCta, KunyeStatus, type KunyeUi } from './KunyeParts';
import { cn } from '@/lib/utils';

/** Seçilecek kitap satırı: satırın tamamı düğme (tek dokunuş). Kayıtta başka ISBN varsa işaretlenir. */
function PickRow({ book, isbn, places, onPick, primary }: { book: Book; isbn: string; places: Places; onPick: () => void; primary?: boolean }) {
  const d = useDisplay();
  const other = !!isbn && !!book.isbn && isbnKey(book.isbn) !== isbn;
  return (
    <li>
      <button
        type="button"
        onClick={onPick}
        className="group -mx-2 flex min-h-[72px] w-[calc(100%+1rem)] items-center gap-3 rounded-m px-2 py-2 text-left hover:bg-card focus-visible:bg-card active:bg-gold/10"
      >
        <div className="w-11 shrink-0">
          <Cover book={book} className="shadow-book" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-serif text-[17px] leading-snug font-medium text-ink">{d.title(book.title)}</p>
          <p className="truncate t-ui-s text-ink-2">
            {book.author ? d.name(book.author) : 'Yazarı yok'}
            {book.publisher && <span className="text-muted"> · {d.name(book.publisher)}</span>}
            <span className="tabular text-muted"> · {book.year ?? '—'}</span>
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 t-ui-s">
            <span className="text-muted">{placeOf(book, places)}</span>
            {other && <span className="rounded-xs bg-coral/12 px-1.5 py-px text-coral tabular-nums">Kayıtlı ISBN başka: {formatIsbn(book.isbn)}</span>}
          </p>
        </div>
        <span
          className={cn(
            'inline-flex h-11 shrink-0 items-center gap-1.5 rounded-m border px-3 t-ui font-medium transition-colors',
            primary ? 'border-gold bg-gold text-on-gold group-hover:bg-gold-bright' : 'border-line-strong text-ink group-hover:border-gold group-hover:text-gold-bright',
          )}
        >
          <Check className="h-4 w-4" aria-hidden />
          {primary ? 'Evet, bu' : 'Bu kitap'}
        </span>
      </button>
    </li>
  );
}

/**
 * Kitaplıkta adla arama: katalog cihazda olduğundan çevrimdışı da çalışır. Kutuya kendiliğinden kaynaktaki ad
 * yazılır (kullanıcı yazmaya başlayınca o geçerli). Kutuya bir ISBN okutulursa (masaüstü barkod okuyucu) yeni okutma sayılır.
 */
function PickSearch({
  isbn,
  seed,
  exclude,
  places,
  onPick,
  onIsbn,
  onFocusChange,
  label = 'Kitaplıkta adıyla ara',
}: {
  isbn: string;
  seed: string;
  exclude: ReadonlySet<string>;
  places: Places;
  onPick: (b: Book) => void;
  onIsbn: (isbn: string) => void;
  onFocusChange: (on: boolean) => void;
  label?: string;
}) {
  const [q, setQ] = useState('');
  const [typed, setTyped] = useState(false);
  const query = typed ? q : seed;
  // Kutu odaktayken kart değişip kutu kalkarsa (blur gelmeyebilir) okuma duraklı kalmasın
  const focusRef = useRef(onFocusChange);
  useEffect(() => {
    focusRef.current = onFocusChange;
  });
  useEffect(() => () => focusRef.current(false), []);
  const r = useQuickSearch(query, 14);
  const hits = r.hits.filter((b) => !exclude.has(b.id));
  // Başka ISBN'i kayıtlı kitaplar büyük olasılıkla bu kitap değildir: sona
  const clash = (b: Book) => !!isbn && !!b.isbn && isbnKey(b.isbn) !== isbn;
  const list = [...hits.filter((b) => !clash(b)), ...hits.filter(clash)].slice(0, 10);
  const id = `isbn-ara-${isbn}`;
  return (
    <div className="mt-4 border-t border-line pt-4">
      <label htmlFor={id} className="t-ui-s text-ink-2">
        {label}
      </label>
      <div className="relative mt-1.5">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4.5 w-4.5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          id={id}
          type="search"
          value={query}
          onChange={(e) => {
            setTyped(true);
            setQ(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            const c = checkIsbn(query);
            if (c.ok && /^[\d\s-]+[xX]?$/.test(query.trim())) {
              e.preventDefault();
              e.currentTarget.blur();
              setTyped(false);
              setQ('');
              onIsbn(c.isbn);
            }
          }}
          onFocus={() => onFocusChange(true)}
          onBlur={() => onFocusChange(false)}
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Adından, yazarından 3–4 harf"
          className="h-12 w-full rounded-s border border-input bg-card pr-3 pl-10 text-[16px] text-ink outline-none placeholder:text-muted focus:border-gold"
        />
      </div>
      {!r.empty && (
        <div className="mt-2">
          {list.length ? (
            <>
              <ul className="flex flex-col">
                {list.map((b) => (
                  <PickRow key={b.id} book={b} isbn={isbn} places={places} onPick={() => onPick(b)} />
                ))}
              </ul>
              {r.total > list.length && (
                <p className="mt-1 px-1 t-ui-s text-muted">
                  {formatNumber(r.total)} sonuçtan ilk {formatNumber(list.length)} gösteriliyor; aradığın yoksa bir sözcük daha ekle.
                </p>
              )}
            </>
          ) : (
            <p className="py-2 t-ui-s text-ink-2">Bu sözcüklerle kayıt çıkmadı. Daha kısa yaz (ör. yalnız yazarın soyadı) ya da başka bir sözcük dene.</p>
          )}
        </div>
      )}
    </div>
  );
}

/** Kapalı başlayan ek bölüm (başka nüsha). */
function More({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-3">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="inline-flex min-h-11 items-center gap-1.5 t-ui text-gold hover:text-gold-bright">
        <Copy className="h-4 w-4" aria-hidden />
        {title}
        <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && children}
    </div>
  );
}

const TONE: Record<Verdict, { icon: ReactNode; title: string; cls: string }> = {
  yukleniyor: { icon: <Loader2 className="h-7 w-7 animate-spin motion-reduce:animate-none" aria-hidden />, title: 'Katalog yükleniyor…', cls: 'text-ink-2' },
  var: { icon: <CheckCircle2 className="h-7 w-7" aria-hidden />, title: 'Bu ISBN zaten kayıtlı', cls: 'text-turquoise' },
  adiyla: { icon: <BookCheck className="h-7 w-7" aria-hidden />, title: 'Bu kitap mı?', cls: 'text-turquoise' },
  benzer: { icon: <CircleHelp className="h-7 w-7" aria-hidden />, title: 'Adı benzeyen kitaplar var', cls: 'text-amber' },
  eslesmedi: { icon: <SearchX className="h-7 w-7" aria-hidden />, title: 'Kitabı adıyla bul', cls: 'text-ink' },
  bilinmiyor: { icon: <SearchX className="h-7 w-7" aria-hidden />, title: 'Kitabı adıyla bul', cls: 'text-ink' },
  baglanti: { icon: <WifiOff className="h-7 w-7" aria-hidden />, title: 'Kitabı adıyla bul', cls: 'text-ink' },
  ulasilamadi: { icon: <SearchX className="h-7 w-7" aria-hidden />, title: 'Kitabı adıyla bul', cls: 'text-ink' },
  bakiliyor: { icon: <Loader2 className="h-7 w-7 animate-spin motion-reduce:animate-none" aria-hidden />, title: 'Künyesine bakılıyor…', cls: 'text-ink-2' },
};

/** Künyesi okunmuş okutmanın başlığı: künyedeki adla eşleştirmenin sonucu. */
const KTONE: Record<Exclude<MatchKind, 'okunamadi'>, { icon: ReactNode; title: string; cls: string; text: string }> = {
  kesin: {
    icon: <BookCheck className="h-7 w-7" aria-hidden />,
    title: 'Künyeye göre bu kitap',
    cls: 'text-turquoise',
    text: 'Künyedeki ad ve yazar bu kayıtla tutuyor. Doğruysa seç, {act}.',
  },
  aday: { icon: <CircleHelp className="h-7 w-7" aria-hidden />, title: 'Künyeye göre hangisi?', cls: 'text-amber', text: 'Künyedeki ada benzeyen kayıtlar var. Doğrusunu seç.' },
  yok: {
    icon: <SearchX className="h-7 w-7" aria-hidden />,
    title: 'Künyedeki adla kayıt çıkmadı',
    cls: 'text-ink',
    text: 'Kitap kayıtta başka bir adla yazılmış olabilir: birkaç harf yazıp ara. Kitaplıkta yoksa ekle; form künyedeki bilgilerle dolu açılır.',
  },
};

const kunyeKind = (km: MatchResult | null): Exclude<MatchKind, 'okunamadi'> | null => (km && km.kind !== 'okunamadi' ? km.kind : null);

/** Kartın başlığı (ekran okuyucu duyurusu için de). */
export function cardTitle(entry: Entry, verdict: Verdict, km: MatchResult | null = null, here = false): string {
  if (entry.status === 'yazildi') return entry.shelfId ? 'Rafa kondu' : 'ISBN yazıldı';
  if (!entry.isbn) return 'Kitabı adıyla bul';
  if (entry.shelfId && verdict === 'var') return here ? 'Zaten bu rafta' : 'Bu ISBN kayıtlı';
  const k = kunyeKind(km);
  if (verdict !== 'var' && verdict !== 'yukleniyor' && usableKunye(entry.kunye) && entry.kunye.title && k) return KTONE[k].title;
  return TONE[verdict].title;
}

export function IsbnEntryCard({
  entry,
  verdict,
  exact,
  name,
  look,
  books,
  places,
  onPick,
  onUndo,
  onRetry,
  onIsbn,
  onSearchFocus,
  km,
  kunyeUi,
  thumb,
  onKunye,
  onKunyeRetry,
  shelfCode,
  nextPos,
  here,
  onClose,
}: {
  entry: Entry;
  /** Raflı satırın rafının kodu (rafsız satırda null). */
  shelfCode: string | null;
  /** Barkodsuz kartta kitabın konacağı sıra (satırın sırası yoksa). */
  nextPos?: number;
  /** Raflı satır: bu ISBN'li kitap zaten satırın rafında. */
  here: Book | null;
  /** Barkodsuz kartı kapat. */
  onClose?: () => void;
  verdict: Verdict;
  /** Bu ISBN'i kayıtlı kitaplar. */
  exact: Book[];
  name: NameResult | null;
  look: LookupState | null;
  books: Map<string, Book>;
  places: Places;
  onPick: (b: Book) => void;
  onUndo: () => void;
  onRetry: () => void;
  onIsbn: (isbn: string) => void;
  onSearchFocus: (on: boolean) => void;
  /** Künyedeki adla eşleştirme (künyesi okunmuşsa). */
  km: MatchResult | null;
  /** Künye okunuyor ya da okunamadı. */
  kunyeUi?: KunyeUi;
  /** Bu okutma için çekilen künyenin küçük görüntüsü (bu oturumda). */
  thumb?: Blob;
  /** Bu kitabın künyesini çek. */
  onKunye: () => void;
  onKunyeRetry: () => void;
}) {
  const isbn = entry.isbn;
  const written = entry.status === 'yazildi' ? books.get(entry.bookId ?? '') : undefined;
  const top = look?.candidates[0];
  const known = name?.info.title ? name.info : top;
  const seed = known?.title ?? '';
  const list = (ids: string[]) => ids.map((id) => books.get(id)).filter((b): b is Book => !!b);
  const sameIsbn = new Set(exact.map((b) => b.id));
  const search = (slot: string, props: { seed: string; exclude: ReadonlySet<string>; label?: string }) => (
    <PickSearch key={`${entry.id}:${slot}`} isbn={isbn} places={places} onPick={onPick} onIsbn={onIsbn} onFocusChange={onSearchFocus} {...props} />
  );
  const shelved = !!entry.shelfId;
  const pos = entry.placement?.pos ?? entry.pos ?? nextPos;
  /** Seçince ne olur (açıklamalarda). */
  const act = shelved ? 'kitap rafa konsun, ISBN’i yazılsın' : 'ISBN yazılsın';
  const head = (
    <p className="t-ui-s tabular-nums text-muted">
      {isbn ? `ISBN ${formatIsbn(isbn)}` : 'Barkodsuz kitap'}
      {shelved && (
        <span className="text-ink-2">
          {' · '}
          <Library className="mb-0.5 inline h-3.5 w-3.5" aria-hidden /> Raf <span className="font-medium text-ink">{shelfCode}</span>
          {pos != null && `, ${pos}. sıra`}
        </span>
      )}
    </p>
  );

  // 1) Bu okutmada yazıldı (raflı satırda: rafa kondu)
  if (entry.status === 'yazildi') {
    const pl = entry.placement;
    const replacedOld = !!pl?.isbn && !pl.prev.absent.includes('isbn') && !!pl.prev.isbn && pl.prev.isbn !== pl.isbn;
    return (
      <article className="rounded-l border border-turquoise/40 bg-raised/80 p-4 shadow-book md:p-5" aria-labelledby="isbn-sonuc">
        {head}
        <h2 id="isbn-sonuc" className="mt-2 flex items-center gap-2.5 t-title text-turquoise">
          <CheckCircle2 className="h-7 w-7" aria-hidden />
          <span>{shelved ? 'Rafa kondu' : 'ISBN yazıldı'}</span>
        </h2>
        {written ? (
          <ul className="mt-2">
            <WrittenRow book={written} places={places} />
          </ul>
        ) : (
          <p className="mt-2 t-ui text-coral">Kayıt bulunamadı (silinmiş olabilir).</p>
        )}
        <p className="mt-1 flex flex-wrap items-center gap-x-2 t-ui-s text-ink-2">
          {entry.saving ? (
            'Kaydediliyor…'
          ) : entry.queued ? (
            <span className="inline-flex items-center gap-1.5 text-amber">
              <CloudUpload className="h-4 w-4" aria-hidden /> Bu cihaza kaydedildi; bağlantı gelince gönderilecek.
            </span>
          ) : shelved ? (
            <>
              {pl?.isbn ? 'Kayda yazıldı; ISBN de yazıldı.' : 'Kayda yazıldı.'}
              {entry.from && <span>Önceki yeri: {entry.from}.</span>}
              {!!isbn && !pl?.isbn && !!written?.isbn && isbnKey(written.isbn) !== isbn && <span>Okutulan ISBN yazılmadı; kayıttaki ISBN kaldı.</span>}
            </>
          ) : (
            'Kayda yazıldı. Raf ve sıra değişmedi.'
          )}
          {(entry.replaced || replacedOld) && <span className="text-amber">Kayıttaki eski ISBN’in yerine yazıldı.</span>}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" size="m" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={onUndo} disabled={entry.saving}>
            Geri al
          </Button>
        </div>
        <More title="Başka bir nüshası da var mı?">
          {search('nusha', { seed: written?.title ?? '', exclude: new Set([...sameIsbn, ...(written ? [written.id] : [])]), label: 'Öteki nüshayı ara' })}
        </More>
      </article>
    );
  }

  const status = (
    <>
      {entry.status === 'geri' && (
        <p className="mt-2 t-ui-s text-ink-2">{shelved ? 'Geri alındı: kitap eski yerine döndü. Doğru kitabı seçebilirsin.' : 'Yazma geri alındı. Doğru kitabı seçebilirsin.'}</p>
      )}
      {entry.status === 'hata' && (
        <p className="mt-2 flex items-center gap-1.5 t-ui-s text-coral">
          <TriangleAlert className="h-4 w-4" aria-hidden /> {shelved ? 'Rafa konamadı.' : 'Yazılamadı.'} Bağlantını kontrol edip kitabı yeniden seç.
        </p>
      )}
    </>
  );
  const addHref = `/panel/ekle?${new URLSearchParams({
    ...(isbn && { isbn }),
    kaynak: 'isbn',
    ...(entry.shelfId && { raf: entry.shelfId }),
    ...(entry.shelfId && pos != null && { sira: String(pos) }),
    ...(usableKunye(entry.kunye) && { kunye: entry.id }),
  })}`;
  const footer = (
    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-4">
      <ButtonLink href={addHref} variant="ghost" icon={<BookPlus className="h-4 w-4" aria-hidden />}>
        Kitaplıkta yok: ekle
      </ButtonLink>
      {onClose ? (
        <Button variant="ghost" icon={<X className="h-4 w-4" aria-hidden />} onClick={onClose}>
          Vazgeç
        </Button>
      ) : (
        <p className="t-ui-s text-muted">Seçmeden geçersen bu okutma listede “kitap seçilmedi” diye kalır; sonra dönebilirsin.</p>
      )}
    </div>
  );

  // 1b) Barkodsuz kitap (raflı): adıyla bulunur, ISBN yazılmadan rafa konur
  if (!isbn) {
    return (
      <article className="rounded-l border border-line bg-raised/80 p-4 shadow-book md:p-5" aria-labelledby="isbn-sonuc">
        {head}
        {status}
        <h2 id="isbn-sonuc" className="mt-2 flex items-center gap-2.5 t-title text-ink">
          <Search className="h-7 w-7" aria-hidden />
          <span>Kitabı adıyla bul</span>
        </h2>
        <p className="mt-1 t-ui text-ink-2">
          Barkodu olmayan kitap: adından ya da yazarından birkaç harf yaz, kitabı seç. ISBN yazılmadan bu rafa{pos != null && `, ${pos}. sıraya`} konur.
        </p>
        {search('ara', { seed: '', exclude: new Set<string>(), label: 'Kitaplıkta adıyla ara' })}
        {footer}
      </article>
    );
  }

  const tone = TONE[verdict];

  // 2a) Raflı satır, ISBN kayıtlı: kitap zaten bu rafta ya da (geri alındı, başka nüsha) rafa konacak
  if (verdict === 'var' && shelved) {
    return (
      <article className="rounded-l border border-line bg-raised/80 p-4 shadow-book md:p-5" aria-labelledby="isbn-sonuc">
        {head}
        {status}
        <h2 id="isbn-sonuc" className={cn('mt-2 flex items-center gap-2.5 t-title', here ? 'text-turquoise' : 'text-ink')}>
          {here ? <CheckCircle2 className="h-7 w-7" aria-hidden /> : <BookCheck className="h-7 w-7" aria-hidden />}
          <span>{here ? 'Zaten bu rafta' : 'Bu ISBN kayıtlı'}</span>
        </h2>
        {here ? (
          <>
            <p className="mt-1 t-ui text-ink-2">
              {here.shelfPos}. sırada. Yapılacak bir şey yok; sıradaki kitaba geç.
            </p>
            <ul className="mt-2">
              <WrittenRow book={here} places={places} />
            </ul>
            <More title="Bu, başka bir nüshası mı?">{search('nusha', { seed: here.title, exclude: new Set([here.id]), label: 'Öteki nüshayı ara' })}</More>
          </>
        ) : (
          <>
            <p className="mt-1 t-ui text-ink-2">Kitap bu rafa konmadı. Doğru kitabı seç: bu rafa{pos != null && `, ${pos}. sıraya`} konur.</p>
            <ul className="mt-2 flex flex-col">
              {exact.map((b, i) => (
                <PickRow key={b.id} book={b} isbn={isbn} places={places} onPick={() => onPick(b)} primary={i === 0} />
              ))}
            </ul>
            {search('ara', { seed: exact[0]?.title ?? '', exclude: sameIsbn, label: 'Bunlar değilse adıyla ara' })}
          </>
        )}
      </article>
    );
  }

  // 2) ISBN zaten kayıtlı
  if (verdict === 'var') {
    return (
      <article className="rounded-l border border-line bg-raised/80 p-4 shadow-book md:p-5" aria-labelledby="isbn-sonuc">
        {head}
        <h2 id="isbn-sonuc" className={cn('mt-2 flex items-center gap-2.5 t-title', tone.cls)}>
          {tone.icon}
          <span>{tone.title}</span>
        </h2>
        <p className="mt-1 t-ui text-ink-2">Yapılacak bir şey yok; sıradaki kitaba geç.</p>
        <ul className="mt-2">
          {exact.map((b) => (
            <WrittenRow key={b.id} book={b} places={places} />
          ))}
        </ul>
        <More title="Başka bir nüshası da var mı?">{search('nusha', { seed: exact[0]?.title ?? '', exclude: sameIsbn, label: 'Öteki nüshayı ara' })}</More>
      </article>
    );
  }

  const kunyeLine = kunyeUi ? <KunyeStatus ui={kunyeUi} thumb={thumb} onRetake={onKunye} onRetry={onKunyeRetry} /> : null;

  // 3) Künyesi okundu: kitap künyedeki adla eşleştirildi
  const kread = usableKunye(entry.kunye) && entry.kunye.title ? entry.kunye : null;
  const kk = kunyeKind(km);
  if (kread && km && kk) {
    const kt = KTONE[kk];
    const kbooks = list(km.candidates.map((c) => c.id));
    const kids = new Set(kbooks.map((b) => b.id));
    return (
      <article className="rounded-l border border-line bg-raised/80 p-4 shadow-book md:p-5" aria-labelledby="isbn-sonuc">
        {head}
        {status}
        <h2 id="isbn-sonuc" className={cn('mt-2 flex items-center gap-2.5 t-title', kt.cls)}>
          {kt.icon}
          <span>{kt.title}</span>
        </h2>
        <p className="mt-1 t-ui text-ink-2">{kt.text.replace('{act}', act)}</p>
        {kunyeLine ?? <KunyeBox read={kread} thumb={thumb} agreement={isbnAgreement(entry)} isbn={isbn} onRetake={onKunye} />}
        {kbooks.length > 0 && (
          <>
            {kk === 'yok' && <p className="mt-3 t-ui-s text-muted">Uzak benzerler:</p>}
            <ul className={cn('flex flex-col', kk === 'yok' ? 'mt-1' : 'mt-2')}>
              {kbooks.map((b, i) => (
                <PickRow key={b.id} book={b} isbn={isbn} places={places} onPick={() => onPick(b)} primary={kk === 'kesin' && i === 0} />
              ))}
            </ul>
          </>
        )}
        {search('ara', { seed: kread.title ?? '', exclude: kids, label: kbooks.length ? 'Bunlar değilse adıyla ara' : 'Kitaplıkta adıyla ara' })}
        {footer}
      </article>
    );
  }

  // 4) Kitap seçilecek (ISBN'le ya da kaynaklardaki adla)
  const shown = name?.kind === 'adiyla' ? list(name.ids) : name?.kind === 'benzer' ? list(name.candidates.map((c) => c.id)) : [];
  const shownIds = new Set(shown.map((b) => b.id));
  return (
    <article className="rounded-l border border-line bg-raised/80 p-4 shadow-book md:p-5" aria-labelledby="isbn-sonuc">
      {head}
      {status}
      <h2 id="isbn-sonuc" className={cn('mt-2 flex items-center gap-2.5 t-title', tone.cls)}>
        {tone.icon}
        <span>{tone.title}</span>
      </h2>

      {verdict === 'adiyla' && name?.kind === 'adiyla' && (
        <p className="mt-1 t-ui text-ink-2">
          Bu ISBN kayıtlı değil; kaynaklardaki adı ve yazarı bu kayıtla tutuyor. Doğruysa seç, {act}.
          {name.otherIsbn && ' Kayıtta başka bir ISBN var: başka bir baskı olabilir.'}
        </p>
      )}
      {verdict === 'benzer' && <p className="mt-1 t-ui text-ink-2">Künyesi: <span className="text-ink">{infoLine(top)}</span>. Hangisi bu kitap?</p>}
      {verdict === 'eslesmedi' && (
        <p className="mt-1 t-ui text-ink-2">
          Künyesi: <span className="text-ink">{infoLine(known)}</span>. Bu adla kayıt çıkmadı; kitap kayıtta başka bir adla yazılmış olabilir.
        </p>
      )}
      {verdict === 'bilinmiyor' && <p className="mt-1 t-ui text-ink-2">Bu ISBN’in künyesi ücretsiz kaynaklarda yok. Adından birkaç harf yaz, kitabı seç.</p>}
      {verdict === 'baglanti' && <p className="mt-1 t-ui text-ink-2">Künyeyi bulmak için bağlantı gerekiyor. Adını yazıp cihazdaki katalogda ara; {shelved ? 'seçtiğin kitap rafa konur, ISBN’i yazılır' : 'seçtiğin kitaba ISBN yazılır'}, bağlantı gelince gönderilir.</p>}
      {verdict === 'ulasilamadi' && (
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="t-ui text-ink-2">Künye kaynaklarına şu an ulaşılamadı. Adını yazıp ara ya da biraz sonra yeniden dene.</p>
          <Button variant="secondary" size="m" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={onRetry}>
            Tekrar dene
          </Button>
        </div>
      )}
      {verdict === 'bakiliyor' && (
        <>
          <p className="mt-1 t-ui text-ink-2">Kitabın adını kaynaklarda arıyorum; bu arada adını kendin de yazabilirsin.</p>
          {look && <Sources look={look} />}
        </>
      )}

      {shown.length > 0 && (
        <ul className="mt-2 flex flex-col">
          {shown.map((b, i) => (
            <PickRow key={b.id} book={b} isbn={isbn} places={places} onPick={() => onPick(b)} primary={verdict === 'adiyla' && i === 0} />
          ))}
        </ul>
      )}

      {kunyeLine ?? (verdict !== 'adiyla' && verdict !== 'yukleniyor' && <KunyeCta onKunye={onKunye} />)}

      {verdict !== 'yukleniyor' && search('ara', { seed, exclude: shownIds, label: shown.length ? 'Bunlar değilse adıyla ara' : 'Kitaplıkta adıyla ara' })}

      {footer}
    </article>
  );
}

function WrittenRow({ book, places }: { book: Book; places: Places }) {
  const d = useDisplay();
  return (
    <li className="flex items-center gap-3 py-2">
      <div className="w-11 shrink-0">
        <Cover book={book} className="shadow-book" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 font-serif text-[17px] leading-snug font-medium text-ink">{d.title(book.title)}</p>
        <p className="truncate t-ui-s text-ink-2">
          {book.author ? d.name(book.author) : 'Yazarı yok'}
          <span className="tabular text-muted"> · {book.year ?? '—'}</span>
        </p>
        <p className="mt-0.5 t-ui-s text-muted">{placeOf(book, places)}</p>
      </div>
    </li>
  );
}
