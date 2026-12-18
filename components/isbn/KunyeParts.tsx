'use client';
// Rafsız ISBN girişinde künye fotoğrafının parçaları (K-57): künyede okunanlar, okuma durumu, "Künyesini çek"
// çağrısı ve barkod bekleyen künye kartı (künye önce çekildi, ISBN'i yok ya da birden çok).
import type { ReactNode } from 'react';
import { BookX, Check, FileText, Library, Loader2, RotateCcw, ScanBarcode, SearchX, TriangleAlert, X } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import { formatIsbn } from '@/lib/isbn';
import { fullTitle, type KunyeRead } from '@/lib/kunye/read';
import type { IsbnAgreement } from '@/lib/isbn-entry/kunye';
import { Cover } from '@/components/book/Cover';
import { useDisplay } from '@/components/book/Text';
import { Button } from '@/components/ui/Button';
import { BlobImg } from '@/components/ui/BlobImg';
import { placeOf, type Places } from '@/components/sahaf/SahafResult';
import { cn } from '@/lib/utils';

/** Bir okutmanın künye okuması sürerken ya da okunamadıysa (saklanmaz). */
export type KunyeUi = { job?: string; state: 'okunuyor' | 'okunamadi' | 'hata'; err?: string; retry?: boolean };

/** Önce çekilen künye: okunuyor, okunamadı ya da okundu ama ISBN'i belli değil (barkod bekleniyor). */
export type PendingKunye = {
  job: string;
  state: 'okunuyor' | 'okundu' | 'okunamadi' | 'hata';
  read?: KunyeRead;
  /** Künyedeki geçerli ISBN'ler (birden çoksa seçilir). */
  isbns?: string[];
  /** Künyenin bağlanacağı sanılan ama ISBN'i farklı çıkan okutma. */
  ayri?: string;
  err?: string;
  retry?: boolean;
  thumb?: Blob;
};

export function KunyeThumb({ blob }: { blob: Blob }) {
  return (
    <span className="block aspect-[3/4] w-12 shrink-0 self-start overflow-hidden rounded-xs border border-line bg-card">
      <BlobImg blob={blob} alt="Çekilen künye" className="h-full w-full object-cover" />
    </span>
  );
}

const AGREE: Record<IsbnAgreement, { cls: string; icon: ReactNode; text: (r: KunyeRead, isbn: string) => ReactNode }> = {
  kunyeden: {
    cls: 'text-ink-2',
    icon: <ScanBarcode className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />,
    text: () => <>ISBN künyeden okundu. Arkasında barkod varsa okut, doğrulansın.</>,
  },
  ayni: { cls: 'text-turquoise', icon: <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />, text: () => <>Künyedeki ISBN barkodla aynı.</> },
  yok: { cls: 'text-ink-2', icon: null, text: () => <>Künyede ISBN okunmadı; okutulan ISBN yazılır.</> },
  farkli: {
    cls: 'text-amber',
    icon: <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />,
    text: (r) => (
      <>
        Künyedeki ISBN (<span className="tabular-nums">{r.isbns.map(formatIsbn).join(', ')}</span>) barkoddakinden farklı; barkoddaki yazılır. Başka baskı ya da takımın ISBN’i olabilir.
      </>
    ),
  },
};

/** "Künyede okunan" kutusu: yapay zekânın okuduğu ad, yazar, yayınevi, yıl ve ISBN'in okutulanla uyumu. */
export function KunyeBox({ read, thumb, agreement, isbn, onRetake }: { read: KunyeRead; thumb?: Blob; agreement?: IsbnAgreement | null; isbn?: string; onRetake?: () => void }) {
  const parts = [read.authors.join(', '), read.publisher, read.year ? String(read.year) : null, read.volume ? `${read.volume}. cilt` : null].filter(Boolean);
  const a = agreement ? AGREE[agreement] : null;
  return (
    <div className="mt-3 flex gap-3 rounded-m border border-line bg-card/50 p-3">
      {thumb && <KunyeThumb blob={thumb} />}
      <div className="min-w-0 flex-1">
        <p className="t-ui-s tracking-[.12em] text-gold uppercase">Künyede okunan</p>
        <p className="mt-0.5 line-clamp-2 font-serif text-[16px] leading-snug text-ink">{fullTitle(read) || <span className="text-muted">Ad okunamadı</span>}</p>
        {parts.length > 0 && <p className="truncate t-ui-s text-ink-2">{parts.join(' · ')}</p>}
        {a && (
          <p className={cn('mt-1 flex gap-1.5 t-ui-s', a.cls)}>
            {a.icon}
            <span>{a.text(read, isbn ?? '')}</span>
          </p>
        )}
        {onRetake && (
          <button type="button" onClick={onRetake} className="mt-1 inline-flex min-h-11 items-center gap-1.5 t-ui-s text-gold hover:text-gold-bright">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Künyeyi yeniden çek
          </button>
        )}
      </div>
    </div>
  );
}

