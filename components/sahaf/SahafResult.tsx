'use client';
// Sahaf modunun sonuç kartı: "var", "adıyla var", "benzer adlılar", "ISBN'le eşleşmedi". Ekran hiçbir zaman
// düz "yok" demez: ISBN kayıtlı değilse künyeyle ve adla aranır, en sonunda adı yazma kutusu açılır (Ö1).
import Link from 'next/link';
import { useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { BookCheck, BookmarkCheck, BookPlus, CheckCircle2, CircleHelp, ListPlus, Loader2, MapPin, RotateCcw, Search, SearchX, WifiOff } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import type { Hall, Shelf } from '@/lib/shelves/schema';
import type { Wish } from '@/lib/wishlist/schema';
import type { NameResult, SahafInfo, WishHit } from '@/lib/sahaf/check';
import { SOURCE_LABEL, SOURCE_ORDER, type IsbnCandidate } from '@/lib/isbn-lookup/sources';
import type { LookupState } from '@/lib/isbn-lookup/client';
import { formatIsbn } from '@/lib/isbn';
import { formatNumber } from '@/lib/format/number';
import { useQuickSearch } from '@/lib/search/useQuickSearch';
import { writeIsbn } from '@/lib/sahaf/mutations';
import { writeErrorMessage } from '@/lib/books/write-feedback';
import { Cover } from '@/components/book/Cover';
import { useDisplay } from '@/components/book/Text';
import { Button, ButtonLink } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export type Verdict = 'yukleniyor' | 'var' | 'adiyla' | 'benzer' | 'eslesmedi' | 'bilinmiyor' | 'baglanti' | 'ulasilamadi' | 'bakiliyor';

/** Sonucun kısa adı (geçmiş listesi ve ekran okuyucu). */
export const VERDICT_SHORT: Record<Verdict, string> = {
  yukleniyor: 'katalog yükleniyor',
  var: 'Var',
  adiyla: 'Adıyla var',
  benzer: 'Benzerleri var',
  eslesmedi: 'Eşleşmedi',
  bilinmiyor: 'Eşleşmedi',
  baglanti: 'Eşleşmedi',
  ulasilamadi: 'Eşleşmedi',
  bakiliyor: 'Bakılıyor',
};

export type Places = { shelves: Map<string, Shelf>; halls: Map<string, Hall> };

export function placeOf(book: Pick<Book, 'location' | 'shelfPos'>, p: Places): string {
  const s = p.shelves.get(book.location);
  if (!s) return book.location ? `Yer: ${book.location}` : 'Rafı henüz girilmemiş';
  const h = p.halls.get(s.hallId);
  return [h?.name, `Raf ${s.code}`, book.shelfPos != null ? `${book.shelfPos}. sıra` : null].filter(Boolean).join(' · ');
}

function BookLine({ book, places, action }: { book: Book; places: Places; action?: ReactNode }) {
  const d = useDisplay();
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
      <Link href={`/kitap/${book.id}`} className="-mx-1 flex min-w-0 flex-[1_1_16rem] items-center gap-3 rounded-s px-1 py-1 hover:bg-card/70">
        <div className="w-11 shrink-0">
          <Cover book={book} className="shadow-book" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-serif text-[17px] font-medium leading-snug text-ink">{d.title(book.title)}</p>
          <p className="truncate t-ui-s text-ink-2">
            {book.author ? d.name(book.author) : 'Yazarı yok'}
            <span className="tabular text-muted"> · {book.year ?? '—'}</span>
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 t-ui-s font-medium text-gold">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{placeOf(book, places)}</span>
          </p>
        </div>
      </Link>
      {action}
    </li>
  );
}

