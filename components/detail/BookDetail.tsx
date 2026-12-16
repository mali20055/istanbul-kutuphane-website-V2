"use client";
// Kitap detayı (PRODUCT.md §5.4).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useIsOwner } from "@/lib/auth/AuthProvider";
import { useEffect, useMemo, useState, ViewTransition } from "react";
import { DEFAULT_COLLECTION, collectionName } from "@/lib/books/collections";
import { toast } from "sonner";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Feather,
  ImagePlus,
  Library,
  MapPin,
  Pencil,
  Share2,
  Tag,
  Trash2,
} from "lucide-react";
import {
  booksStore,
  trashStore,
  useBook,
  useBooks,
  useHalls,
  useShelvesMap,
  useSyncStatus,
} from "@/lib/books/store";
import type { Book } from "@/lib/books/schema";
import { getNavOrder } from "@/lib/catalog/nav-order";
import { catalogHref } from "@/lib/catalog/url-state";
import { keyOf } from "@/lib/search/facets";
import {
  formatDate,
  formatMoney,
  formatNumber,
  formatPercent,
} from "@/lib/format/number";
import { restoreBooks } from "@/lib/books/mutations";
import { trashWithUndo } from "@/lib/books/trash-actions";
import { Cover } from "@/components/book/Cover";
import { Book3D } from "@/components/book/Book3D";
import { Kosebent } from "@/components/ornament/Kosebent";
import { CoverViewer } from "@/components/book/CoverViewer";
import { RichText } from "@/components/book/RichText";
import { useDisplay } from "@/components/book/Text";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { AssignShelfDialog } from "@/components/library/AssignShelfDialog";
import { TagsDialog } from "@/components/library/TagsDialog";
import { isCollective } from "@/lib/format/title";
import { cn } from "@/lib/utils";
import { DisplayText } from "@/components/ui/DisplayText";

const THIS_YEAR = new Date().getFullYear();