/** Okutmanın künyesi okunurken ya da okunamadığında kartta görünen satır. */
export function KunyeStatus({ ui, thumb, onRetake, onRetry }: { ui: KunyeUi; thumb?: Blob; onRetake: () => void; onRetry: () => void }) {
  if (ui.state === 'okunuyor') {
    return (
      <div className="mt-4 flex items-center gap-3 rounded-m border border-line bg-card/50 p-3" role="status">
        {thumb && <KunyeThumb blob={thumb} />}
        <p className="flex items-center gap-2 t-ui text-ink-2">
          <Loader2 className="h-4.5 w-4.5 animate-spin text-gold motion-reduce:animate-none" aria-hidden /> Künye okunuyor…
        </p>
      </div>
    );
  }
  const text =
    ui.state === 'okunamadi'
      ? 'Künye okunamadı. Sayfayı çerçeveye sığdır, gölgesiz ve düz tut; yeniden çek.'
      : (ui.err ?? 'Künye okunamadı.');
  return (
    <div className="mt-4 rounded-m border border-coral/40 bg-coral/[.06] p-3" role="alert">
      <p className="flex gap-2 t-ui-s text-coral">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span>{text}</span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {ui.retry && (
          <Button variant="secondary" size="m" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={onRetry}>
            Yeniden dene
          </Button>
        )}
        <Button variant={ui.retry ? 'ghost' : 'secondary'} size="m" icon={<FileText className="h-4 w-4" aria-hidden />} onClick={onRetake}>
          Yeniden çek
        </Button>
      </div>
    </div>
  );
}

/** Kitap ISBN'le ya da kaynaklardaki adla bulunamadığında: adını yazmak yerine künyesini çek. */
export function KunyeCta({ onKunye }: { onKunye: () => void }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-m border border-gold/35 bg-gold/[.06] p-3">
      <p className="min-w-0 flex-1 basis-[15rem] t-ui-s leading-relaxed text-ink-2">
        Adını yazmak yerine <strong className="text-ink">künye sayfasını çek</strong>: yapay zekâ adını ve yazarını okur, kitabı kitaplıkta bulur.
      </p>
      <Button variant="secondary" size="m" icon={<FileText className="h-4 w-4" aria-hidden />} onClick={onKunye}>
        Künyesini çek
      </Button>
    </div>
  );
}

function PreviewRow({ book, places, onPlace }: { book: Book; places: Places; onPlace?: () => void }) {
  const d = useDisplay();
  return (
    <li className="flex items-center gap-3 py-1.5">
      <div className="w-9 shrink-0">
        <Cover book={book} className="shadow-book" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 font-serif text-[15px] text-ink">{d.title(book.title)}</p>
        <p className="truncate t-ui-s text-muted">
          {book.author ? d.name(book.author) : 'Yazarı yok'} · {placeOf(book, places)}
        </p>
      </div>
      {onPlace && (
        <Button variant="secondary" size="m" className="shrink-0" icon={<Library className="h-4 w-4" aria-hidden />} onClick={onPlace}>
          Rafa koy
        </Button>
      )}
    </li>
  );
}

/**
 * Künye önce çekildi ve ISBN'i belli değil: okunuyor, okunamadı ya da barkod bekleniyor. Barkod okutulunca (ya da
 * ISBN yazılınca) künye o okutmaya bağlanır ve kitap künyedeki adla eşleştirilir. Künyede birden çok ISBN varsa
 * biri seçilebilir. Önizlemedeki kitaplar seçilemez: önce ISBN gerekir. Raflı girişte (K-58) künyede ISBN yoksa
 * (eski baskı, barkodsuz kitap) önizlemedeki kitap ISBN'siz rafa konabilir (`onPlace`) ya da adıyla aranır (`onBare`).
 */
