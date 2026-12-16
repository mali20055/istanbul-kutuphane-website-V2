'use client';
// "Bu kitap hangisi?" — okutulan barkodu kitaplıktaki kayda bağlama. Adın birkaç harfi yeter (katalogla aynı motor).
// ISBN dış kaynakta bulunursa adı kutuya kendiliğinden yazılır (kullanıcı henüz yazmadıysa).
import { useEffect, useMemo, useRef, useState } from 'react';
import { BookPlus, Clock, Search } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import { useShelvesMap } from '@/lib/books/store';
import { quickSearch } from '@/lib/search/useQuickSearch';
import { useIndexVersion } from '@/lib/search/index-store';
import { formatIsbn, isbnKey } from '@/lib/isbn';
import { isDemoId } from '@/lib/sayim/photo-demo';
import { phraseTokens } from '@/lib/search/tokenize';
import { lookupIsbn, type IsbnInfo } from '@/lib/sayim/lookup';
import { SOURCE_LABEL } from '@/lib/isbn-lookup/sources';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Cover } from '@/components/book/Cover';
import { useDisplay } from '@/components/book/Text';
import { cn } from '@/lib/utils';

export type MatchRequest = {
  /** 13 haneli ISBN; null = barkodsuz kitap (yalnız rafa yerleştirilir). */
  isbn: string | null;
  /** Bu kayıtlar listede gösterilmez (ör. aynı ISBN'li, zaten rafta olan nüsha). */
  exclude?: string[];
  /** Bekleyen okutmadan geliyorsa anahtarı. */
  pendingKey?: string;
  /** Ayrılmış sıra (bekleyenden geliyorsa). */
  pos?: number | null;
  shelfId: string;
  /** Arama kutusuna önceden yazılacak metin (ör. künyeden okunan ad). */
  seed?: string;
  /** "Kitaplıkta yok" bağlantısı (varsayılan: ISBN/raf/sıra ile ekleme formu). */
  addHref?: string;
  /** Başlık (varsayılan: "Bu kitap hangisi?" / "Barkodsuz kitap"). */
  title?: string;
};

/** Deneme listesinde arama (K-53): sorgunun her sözcüğü bir sözcüğün başı olsun (küçük liste; dizin gerekmez). */
function searchExtra(list: Book[], query: string): Book[] {
  const q = phraseTokens(query);
  if (!q.length) return [];
  return list.filter((b) => {
    const t = phraseTokens(`${b.title} ${b.author} ${b.publisher}`);
    return q.every((w) => t.some((x) => x.startsWith(w)));
  });
}

function MatchRow({ book, isbn, onPick, shelfCode, here }: { book: Book; isbn: string | null; onPick: () => void; shelfCode?: string; here: boolean }) {
  const d = useDisplay();
  const otherIsbn = !!isbn && !!book.isbn && isbnKey(book.isbn) !== isbn;
  const demo = isDemoId(book.id);
  return (
    <li>
      <button
        type="button"
        onClick={onPick}
        className="flex min-h-[68px] w-full items-center gap-3 rounded-m px-2 py-2 text-left hover:bg-card focus-visible:bg-card active:bg-gold/10"
      >
        <div className="w-10 shrink-0">
          <Cover book={book} className="shadow-book" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-serif text-[16px] leading-snug font-medium text-ink">{d.title(book.title)}</p>
          <p className="truncate t-ui-s text-ink-2">
            {book.author ? d.name(book.author) : 'Yazarı yok'}
            {book.publisher && <span className="text-muted"> · {d.name(book.publisher)}</span>}
            {book.year != null && <span className="text-muted"> · {book.year}</span>}
          </p>
          {(shelfCode || otherIsbn || demo) && (
            <p className="mt-0.5 flex flex-wrap gap-1.5 t-ui-s">
              {demo && <span className="rounded-xs bg-gold/15 px-1.5 py-px text-gold">Evdeki kitaplar listen</span>}
              {shelfCode && (
                <span className={cn('rounded-xs px-1.5 py-px', here ? 'bg-gold/15 text-gold' : 'bg-card text-ink-2')}>
                  {here ? 'Bu rafta' : 'Rafı'} {shelfCode}
                  {book.shelfPos != null && ` · ${book.shelfPos}`}
                </span>
              )}
              {otherIsbn && <span className="rounded-xs bg-coral/12 px-1.5 py-px text-coral">Başka ISBN kayıtlı</span>}
            </p>
          )}
        </div>
      </button>
    </li>
  );
}

