'use client';
// Kitap formu (ADD_BOOK.md): /panel/ekle ve /panel/duzenle/[id] aynı bileşen.
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { AlertTriangle, Copy, Trash2 } from 'lucide-react';
import { bookFormSchema, bookToForm, EMPTY_FORM, formToInput, type BookFormValues } from '@/lib/books/formSchema';
import { addBook, bookToInput, newBookId, updateBook } from '@/lib/books/mutations';
import { checkIsbn, formatIsbn } from '@/lib/isbn';
import { DELETE_FIELD } from '@/lib/backend/types';
import { booksStore, useBooks, useHalls, useShelves } from '@/lib/books/store';
import { flatShelves } from '@/lib/shelves/single';
import type { Book } from '@/lib/books/schema';
import { getEngine } from '@/lib/search/index-store';
import { fold } from '@/lib/search/fold';
import { keyOf } from '@/lib/search/facets';
import { collator } from '@/lib/search/sort';
import { useCover } from '@/lib/images/useCover';
import { useSettings } from '@/lib/settings';
import { trashWithUndo } from '@/lib/books/trash-actions';
import { Field, Input, Textarea, describedBy, inputClass } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Cover } from '@/components/book/Cover';
import { useDisplay } from '@/components/book/Text';
import { Semse } from '@/components/ornament/Semse';
import { ChipAutocomplete, SingleAutocomplete, type Option } from './Autocomplete';
import { CoverPicker } from './CoverPicker';
import { useAllTags } from '@/components/library/TagsDialog';
import { cn } from '@/lib/utils';
import { CollectionPicker, initialCollection, rememberCollection } from '@/components/library/CollectionPicker';
import { IsbnLookup, type ApplyOptions } from './IsbnLookup';
import { fetchCoverBlob } from '@/lib/isbn-lookup/client';
import type { IsbnCandidate } from '@/lib/isbn-lookup/sources';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import { KunyeFill } from './KunyeFill';
import { useWishes } from '@/lib/wishlist/store';
import { wishDeleteOp } from '@/lib/wishlist/mutations';
import { fullTitle, type KunyeRead } from '@/lib/kunye/read';

const THIS_YEAR = new Date().getFullYear();

function useOptions(books: Book[]) {
  return useMemo(() => {
    const count = (vals: (b: Book) => string[]) => {
      const m = new Map<string, Option>();
      for (const b of books)
        for (const v of vals(b)) {
          if (!v) continue;
          const k = keyOf(v);
          const e = m.get(k) ?? { label: v, count: 0 };
          e.count++;
          m.set(k, e);
        }
      return [...m.values()].sort((a, b) => b.count - a.count || collator.compare(a.label, b.label));
    };
    return { authors: count((b) => b.authors), publishers: count((b) => [b.publisher]), sizes: count((b) => [b.size]).slice(0, 8) };
  }, [books]);
}