export function PendingKunyeCard({
  p,
  preview,
  places,
  onChoose,
  onCancel,
  onRetake,
  onRetry,
  shelfCode,
  onPlace,
  onBare,
}: {
  /** Raflı giriş: rafın kodu. */
  shelfCode?: string;
  /** Barkodsuz kitabı (künyede ISBN yok) bu rafa koy. */
  onPlace?: (b: Book) => void;
  /** Barkodsuz kitabı adıyla bul. */
  onBare?: () => void;
  p: PendingKunye;
  /** Künyeye göre kitaplıktaki olası kayıtlar (seçilemez). */
  preview: Book[] | null;
  places: Places;
  onChoose: (isbn: string) => void;
  onCancel: () => void;
  onRetake: () => void;
  onRetry: () => void;
}) {
  const isbns = p.isbns ?? [];
  const head =
    p.state === 'okunuyor'
      ? { icon: <Loader2 className="h-7 w-7 animate-spin motion-reduce:animate-none" aria-hidden />, title: 'Künye okunuyor…', cls: 'text-ink-2' }
      : p.state === 'okundu'
        ? { icon: <ScanBarcode className="h-7 w-7" aria-hidden />, title: isbns.length > 1 ? 'Hangi ISBN bu kitabın?' : 'Şimdi barkodu okut', cls: 'text-gold' }
        : { icon: <SearchX className="h-7 w-7" aria-hidden />, title: 'Künye okunamadı', cls: 'text-coral' };
  return (
    <article className="rounded-l border border-gold/40 bg-raised/80 p-4 shadow-book md:p-5" aria-labelledby="kunye-sonuc">
      <p className="t-ui-s text-muted">Künye fotoğrafı</p>
      <h2 id="kunye-sonuc" className={cn('mt-2 flex items-center gap-2.5 t-title', head.cls)}>
        {head.icon}
        <span>{head.title}</span>
      </h2>

      {p.state === 'okunuyor' && (
        <div className="mt-2 flex items-center gap-3">
          {p.thumb && <KunyeThumb blob={p.thumb} />}
          <p className="t-ui text-ink-2">Bu arada kitabı çevirip arkadaki barkodu okutabilirsin; künye o kitaba bağlanır.</p>
        </div>
      )}

      {(p.state === 'okunamadi' || p.state === 'hata') && (
        <>
          <div className="mt-2 flex items-start gap-3">
            {p.thumb && <KunyeThumb blob={p.thumb} />}
            <p className="t-ui text-ink-2">
              {p.state === 'hata' && p.err
                ? p.err
                : 'Fotoğrafta künye okunamadı. Künye sayfası çoğunlukla iç kapağın arkasındadır; sayfayı çerçeveye sığdır, gölgesiz ve düz tut.'}
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {p.state === 'hata' && p.retry && (
              <Button variant="secondary" size="m" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={onRetry}>
                Yeniden dene
              </Button>
            )}
            <Button variant={p.state === 'hata' && p.retry ? 'ghost' : 'secondary'} size="m" icon={<FileText className="h-4 w-4" aria-hidden />} onClick={onRetake}>
              Yeniden çek
            </Button>
          </div>
        </>
      )}

      {p.state === 'okundu' && p.read && (
        <>
          <KunyeBox read={p.read} thumb={p.thumb} />
          {p.ayri && (
            <p className="mt-2 flex gap-1.5 t-ui-s text-amber">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>
                Bu künyedeki ISBN’ler az önce okuttuğun barkoddan (<span className="tabular-nums">{formatIsbn(p.ayri)}</span>) farklı; ayrı kitap sayıldı.
              </span>
            </p>
          )}
          {isbns.length > 1 ? (
            <>
              <p className="mt-3 t-ui text-ink-2">Künyede {isbns.length} ISBN var (takım ve cilt olabilir). Arkadaki barkodu okut ya da bu kitabınkini seç:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {isbns.map((i) => (
                  <Button key={i} variant="secondary" size="m" className="tabular-nums" onClick={() => onChoose(i)}>
                    {formatIsbn(i)}
                  </Button>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-3 t-ui text-ink-2">
              Künyede ISBN okunmadı. Kitabın arkasında barkod varsa okut (ya da ISBN’i yaz): bu kitaba yazılır. Barkod da yoksa bu baskının ISBN’i olmayabilir;
              eski baskılarda çoğu zaman yoktur.
              {onPlace && shelfCode && ` O zaman kitabı aşağıdan seç: ISBN yazılmadan ${shelfCode} rafına konur.`}
            </p>
          )}
          {preview && (
            <div className="mt-3 border-t border-line pt-3">
              {preview.length ? (
                <>
                  <p className="t-ui-s text-muted">Künyeye göre kitaplıkta:</p>
                  <ul className="mt-1">
                    {preview.map((b) => (
                      <PreviewRow key={b.id} book={b} places={places} onPlace={onPlace && isbns.length === 0 ? () => onPlace(b) : undefined} />
                    ))}
                  </ul>
                </>
              ) : (
                <p className="t-ui-s text-muted">Künyedeki adla kitaplıkta kayıt çıkmadı; barkodu okutunca adıyla da arayabilirsin.</p>
              )}
            </div>
          )}
          {onBare && isbns.length === 0 && (
            <Button variant="ghost" size="m" className="mt-2" icon={<BookX className="h-4 w-4" aria-hidden />} onClick={onBare}>
              Barkodsuz kitap: adıyla bul
            </Button>
          )}
        </>
      )}

      <div className="mt-4 border-t border-line pt-3">
        <Button variant="ghost" size="m" icon={<X className="h-4 w-4" aria-hidden />} onClick={onCancel}>
          Vazgeç
        </Button>
      </div>
    </article>
  );
}