export function MatchSheet({
  request,
  shelfCode,
  pos,
  onPick,
  onLater,
  onClose,
  extra,
  catalog = true,
  onAdd,
}: {
  request: MatchRequest | null;
  shelfCode: string;
  pos: number | null;
  onPick: (book: Book) => void;
  onLater?: () => void;
  onClose: () => void;
  /** Katalog dışında aranacak kitaplar (fotoğrafla sayım denemesinin listesi); önce gösterilir. */
  extra?: Book[];
  /** Katalogda da aransın mı (denemede kapatılabilir). */
  catalog?: boolean;
  /** "Kitaplıkta yok" bağlantısı yerine "Listede yok, ekle" düğmesi (denemede: deneme listesine ekleme). */
  onAdd?: () => void;
}) {
  const open = !!request;
  const isbn = request?.isbn ?? null;
  const [q, setQ] = useState('');
  const [typed, setTyped] = useState(false);
  const [info, setInfo] = useState<IsbnInfo | null>(null);
  const shelves = useShelvesMap();
  const version = useIndexVersion();
  const inputRef = useRef<HTMLInputElement>(null);

  // Her yeni istekte kutu temizlenir; ISBN dış kaynakta bulunursa ad önerilir.
  const reqKey = request ? `${request.isbn}:${request.pendingKey ?? ''}:${(request.exclude ?? []).join(',')}:${request.seed ?? ''}:${request.pos ?? ''}` : '';
  const [seenKey, setSeenKey] = useState('');
  if (reqKey !== seenKey) {
    setSeenKey(reqKey);
    setQ(request?.seed ?? '');
    setTyped(!!request?.seed);
    setInfo(null);
  }
  useEffect(() => {
    if (!isbn) return;
    let alive = true;
    void lookupIsbn(isbn).then((r) => {
      if (!alive || !r) return;
      setInfo(r);
    });
    return () => {
      alive = false;
    };
  }, [isbn, reqKey]);

  const query = !typed && info ? info.title : q;
  const results = useMemo(() => {
    void version;
    if (!open || !query.trim()) return [] as Book[];
    const exclude = new Set(request?.exclude ?? []);
    const own = extra ? searchExtra(extra, query) : [];
    const hits = [...own, ...(catalog ? quickSearch(query, 30).hits : [])].filter((b) => !exclude.has(b.id));
    // Başka ISBN'i kayıtlı kitaplar büyük olasılıkla bu kitap değildir: sona.
    const clash = (b: Book) => !!isbn && !!b.isbn && isbnKey(b.isbn) !== isbn;
    return [...hits.filter((b) => !clash(b)), ...hits.filter(clash)].slice(0, 20);
  }, [open, query, request?.exclude, isbn, version, extra, catalog]);

  const addHref = request?.addHref ?? `/panel/ekle?${new URLSearchParams({
    ...(isbn && { isbn }),
    ...(request && { raf: request.shelfId }),
    ...(pos != null && { sira: String(pos) }),
    ...(request?.pendingKey && { bekleyen: request.pendingKey }),
  })}`;

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title={request?.title ?? (isbn ? 'Bu kitap hangisi?' : 'Barkodsuz kitap')}
      description={
        <span className="tabular-nums">
          {isbn ? `ISBN ${formatIsbn(isbn)}` : 'Adından birkaç harf yaz, listeden seç.'}
          {pos != null && (
            <>
              {' · '}
              <span className="text-gold">
                {shelfCode} · {pos}. sıra
              </span>
            </>
          )}
        </span>
      }
      tall
      width="max-w-xl"
      footer={
        <div className="grid w-full grid-cols-2 gap-2">
          {onLater && isbn ? (
            <Button variant="secondary" icon={<Clock className="h-4 w-4" aria-hidden />} onClick={onLater}>
              Sonra eşleştir
            </Button>
          ) : (
            <Button variant="ghost" onClick={onClose}>
              Vazgeç
            </Button>
          )}
          {onAdd ? (
            <Button variant="ghost" icon={<BookPlus className="h-4 w-4" aria-hidden />} onClick={onAdd}>
              Listede yok, ekle
            </Button>
          ) : (
            <ButtonLink href={addHref} variant="ghost" icon={<BookPlus className="h-4 w-4" aria-hidden />}>
              Kitaplıkta yok
            </ButtonLink>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        <label className="relative block">
          <span className="sr-only">Kitap adı, yazar ya da yayınevi</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            ref={inputRef}
            autoFocus
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setTyped(true);
              setQ(e.target.value);
            }}
            placeholder="Adından 3–4 harf yeter…"
            className="h-12 w-full rounded-m border border-input bg-raised pr-3 pl-10 text-[17px] text-ink placeholder:text-muted focus:border-gold focus:outline-none"
          />
        </label>
        {info && (
          <p className="t-ui-s text-ink-2">
            <span className="text-muted">{SOURCE_LABEL[info.source]}: </span>
            {info.title}
            {info.authors.length > 0 && ` · ${info.authors.join(', ')}`}
            {info.year && ` · ${info.year}`}
            {!typed && <span className="text-muted"> (aramaya yazıldı)</span>}
          </p>
        )}
        {query.trim() && results.length === 0 && (
          <p className="rounded-m border border-dashed border-line px-4 py-6 text-center t-ui text-ink-2">
            Bu aramayla kitap çıkmadı. Daha az harf dene ya da yazarın adını yaz.
          </p>
        )}
        {!query.trim() && (
          <p className="px-1 t-ui text-ink-2">
            Kitabın adından, yazarından ya da yayınevinden birkaç harf yaz.{' '}
            {extra ? 'Seçtiğin kitap bu fotoğrafa bağlanır (deneme: kütüphaneye yazılmaz).' : `Seçince ${isbn ? 'ISBN ve ' : ''}raf bilgisi kaydedilir.`}
          </p>
        )}
        <ul className="-mx-2 flex flex-col">
          {results.map((b) => {
            const s = b.location ? shelves.get(b.location) : undefined;
            return <MatchRow key={b.id} book={b} isbn={isbn} shelfCode={s?.code} here={!!request && b.location === request.shelfId} onPick={() => onPick(b)} />;
          })}
        </ul>
      </div>
    </ResponsiveDialog>
  );
}
