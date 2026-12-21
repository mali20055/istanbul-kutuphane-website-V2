'use client';
// Yönetim paneli (K-26): yalnız parolayla girilir. Kitap ekleme, raf sayımı, plan düzenleme, herkese açık
// kopyanın durumu, çöp kutusu, dışa aktarma, parola, çıkış.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, type ReactNode } from 'react';
import { ArrowRight, Barcode, BookmarkPlus, BookPlus, Box, Castle, ChartColumn, CheckCircle2, ClipboardCheck, CloudOff, DatabaseBackup, Download, FlaskConical, Globe, Hourglass, ImageOff, Landmark, Layers, Library, LogOut, Map as MapIcon, PlayCircle, RefreshCw, ScanBarcode, TriangleAlert } from 'lucide-react';
import { useBooks, useShelves, useShelvesMap, booksStore } from '@/lib/books/store';
import { useWishes, useWishStatus } from '@/lib/wishlist/store';
import { publishNow, usePublishState } from '@/lib/books/public-sync';
import { PendingWritesError, signOut } from '@/lib/auth/session';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { toast } from 'sonner';
import { download, stamp, toCsv, toJson } from '@/lib/export';
import { catalogHref } from '@/lib/catalog/url-state';
import { useFilterContext } from '@/lib/catalog/useCatalog';
import { formatDateTime, formatNumber } from '@/lib/format/number';
import { Button } from '@/components/ui/Button';
import { PasswordForm, Section, Trash } from '@/components/settings/Settings';
import { cn } from '@/lib/utils';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import { BackupSection, useBackupDue } from './Backup';
import { QUALITY_CHECKS, type QualityCheck } from '@/lib/quality/checks';

function Row({ href, icon, title, desc, tone }: { href: string; icon: ReactNode; title: string; desc?: ReactNode; tone?: 'amber' }) {
  return (
    <li>
      <Link href={href} className="group flex min-h-16 items-center gap-4 px-1 py-3 transition-colors hover:bg-card/60 active:bg-card">
        <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-m border transition-colors group-hover:border-gold/60', tone === 'amber' ? 'border-amber/50 text-amber' : 'border-line-strong text-gold')}>{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-serif text-[17px] font-medium text-ink group-hover:text-gold-bright">{title}</span>
          {desc ? <span className="block t-ui-s text-ink-2">{desc}</span> : null}
        </span>
        <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </li>
  );
}

