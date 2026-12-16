'use client';
// Aranan kitaplar (Ö2): almak istenen kitapların listesi. Yalnız sahip görür (Firestore `wishlist`, kurallarda sahibe açık).
// Sahaf modunda okutulan ya da Bul'da adı yazılan kitap listedeyse "Aradığın kitap" diye öne çıkar.
// "Aldım" kitap ekleme formunu bu bilgilerle açar; kitap kaydedilince kayıt aynı yazmada listeden düşer.
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { BookPlus, BookmarkPlus, CircleAlert, Pencil, ScanBarcode, Search, Trash2 } from 'lucide-react';
import { useBooks, useBooksMap } from '@/lib/books/store';
import { useWishes, useWishStatus } from '@/lib/wishlist/store';
import { removeWish, restoreWish } from '@/lib/wishlist/mutations';
import type { Wish } from '@/lib/wishlist/schema';
import { searchWishes } from '@/lib/wishlist/match';
import { buildMatchIndex } from '@/lib/sayim/photo-match';
import { wishOwned } from '@/lib/sahaf/check';
import { formatIsbn } from '@/lib/isbn';
import { formatDate, formatNumber } from '@/lib/format/number';
import { writeErrorMessage } from '@/lib/books/write-feedback';
import { Button, ButtonLink, IconButton } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import { useDisplay } from '@/components/book/Text';
import { WishDialog } from './WishDialog';

