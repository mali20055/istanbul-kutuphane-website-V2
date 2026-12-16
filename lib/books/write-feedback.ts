// Yazma sonuçlarını insan diline çevirir (H2, H24). Toplu işler 450'lik partilerle yazılır; bir parti
// reddedilirse öncekiler kaydedilmiştir. Kullanıcıya "kaydedilemedi" deyip geçmek yanlış olur: kaçının
// yazıldığı ve aynı işi tekrarlamanın güvenli olduğu söylenir (bu yazmalar merge'dür, tekrarı zarar vermez).
import { CommitError, type CommitResult } from '@/lib/backend/types';
import { formatNumber } from '@/lib/format/number';

/** Kitap başına kaç yazma işlemi düştüğü (çöp kutusu: kopya + silme = 2). */
export function writeErrorMessage(e: unknown, opsPerItem = 1): string {
  const code = e instanceof CommitError ? e.code : (e as { code?: string } | null)?.code;
  if (code === 'permission-denied') return 'Kaydetme izni yok: oturumun kapanmış olabilir. Yeniden giriş yapıp tekrar dene.';
  if (e instanceof CommitError && e.committed > 0) {
    const done = Math.floor(e.committed / opsPerItem);
    const total = Math.ceil(e.total / opsPerItem);
    return `${formatNumber(total)} kitaptan ${formatNumber(done)} tanesi kaydedildi, kalanı kaydedilemedi. Bağlantını kontrol edip aynı işi tekrar yap; kaydedilenler zarar görmez.`;
  }
  return 'Kaydedilemedi. Bağlantını kontrol edip tekrar dene.';
}

/** Başarı mesajının sonuna, yazma henüz sunucuya ulaşmadıysa eklenecek not. */
export function syncNote(r: CommitResult | void | undefined): string {
  return r && !r.synced ? ' Bu cihaza kaydedildi; bağlantı gelince gönderilecek.' : '';
}
