// Rafsız ISBN girişinde künye fotoğrafı (K-57): yapay zekânın künyede okuduğu ad, yazar, yayınevi ve ISBN hangi
// okutmaya bağlanır? Sıra serbest: barkod önce okutulduysa künye o kitaba bağlanır; künye önce çekildiyse ardından
// okutulan barkod ona bağlanır (ekran bunu bekleyen künye olarak tutar). Künyede tek ISBN varsa barkodsuz da o ISBN
// kullanılır. Hiçbir sonuç kendiliğinden yazılmaz: kitap yine "Bu kitap" ile seçilir.
// Saf; testli (tests/unit/isbn-entry.test.ts).
import { hasUsefulRead, type KunyeRead } from '@/lib/kunye/read';
import type { Entry } from './log';

/**
 * Barkod okutulduktan sonra bu süre içinde çekilen künye o kitabın sayılır. Daha sonra çekilen künye yeni kitaptır
 * (ör. kitap seçilmeden geçilmiş, elde artık başka kitap var).
 */
export const ATTACH_MS = 3 * 60_000;

export function usableKunye(r: KunyeRead | null | undefined): r is KunyeRead {
  return !!r && hasUsefulRead(r);
}

/**
 * Çekilen künye hangi okutmaya bağlanır? Ekrandaki kart: kitap seçilmemiş, ISBN'i katalogda kayıtlı değil, künyesi
 * yok ve az önce okutulmuş. `forced`: kartın kendi "Künyesini çek" düğmesiyle istendi (süre ve önceki künye bakılmaz).
 * `null`: yeni kitap (bekleyen künye).
 */
export function kunyeTarget(current: Entry | null, now: number, registered: (isbn: string) => boolean, forced?: string | null): string | null {
  if (!current || current.status === 'yazildi' || registered(current.isbn)) return null;
  if (forced === current.id) return current.id;
  if (usableKunye(current.kunye)) return null;
  return now - current.at <= ATTACH_MS ? current.id : null;
}

export type ReadRoute =
  /** Künyede ne ad ne geçerli ISBN okundu: yeniden çekilmeli. */
  | { kind: 'okunamadi' }
  /** Okutmaya bağlanır. */
  | { kind: 'bagla'; id: string }
  /** Künyedeki tek ISBN'le okutma açılır. `ayri`: künyenin bağlanacağı sanılan okutmanın (farklı çıkan) ISBN'i. */
  | { kind: 'yeni'; isbn: string; ayri?: string }
  /** Künyede ISBN yok ya da birden çok (takım + cilt): barkod beklenir ya da ISBN seçilir. */
  | { kind: 'bekle'; isbns: string[]; ayri?: string };

/**
 * Okunan künye nereye gider? Hedef okutma varken künyede ISBN okunmuş ve hiçbiri okutulanla tutmuyorsa künye başka
 * bir kitabındır: bağlanmaz, ayrı kitap sayılır (yanlış ISBN yanlış kayda yazılmasın). `bound`: kullanıcı künyeyi
 * çekip barkodu ondan sonra okuttu (bekleyen künye): o zaman ISBN'ler farklı olsa da aynı kitaptır, bağlanır.
 */
export function routeRead(target: Entry | null, read: KunyeRead, opts: { bound?: boolean } = {}): ReadRoute {
  if (!usableKunye(read)) return { kind: 'okunamadi' };
  if (target && (opts.bound || !read.isbns.length || read.isbns.includes(target.isbn))) return { kind: 'bagla', id: target.id };
  const ayri = target?.isbn;
  if (read.isbns.length === 1) return ayri ? { kind: 'yeni', isbn: read.isbns[0], ayri } : { kind: 'yeni', isbn: read.isbns[0] };
  return ayri ? { kind: 'bekle', isbns: read.isbns, ayri } : { kind: 'bekle', isbns: read.isbns };
}

/**
 * Künyedeki ISBN ile okutmanınki: `kunyeden` ISBN künyeden okundu (barkod yok), `ayni` künyede de yazıyor,
 * `yok` künyede ISBN okunmadı, `farkli` künyedekiler başka (künye çekilip ardından okutulan barkod farklı çıktı).
 */
export type IsbnAgreement = 'kunyeden' | 'ayni' | 'yok' | 'farkli';

export function isbnAgreement(e: Pick<Entry, 'isbn' | 'kunye' | 'fromKunye'>): IsbnAgreement | null {
  if (!e.kunye) return null;
  if (e.fromKunye) return 'kunyeden';
  if (!e.kunye.isbns.length) return 'yok';
  return e.kunye.isbns.includes(e.isbn) ? 'ayni' : 'farkli';
}