function WishRow({ w, owned, ownedTitle, onEdit }: { w: Wish; owned: { id: string; title: string } | null; ownedTitle: (s: string) => string; onEdit: () => void }) {
  const [busy, setBusy] = useState(false);
  const meta = [w.author, w.publisher, w.year].filter(Boolean).join(' · ');
  const remove = async () => {
    setBusy(true);
    try {
      const r = await removeWish(w.id);
      toast(`“${w.title}” listeden çıkarıldı.`, {
        action: r.raw ? { label: 'Geri al', onClick: () => void restoreWish(w.id, r.raw!).catch(() => toast.error('Geri alınamadı.')) } : undefined,
      });
    } catch (e) {
      toast.error(writeErrorMessage(e));
      setBusy(false);
    }
  };
  return (
    <li className="py-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-serif text-[18px] font-medium leading-snug text-ink">{w.title}</p>
          {meta ? <p className="mt-0.5 t-ui-s text-ink-2">{meta}</p> : null}
          {w.isbn ? <p className="mt-0.5 t-ui-s tabular-nums text-muted">ISBN {formatIsbn(w.isbn)}</p> : null}
          {w.note ? <p className="mt-1.5 whitespace-pre-line t-ui-s text-ink-2">{w.note}</p> : null}
          {owned ? (
            <p className="mt-2 flex items-start gap-1.5 t-ui-s text-amber">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>
                Kitaplıkta görünüyor:{' '}
                <Link href={`/kitap/${owned.id}`} className="underline underline-offset-2 hover:text-gold-bright">
                  {ownedTitle(owned.title)}
                </Link>
                . Alındıysa listeden çıkarabilirsin.
              </span>
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center">
          <IconButton label={`${w.title}: düzenle`} onClick={onEdit}>
            <Pencil className="h-4.5 w-4.5" aria-hidden />
          </IconButton>
          <IconButton label={`${w.title}: listeden çıkar`} onClick={() => void remove()} disabled={busy}>
            <Trash2 className="h-4.5 w-4.5" aria-hidden />
          </IconButton>
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1">
        <ButtonLink href={`/panel/ekle?${new URLSearchParams(w.isbn ? { aranan: w.id, isbn: w.isbn } : { aranan: w.id })}`} variant="secondary" size="m" icon={<BookPlus className="h-4 w-4" aria-hidden />}>
          Aldım: kitaplığa ekle
        </ButtonLink>
        {w.createdAt ? <span className="t-ui-s text-muted">{formatDate(w.createdAt)} eklendi</span> : null}
      </div>
    </li>
  );
}

export function WishList() {
  const wishes = useWishes(true);
  const status = useWishStatus();
  const books = useBooks();
  const booksMap = useBooksMap();
  const d = useDisplay();
  const [q, setQ] = useState('');
  const [dialog, setDialog] = useState<{ open: boolean; edit: Wish | null }>({ open: false, edit: null });

  // Alınmış gibi görünenler: kitaplıkla bir kez karşılaştırılır (liste ya da katalog değişince yeniden)
  const owned = useMemo(() => {
    const out = new Map<string, { id: string; title: string }>();
    if (!wishes.length || !books.length) return out;
    const idx = buildMatchIndex(books);
    for (const w of wishes) {
      const id = wishOwned(w, idx)[0];
      const b = id ? booksMap.get(id) : undefined;
      if (b) out.set(w.id, { id: b.id, title: b.title });
    }
    return out;
  }, [wishes, books, booksMap]);

  const shown = q.trim().length >= 2 ? searchWishes(wishes, q, wishes.length) : wishes;
  const denied = status.phase === 'error' && status.errorCode === 'permission-denied';

  return (
    <>
      <PageHead
        id="aranan"
        title="Aranan kitaplar"
        word={WORDS.aranan}
        plate="suleymaniye"
        inner="max-w-2xl px-4 md:px-6"
        lede="Almak istediğin kitaplar. Sahaf modunda okuttuğunda ya da Bul’da adını yazdığında “Aradığın kitap” diye öne çıkar. Bu listeyi yalnız sen görürsün."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button icon={<BookmarkPlus className="h-4.5 w-4.5" aria-hidden />} onClick={() => setDialog({ open: true, edit: null })}>
              Kitap ekle
            </Button>
            <ButtonLink href="/sahaf" variant="secondary" icon={<ScanBarcode className="h-4.5 w-4.5" aria-hidden />}>
              Sahaf modu
            </ButtonLink>
          </div>
        }
      />
      <div className="mx-auto max-w-2xl px-4 pb-12 md:px-6">
        {denied ? (
          <EmptyState title="Liste açılamadı" glyph={<CircleAlert className="h-12 w-12" strokeWidth={1} aria-hidden />}>
            Firestore kuralları aranan listesine henüz izin vermiyor. Yeni kurallar (firestore.rules, <code>wishlist</code>) yayınlanınca liste açılır.
          </EmptyState>
        ) : status.phase === 'error' ? (
          <EmptyState title="Liste yüklenemedi">Bağlantını kontrol edip sayfayı yenile.</EmptyState>
        ) : status.phase !== 'ready' && !wishes.length ? (
          <p className="py-10 text-center t-ui text-ink-2" aria-live="polite">
            Liste yükleniyor…
          </p>
        ) : !wishes.length ? (
          <EmptyState
            title="Liste boş"
            glyph={<BookmarkPlus className="h-12 w-12" strokeWidth={1} aria-hidden />}
            action={
              <Button icon={<BookmarkPlus className="h-4.5 w-4.5" aria-hidden />} onClick={() => setDialog({ open: true, edit: null })}>
                İlk kitabı ekle
              </Button>
            }
          >
            Sahafta gözünün aradığı kitapları buraya yaz. Barkodunu okuttuğunda ya da adını aradığında tanınır.
          </EmptyState>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="t-ui text-ink-2">
                <strong className="text-ink tabular-nums">{formatNumber(wishes.length)}</strong> kitap aranıyor
                {owned.size ? <span className="text-amber"> · {formatNumber(owned.size)} tanesi kitaplıkta görünüyor</span> : null}
              </p>
              {wishes.length > 6 && (
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
                  <input
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    aria-label="Listede ara"
                    placeholder="Listede ara"
                    className="h-11 w-full rounded-s border border-input bg-card pl-9 pr-3 text-[15px] text-ink outline-none placeholder:text-muted focus:border-gold"
                  />
                </div>
              )}
            </div>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {shown.map((w) => (
                <WishRow key={w.id} w={w} owned={owned.get(w.id) ?? null} ownedTitle={d.title} onEdit={() => setDialog({ open: true, edit: w })} />
              ))}
            </ul>
            {!shown.length && <p className="py-6 text-center t-ui text-ink-2">Bu sözcüklerle listede kitap yok.</p>}
          </>
        )}
      </div>
      <WishDialog
        open={dialog.open}
        onOpenChange={(o) => setDialog((s) => ({ ...s, open: o }))}
        edit={dialog.edit ? { id: dialog.edit.id, input: { title: dialog.edit.title, author: dialog.edit.author, publisher: dialog.edit.publisher, year: dialog.edit.year, isbn: dialog.edit.isbn, note: dialog.edit.note } } : null}
      />
    </>
  );
}