/** Mükerrer kontrolü (ADD_BOOK.md §6): ad + yazarda ara, ilk 3; birebir aynı ad varsa uyarı. */
function useDuplicates(title: string, selfId: string | null) {
  const [deb, setDeb] = useState(title);
  useEffect(() => {
    const t = setTimeout(() => setDeb(title), 150);
    return () => clearTimeout(t);
  }, [title]);
  return useMemo(() => {
    const q = deb.trim();
    if (q.length < 3) return { exact: [] as Book[], similar: [] as Book[] };
    const fq = fold(q);
    const ids = getEngine().search(q.replace(/["():\-]/g, ' ')).ids;
    const books = ids
      .filter((id) => id !== selfId)
      .slice(0, 6)
      .map((id) => booksStore.get(id))
      .filter((b): b is Book => !!b);
    return { exact: books.filter((b) => fold(b.title) === fq), similar: books.slice(0, 3) };
  }, [deb, selfId]);
}

export function BookForm({ book }: { book?: Book }) {
  const mode = book ? 'edit' : 'new';
  const router = useRouter();
  const settings = useSettings();
  const d = useDisplay();
  const all = useBooks();
  const shelves = useShelves();
  const halls = useHalls();
  const options = useOptions(all);
  const tagOptions = useAllTags();
  const [id, setId] = useState<string | null>(book?.id ?? null);
  const cover = useCover(id, mode);
  const [saving, setSaving] = useState<null | 'save' | 'next'>(null);
  const [savedSeal, setSavedSeal] = useState(0);
  const [confirmLeave, setConfirmLeave] = useState<string | null>(null);
  const [confirmTrash, setConfirmTrash] = useState(false);
  const titleRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // Form, açıldığı andaki kayda göre kurulur ve fark ona göre hesaplanır. Başka cihazdan gelen
  // canlı güncelleme formu sıfırlamaz; kullanıcının dokunmadığı alanlar asla eski değerle ezilmez.
  const [loaded] = useState(book);
  // Eşleşme bekleyenlerden ya da fotoğrafla sayımdan "Kitaplıkta yok" ile gelindiyse: ISBN, raf ve sıra hazır
  // (/ekle?isbn=&raf=&sira=&bekleyen= | &kunye=&donus=foto).
  // Sahaf modundan (?isbn=&kaynak=sahaf), ISBN ve raf girişinden (?isbn=&kaynak=isbn[&raf=&sira=], K-56, K-58) ya da
  // aranan listesinden "Aldım" ile (?aranan=<id>[&isbn=]) de gelinir.
  const params = useSearchParams();
  const [sayim, setSayim] = useState(() => {
    if (book) return null;
    const c = checkIsbn(params.get('isbn') ?? '');
    const aranan = params.get('aranan');
    const k = params.get('kaynak');
    const kaynak: 'sayim' | 'sahaf' | 'isbn' | 'aranan' = aranan ? 'aranan' : k === 'sahaf' ? 'sahaf' : k === 'isbn' ? 'isbn' : 'sayim';
    // ISBN ve raf girişinin raflı kipinden (K-58) de raf ve sıra gelir
    const shelfAware = kaynak === 'sayim' || kaynak === 'isbn';
    const raf = shelfAware ? (params.get('raf') ?? '') : '';
    const sira = Number(params.get('sira'));
    if (!c.ok && !raf && !aranan) return null;
    return {
      kaynak,
      isbn: c.ok ? c.isbn : null,
      raf,
      sira: shelfAware && raf && Number.isInteger(sira) && sira > 0 ? sira : null,
      bekleyen: kaynak === 'sayim' ? params.get('bekleyen') : null,
      // Fotoğrafla sayımdan: künye okuması o fotoğraftan alınır, kaydedince fotoğraf listesine dönülür.
      // Rafsız ISBN girişinden (K-57): o okutmanın künye okuması (bu cihazdaki listeden).
      kunye: kaynak === 'sayim' || kaynak === 'isbn' ? params.get('kunye') : null,
      foto: kaynak === 'sayim' && params.get('donus') === 'foto',
      /** Aranan listesindeki kayıt: kitap kaydedilince aynı yazmada listeden düşer. */
      aranan,
    };
  });
  const wish = useWishes(!!sayim?.aranan).find((w) => w.id === sayim?.aranan);
  const [startCollection] = useState(() => initialCollection(params.get('koleksiyon')));
  const initial = useMemo(
    () => (loaded ? bookToForm(loaded) : { ...EMPTY_FORM, collection: startCollection, ...(sayim?.raf && { location: sayim.raf }), ...(sayim?.isbn && { isbn: sayim.isbn }) }),
    [loaded, sayim, startCollection],
  );
  const busy = useRef(false);
  const [incoming, setIncoming] = useState<{ blob: Blob; n: number } | null>(null);
  /** Künyeden doldurulan alanlar (etikette "künyeden" yazar) ve son okuma. */
  const [fromKunye, setFromKunye] = useState<Set<string>>(() => new Set());
  const [kunyeRead, setKunyeRead] = useState<KunyeRead | null>(null);

  useEffect(() => {
    if (!id) void newBookId().then(setId);
  }, [id]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors, isDirty },
  } = useForm<BookFormValues>({ resolver: zodResolver(bookFormSchema), defaultValues: initial, mode: 'onBlur' });
  const title = useWatch({ control, name: 'title' });
  const year = useWatch({ control, name: 'year' });
  const price = useWatch({ control, name: 'price' });
  const currentValue = useWatch({ control, name: 'currentValue' });
  const dup = useDuplicates(mode === 'new' ? title : '', id);
  const dirty = isDirty || cover.state.kind === 'ready';

  // Kaydedilmemiş değişiklikle çıkış: sekme kapatma + site içi bağlantılar
  useEffect(() => {
    if (!dirty) return;
    const before = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a');
      if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || !a.href.startsWith(location.origin)) return;
      e.preventDefault();
      e.stopPropagation();
      setConfirmLeave(a.href.slice(location.origin.length));
    };
    window.addEventListener('beforeunload', before);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('beforeunload', before);
      document.removeEventListener('click', click, true);
    };
  }, [dirty]);

  async function save(values: BookFormValues, again: boolean) {
    // Çift gönderim kilidi (Ctrl+Enter'a art arda basma, çift tıklama)
    if (!id || busy.current) return;
    busy.current = true;
    // Başarılı kayıttan sonra sayfadan çıkılıyorsa kilit açılmaz: arkadan gelen ikinci basış yok sayılır.
    const leaving = await saveInner(values, again).catch(() => false);
    if (!leaving) busy.current = false;
  }

  async function saveInner(values: BookFormValues, again: boolean): Promise<boolean> {
    if (!id) return false;
    setSaving(again ? 'next' : 'save');
    let coverRes: Awaited<ReturnType<typeof cover.finalize>> = null;
    try {
      coverRes = await cover.finalize();
    } catch {
      setSaving(null);
      toast.error('Kapak yüklenemedi. Kitabı kapaksız kaydetmek için kapağı kaldır ya da tekrar dene.', { duration: 8000 });
      return false;
    }
    let synced = true;
    // Yazma kuyruğa girer girmez kapak belgeye bağlıdır: sunucu onayı beklenirken formdan çıkılsa da
    // (geri tuşu, zayıf sinyal) yüklenen kapak silinmez (H5). Yazma reddedilirse işaret geri alınır.
    const unsaved = cover.markSaved();
    try {
      if (mode === 'new') {
        const input = formToInput(values, { upper: settings.uppercaseNew, topics: [] });
        const fromSayim = sayim && (!sayim.raf || values.location === sayim.raf) ? sayim : null;
        rememberCollection(input.collection);
        ({ synced } = await addBook(id, input, coverRes ? { ...coverRes, pending: coverRes.pending ?? false } : null, {
          fields: {
            ...(fromSayim?.sira != null && fromSayim.raf && { shelfPos: fromSayim.sira }),
          },
          ops: [
            ...(sayim?.bekleyen && sayim.raf
              ? [{ kind: 'set', col: 'shelves', id: sayim.raf, data: { pending: { [sayim.bekleyen]: DELETE_FIELD } }, merge: true } as const]
              : []),
            ...(sayim?.aranan ? [wishDeleteOp(sayim.aranan)] : []),
          ],
        }));
      } else {
        const base = loaded ?? book!;
        const before = bookToInput(base);
        const sameAuthors = JSON.stringify(values.authors) === JSON.stringify(initial.authors);
        const after = formToInput(values, { upper: false, topics: base.topics, authorRaw: sameAuthors ? base.author : undefined });
        const extra: Record<string, unknown> = {};
        if (coverRes && !coverRes.pending) Object.assign(extra, { imageUrl: coverRes.imageUrl, thumbUrl: coverRes.thumbUrl, coverPath: coverRes.coverPath, coverColor: coverRes.coverColor, coverSyncStatus: 'synced' });
        if (coverRes?.pending) Object.assign(extra, { coverSyncStatus: 'pending', coverColor: coverRes.coverColor });
        ({ synced } = await updateBook(book!.id, before, after, extra));
      }
    } catch (e) {
      cover.markUnsaved(unsaved);
      setSaving(null);
      toast.error(
        (e as { code?: string }).code === 'permission-denied'
          ? 'Kaydetme izni yok: oturumun kapanmış olabilir. Yeniden giriş yapıp tekrar dene; yazdıkların duruyor.'
          : 'Kaydedilemedi. Bağlantını kontrol edip tekrar dene; yazdıkların duruyor.',
      );
      return false;
    }
    setSaving(null);
    navigator.vibrate?.(15);
    if (mode === 'edit') {
      reset(values);
      // Sunucu onayı gelmediyse dürüst ol: değişiklik bu cihazda, bağlantı gelince gönderilecek (H4).
      if (synced) toast.success('Değişiklikler kaydedildi.');
      else toast('Değişiklikler bu cihaza kaydedildi. Bağlantı gelince kitaplığa gönderilecek.', { duration: 7000 });
      router.push(`/kitap/${book!.id}`);
      return true;
    }
    const opened = { action: { label: 'Aç', onClick: () => router.push(`/kitap/${id}`) } };
    if (!synced) toast('Kitap bu cihaza kaydedildi. Bağlantı gelince kitaplığa gönderilecek.', { ...opened, duration: 7000 });
    else
      toast.success(
        `${coverRes?.pending ? 'Kitaplığa eklendi. Kapak bağlantı gelince yüklenecek.' : 'Kitaplığa eklendi.'}${sayim?.aranan ? ' Aranan listesinden düştü.' : ''}`,
        opened,
      );
    if (again) {
      // Art arda ekleme: yayınevi, yıl, ebat, raf ve etiketler korunur (ADD_BOOK.md §8)
      const keep = getValues();
      reset({ ...EMPTY_FORM, collection: keep.collection, publisher: keep.publisher, year: keep.year, size: keep.size, location: keep.location, tags: keep.tags });
      cover.clear();
      setId(null);
      // Sayım bilgisi (ISBN, sıra) yalnız ilk kitaba aittir: sıradaki kitaba taşınmaz.
      setSayim(null);
      setSavedSeal((n) => n + 1);
      window.scrollTo({ top: 0 });
      setTimeout(() => titleRef.current?.focus(), 50);
      return false;
    }
    reset(values);
    // Fotoğrafla sayımdan gelindiyse fotoğraf listesine; eşleşme bekleyenlerden gelindiyse oraya; ISBN ve raf
    // girişinden gelindiyse aynı kipe (rafa ya da rafsız) dönülür: okutmaya devam.
    if (sayim?.foto && sayim.kunye && sayim.raf)
      router.push(`/panel/sayim/fotograf?${new URLSearchParams({ raf: sayim.raf, eklenen: id, oge: sayim.kunye })}`);
    else if (sayim?.bekleyen) router.push('/panel/sayim/bekleyenler');
    else if (sayim?.kaynak === 'isbn') router.push(`/panel/isbn?raf=${sayim.raf ? encodeURIComponent(sayim.raf) : 'yok'}`);
    else router.push(sayim?.raf ? `/panel/isbn?raf=${encodeURIComponent(sayim.raf)}` : `/kitap/${id}`);
    return true;
  }

  const submit = (again: boolean) => handleSubmit((v) => save(v, again), () => toast.error('Formda düzeltilecek alanlar var.'))();

  // Ctrl+Enter kaydet, Ctrl+Shift+Enter kaydet ve yenisi
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        void submit(e.shiftKey && mode === 'new');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Tek salon (K-58): raflar tek liste
  const shelfList = useMemo(() => flatShelves(halls, shelves), [halls, shelves]);
  /** Seçilen baskıyı forma yazar. Yeni kitapta kaynağın değerleri yazılır; düzenlemede yalnız boş alanlar doldurulur. */
  async function applyCandidate(c: IsbnCandidate, isbn: string, o: ApplyOptions) {
    const cur = getValues();
    const canFill = (v: unknown) => mode === 'new' || v === '' || v == null || (Array.isArray(v) && !v.length);
    const set = <K extends keyof BookFormValues>(k: K, v: BookFormValues[K]) => {
      if (v === '' || (Array.isArray(v) && !v.length) || !canFill(cur[k])) return;
      setValue(k, v as never, { shouldDirty: true, shouldValidate: k === 'title' || k === 'year' || k === 'pages' });
    };
    // Koleksiyonda zaten geçen yazar/yayınevi varsa onun yazımı kullanılır (aynı kişi iki farklı yazımla çıkmasın).
    const canon = (opts: Option[], v: string) => opts.find((x) => keyOf(x.label) === keyOf(v))?.label ?? v;
    setValue('isbn', isbn, { shouldDirty: true });
    set('title', c.subtitle && !keyOf(c.title).includes(keyOf(c.subtitle)) ? `${c.title}: ${c.subtitle}` : c.title);
    set('authors', c.authors.map((a) => canon(options.authors, a)));
    set('publisher', c.publisher ? canon(options.publishers, c.publisher) : '');
    set('year', c.year ? String(c.year) : '');
    set('pages', c.pages ? String(c.pages) : '');
    set('size', c.size);
    set('description', c.description);
    toast.success('Bilgiler forma yazıldı. Kaydetmeden önce göz at.');
    if (!o.withCover) return;
    for (const url of [c.coverUrl, c.thumbUrl]) {
      if (!url) continue;
      try {
        setIncoming({ blob: await fetchCoverBlob(url), n: Date.now() });
        return;
      } catch {
        // sıradaki boyutu dene
      }
    }
    toast.error('Kapak indirilemedi; kapağı kendin ekleyebilirsin.');
  }

  /** Künye okumasını forma yazar: yalnız boş alanlar (yazılanı ezmez). Doldurulan alanları döner. */
  function applyKunye(r: KunyeRead): string[] {
    const cur = getValues();
    const filled: string[] = [];
    const empty = (v: unknown) => v === '' || v == null || (Array.isArray(v) && !v.length);
    const set = <K extends keyof BookFormValues>(k: K, v: BookFormValues[K]) => {
      if (empty(v) || !empty(cur[k])) return;
      setValue(k, v as never, { shouldDirty: true, shouldValidate: k === 'title' || k === 'year' || k === 'pages' });
      filled.push(k);
    };
    const canon = (opts: Option[], v: string) => opts.find((x) => keyOf(x.label) === keyOf(v))?.label ?? v;
    set('title', fullTitle(r));
    set('authors', r.authors.map((a) => canon(options.authors, a)));
    set('publisher', r.publisher ? canon(options.publishers, r.publisher) : '');
    set('year', r.year ? String(r.year) : '');
    set('pages', r.pages ? String(r.pages) : '');
    if (r.isbns.length === 1) set('isbn', r.isbns[0]);
    setKunyeRead(r);
    setFromKunye((prev) => new Set([...prev, ...filled]));
    return filled;
  }

  // Fotoğrafla sayımdan gelindiyse o fotoğrafın okuması forma yazılır (bu cihazdaki oturumdan)
  const kunyeId = mode === 'new' ? sayim?.kunye : null;
  const kunyeApplied = useRef(false);
  useEffect(() => {
    if (!kunyeId || kunyeApplied.current) return;
    kunyeApplied.current = true;
    if (sayim?.kaynak === 'isbn') {
      void import('@/lib/isbn-entry/log')
        .then((m) => {
          const r = m.kunyeFromLog(localStorage.getItem(m.LOG_KEY), kunyeId);
          if (r) applyKunye(r);
        })
        .catch(() => {});
      return;
    }
    // Barkod okunduysa (K-55) ISBN barkoddan; künyeyle farklı ve seçilmemişse ISBN yazılmaz
    void Promise.all([import('@/lib/sayim/photo-session'), import('@/lib/sayim/photo-review')])
      .then(async ([m, rv]) => {
        const it = await m.getPhoto(kunyeId);
        const r = it?.read ? rv.effectiveRead(it) : null;
        if (r) applyKunye(r);
      })
      .catch(() => {});
    // applyKunye her çizimde yeniden kurulur; yalnız bir kez çalışması yeterli
  }, [kunyeId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Aranan listesinden "Aldım": kaydın bilgileri boş alanlara yazılır (bir kez; kayıt listede yüklenince)
  const wishApplied = useRef(false);
  useEffect(() => {
    if (!wish || wishApplied.current || mode !== 'new') return;
    wishApplied.current = true;
    const cur = getValues();
    const empty = (v: unknown) => v === '' || v == null || (Array.isArray(v) && !v.length);
    const set = <K extends keyof BookFormValues>(k: K, v: BookFormValues[K]) => {
      if (empty(v) || !empty(cur[k])) return;
      setValue(k, v as never, { shouldDirty: true, shouldValidate: k === 'title' || k === 'year' });
    };
    const canon = (opts: Option[], v: string) => opts.find((x) => keyOf(x.label) === keyOf(v))?.label ?? v;
    set('title', wish.title);
    set('authors', wish.authors.map((a) => canon(options.authors, a)));
    set('publisher', wish.publisher ? canon(options.publishers, wish.publisher) : '');
    set('year', wish.year ? String(wish.year) : '');
    if (wish.isbn && checkIsbn(wish.isbn).ok) set('isbn', wish.isbn);
    // options her çizimde yeniden kurulur; yalnız ilk yüklenişte bir kez çalışması yeterli
  }, [wish]); // eslint-disable-line react-hooks/exhaustive-deps

  const yearN = Number(year);
  const yearWarn = year && /^\d+$/.test(year) && (yearN < 1400 || yearN > THIS_YEAR + 1);
  const { ref: titleReg, ...titleField } = register('title');

  return (
    <>
    {/* Telefonda doğrudan kapak ve alanlar: başlığı üst çubuk söyler; geniş ekranda sayfa başlığı (K-36) */}
    <PageHead
      id={mode === 'new' ? 'ekle' : 'duzenle'}
      className="max-lg:hidden"
      title={mode === 'new' ? 'Kitap ekle' : 'Kitabı düzenle'}
      word={mode === 'new' ? WORDS.ekle : WORDS.duzenle}
      plate="kasimpasa"
      inner="max-w-[1200px] px-4 md:px-6"
      actions={savedSeal ? <Semse key={savedSeal} className="anim-seal h-10 w-10 text-gold" /> : undefined}
    />
    <form
      ref={formRef}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submit(false);
      }}
      className="mx-auto max-w-[1200px] px-4 pb-28 pt-4 md:px-6 md:pt-8 lg:pb-10 lg:pt-2"
    >
      <h1 className="sr-only lg:hidden">{mode === 'new' ? 'Kitap ekle' : 'Kitabı düzenle'}</h1>
      {sayim && sayim.kaynak !== 'sayim' && (
        <p className="mb-5 rounded-m border border-gold/40 bg-gold/8 px-4 py-3 t-ui text-ink-2">
          {sayim.kaynak === 'aranan' ? (
            <>
              Aranan listesinden{wish ? <>: <strong className="text-ink">{wish.title}</strong></> : null}. Bilgileri forma yazıldı; kaydedince kitap listeden düşer.
            </>
          ) : sayim.kaynak === 'isbn' ? (
            <>
              ISBN ve raf girişinden geldin; kaydedince oraya dönersin.
              {sayim.raf && shelves.some((s) => s.id === sayim.raf) && (
                <>
                  {' '}
                  Kitap <strong className="text-ink">{shelves.find((s) => s.id === sayim.raf)?.code}</strong> rafına
                  {sayim.sira != null && `, ${sayim.sira}. sıraya`} konacak.
                </>
              )}
            </>
          ) : (
            'Sahaf modundan geldin.'
          )}
          {sayim.isbn && (
            <>
              {' '}
              ISBN <strong className="text-ink tabular-nums">{formatIsbn(sayim.isbn)}</strong> forma yazıldı.
            </>
          )}
        </p>
      )}
      {sayim && sayim.kaynak === 'sayim' && (
        <p className="mb-5 rounded-m border border-gold/40 bg-gold/8 px-4 py-3 t-ui text-ink-2">
          {sayim.foto ? 'Fotoğrafla sayımdan geldin.' : sayim.bekleyen ? 'Eşleşme bekleyenlerden geldin.' : 'Raf bilgisi hazır.'}
          {sayim.isbn && (
            <>
              {' '}
              ISBN <strong className="text-ink tabular-nums">{formatIsbn(sayim.isbn)}</strong>
            </>
          )}
          {sayim.raf && shelves.some((s) => s.id === sayim.raf) && (
            <>
              {' · '}
              raf <strong className="text-ink">{shelves.find((s) => s.id === sayim.raf)?.code}</strong>
              {sayim.sira != null && `, ${sayim.sira}. sıra`}
            </>
          )}{' '}
          kayda eklenecek; kaydedince {sayim.foto ? 'fotoğraf listesine' : sayim.bekleyen ? 'bekleyenlere' : 'ISBN ve raf girişine'} dönersin.
          {sayim.foto && ' Künyeden okunanlar forma yazıldı; göz at.'}
        </p>
      )}

      <div className="grid gap-8 md:grid-cols-[260px_minmax(0,1fr)] lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-12">
        <div className="md:sticky md:top-24 md:self-start">
          <CoverPicker cover={cover.state} existing={book} onPicked={cover.set} onClear={cover.clear} onRetry={cover.retry} incoming={incoming} />
        </div>

        <div className="min-w-0 space-y-5">
          <Field label="Koleksiyon" required error={errors.collection?.message} hint="Envanter koleksiyonları ayrı gösterir; İstanbul kitaplarıyla karışmaz.">
            <Controller control={control} name="collection" render={({ field }) => <CollectionPicker id="f-collection" value={field.value} onChange={field.onChange} />} />
          </Field>
          <Field label="ISBN" tag={fromKunye.has('isbn') ? 'künyeden' : undefined} htmlFor="f-isbn" hint="Yaz ya da barkodu okut; Google Books, Open Library, Crossref ve Internet Archive'da aranır. Hangi baskı olduğunu sen seçersin.">
            <Controller
              control={control}
              name="isbn"
              render={({ field }) => (
                <IsbnLookup
                  value={field.value}
                  onChange={field.onChange}
                  onApply={(c, isbn, o) => void applyCandidate(c, isbn, o)}
                  selfId={id}
                  autoStart={mode === 'new' && !!sayim?.isbn && !sayim.kunye}
                  hasCover={cover.state.kind === 'ready' || !!(book && book.coverStatus !== 'missing' && book.imageUrl)}
                />
              )}
            />
          </Field>
          <KunyeFill
            mode={mode}
            read={kunyeRead}
            onRead={applyKunye}
            onIsbn={(i) => {
              setValue('isbn', i, { shouldDirty: true });
              setFromKunye((p) => new Set([...p, 'isbn']));
            }}
          />
          <Field label="Kitap adı" tag={fromKunye.has('title') ? 'künyeden' : undefined} required error={errors.title?.message} htmlFor="f-title">
            <input
              id="f-title"
              {...titleField}
              ref={(el) => {
                titleReg(el);
                titleRef.current = el;
              }}
              autoFocus={mode === 'new' && !('ontouchstart' in globalThis)}
              enterKeyHint="next"
              autoComplete="off"
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? describedBy('f-title') : undefined}
              className={cn(inputClass, 'h-13 font-serif text-[19px] md:h-13')}
            />
          </Field>

          {dup.exact.length || dup.similar.length ? (
            <div className={cn('rounded-m border p-3', dup.exact.length ? 'border-amber/70 bg-amber/10' : 'border-line bg-raised')} role="status">
              <p className="flex items-center gap-2 t-ui-s text-ink">
                {dup.exact.length ? <AlertTriangle className="h-4 w-4 text-amber" aria-hidden /> : null}
                {dup.exact.length ? 'Bu adla bir kitap zaten var.' : 'Benzer kitaplar zaten kitaplığında:'}
              </p>
              <ul className="mt-2 flex gap-3 overflow-x-auto">
                {(dup.exact.length ? dup.exact : dup.similar).slice(0, 3).map((b) => (
                  <li key={b.id} className="w-[180px] shrink-0">
                    <a href={`/kitap/${b.id}`} target="_blank" rel="noopener" className="flex items-center gap-2.5">
                      <div className="w-10 shrink-0">
                        <Cover book={b} />
                      </div>
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-[14px] leading-snug text-ink">{d.title(b.title)}</span>
                        <span className="block truncate t-ui-s text-muted">{d.name(b.author)}{b.year ? ` · ${b.year}` : ''}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <Field label="Yazar(lar)" tag={fromKunye.has('authors') ? 'künyeden' : undefined} hint="Enter ya da virgülle bir sonraki yazar." htmlFor="f-authors">
            <Controller
              control={control}
              name="authors"
              render={({ field }) => <ChipAutocomplete id="f-authors" label="Yazar" values={field.value} onChange={field.onChange} options={options.authors} format={d.name} placeholder="Yazar adı" />}
            />
          </Field>

          <Field label="Yayınevi" tag={fromKunye.has('publisher') ? 'künyeden' : undefined} htmlFor="f-publisher">
            <Controller
              control={control}
              name="publisher"
              render={({ field }) => <SingleAutocomplete id="f-publisher" value={field.value} onChange={field.onChange} options={options.publishers} format={d.name} enterKeyHint="next" />}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Yayın yılı" tag={fromKunye.has('year') ? 'künyeden' : undefined} error={errors.year?.message} hint={yearWarn ? 'Bu yıl olağan dışı görünüyor; yine de kaydedebilirsin.' : undefined} htmlFor="f-year">
              <Input id="f-year" aria-describedby={errors.year ? describedBy('f-year') : undefined} {...register('year')} inputMode="numeric" enterKeyHint="next" autoComplete="off" aria-invalid={!!errors.year} />
            </Field>
            <Field label="Sayfa" tag={fromKunye.has('pages') ? 'künyeden' : undefined} error={errors.pages?.message} htmlFor="f-pages">
              <Input id="f-pages" aria-describedby={errors.pages ? describedBy('f-pages') : undefined} {...register('pages')} inputMode="numeric" enterKeyHint="next" autoComplete="off" aria-invalid={!!errors.pages} />
            </Field>
          </div>

          <Field label="Ebat" htmlFor="f-size">
            <Input id="f-size" {...register('size')} placeholder="13,5x21 cm" enterKeyHint="next" autoComplete="off" />
            {options.sizes.length ? (
              <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pt-1">
                {options.sizes.map((s) => (
                  <button key={s.label} type="button" onClick={() => setValue('size', s.label, { shouldDirty: true })} className="min-h-9 shrink-0 rounded-s border border-line-strong px-2.5 text-sm tabular text-ink-2 hover:border-gold hover:text-ink">
                    {s.label}
                  </button>
                ))}
              </div>
            ) : null}
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Alış fiyatı" error={errors.price?.message} htmlFor="f-price">
              <Input id="f-price" aria-describedby={errors.price ? describedBy('f-price') : undefined} {...register('price')} inputMode="decimal" enterKeyHint="next" autoComplete="off" suffix="₺" aria-invalid={!!errors.price} />
            </Field>
            <Field label="Güncel değer" error={errors.currentValue?.message} htmlFor="f-value">
              <Input id="f-value" aria-describedby={errors.currentValue ? describedBy('f-value') : undefined} {...register('currentValue')} inputMode="decimal" enterKeyHint="next" autoComplete="off" suffix="₺" aria-invalid={!!errors.currentValue} />
              {price && !currentValue ? (
                <button type="button" onClick={() => setValue('currentValue', price, { shouldDirty: true })} className="inline-flex min-h-9 items-center gap-1.5 self-start t-ui-s font-bold text-gold">
                  <Copy className="h-3.5 w-3.5" aria-hidden /> Alış fiyatını kopyala
                </button>
              ) : null}
            </Field>
          </div>

          <Field
            label="Raf"
            htmlFor="f-shelf"
            hint={
              shelves.length ? undefined : (
                <>
                  Henüz raf yok.{' '}
                  <Link href="/panel/plan" className="font-bold text-gold">
                    Raf ekle
                  </Link>
                </>
              )
            }
          >
            <select id="f-shelf" {...register('location')} className={cn(inputClass, 'appearance-none')} disabled={!shelves.length}>
              <option value="">Rafa atanmamış</option>
              {shelfList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code}
                  {s.label ? ` (${s.label})` : ''}
                </option>
              ))}
              {book && book.location && !shelves.some((s) => s.id === book.location) ? <option value={book.location}>Not: {book.location}</option> : null}
            </select>
          </Field>

          <Field label="Etiketler" htmlFor="f-tags">
            <Controller
              control={control}
              name="tags"
              render={({ field }) => <ChipAutocomplete id="f-tags" label="Etiket" values={field.value} onChange={field.onChange} options={tagOptions} prefix="#" placeholder="ör. imzalı, ilk baskı" />}
            />
          </Field>

          <Field label="Açıklama / Not" error={errors.description?.message} htmlFor="f-desc">
            <Textarea id="f-desc" aria-describedby={errors.description ? describedBy('f-desc') : undefined} aria-invalid={!!errors.description} {...register('description')} rows={4} />
          </Field>

          {mode === 'new' && settings.uppercaseNew ? (
            <p className="t-ui-s text-muted">Ad, yazar ve yayınevi koleksiyonla tutarlı olsun diye büyük harfle kaydedilir. Ayarlardan kapatabilirsin.</p>
          ) : null}

          <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 flex gap-2 border-t border-line bg-raised px-4 py-2.5 lg:static lg:mt-2 lg:border-0 lg:bg-transparent lg:p-0">
            {mode === 'edit' ? (
              <Button type="button" variant="ghost" onClick={() => setConfirmTrash(true)} className="hidden text-coral hover:text-coral lg:inline-flex" icon={<Trash2 className="h-4.5 w-4.5" aria-hidden />}>
                Çöp kutusuna taşı
              </Button>
            ) : null}
            <div className="flex flex-1 justify-end gap-2">
              {mode === 'new' ? (
                <Button type="button" variant="secondary" loading={saving === 'next'} disabled={!!saving || !id} onClick={() => void submit(true)} className="flex-1 lg:flex-none" title="Ctrl+Shift+Enter">
                  Kaydet ve yenisi
                </Button>
              ) : null}
              <Button type="submit" loading={saving === 'save'} disabled={!!saving || !id} className="flex-1 lg:flex-none lg:min-w-40" title="Ctrl+Enter">
                {saving && cover.state.kind === 'ready' && cover.state.status === 'uploading' ? `Kapak %${Math.round(cover.state.progress * 100)}` : 'Kaydet'}
              </Button>
            </div>
          </div>
          {mode === 'edit' ? (
            <div className="border-t border-line pt-5 lg:hidden">
              <Button type="button" variant="danger" onClick={() => setConfirmTrash(true)} icon={<Trash2 className="h-4.5 w-4.5" aria-hidden />}>
                Çöp kutusuna taşı
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        open={!!confirmLeave}
        onOpenChange={(o) => !o && setConfirmLeave(null)}
        title="Değişiklikler kaydedilmedi."
        description="Çıkarsan yazdıkların kaybolur."
        confirmLabel="Çık"
        danger
        onConfirm={() => {
          const to = confirmLeave!;
          setConfirmLeave(null);
          reset(getValues());
          cover.clear();
          setTimeout(() => router.push(to), 0);
        }}
      />
      {book ? (
        <ConfirmDialog
          open={confirmTrash}
          onOpenChange={setConfirmTrash}
          title="Çöp kutusuna taşınsın mı?"
          description="Sonradan geri alabilirsin."
          confirmLabel="Çöp kutusuna taşı"
          danger
          onConfirm={async () => {
            setConfirmTrash(false);
            reset(getValues());
            if (await trashWithUndo([book.id])) router.replace(`/kitap/${book.id}`);
          }}
        />
      ) : null}
    </form>
    </>
  );
}
