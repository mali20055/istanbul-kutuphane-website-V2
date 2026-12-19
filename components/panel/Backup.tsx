'use client';
// Ö7: tam yedek (panelden tek tıkla JSON) + hatırlatma + Firebase'in zamanlanmış yedekleri için yol tarifi.
import { useState, useSyncExternalStore } from 'react';
import { ChevronDown, DatabaseBackup } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { collectBackup, readLastBackup, writeLastBackup, type LastBackup } from '@/lib/backup/collect';
import { daysSince, REMIND_AFTER_DAYS, type BackupCollection } from '@/lib/backup/serialize';
import { download, stamp } from '@/lib/export';
import { formatDateTime, formatNumber } from '@/lib/format/number';

const LABEL: Record<BackupCollection, string> = {
  books: 'kitap',
  books_trash: 'çöp kutusunda kitap',
  halls: 'kütüphane planı',
  shelves: 'raf',
  wishlist: 'aranan kitap',
};

const MISSING_LABEL: Record<BackupCollection, string> = {
  books: 'Kitaplar',
  books_trash: 'Çöp kutusu',
  halls: 'Kütüphane planı',
  shelves: 'Raflar',
  wishlist: 'Aranan listesi',
};

// localStorage anlık görüntüsü: aynı metin aynı nesneyi döndürsün (useSyncExternalStore sonsuz döngüye girmesin).
let cacheRaw: string | null | undefined;
let cacheVal: LastBackup | null = null;
function snapshot(): LastBackup | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem('yedek:son');
  } catch {
    raw = null;
  }
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    cacheVal = readLastBackup();
  }
  return cacheVal;
}
function subscribe(cb: () => void) {
  window.addEventListener('yedek:son', cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener('yedek:son', cb);
    window.removeEventListener('storage', cb);
  };
}

export function useLastBackup() {
  return useSyncExternalStore(subscribe, snapshot, () => undefined);
}

/** Hatırlatma gerekiyor mu? `undefined`: henüz bilinmiyor (sunucu çizimi). */
export function useBackupDue(): { due: boolean; days: number | null } | undefined {
  const last = useLastBackup();
  if (last === undefined) return undefined;
  const days = daysSince(last?.at);
  return { due: days == null || days >= REMIND_AFTER_DAYS, days };
}

const mb = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1, minimumFractionDigits: 1 });

export function BackupSection() {
  const last = useLastBackup();
  const [busy, setBusy] = useState(false);
  const days = daysSince(last?.at);

  const run = async () => {
    setBusy(true);
    try {
      const file = await collectBackup();
      const json = JSON.stringify(file, null, 1);
      download(`istanbul-kitapligi-yedek-${stamp()}.json`, json, 'application/json');
      writeLastBackup({ at: file.generatedAt, totalDocs: file.totalDocs, books: file.counts.books ?? 0 });
      const parts = (Object.keys(file.counts) as BackupCollection[])
        .filter((c) => (file.counts[c] ?? 0) > 0)
        .map((c) => `${formatNumber(file.counts[c]!)} ${LABEL[c]}`);
      toast.success(`Yedek indirildi: ${parts.join(', ')} · ${mb.format(json.length / 1024 / 1024)} MB.`, { duration: 8000 });
      const missing = Object.keys(file.missing) as BackupCollection[];
      if (missing.length)
        toast.warning(`${missing.map((c) => MISSING_LABEL[c]).join(', ')} okunamadı, dosyada yok. Kurallar yayınlanmamış ya da bağlantı zayıf olabilir.`, { duration: 12_000 });
      if (file.fromCache.length) toast.message('Bağlantı zayıftı: bazı koleksiyonlar cihazdaki son kopyadan alındı. Bağlantı gelince bir kez daha almak iyi olur.');
    } catch (e) {
      toast.error(e instanceof Error && e.message.startsWith('Kitaplar') ? e.message : 'Yedek alınamadı. Bağlantını kontrol edip tekrar dene.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="rounded-l border border-line bg-raised/70 p-4">
        <p className="flex items-start gap-3 text-[15px] text-ink">
          <DatabaseBackup className={days == null || days >= REMIND_AFTER_DAYS ? 'mt-0.5 h-5 w-5 shrink-0 text-amber' : 'mt-0.5 h-5 w-5 shrink-0 text-turquoise'} aria-hidden />
          <span className="flex-1">
            {last === undefined
              ? 'Son yedek okunuyor…'
              : last == null
                ? 'Bu cihazdan henüz tam yedek alınmadı.'
                : `Son yedek ${days === 0 ? 'bugün' : `${formatNumber(days ?? 0)} gün önce`} alındı (${formatDateTime(Date.parse(last.at))}, ${formatNumber(last.books)} kitap).`}
            <span className="mt-1 block t-ui-s text-muted">
              Kitaplar olduğu gibi (fiyatlar ve eski alanlar dahil), çöp kutusu, kütüphane planı, raflar ve aranan listesi tek bir JSON dosyasına iner. Kapak fotoğrafları ve Kâtip vektörleri dosyada yok. Ayda bir almak yeterli; {REMIND_AFTER_DAYS} gün geçince panel hatırlatır. Tarih yalnız bu cihazda tutulur.
            </span>
          </span>
        </p>
        <div className="mt-3 flex justify-end">
          <Button loading={busy} icon={<DatabaseBackup className="h-4.5 w-4.5" aria-hidden />} onClick={() => void run()}>
            Tam yedeği indir
          </Button>
        </div>
      </div>

      <details className="group mt-3 rounded-l border border-line">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 text-[15px] text-ink marker:hidden [&::-webkit-details-marker]:hidden">
          <span className="flex-1">Kendiliğinden yedek: Firebase’in zamanlanmış yedekleri</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="space-y-3 border-t border-line px-4 py-4 t-ui-s text-ink-2">
          <p>
            Google, Firestore’u kendisi de yedekleyebilir: günlük (en çok 7 gün saklanır) ya da haftalık (en çok 14 hafta). Kod gerekmez, hatırlamak gerekmez. Blaze planı ister; ücreti yedeğin boyutu kadardır ve bu kitaplık için çok küçüktür. Kapak fotoğraflarını kapsamaz.
          </p>
          <ol className="list-decimal space-y-1.5 pl-5">
            <li>
              Google Cloud konsolunda <span className="text-ink">Firestore → Veritabanları → (default) → Disaster recovery</span> sayfasını aç.
            </li>
            <li>“Scheduled backups” bölümünde haftalık yedeği seç (ör. pazar), saklama süresini 14 hafta yap, kaydet.</li>
            <li>İstersen günlük yedeği de aç (7 gün saklanır).</li>
          </ol>
          <p>Aynı iş komut satırından:</p>
          <pre className="overflow-x-auto rounded-m border border-line bg-card px-3 py-2 font-mono text-[12.5px] leading-relaxed text-ink">
            {`gcloud firestore backups schedules create \\
  --database='(default)' --recurrence=weekly \\
  --day-of-week=SUN --retention=14w`}
          </pre>
          <p>Geri yükleme mevcut veritabanının üstüne yazmaz, yeni bir veritabanına açar; önce orada bakılır, sonra karar verilir.</p>
        </div>
      </details>
    </div>
  );
}
