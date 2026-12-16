'use client';
// İstatistik (Ö3): kitaplığın resmi. Sayılar kayıtlardan o an hesaplanır; bilinmeyen değer sayılmaz ve kaç
// kaydın dışarıda kaldığı her grafikte yazılır. Grafikler ECharts ile (K-43), her birinin tablo ikizi var.
// Herkese açık; fiyat ve değer bölümü yalnız sahibe (K-26).
import { useEffect, useMemo, useRef } from 'react';
import { parseAsString, useQueryState } from 'nuqs';
import { useBooks, useHalls, useShelves, useSyncStatus } from '@/lib/books/store';
import { useIsOwner } from '@/lib/auth/AuthProvider';
import { useFilterContext, ALL_COLLECTIONS } from '@/lib/catalog/useCatalog';
import { DEFAULT_COLLECTION, collectionShortName, orderCollections } from '@/lib/books/collections';
import { overview } from '@/lib/stats/compute';
import { nf } from '@/lib/stats/options';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import { EmptyState } from '@/components/ui/EmptyState';
import { ButtonLink } from '@/components/ui/Button';
import { Ledger, Segmented, StatSection } from './parts';
import { scopedHref } from './shared';
import { TopicsSection } from './TopicsSection';
import { YearsSection } from './YearsSection';
import { NamesSection } from './NamesSection';
import { VolumeSection } from './VolumeSection';
import { SemtSection } from './SemtSection';
import { ShelfSection } from './ShelfSection';
import { RecordsSection } from './RecordsSection';
import { ValueSection } from './ValueSection';

const INNER = 'max-w-[1440px] px-4 md:px-6 xl:px-10';
const meters = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });

/** Başlık Suspense sınırının dışında, sunucuda çizilir (H16); sayfanın geri kalanı adres parametresi okur. */
export function StatisticsHead() {
  return (
    <PageHead
      id="istatistik"
      title="İstatistik"
      word={WORDS.istatistik}
      plate="ayasofya"
      inner={INNER}
      lede="Kitaplığın resmi: konular, dönemler, yazarlar, semtler ve raflar. Her sayı kayıtlardan o an hesaplanır; bilinmeyen değerler sayılmaz, kaç tanesinin dışarıda kaldığı yanında yazar."
    />
  );
}

/** Sayfa JavaScript ile açılana dek (Suspense yedeği, H16). */
export function StatisticsFallback() {
  return (
    <div className={`mx-auto pb-20 ${INNER}`} aria-hidden>
      <div className="mt-8 space-y-5">
        <div className="skeleton h-40 rounded-l" />
        <div className="skeleton h-96 rounded-l" />
      </div>
    </div>
  );
}

