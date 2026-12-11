"use client";
// Kitap detayı (PRODUCT.md §5.4).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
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
import { CoverViewer } from "@/components/book/CoverViewer";
import { RichText } from "@/components/book/RichText";
import { useDisplay } from "@/components/book/Text";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { VarakLine } from "@/components/ornament/VarakLine";
import { AssignShelfDialog } from "@/components/library/AssignShelfDialog";
import { TagsDialog } from "@/components/library/TagsDialog";
import { isCollective } from "@/lib/format/title";
import { cn } from "@/lib/utils";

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
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 last:border-0">
      <dt className="t-ui-s text-muted">{label}</dt>
      <dd className="text-right text-[15px] tabular text-ink">{children}</dd>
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
        title="Bu kitap bulunamadı."
        action={<ButtonLink href="/katalog">Raflara dön</ButtonLink>}
      >
        Bağlantı yanlış olabilir ya da kitap kalıcı olarak silinmiş.
      </EmptyState>
    );
  return (
    <EmptyState
      title="Bu kitap çöp kutusunda."
      glyph={<Trash2 className="h-12 w-12" strokeWidth={1} aria-hidden />}
      action={
        <>
          <ButtonLink href="/katalog" variant="ghost">
            Raflara dön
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
  return <TrashedState id={id} />;
}

function DetailView({ book }: { book: Book }) {
  const router = useRouter();
  const d = useDisplay();
  const all = useBooks();
  const shelves = useShelvesMap();
  const halls = useHalls();
  const [viewer, setViewer] = useState(false);
  const [dlg, setDlg] = useState<"shelf" | "tags" | "trash" | null>(null);
  const [expanded, setExpanded] = useState(false);

  const shelf = shelves.get(book.location);
  const hall = shelf ? halls.find((h) => h.id === shelf.hallId) : undefined;
  const locationNote = !shelf && book.location ? book.location : "";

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
      if (e.key === "e" || e.key === "E")
        router.push(`/kitap/${book.id}/duzenle`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, router, book.id]);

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

  return (
    <article className="mx-auto max-w-[1200px] px-4 pt-4 md:px-6 md:pt-8">
      <div className="grid gap-6 md:grid-cols-[260px_minmax(0,1fr)] md:gap-10 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-14">
        <div className="md:sticky md:top-24 md:self-start">
          <button
            type="button"
            onClick={() =>
              hasImage
                ? setViewer(true)
                : router.push(`/kitap/${book.id}/duzenle#kapak`)
            }
            className="mx-auto block w-[62%] max-w-[300px] rounded-s md:w-full md:max-w-none"
            aria-label={hasImage ? `${title} kapağını büyüt` : "Kapak ekle"}
          >
            <Cover
              book={{ ...book, thumbUrl: book.imageUrl || book.thumbUrl }}
              priority
              className="shadow-lift cover-spine"
            />
          </button>
          {!hasImage ? (
            <div className="mt-3 flex justify-center">
              <ButtonLink
                href={`/kitap/${book.id}/duzenle#kapak`}
                variant="secondary"
                size="s"
                icon={<ImagePlus className="h-4 w-4" aria-hidden />}
              >
                Kapak ekle
              </ButtonLink>
            </div>
          ) : null}
        </div>

        <div className="min-w-0">
          <h1 className="t-display-l text-ink [overflow-wrap:anywhere]">
            {title}
          </h1>
          <p className="mt-2 text-[18px] text-ink-2">
            {book.authors.length ? (
              book.authors.map((a, i) => (
                <span key={a}>
                  {i > 0 ? ", " : ""}
                  {isCollective(a) ? (
                    <span className="opacity-70">{d.name(a)}</span>
                  ) : (
                    <Link
                      href={catalogHref({ yazar: keyOf(a) })}
                      className="underline decoration-line-strong underline-offset-4 hover:text-gold hover:decoration-gold"
                    >
                      {d.name(a)}
                    </Link>
                  )}
                </span>
              ))
            ) : (
              <span className="text-muted">Yazar bilinmiyor</span>
            )}
          </p>
          <p className="mt-1 text-[15px] text-ink-2">
            {book.publisher ? (
              <Link
                href={catalogHref({ yayinevi: keyOf(book.publisher) })}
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

          <div className="mt-5 rounded-m border border-line bg-raised p-4">
            {shelf ? (
              <Link
                href={`/mekan?raf=${shelf.id}`}
                className="flex items-center gap-3"
              >
                <MapPin className="h-6 w-6 shrink-0 text-gold" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block t-eyebrow text-muted">Raf konumu</span>
                  <span className="block font-display text-[26px] font-bold leading-tight text-ink">
                    {hall ? `${hall.name} · ` : ""}Raf {shelf.code}
                  </span>
                </span>
                <span className="t-ui-s font-bold text-gold">Planda gör →</span>
              </Link>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <MapPin className="h-6 w-6 shrink-0 text-muted" aria-hidden />
                <span className="flex-1 text-[15px] text-ink-2">
                  Rafa atanmamış.
                  {locationNote ? (
                    <span className="mt-0.5 block t-ui-s text-muted">
                      Not: {locationNote}
                    </span>
                  ) : null}
                </span>
                <Button
                  variant="secondary"
                  size="s"
                  className="h-11"
                  onClick={() => setDlg("shelf")}
                >
                  Raf ata
                </Button>
              </div>
            )}
          </div>

          <div className="mt-4 -ml-3 flex flex-wrap gap-1">
            <Link href={`/kitap/${book.id}/duzenle`} className={action}>
              <Pencil className="h-4.5 w-4.5" aria-hidden /> Düzenle
            </Link>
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
            <button type="button" className={action} onClick={share}>
              <Share2 className="h-4.5 w-4.5" aria-hidden /> Paylaş
            </button>
            <button
              type="button"
              className={cn(action, "hover:text-coral")}
              onClick={() => setDlg("trash")}
            >
              <Trash2 className="h-4.5 w-4.5" aria-hidden /> Çöp kutusuna taşı
            </button>
          </div>

          <VarakLine className="my-6" />

          <dl className="max-w-lg">
            <Row label="Sayfa">
              {book.pages ? formatNumber(book.pages) : "—"}
            </Row>
            <Row label="Ebat">{book.size || "—"}</Row>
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
            <Row label="Eklenme">{formatDate(book.createdAt)}</Row>
            <Row label="Kayıt no">
              <span className="font-mono text-[13px] text-ink-2">
                {book.id}
              </span>
            </Row>
          </dl>

          {book.description ? (
            <section className="mt-8">
              <h2 className="t-eyebrow mb-3 text-gold">Açıklama</h2>
              <div
                className={cn(
                  "relative t-body text-ink-2",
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
                      href={catalogHref({ etiket: keyOf(t) })}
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
                        href={catalogHref({ konu: t })}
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
        href={catalogHref({ yazar: keyOf(book.authors[0] ?? "") })}
      />
      <MiniStrip
        title="Aynı yayınevinden"
        books={samePublisher}
        href={catalogHref({ yayinevi: keyOf(book.publisher) })}
      />

      <nav
        aria-label="Önceki ve sonraki kitap"
        className="mt-12 flex justify-between gap-3 border-t border-line pt-4"
      >
        {prev ? (
          <Link
            href={`/kitap/${prev}`}
            className="inline-flex min-h-11 max-w-[48%] items-center gap-1.5 text-ink-2 hover:text-gold"
          >
            <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden />
            <span className="truncate text-[15px]">
              {d.title(booksStore.get(prev)?.title ?? "Önceki")}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/kitap/${next}`}
            className="inline-flex min-h-11 max-w-[48%] items-center gap-1.5 text-right text-ink-2 hover:text-gold"
          >
            <span className="truncate text-[15px]">
              {d.title(booksStore.get(next)?.title ?? "Sonraki")}
            </span>
            <ChevronRight className="h-5 w-5 shrink-0" aria-hidden />
          </Link>
        ) : null}
      </nav>

      {hasImage ? (
        <CoverViewer
          src={book.imageUrl}
          alt={`${title} kapağı`}
          open={viewer}
          onOpenChange={setViewer}
        />
      ) : null}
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
    </article>
  );
}