/** Sahibin "evet, bu kitap" onayı: kayıtta ISBN yoksa okutulan ISBN yazılır. */
function WriteIsbnButton({ book, isbn, label }: { book: Book; isbn: string; label: string }) {
  const [busy, setBusy] = useState(false);
  if (book.isbn) return null;
  return (
    <Button
      variant="secondary"
      size="m"
      loading={busy}
      className="max-sm:w-full"
      onClick={async () => {
        setBusy(true);
        try {
          const r = await writeIsbn(book.id, isbn);
          toast.success(r.synced ? 'ISBN kayda yazıldı. Bir dahaki taramada doğrudan bulunur.' : 'ISBN bu cihaza kaydedildi; bağlantı gelince gönderilecek.', {
            action: {
              label: 'Geri al',
              onClick: () => void r.undo().then((ok) => (ok ? toast('Geri alındı.') : toast.error('ISBN o zamandan beri değişmiş; geri alınmadı.'))),
            },
          });
        } catch (e) {
          toast.error(e instanceof Error && !('code' in e) ? e.message : writeErrorMessage(e));
        } finally {
          setBusy(false);
        }
      }}
    >
      {label}
    </Button>
  );
}

function infoLine(c: SahafInfo | undefined): string | null {
  if (!c?.title) return null;
  const title = c.subtitle ? `${c.title}: ${c.subtitle}` : c.title;
  const rest = [c.authors.join(', '), [c.publisher, c.year].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
  return rest ? `${title} — ${rest}` : title;
}

/** Adla arama kutusu: katalog cihazda olduğundan çevrimdışı da çalışır. */
function NameSearch({ seed, places }: { seed: string; places: Places }) {
  const [q, setQ] = useState(seed);
  const r = useQuickSearch(q, 5);
  return (
    <div className="mt-4 border-t border-line pt-4">
      <label htmlFor="sahaf-ad" className="t-ui-s text-ink-2">
        Adıyla ara
      </label>
      <div className="relative mt-1.5">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          id="sahaf-ad"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Kitabın adı ya da yazarı"
          className="h-12 w-full rounded-s border border-input bg-card pl-10 pr-3 text-[16px] text-ink outline-none placeholder:text-muted focus:border-gold"
        />
      </div>
      {!r.empty && (
        <div className="mt-2" aria-live="polite">
          {r.total ? (
            <>
              <ul className="divide-y divide-line">
                {r.hits.map((b) => (
                  <BookLine key={b.id} book={b} places={places} />
                ))}
              </ul>
              {r.total > r.hits.length && (
                <Link href={`/katalog?q=${encodeURIComponent(q)}`} className="mt-1 inline-flex min-h-11 items-center t-ui text-gold hover:text-gold-bright">
                  Katalogda {formatNumber(r.total)} sonucun hepsi
                </Link>
              )}
            </>
          ) : (
            <p className="py-2 t-ui-s text-ink-2">
              Bu sözcüklerle kayıt çıkmadı. Daha kısa yaz (ör. yalnız yazarın soyadı) ya da başka bir sözcük dene.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Sources({ look }: { look: LookupState }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Künye kaynakları">
      {SOURCE_ORDER.map((s) => {
        const st = look.status[s];
        return (
          <li
            key={s}
            className={cn(
              'flex h-7 items-center gap-1.5 rounded-xs border px-2 text-[13px]',
              st === 'found' ? 'border-turquoise/50 text-turquoise' : st === 'loading' ? 'border-line-strong text-ink-2' : 'border-line text-muted',
            )}
          >
            {st === 'loading' ? <Loader2 className="h-3 w-3 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
            {SOURCE_LABEL[s]}
            <span className="sr-only">{st === 'found' ? ': bulundu' : st === 'loading' ? ': soruluyor' : st === 'empty' ? ': yok' : ': ulaşılamadı'}</span>
          </li>
        );
      })}
    </ul>
  );
}

const TONE: Record<Verdict, { icon: ReactNode; title: string; cls: string }> = {
  yukleniyor: { icon: <Loader2 className="h-7 w-7 animate-spin motion-reduce:animate-none" aria-hidden />, title: 'Katalog yükleniyor…', cls: 'text-ink-2' },
  var: { icon: <CheckCircle2 className="h-7 w-7" aria-hidden />, title: 'Kitaplıkta var', cls: 'text-turquoise' },
  adiyla: { icon: <BookCheck className="h-7 w-7" aria-hidden />, title: 'Adıyla kitaplıkta var', cls: 'text-turquoise' },
  benzer: { icon: <CircleHelp className="h-7 w-7" aria-hidden />, title: 'Adı benzeyen kitaplar var', cls: 'text-amber' },
  eslesmedi: { icon: <SearchX className="h-7 w-7" aria-hidden />, title: 'ISBN’le eşleşmedi', cls: 'text-ink' },
  bilinmiyor: { icon: <SearchX className="h-7 w-7" aria-hidden />, title: 'ISBN’le eşleşmedi', cls: 'text-ink' },
  baglanti: { icon: <WifiOff className="h-7 w-7" aria-hidden />, title: 'ISBN’le eşleşmedi', cls: 'text-ink' },
  ulasilamadi: { icon: <SearchX className="h-7 w-7" aria-hidden />, title: 'ISBN’le eşleşmedi', cls: 'text-ink' },
  bakiliyor: { icon: <Loader2 className="h-7 w-7 animate-spin motion-reduce:animate-none" aria-hidden />, title: 'Künyesine bakılıyor…', cls: 'text-ink-2' },
};

export function SahafResult({
  isbn,
  verdict,
  exact,
  name,
  look,
  books,
  places,
  owner,
  wishes,
  wishHit,
  onAddWish,
  onRetry,
}: {
  isbn: string;
  verdict: Verdict;
  exact: string[];
  name: NameResult | null;
  look: LookupState | null;
  books: Map<string, Book>;
  places: Places;
  owner: boolean;
  wishes: Map<string, Wish>;
  wishHit: WishHit[];
  onAddWish: (seed: IsbnCandidate | undefined) => void;
  onRetry: () => void;
}) {
  const tone = TONE[verdict];
  const top = look?.candidates[0];
  const known = name?.info.title ? name.info : top;
  const seed = known?.title ?? '';
  const list = (ids: string[]) => ids.map((id) => books.get(id)).filter((b): b is Book => !!b);
  const wishBooks = useMemo(() => wishHit.map((h) => ({ ...h, w: wishes.get(h.id) })).filter((h): h is WishHit & { w: Wish } => !!h.w), [wishHit, wishes]);
  const settled = verdict !== 'bakiliyor' && verdict !== 'yukleniyor';
  const found = verdict === 'var' || verdict === 'adiyla';

  return (
    <article className="rounded-l border border-line bg-raised/80 p-4 shadow-book md:p-5" aria-labelledby="sahaf-sonuc">
      <p className="t-ui-s tabular-nums text-muted">ISBN {formatIsbn(isbn)}</p>

      {wishBooks.length > 0 && !found && (
        <div className="mt-3 rounded-m border border-gold/60 bg-gold/10 p-3">
          <p className="flex items-center gap-2 font-serif text-[19px] font-semibold text-gold-bright">
            <BookmarkCheck className="h-5 w-5 shrink-0" aria-hidden />
            {wishBooks[0].sure ? 'Aradığın kitap!' : 'Aranan listendeki bir kitaba benziyor'}
          </p>
          <ul className="mt-1 space-y-2">
            {wishBooks.slice(0, 2).map(({ w }) => (
              <li key={w.id} className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0 t-ui text-ink">
                  {w.title}
                  {w.author ? <span className="text-ink-2"> · {w.author}</span> : null}
                  {w.note ? <span className="block t-ui-s text-ink-2">{w.note}</span> : null}
                </span>
                <ButtonLink href={`/panel/ekle?${new URLSearchParams({ aranan: w.id, isbn })}`} size="m" icon={<BookPlus className="h-4 w-4" aria-hidden />}>
                  Aldım: kitaplığa ekle
                </ButtonLink>
              </li>
            ))}
          </ul>
        </div>
      )}

      <h2 id="sahaf-sonuc" className={cn('mt-2 flex items-center gap-2.5 t-title', tone.cls)}>
        {tone.icon}
        <span>{tone.title}</span>
      </h2>

      {verdict === 'var' && (
        <>
          {exact.length > 1 && <p className="mt-1 t-ui text-ink-2">{formatNumber(exact.length)} nüsha kayıtlı.</p>}
          <ul className="mt-2 divide-y divide-line">
            {list(exact).map((b) => (
              <BookLine key={b.id} book={b} places={places} />
            ))}
          </ul>
        </>
      )}

      {verdict === 'adiyla' && name?.kind === 'adiyla' && (
        <>
          <p className="mt-1 t-ui text-ink-2">
            Bu ISBN kayıtlı değil; künyesindeki ad ve yazar bu kayıtla tutuyor.
            {name.otherIsbn && ' Kayıttaki ISBN farklı: başka bir baskı olabilir.'}
          </p>
          <ul className="mt-2 divide-y divide-line">
            {list(name.ids).map((b) => (
              <BookLine key={b.id} book={b} places={places} action={owner && name.writeIsbn ? <WriteIsbnButton book={b} isbn={isbn} label="ISBN’i bu kayda yaz" /> : undefined} />
            ))}
          </ul>
        </>
      )}

      {verdict === 'benzer' && name?.kind === 'benzer' && (
        <>
          <p className="mt-1 t-ui text-ink-2">
            ISBN kayıtlı değil. Künyesi: <span className="text-ink">{infoLine(top)}</span>. Aynı kitap olabilir; bir göz at.
          </p>
          <ul className="mt-2 divide-y divide-line">
            {list(name.candidates.map((c) => c.id)).map((b) => (
              <BookLine key={b.id} book={b} places={places} action={owner ? <WriteIsbnButton book={b} isbn={isbn} label="Evet, bu kitap" /> : undefined} />
            ))}
          </ul>
        </>
      )}

      {verdict === 'eslesmedi' && (
        <p className="mt-1 t-ui text-ink-2">
          Künyesi: <span className="text-ink">{infoLine(known)}</span>. Bu adla bir kayıt çıkmadı; kitap başka bir adla kayıtlı olabilir. Aşağıdan ara.
        </p>
      )}
      {verdict === 'bilinmiyor' && <p className="mt-1 t-ui text-ink-2">Bu ISBN’in künyesi ücretsiz kaynaklarda yok. Adını yazarsan kitaplıkta ararım.</p>}
      {verdict === 'baglanti' && <p className="mt-1 t-ui text-ink-2">Künyeyi bulmak için bağlantı gerekiyor. Adını yazarsan cihazdaki katalogda ararım; katalog bağlantısız da açılır.</p>}
      {verdict === 'ulasilamadi' && (
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="t-ui text-ink-2">Künye kaynaklarına şu an ulaşılamadı. Biraz sonra yeniden dene ya da adını yazıp kitaplıkta ara.</p>
          <Button variant="secondary" size="m" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={onRetry}>
            Tekrar dene
          </Button>
        </div>
      )}
      {verdict === 'bakiliyor' && (
        <>
          <p className="mt-1 t-ui text-ink-2">Bu ISBN kitaplıkta kayıtlı değil (kitapların çoğunda ISBN yok). Adını bulup kitaplıkta adıyla arıyorum.</p>
          {look && <Sources look={look} />}
        </>
      )}

      {settled && !found && <NameSearch key={`${isbn}:${seed}`} seed={seed} places={places} />}

      {owner && settled && !found && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
          <ButtonLink href={`/panel/ekle?${new URLSearchParams({ isbn, kaynak: 'sahaf' })}`} variant="secondary" icon={<BookPlus className="h-4 w-4" aria-hidden />} className="max-sm:flex-1">
            Aldım: ekle
          </ButtonLink>
          {!wishBooks.some((h) => h.sure) && (
            <Button variant="ghost" icon={<ListPlus className="h-4 w-4" aria-hidden />} onClick={() => onAddWish(top)} className="max-sm:flex-1">
              Aranan listesine ekle
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
