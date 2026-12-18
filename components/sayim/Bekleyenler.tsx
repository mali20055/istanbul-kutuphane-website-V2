'use client';
// Eski raf sayımında eşleştirilemeyip "Sonra eşleştir" denen okutmalar (rafın belgesinde). Bilgisayarda ya da
// telefonda sakin kafayla tek tek bağlanır; okutulduğu andaki sıra korunur. ISBN ve raf girişinde (K-58) kitap
// seçilmeyen okutmalar buraya değil, o cihazdaki listeye düşer.
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Link2, Trash2 } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import { useHalls, useShelves } from '@/lib/books/store';
import { flatShelves } from '@/lib/shelves/single';
import type { PendingScan, Shelf } from '@/lib/shelves/schema';
import { formatIsbn, isbnKey } from '@/lib/isbn';
import { addPending, dropPending, placeBook } from '@/lib/sayim/mutations';
import { formatDateTime, formatNumber } from '@/lib/format/number';
import { MatchSheet, type MatchRequest } from './MatchSheet';
import { IsbnClash } from './IsbnClash';
import { Button, IconButton } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHead, WORDS } from '@/components/shell/PageHead';

type Item = PendingScan & { shelf: Shelf };

export function Bekleyenler() {
  const shelves = useShelves();
  const halls = useHalls();
  const [match, setMatch] = useState<MatchRequest | null>(null);
  const [clash, setClash] = useState<{ book: Book; req: MatchRequest } | null>(null);

  const groups = useMemo(
    () =>
      flatShelves(halls, shelves)
        .filter((s) => s.pending.length)
        .map((s) => ({ shelf: s, items: [...s.pending].sort((a, b) => (a.pos ?? 1e9) - (b.pos ?? 1e9)).map((p): Item => ({ ...p, shelf: s })) })),
    [shelves, halls],
  );
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const current = match ? shelves.find((s) => s.id === match.shelfId) : undefined;

  const place = (book: Book, req: MatchRequest, isbn: string | null) => {
    const pos = req.pos ?? null;
    if (pos == null || !req.pendingKey) return;
    const { saved } = placeBook(book.id, req.shelfId, pos, isbn && book.isbn !== isbn ? isbn : null, req.pendingKey);
    saved.then(
      (r) => toast.success(r.synced ? `Eşleşti: ${current?.code ?? ''} · ${pos}` : `Eşleşti: ${current?.code ?? ''} · ${pos}. Cihaza kaydedildi, bağlantı gelince gönderilecek.`),
      () => toast.error('Kaydedilemedi. Bağlantını kontrol et.'),
    );
  };

  const onPick = (book: Book) => {
    const req = match;
    if (!req) return;
    setMatch(null);
    if (req.isbn && book.isbn && isbnKey(book.isbn) !== req.isbn) {
      setClash({ book, req });
      return;
    }
    place(book, req, req.isbn);
  };

  const remove = async (it: Item) => {
    try {
      await dropPending(it.shelf.id, it.key);
      toast('Okutma silindi.', {
        action: { label: 'Geri al', onClick: () => void addPending(it.shelf.id, it.isbn, it.pos).saved.catch(() => toast.error('Geri alınamadı.')) },
      });
    } catch {
      toast.error('Silinemedi. Bağlantını kontrol et.');
    }
  };

  return (
    <>
    <PageHead id="bekleyenler" title="Eşleşme bekleyenler" word={WORDS.sayim} plate="fatih" back={{ href: '/panel/isbn?raf=sec', label: 'ISBN ve raf girişi' }} inner="max-w-2xl px-4" lede={total
              ? `${formatNumber(total)} okutma bir kitaba bağlanmayı bekliyor. Her birinin raftaki sırası ayrıldı.`
              : 'Bekleyen okutma yok.'} />
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 pb-12">

      {total === 0 ? (
        <EmptyState title="Hepsi eşleşti">Raf sayımında “Sonra eşleştir” dediğin okutmalar burada dururdu; hepsi bir kitaba bağlandı.</EmptyState>
      ) : (
        groups.map((g) => (
          <section key={g.shelf.id} aria-labelledby={`r-${g.shelf.id}`}>
            <h2 id={`r-${g.shelf.id}`} className="mb-1 flex items-baseline gap-2 px-1">
              <span className="font-display text-[24px] leading-none text-ink lining-nums">{g.shelf.code}</span>
              {g.shelf.label ? <span className="t-ui-s text-ink-2">{g.shelf.label}</span> : null}
            </h2>
            <ul className="divide-y divide-line rounded-l border border-line bg-raised/60">
              {g.items.map((it) => (
                <li key={it.key} className="flex items-center gap-3 px-3 py-2">
                  <span className="w-9 shrink-0 text-center font-display text-[20px] text-gold lining-nums tabular-nums">{it.pos ?? '·'}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate t-ui text-ink tabular-nums">ISBN {formatIsbn(it.isbn)}</p>
                    <p className="t-ui-s text-muted">{it.at ? formatDateTime(it.at) : ''}</p>
                  </div>
                  <Button size="s" icon={<Link2 className="h-4 w-4" aria-hidden />} onClick={() => setMatch({ isbn: it.isbn, pendingKey: it.key, pos: it.pos, shelfId: it.shelf.id })}>
                    Eşleştir
                  </Button>
                  <IconButton label="Okutmayı sil" size="s" onClick={() => void remove(it)}>
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </IconButton>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <MatchSheet request={match} shelfCode={current?.code ?? ''} pos={match?.pos ?? null} onPick={onPick} onClose={() => setMatch(null)} />
      <IsbnClash
        clash={clash && clash.req.isbn ? { book: clash.book, isbn: clash.req.isbn } : null}
        onReplace={() => {
          if (!clash) return;
          setClash(null);
          place(clash.book, clash.req, clash.req.isbn);
        }}
        onKeep={() => {
          if (!clash) return;
          setClash(null);
          place(clash.book, clash.req, null);
        }}
        onCancel={() => setClash(null)}
      />
    </div>
    </>
  );
}