function MiniStrip({
  title,
  books,
  href,
}: {
  title: string;
  books: Book[];
  href: string;
}) {
  if (!books.length) return null;
  return (
    <section className="mt-10">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="t-title text-ink">{title}</h2>
        <Link
          href={href}
          className="inline-flex min-h-11 items-center t-ui-s font-bold text-gold"
        >
          Tümü →
        </Link>
      </div>
      <ul className="no-scrollbar -mx-4 flex gap-3.5 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
        {books.slice(0, 16).map((b) => (
          <li key={b.id} className="w-[104px] shrink-0">
            <Link href={`/kitap/${b.id}`} className="group block">
              <div className="hover-lift rounded-s">
                <Cover book={b} className="shadow-book cover-spine" />
              </div>
              <TitleLine book={b} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TitleLine({ book }: { book: Book }) {
  const d = useDisplay();
  return (
    <p className="mt-1.5 line-clamp-2 font-serif text-[13px] leading-snug text-ink-2">
      {d.title(book.title)}
    </p>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="colophon-row">
      <dt className="font-serif text-[16px] text-ink-2">{label}</dt>
      <span className="colophon-dots" aria-hidden />
      <dd className="text-right font-sans text-[15px] tabular text-ink">{children}</dd>
    </div>
  );
}

function TrashedState({ id }: { id: string }) {
  trashStore.useLive();
  const trashed = trashStore.useMap().get(id);
  const status = trashStore.useStatus();
  const d = useDisplay();
  const [busy, setBusy] = useState(false);
  if (status.phase !== "ready") return <DetailSkeleton />;
  if (!trashed)
    return (
      <EmptyState
        page
        title="Bu kitap bulunamadı."
        action={<ButtonLink href="/katalog">Raflara dön</ButtonLink>}
      >
        Bağlantı yanlış olabilir ya da kitap kalıcı olarak silinmiş.
      </EmptyState>
    );
  return (
    <EmptyState
      page
      title="Bu kitap çöp kutusunda."
      glyph={<Trash2 className="h-12 w-12" strokeWidth={1} aria-hidden />}
      action={
        <>
          <ButtonLink href="/katalog" variant="ghost">
            Envantere dön
          </ButtonLink>
          <Button
            loading={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await restoreBooks([id]);
                toast.success("Geri yüklendi.");
              } catch {
                toast.error(
                  "Geri yüklenemedi. Bağlantını kontrol edip tekrar dene.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            Geri yükle
          </Button>
        </>
      }
    >
      “{d.title(trashed.title)}”{" "}
      {trashed.deletedAt ? `${formatDate(trashed.deletedAt)} tarihinde ` : ""}
      çöp kutusuna taşınmış.
    </EmptyState>
  );
}

function DetailSkeleton() {
  return (
    <div
      className="mx-auto grid max-w-[1200px] gap-8 px-4 pt-6 md:grid-cols-[280px_1fr] md:px-6 lg:grid-cols-[360px_1fr]"
      aria-hidden
    >
      <div className="skeleton mx-auto aspect-[2/3] w-2/3 rounded-s md:w-full" />
      <div className="space-y-3">
        <div className="skeleton h-10 w-4/5 rounded-xs" />
        <div className="skeleton h-5 w-1/2 rounded-xs" />
        <div className="skeleton mt-6 h-24 w-full rounded-m" />
      </div>
    </div>
  );
}

export function BookDetail({ id }: { id: string }) {
  const book = useBook(id);
  const status = useSyncStatus();
  if (book) return <DetailView book={book} />;
  if (status.phase !== "ready") return <DetailSkeleton />;
  return <Missing id={id} />;
}

/** Bulunamayan kitap: sahip çöp kutusuna bakar; ziyaretçi çöp kutusunu okuyamaz (K-26). */
function Missing({ id }: { id: string }) {
  const owner = useIsOwner();
  if (owner) return <TrashedState id={id} />;
  return (
    <EmptyState
      page
      title="Bu kitap bulunamadı."
      action={<ButtonLink href="/katalog">Kataloğa dön</ButtonLink>}
    >
      Bağlantı yanlış olabilir ya da kitap katalogdan çıkarılmış.
    </EmptyState>
  );
}

function DetailView({ book }: { book: Book }) {
  const router = useRouter();
  const d = useDisplay();
  const all = useBooks();
  const shelves = useShelvesMap();
  const halls = useHalls();
  const [viewer, setViewer] = useState(false);
  const owner = useIsOwner();
  const [dlg, setDlg] = useState<"shelf" | "tags" | "trash" | null>(null);
  const [expanded, setExpanded] = useState(false);

  const shelf = shelves.get(book.location);
  const hall = shelf ? halls.find((h) => h.id === shelf.hallId) : undefined;
  const locationNote = !shelf && book.location ? book.location : "";
  // Bağlantılar ve "aynı yazardan" rafları kitabın kendi koleksiyonunda kalır (K-28).
  const inColl = book.collection === DEFAULT_COLLECTION ? {} : { koleksiyon: book.collection };

  const { prev, next } = useMemo(() => {
    const order = getNavOrder() ?? all.map((b) => b.id);
    const i = order.indexOf(book.id);
    return {
      prev: i > 0 ? order[i - 1] : null,
      next: i >= 0 && i < order.length - 1 ? order[i + 1] : null,
    };
  }, [all, book.id]);

  const sameAuthor = useMemo(
    () =>
      book.authors.length && !isCollective(book.author)
        ? all.filter(
            (b) =>
              b.id !== book.id &&
              b.collection === book.collection &&
              b.authors.some((a) =>
                book.authors.some((x) => keyOf(x) === keyOf(a)),
              ),
          )
        : [],
    [all, book],
  );
  const samePublisher = useMemo(
    () =>
      book.publisher
        ? all.filter(
            (b) =>
              b.id !== book.id &&
              b.collection === book.collection &&
              keyOf(b.publisher) === keyOf(book.publisher) &&
              !sameAuthor.includes(b),
          )
        : [],
    [all, book, sameAuthor],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) ||
        document.querySelector('[role="dialog"]')
      )
        return;
      if (e.key === "ArrowLeft" && prev) router.push(`/kitap/${prev}`);
      if (e.key === "ArrowRight" && next) router.push(`/kitap/${next}`);
      if ((e.key === "e" || e.key === "E") && owner)
        router.push(`/panel/duzenle/${book.id}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, router, book.id, owner]);

  const title = d.title(book.title);
  const gain =
    book.price && book.currentValue ? book.currentValue / book.price - 1 : null;
  const hasImage = book.coverStatus !== "missing" && !!book.imageUrl;

  async function share() {
    const lines = [
      title,
      book.author ? d.name(book.author) : "",
      [book.publisher ? d.name(book.publisher) : "", book.year ?? ""]
        .filter(Boolean)
        .join(", "),
      shelf ? `Raf ${shelf.code}${hall ? ` (${hall.name})` : ""}` : "",
    ].filter(Boolean);
    const text = lines.join("\n");
    try {
      if (navigator.share) await navigator.share({ title, text });
      else {
        await navigator.clipboard.writeText(text);
        toast.success("Künye panoya kopyalandı.");
      }
    } catch {
      /* kullanıcı vazgeçti */
    }
  }

  const action =
    "inline-flex min-h-11 items-center gap-2 rounded-m px-3 font-sans text-[15px] font-medium text-ink-2 hover:bg-card hover:text-ink";

  const color = book.coverColor ?? "#6b4a1c";
  const ambient = book.thumbUrl || book.imageUrl;
  const prevBook = prev ? booksStore.get(prev) : undefined;
  const nextBook = next ? booksStore.get(next) : undefined;

  return (
    <article className="relative">
      {/* Ortam ışığı: kapağın kendisinden, çok bulanık ve soluk (içeriğin önüne geçmez). */}
      <div className="detail-ambient" aria-hidden style={{ "--amb": color } as React.CSSProperties}>
        {hasImage && ambient ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ambient} alt="" decoding="async" />
        ) : null}
      </div>

      <div className="relative mx-auto max-w-[1200px] px-4 pt-5 md:px-6 md:pt-10">
        <div className="grid gap-8 md:grid-cols-[280px_minmax(0,1fr)] md:gap-12 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-20">
          <div className="md:sticky md:top-24 md:self-start">
            <div className="mx-auto w-[58%] max-w-[280px] md:w-full md:max-w-none">
              <Book3D
                book={book}
                full
                priority
                restY={18}
                onActivate={() =>
                  hasImage
                    ? setViewer(true)
                    : owner
                      ? router.push(`/panel/duzenle/${book.id}#kapak`)
                      : undefined
                }
                coverSlot={(cover) => (
                  <ViewTransition
                    name={`kapak-${book.id}`}
                    share="cover-morph"
                    default="none"
                  >
                    <div className="h-full">{cover}</div>
                  </ViewTransition>
                )}
              />
            </div>
            <p className="mt-6 text-center t-ui-s text-muted">
              {hasImage ? (
                <button
                  type="button"
                  onClick={() => setViewer(true)}
                  className="min-h-11 px-2 hover:text-gold"
                >
                  Çevirmek için sürükle · büyütmek için dokun
                </button>
              ) : !owner ? (
                <span>Bu kitabın kapak görseli henüz yok.</span>
              ) : (
                <ButtonLink
                  href={`/panel/duzenle/${book.id}#kapak`}
                  variant="secondary"
                  size="s"
                  icon={<ImagePlus className="h-4 w-4" aria-hidden />}
                >
                  Kapak ekle
                </ButtonLink>
              )}
            </p>
          </div>

          <div className="min-w-0">
            <p className="t-eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 text-gold">
              {shelf ? <span>Raf {shelf.code}{book.shelfPos != null && ` · ${book.shelfPos}`}</span> : <span>Kitaplıkta</span>}
              <span className="h-px w-8 bg-gold/50" aria-hidden />
              <span className="tabular text-ink-2">Kayıt {book.id}</span>
            </p>
            <h1 className="mt-3 font-display text-[36px] font-bold leading-[1.02] tracking-[-0.005em] text-ink [overflow-wrap:anywhere] md:text-[48px] lg:text-[60px]">
              <DisplayText text={title} />
            </h1>
            <p className="mt-4 font-serif text-[20px] italic text-ink-2 md:text-[22px]">
              {book.authors.length ? (
                book.authors.map((a, i) => (
                  <span key={a}>
                    {i > 0 ? ", " : ""}
                    {isCollective(a) ? (
                      <span className="opacity-70">{d.name(a)}</span>
                    ) : (
                      <Link
                        href={catalogHref({ ...inColl, yazar: keyOf(a) })}
                        className="underline decoration-line-strong decoration-1 underline-offset-[6px] hover:text-gold hover:decoration-gold"
                      >
                        {d.name(a)}
                      </Link>
                    )}
                  </span>
                ))
              ) : (
                <span className="not-italic text-muted">Yazar bilinmiyor</span>
              )}
            </p>
            <p className="mt-1.5 text-[15px] text-ink-2">
              {book.publisher ? (
                <Link
                  href={catalogHref({ ...inColl, yayinevi: keyOf(book.publisher) })}
                  className="hover:text-gold"
                >
                  {d.name(book.publisher)}
                </Link>
              ) : null}
              {book.publisher && book.year ? " · " : ""}
              {book.year ? (
                <span className="tabular">{book.year}</span>
              ) : book.publisher ? null : (
                <span className="text-muted">Yıl bilinmiyor</span>
              )}
              {book.year && book.year > THIS_YEAR ? (
                <span className="ml-2 inline-flex items-center gap-1 rounded-xs border border-amber/60 px-1.5 py-0.5 align-middle t-ui-s text-amber">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> Yıl hatalı
                  olabilir
                </span>
              ) : null}
            </p>

            <div className="call-slip mt-7">
              <Kosebent position="tl" className="absolute left-1 top-1 !h-4 !w-4 opacity-70" />
              <Kosebent position="br" className="absolute bottom-1 right-1 !h-4 !w-4 opacity-70" />
              {shelf ? (
                <Link
                  href={`/mekan?raf=${shelf.id}`}
                  className="flex items-center gap-4"
                >
                  <MapPin className="h-6 w-6 shrink-0 text-gold" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block t-eyebrow text-muted">Yer fişi</span>
                    <span className="block font-display text-[30px] font-bold leading-tight text-ink lining-nums">
                      {hall ? `${hall.name} · ` : ""}Raf {shelf.code}
                    </span>
                    {book.shelfPos != null && (
                      <span className="block t-ui text-ink-2">
                        Soldan <strong className="text-ink tabular-nums">{book.shelfPos}.</strong> kitap
                      </span>
                    )}
                  </span>
                  <span className="t-ui-s font-bold text-gold">Planda gör →</span>
                </Link>
              ) : (
                <div className="flex flex-wrap items-center gap-4">
                  <MapPin className="h-6 w-6 shrink-0 text-muted" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block t-eyebrow text-muted">Yer fişi</span>
                    <span className="block text-[15px] text-ink-2">
                      Rafa atanmamış.
                      {locationNote ? (
                        <span className="mt-0.5 block t-ui-s text-muted">
                          Not: {locationNote}
                        </span>
                      ) : null}
                    </span>
                  </span>
                  {owner ? (
                    <Button
                      variant="secondary"
                      size="s"
                      className="h-11"
                      onClick={() => setDlg("shelf")}
                    >
                      Raf ata
                    </Button>
                  ) : null}
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {owner ? (
                <>
                  <ButtonLink
                    href={`/panel/duzenle/${book.id}`}
                    size="s"
                    className="h-11"
                    icon={<Pencil className="h-4 w-4" aria-hidden />}
                  >
                    Düzenle
                  </ButtonLink>
                  <button
                    type="button"
                    className={action}
                    onClick={() => setDlg("shelf")}
                  >
                    <Library className="h-4.5 w-4.5" aria-hidden /> Rafa ata
                  </button>
                  <button
                    type="button"
                    className={action}
                    onClick={() => setDlg("tags")}
                  >
                    <Tag className="h-4.5 w-4.5" aria-hidden /> Etiket
                  </button>
                </>
              ) : null}
              <Link
                href={`/katip?soru=${encodeURIComponent(`“${title}” kitabına konu olarak yakın başka neler var?`)}`}
                className={action}
              >
                <Feather className="h-4.5 w-4.5" aria-hidden /> Benzerleri
              </Link>
              <button type="button" className={action} onClick={share}>
                <Share2 className="h-4.5 w-4.5" aria-hidden /> Paylaş
              </button>
              {owner ? (
                <button
                  type="button"
                  className={cn(action, "hover:text-coral")}
                  onClick={() => setDlg("trash")}
                >
                  <Trash2 className="h-4.5 w-4.5" aria-hidden /> Çöp kutusuna taşı
                </button>
              ) : null}
            </div>

            <section className="mt-9" aria-labelledby="kunye">
              <h2 id="kunye" className="t-eyebrow mb-2 flex items-center gap-3 text-gold">
                Künye <span className="varak-line flex-1" aria-hidden />
              </h2>
              <dl className="colophon max-w-xl">
                <Row label="Koleksiyon">
                  <Link href={catalogHref(book.collection === DEFAULT_COLLECTION ? {} : { koleksiyon: book.collection })} className="text-gold underline-offset-4 hover:underline">
                    {collectionName(book.collection)}
                  </Link>
                </Row>
                <Row label="Sayfa">
                  {book.pages ? formatNumber(book.pages) : "—"}
                </Row>
                <Row label="Ebat">{book.size || "—"}</Row>
                {book.isbn ? <Row label="ISBN">{book.isbn}</Row> : null}
                {owner ? (
                  <>
                    <Row label="Alış fiyatı">{formatMoney(book.price)}</Row>
                    <Row label="Güncel değer">
                      {formatMoney(book.currentValue)}
                      {gain != null && Math.abs(gain) >= 0.005 ? (
                        <span
                          className={cn(
                            "ml-2 t-ui-s",
                            gain > 0 ? "text-turquoise" : "text-coral",
                          )}
                        >
                          {formatPercent(gain)}
                        </span>
                      ) : null}
                    </Row>
                  </>
                ) : null}
                <Row label="Eklenme">{formatDate(book.createdAt)}</Row>
              </dl>
            </section>

            {book.description ? (
              <section className="mt-9">
                <h2 className="t-eyebrow mb-3 flex items-center gap-3 text-gold">
                  Açıklama <span className="varak-line flex-1" aria-hidden />
                </h2>
                <div
                  className={cn(
                    "drop-cap relative max-w-[68ch] t-body text-ink-2",
                    !expanded && "max-h-[11.5em] overflow-hidden md:max-h-none",
                  )}
                >
                  <RichText text={book.description} />
                  {!expanded ? (
                    <div
                      className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-bg md:hidden"
                      aria-hidden
                    />
                  ) : null}
                </div>
                {!expanded ? (
                  <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    className="mt-1 min-h-11 font-sans font-bold text-gold md:hidden"
                  >
                    Devamını oku
                  </button>
                ) : null}
              </section>
            ) : null}

            {book.tags.length || book.topics.length ? (
              <section className="mt-8 space-y-3">
                {book.tags.length ? (
                  <div className="flex flex-wrap gap-2">
                    {book.tags.map((t) => (
                      <Link
                        key={t}
                        href={catalogHref({ ...inColl, etiket: keyOf(t) })}
                        className="inline-flex min-h-9 items-center rounded-s border border-gold/50 px-3 text-sm text-ink hover:bg-gold/10"
                      >
                        #{t}
                      </Link>
                    ))}
                  </div>
                ) : null}
                {book.topics.length ? (
                  <div>
                    <h2 className="t-eyebrow mb-2 text-muted">Konular</h2>
                    <div className="flex flex-wrap gap-1.5">
                      {book.topics.map((t) => (
                        <Link
                          key={t}
                          href={catalogHref({ ...inColl, konu: t })}
                          className="inline-flex min-h-9 items-center rounded-s bg-card px-2.5 text-sm text-ink-2 hover:text-ink"
                        >
                          {d.name(t)}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>
            ) : null}
          </div>
        </div>

        <MiniStrip
          title="Aynı yazardan"
          books={sameAuthor}
          href={catalogHref({ ...inColl, yazar: keyOf(book.authors[0] ?? "") })}
        />
        <MiniStrip
          title="Aynı yayınevinden"
          books={samePublisher}
          href={catalogHref({ ...inColl, yayinevi: keyOf(book.publisher) })}
        />

        <nav
          aria-label="Önceki ve sonraki kitap"
          className="mt-14 grid grid-cols-2 gap-3 border-t border-line pt-5"
        >
          {prevBook ? (
            <Link
              href={`/kitap/${prevBook.id}`}
              className="group flex min-h-16 items-center gap-3 rounded-m p-2 hover:bg-card/60"
            >
              <ChevronLeft className="h-5 w-5 shrink-0 text-muted group-hover:text-gold" aria-hidden />
              <span className="hidden w-10 shrink-0 sm:block">
                <Cover book={prevBook} className="!rounded-xs shadow-book" />
              </span>
              <span className="min-w-0">
                <span className="block t-eyebrow text-muted">Önceki</span>
                <span className="line-clamp-2 font-serif text-[15px] text-ink-2 group-hover:text-ink">
                  {d.title(prevBook.title)}
                </span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          {nextBook ? (
            <Link
              href={`/kitap/${nextBook.id}`}
              className="group flex min-h-16 items-center justify-end gap-3 rounded-m p-2 text-right hover:bg-card/60"
            >
              <span className="min-w-0">
                <span className="block t-eyebrow text-muted">Sonraki</span>
                <span className="line-clamp-2 font-serif text-[15px] text-ink-2 group-hover:text-ink">
                  {d.title(nextBook.title)}
                </span>
              </span>
              <span className="hidden w-10 shrink-0 sm:block">
                <Cover book={nextBook} className="!rounded-xs shadow-book" />
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted group-hover:text-gold" aria-hidden />
            </Link>
          ) : null}
        </nav>
      </div>

      {hasImage ? (
        <CoverViewer
          src={book.imageUrl}
          alt={`${title} kapağı`}
          open={viewer}
          onOpenChange={setViewer}
        />
      ) : null}
      {owner ? (
        <>
      <AssignShelfDialog
        ids={[book.id]}
        current={shelf?.id}
        open={dlg === "shelf"}
        onOpenChange={(o) => setDlg(o ? "shelf" : null)}
      />
      <TagsDialog
        ids={[book.id]}
        open={dlg === "tags"}
        onOpenChange={(o) => setDlg(o ? "tags" : null)}
      />
      <ConfirmDialog
        open={dlg === "trash"}
        onOpenChange={(o) => setDlg(o ? "trash" : null)}
        title="Çöp kutusuna taşınsın mı?"
        description="Sonradan geri alabilirsin."
        confirmLabel="Çöp kutusuna taşı"
        danger
        onConfirm={async () => {
          setDlg(null);
          // Sayfada kalınır: kitap "çöp kutusunda" durumuna geçer, "Geri al" bildirimi kaybolmaz.
          await trashWithUndo([book.id]);
        }}
      />
        </>
      ) : null}
    </article>
  );
}