export function Statistics() {
  const all = useBooks();
  const status = useSyncStatus();
  const shelves = useShelves();
  const halls = useHalls();
  const owner = useIsOwner();
  const ctx = useFilterContext();
  const [scopeParam, setScope] = useQueryState('koleksiyon', parseAsString.withOptions({ history: 'replace', scroll: false }));

  const collections = useMemo(() => orderCollections(new Set(all.map((b) => b.collection))), [all]);
  const scope =
    scopeParam === ALL_COLLECTIONS || (scopeParam && collections.includes(scopeParam))
      ? scopeParam
      : collections.includes(DEFAULT_COLLECTION) || !collections.length
        ? DEFAULT_COLLECTION
        : ALL_COLLECTIONS;
  const books = useMemo(() => (scope === ALL_COLLECTIONS ? all : all.filter((b) => b.collection === scope)), [all, scope]);
  const href = useMemo(() => scopedHref(scope), [scope]);
  const o = useMemo(() => overview(books, ctx.now), [books, ctx.now]);

  const toc = [
    { id: 'genel', label: 'Bir bakışta' },
    { id: 'konular', label: 'Konular' },
    { id: 'yillar', label: 'Basım yılları' },
    { id: 'adlar', label: 'Yazarlar ve yayınevleri' },
    { id: 'hacim', label: 'Sayfa ve ebat' },
    { id: 'semtler', label: 'Semtler' },
    { id: 'raflar', label: 'Raflar' },
    { id: 'kayitlar', label: 'Kayıtlar' },
    ...(owner ? [{ id: 'deger', label: 'Değer' }] : []),
  ];

  const loading = !all.length && (status.phase === 'idle' || status.phase === 'loading');
  const ready = all.length > 0;

  // Panelden /istatistik#deger gibi gelince: bölümler veri gelince çizildiği için çapaya bir kez kendimiz ineriz.
  const jumped = useRef(false);
  useEffect(() => {
    if (!ready || jumped.current) return;
    jumped.current = true;
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const el = document.getElementById(id);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
  }, [ready]);

  return (
    <>
      <div className={`mx-auto pb-20 ${INNER}`}>
        {loading ? (
          <div className="mt-8 space-y-5" aria-busy="true" aria-label="İstatistikler hazırlanıyor">
            <div className="skeleton h-40 rounded-l" />
            <div className="skeleton h-96 rounded-l" />
          </div>
        ) : status.phase === 'error' && !all.length ? (
          <EmptyState title="Kayıtlar okunamadı">Bağlantı gelince sayılar kendiliğinden görünecek.</EmptyState>
        ) : !all.length ? (
          <EmptyState title="Henüz kitap yok" action={owner ? <ButtonLink href="/panel/ekle">İlk kitabı ekle</ButtonLink> : undefined}>
            Kitaplar eklendikçe burada konular, dönemler ve raflar görünecek.
          </EmptyState>
        ) : (
          <>
            <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {collections.length > 1 ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="t-ui-s text-muted" aria-hidden="true">
                    Koleksiyon
                  </span>
                  <Segmented<string>
                    label="Koleksiyon"
                    value={scope}
                    onChange={(v) => setScope(v === DEFAULT_COLLECTION ? null : v)}
                    options={[...collections.map((k) => ({ key: k, label: collectionShortName(k) })), { key: ALL_COLLECTIONS, label: 'Hepsi' }]}
                  />
                </div>
              ) : null}
              <nav aria-label="Bölümler" className="-mx-4 overflow-x-auto px-4 no-scrollbar lg:mx-0 lg:px-0">
                <ul className="flex gap-2">
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`} className="inline-flex h-11 items-center whitespace-nowrap rounded-full border border-line px-4 t-ui-s text-ink-2 hover:border-gold hover:text-gold">
                        {t.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {!books.length ? (
              <EmptyState title="Bu koleksiyonda kitap yok" />
            ) : (
              <>
                <StatSection id="genel" eyebrow="Bir bakışta" title={scope === ALL_COLLECTIONS ? 'Bütün kitaplık' : `${collectionShortName(scope)} koleksiyonu`}>
                  <Ledger
                    tiles={[
                      { label: 'Kitap', value: nf.format(o.total), sub: scope === ALL_COLLECTIONS ? `${collections.length} koleksiyonda` : 'cilt' },
                      { label: 'Sayfa', value: nf.format(o.pagesTotal), sub: o.pagesMedian ? `kitap başına ortanca ${nf.format(Math.round(o.pagesMedian))}` : undefined },
                      {
                        label: 'Raf uzunluğu',
                        value: `≈ ${meters.format(o.shelfCm / 100)} m`,
                        sub: o.shelfGuessed ? `yan yana dizilse; ${nf.format(o.shelfGuessed)} kitabın kalınlığı tahmin` : 'yan yana dizilse (sayfa sayısından)',
                      },
                      { label: 'Yazar', value: nf.format(o.authors), sub: 'farklı ad, kollektif hariç' },
                      { label: 'Yayınevi', value: nf.format(o.publishers), sub: 'farklı ad' },
                      { label: 'Basım yılları', value: o.oldest && o.newestYear ? `${o.oldest.year}–${o.newestYear}` : '—', sub: o.yearsKnown < o.total ? `${nf.format(o.total - o.yearsKnown)} kitabın yılı bilinmiyor` : 'hepsinin yılı belli' },
                    ]}
                  />
                </StatSection>

                <StatSection id="konular" eyebrow="Konular" title="Hangi konular, ne kadar" intro="Bir konuya dokun: o konuyla en sık birlikte görülen konular ve kitaplarının hangi yıllarda basıldığı yanında açılır.">
                  <TopicsSection books={books} now={ctx.now} href={href} />
                </StatSection>

                <StatSection id="yillar" eyebrow="Basım yılları" title="Hangi yıllardan" intro="Bir sütuna dokun: Envanter o yıllara süzülür.">
                  <YearsSection books={books} now={ctx.now} href={href} />
                </StatSection>

                <StatSection id="adlar" eyebrow="Yazarlar ve yayınevleri" title="Kimler yazmış, kimler basmış" intro="Bir satıra dokun: o yazarın ya da yayınevinin kitapları Envanter’de açılır.">
                  <NamesSection books={books} href={href} />
                </StatSection>

                <StatSection id="hacim" eyebrow="Sayfa ve ebat" title="Kitapların hacmi">
                  <VolumeSection books={books} href={href} />
                </StatSection>

                <StatSection id="semtler" eyebrow="Semtler" title="Şehrin hangi köşesi" intro="Kitap adlarında geçen semt adları. Açıklamalar sayılmadı; ad bir semtten söz ediyorsa o semte yazıldı.">
                  <SemtSection books={books} href={href} />
                </StatSection>

                <StatSection id="raflar" eyebrow="Raflar" title="Kitaplar nerede">
                  <ShelfSection books={books} shelves={shelves} halls={halls} owner={owner} href={href} />
                </StatSection>

                <StatSection id="kayitlar" eyebrow="Kayıtlar" title="Kayıtların durumu" intro="Hangi bilginin kaç kitapta dolu olduğu.">
                  <RecordsSection books={books} shelfIds={ctx.shelfIds} now={ctx.now} owner={owner} href={href} />
                </StatSection>

                {owner ? (
                  <StatSection id="deger" eyebrow="Yalnız sen görürsün" title="Değer" intro="Alış fiyatları ve güncel değerler. Ziyaretçiler bu bölümü görmez.">
                    <ValueSection books={books} now={ctx.now} />
                  </StatSection>
                ) : null}
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