function PublicCopy() {
  const st = usePublishState();
  const books = useBooks();
  const icon =
    st.phase === 'synced' ? (
      <CheckCircle2 className="h-5 w-5 text-turquoise" aria-hidden />
    ) : st.phase === 'error' || st.phase === 'held' ? (
      <TriangleAlert className="h-5 w-5 text-amber" aria-hidden />
    ) : st.phase === 'off' ? (
      <CloudOff className="h-5 w-5 text-muted" aria-hidden />
    ) : (
      <RefreshCw className="h-5 w-5 animate-spin text-gold motion-reduce:animate-none" aria-hidden />
    );
  const text =
    st.phase === 'synced'
      ? `Ziyaretçiler ${formatNumber(st.published ?? books.length)} kitabın hepsini görüyor.`
      : st.phase === 'publishing'
        ? 'Değişiklikler yayımlanıyor…'
        : st.phase === 'waiting'
          ? 'Katalog yükleniyor; bitince değişiklikler kendiliğinden yayımlanır.'
          : st.phase === 'off'
            ? 'Eşitleme kapalı.'
            : st.error;
  return (
    <div className="rounded-l border border-line bg-raised/70 p-4">
      <p className="flex items-start gap-3 text-[15px] text-ink">
        <span className="mt-0.5">{icon}</span>
        <span className="flex-1">
          {text}
          <span className="mt-1 block t-ui-s text-muted">
            Fiyat ve değer ziyaretçiye hiç gönderilmez. Eklediğin, düzenlediğin ya da sildiğin kitaplar birkaç saniye içinde herkese açık katalogda görünür.
            {st.lastPublishedAt ? ` Son yayın: ${formatDateTime(st.lastPublishedAt)}.` : ''}
          </span>
        </span>
      </p>
      {st.phase === 'error' || st.phase === 'held' ? (
        <div className="mt-3 flex justify-end">
          <Button variant="secondary" size="s" className="h-11" icon={<RefreshCw className="h-4 w-4" aria-hidden />} onClick={publishNow}>
            {st.phase === 'held' ? 'Yine de yayımla' : 'Yeniden dene'}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function Panel() {
  const router = useRouter();
  const books = useBooks();
  const shelves = useShelves();
  const shelvesMap = useShelvesMap();
  const [leaving, setLeaving] = useState(false);
  const [unsynced, setUnsynced] = useState(false);
  const leave = async (force = false) => {
    setLeaving(true);
    try {
      await signOut({ force });
      router.replace('/');
    } catch (e) {
      setLeaving(false);
      if (e instanceof PendingWritesError) setUnsynced(true);
      else toast.error('Çıkış yapılamadı. Tekrar dene.');
    }
  };
  const wishes = useWishes(true);
  const wishStatus = useWishStatus();
  const wishDesc =
    wishStatus.phase === 'error'
      ? 'Liste okunamadı (kurallar yayınlanmamış olabilir)'
      : wishes.length
        ? `${formatNumber(wishes.length)} kitap aranıyor · sahafta okutunca tanınır`
        : 'Almak istediğin kitaplar; sahafta okutunca tanınır';
  const backupDue = useBackupDue();
  const ctx = useFilterContext();
  const stats = useMemo(() => {
    const suspect = QUALITY_CHECKS.filter((c) => c.kind === 'supheli');
    return {
      missing: books.filter((b) => b.coverStatus === 'missing').length,
      noShelf: books.filter((b) => !shelvesMap.has(b.location)).length,
      noIsbn: books.filter((b) => !b.isbn).length,
      suspect: books.filter((b) => suspect.some((c) => (c.test as QualityCheck['test'])(b, ctx))).length,
    };
  }, [books, shelvesMap, ctx]);

  return (
    <>
    <PageHead
      id="panel"
      title="Yönetim paneli"
      word={WORDS.panel}
      plate="sarayburnu"
      inner="max-w-2xl px-4 md:px-6"
      lede="Bu sayfaları yalnız parolayla girenler görür. Ziyaretçiler kataloğu, kitap sayfalarını, raf planını ve Kâtibi kullanabilir; hiçbir şeyi değiştiremez."
    />
    <div className="mx-auto max-w-2xl px-4 md:px-6">

      <ul className="mt-6 divide-y divide-line border-y border-line">
        {backupDue?.due ? (
          <Row
            href="#yedek"
            tone="amber"
            icon={<DatabaseBackup className="h-5 w-5" aria-hidden />}
            title={backupDue.days == null ? 'Tam yedek al' : `Son yedeğin üstünden ${formatNumber(backupDue.days)} gün geçti`}
            desc="Kitapların tek bir JSON dosyası olarak bu cihaza iner"
          />
        ) : null}
        <Row href="/panel/ekle" icon={<BookPlus className="h-5 w-5" aria-hidden />} title="Kitap ekle" desc="Kapak fotoğrafı, künye, raf" />
        <Row href="/panel/aranan" icon={<BookmarkPlus className="h-5 w-5" aria-hidden />} title="Aranan kitaplar" desc={wishDesc} />
        <Row href="/sahaf" icon={<ScanBarcode className="h-5 w-5" aria-hidden />} title="Sahaf modu" desc="Barkodu okut: kitaplıkta var mı, aranan listende mi" />
        <Row
          href="/panel/isbn"
          icon={<Barcode className="h-5 w-5" aria-hidden />}
          title="ISBN ve raf girişi"
          desc={`Barkodu okut ya da künyeyi çek, kitabı seç: raf bilgisi varsa raf ve sıra da yazılır${stats.noIsbn ? ` · ${formatNumber(stats.noIsbn)} kitapta ISBN yok` : ''}`}
        />
        <Row href="/panel/sayim/fotograf/demo" icon={<FlaskConical className="h-5 w-5" aria-hidden />} title="Fotoğrafla sayım (deneme)" desc="Evdeki kitaplarınla dene: künyeler gerçekten okunur, kütüphaneye hiçbir şey yazılmaz" />
        <Row href="/panel/plan" icon={<Box className="h-5 w-5" aria-hidden />} title="Kütüphane planı (3D)" desc="Dolapları yerleştir, raflarını böl ve birleştir; 3D görünüm kendiliğinden oluşur" />
        <Row href="/panel/plan/demo" icon={<PlayCircle className="h-5 w-5" aria-hidden />} title="Yerleştirme animasyonu (demo)" desc="Rastgele bir kitabı bir göze yerleştir, 3D'de nasıl canlandığını gör; hiçbir şey kaydedilmez" />
        <Row href="/panel/tarih-3b" icon={<Landmark className="h-5 w-5" aria-hidden />} title="Şehrin maketi: 1453 (deneme)" desc="Tarih sayfasının 3B şehri için ilk deneme: surlar, Ayasofya, Galata, gemiler; telefonda ölçüp sonucu bildir" />
        <Row href="/panel/tarih-3b/vitrin" icon={<Castle className="h-5 w-5" aria-hidden />} title="Yapı vitrini (deneme)" desc="Ayasofya, Galata Kulesi, Süleymaniye ve başka simge yapılar: yıl kaydırıcısıyla dönem dönem hâlleri, her hâlin kaynağı" />
        <Row href="/panel/tarih-3b/harita" icon={<Layers className="h-5 w-5" aria-hidden />} title="Katmanlı harita (deneme)" desc="Yıl kaydırıcısıyla kıyı nasıl değişti, hangi yapı ne zaman vardı; eski haritaların kapladığı alanlar ve oturtma hataları" />
        <Row href="/panel/tarih-3b/zaman" icon={<Hourglass className="h-5 w-5" aria-hidden />} title="Şehrin zamanı (deneme)" desc="MÖ 700’den bugüne yıl kaydırıcısı: evler dönemine göre yükselip çöküyor, yangınlar, dolgular, yapıların hâlleri; telefonda ölçüp sonucu bildir" />
        <Row href="/mekan" icon={<MapIcon className="h-5 w-5" aria-hidden />} title="Rafları düzenle" desc={shelves.length ? `${formatNumber(shelves.length)} raf · adı, notu, sırası; yeni raf 3D planda eklenir` : 'Raflar 3D kütüphane planında oluşturulur'} />
        <Row href="/katalog" icon={<Library className="h-5 w-5" aria-hidden />} title="Katalogda toplu işlem" desc="Kitaba uzun bas ya da işaretle: rafa ata, etiketle, çöp kutusuna taşı" />
        <Row
          href="/panel/veri"
          icon={<ClipboardCheck className="h-5 w-5" aria-hidden />}
          title="Veri bakımı"
          desc={stats.suspect ? `${formatNumber(stats.suspect)} şüpheli kayıt · eksikler, farklı yazımlar, çift kayıtlar` : 'Eksikler, farklı yazımlar, çift kayıtlar'}
        />
        <Row href="/istatistik#deger" icon={<ChartColumn className="h-5 w-5" aria-hidden />} title="İstatistik ve değer" desc="Konular, yıllar, raflar; alış toplamı ve güncel değer yalnız sana görünür" />
        {stats.missing ? (
          <Row href={catalogHref({ koleksiyon: 'tumu', akilli: 'kapak-eksik' })} tone="amber" icon={<ImageOff className="h-5 w-5" aria-hidden />} title={`${formatNumber(stats.missing)} kitabın kapağı eksik`} />
        ) : null}
        {stats.noShelf && shelves.length ? (
          <Row href={catalogHref({ koleksiyon: 'tumu', akilli: 'raf-yok' })} tone="amber" icon={<Library className="h-5 w-5" aria-hidden />} title={`${formatNumber(stats.noShelf)} kitap rafa atanmamış`} />
        ) : null}
      </ul>

      <Section title="Herkese açık katalog" desc="Site herkese açık; ziyaretçiler fiyatsız bir kopyayı okur.">
        <PublicCopy />
        <p className="mt-3 flex items-center gap-2 t-ui-s text-muted">
          <Globe className="h-4 w-4" aria-hidden /> Arama motorları siteyi dizine eklemez (noindex).
        </p>
      </Section>

      <Section id="cop-kutusu" title="Çöp kutusu" desc="Silinen kitaplar burada durur; geri yükleyebilirsin.">
        <Trash />
      </Section>

      <Section id="yedek" title="Yedek" desc="Firebase’deki kitapların sigortası: tek tıkla tam kopya.">
        <BackupSection />
      </Section>

      <Section title="Dışa aktar" desc="Katalog listesi, fiyatlar dahil: tabloda okumak ya da başka yere aktarmak için. CSV Excel’de Türkçe karakterler bozulmadan açılır.">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" icon={<Download className="h-4.5 w-4.5" aria-hidden />} onClick={() => download(`kitaplik-${stamp()}.csv`, toCsv(booksStore.all(), shelvesMap), 'text/csv;charset=utf-8')}>
            CSV indir
          </Button>
          <Button variant="secondary" icon={<Download className="h-4.5 w-4.5" aria-hidden />} onClick={() => download(`kitaplik-${stamp()}.json`, toJson(booksStore.all()), 'application/json')}>
            JSON indir
          </Button>
        </div>
      </Section>

      <Section title="Parolayı değiştir" desc="Yönetim parolası değişir. Diğer cihazlar en geç 1 saat içinde çıkış yapar.">
        <PasswordForm />
      </Section>

      <Section title="Oturum">
        <Button
          variant="danger"
          loading={leaving}
          icon={<LogOut className="h-4.5 w-4.5" aria-hidden />}
          onClick={() => void leave()}
        >
          Çıkış yap
        </Button>
        <ConfirmDialog
          open={unsynced}
          onOpenChange={setUnsynced}
          title="Gönderilmemiş değişiklikler var"
          description="Bu cihazda henüz kitaplığa ulaşmamış değişiklikler var. Şimdi çıkarsan bunlar kaybolur. Bağlantı gelince kendiliğinden gönderilirler; çıkmadan önce bağlantının gelmesini bekle."
          confirmLabel="Yine de çık, değişiklikler silinsin"
          danger
          onConfirm={async () => {
            setUnsynced(false);
            await leave(true);
          }}
        />
        <p className="mt-2 t-ui-s text-muted">Çıkınca site bu cihazda ziyaretçi görünümüne döner; fiyatlı katalog önbelleği silinir.</p>
      </Section>
    </div>
    </>
  );
}
