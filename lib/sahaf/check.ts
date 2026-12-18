// Sahaf modu (Ö1): okutulan ISBN kitaplıkta var mı? Saf; testli (tests/unit/sahaf-check.test.ts).
//
// Kitapların çoğunda ISBN kayıtlı değil. Bu yüzden ekran yalnız ISBN'e bakıp "yok" diyemez ("kitap varken
// çıkmaması kabul edilemez", CLAUDE.md §1):
// 1. ISBN katalogda kayıtlıysa: kesin "var".
// 2. Değilse ISBN kaynaklarının (Google Books, Open Library…) verdiği ad ve yazar fotoğrafla sayımın
//    eşleştiricisiyle katalogda aranır: "adıyla var", "benzer adlılar var" ya da "eşleşmedi".
// 3. Kaynaklar künyeyi bilmiyorsa ya da bağlantı yoksa: "ISBN'le eşleşmedi" ve adı yazma kutusu.
import { splitAuthors } from '@/lib/books/schema';
import { EMPTY_READ, type KunyeRead } from '@/lib/kunye/read';
import { buildMatchIndex, matchRead, type Candidate, type MatchBook, type MatchIndex, type MatchResult } from '@/lib/sayim/photo-match';
import type { IsbnCandidate } from '@/lib/isbn-lookup/sources';
import type { Wish } from '@/lib/wishlist/schema';

/** ISBN kaynağının bir baskı için verdiği, eşleştirmede kullanılan bilgiler. */
export type SahafInfo = Pick<IsbnCandidate, 'title' | 'subtitle' | 'authors' | 'publisher' | 'year'>;

export type NameResult =
  /** Ad (ve yazar) tuttu: aynı eser. `writeIsbn`: kayıtta ISBN yoksa yazılabilecek ISBN. `otherIsbn`: kayıtta başka ISBN var (başka baskı). */
  | { kind: 'adiyla'; ids: string[]; writeIsbn: string | null; otherIsbn: boolean; info: SahafInfo }
  /** Adı benzeyen kayıtlar var ama emin değil: kullanıcı bakar. */
  | { kind: 'benzer'; candidates: Candidate[]; info: SahafInfo }
  /** Ad da tutmadı. Yine de "yok" denmez: "eşleşmedi", adı yazma kutusu açılır. */
  | { kind: 'eslesmedi'; info: SahafInfo };

/** ISBN'i bu olan kitaplar (aynı kitabın nüshaları olabilir). */
export function byIsbn(isbn: string, idx: MatchIndex): string[] {
  return (idx.byIsbn.get(isbn) ?? []).map((p) => p.b.id);
}

/** Kaynak bilgisini künye okumasına çevirir (eşleştirici bunu bekler). */
export function readOf(isbn: string, info: SahafInfo): KunyeRead {
  return {
    ...EMPTY_READ,
    isKunye: true,
    title: info.title || null,
    subtitle: info.subtitle || null,
    authors: info.authors,
    publisher: info.publisher || null,
    year: info.year,
    isbns: [isbn],
    confidence: 'yuksek',
  };
}

const RANK: Record<MatchResult['kind'], number> = { kesin: 3, aday: 2, yok: 1, okunamadi: 0 };

/** Kaynaklardaki baskıların her biriyle (en çok 4) dener; en güçlü sonucu döndürür. */
export function byName(isbn: string, infos: SahafInfo[], idx: MatchIndex): NameResult | null {
  let best: { m: MatchResult; info: SahafInfo } | null = null;
  for (const info of infos.slice(0, 4)) {
    if (!info.title.trim()) continue;
    const m = matchRead(readOf(isbn, info), idx);
    const better =
      !best ||
      RANK[m.kind] > RANK[best.m.kind] ||
      (RANK[m.kind] === RANK[best.m.kind] && (m.candidates[0]?.score ?? 0) > (best.m.candidates[0]?.score ?? 0));
    if (better) best = { m, info };
  }
  if (!best) return null;
  const { m, info } = best;
  if (m.kind === 'kesin') {
    // Aynı eserin nüshaları birlikte gelir (puanı en yüksek olanla aynı)
    const top = m.candidates[0].score;
    const ids = m.candidates.filter((c) => Math.abs(c.score - top) < 1e-6).map((c) => c.id);
    return { kind: 'adiyla', ids, writeIsbn: m.isbn, otherIsbn: m.notes.includes('isbnFarkli'), info };
  }
  if (m.kind === 'aday') return { kind: 'benzer', candidates: m.candidates.slice(0, 3), info };
  return { kind: 'eslesmedi', info };
}

// ---- Sonuç (Sahaf modu ve rafsız ISBN girişi ortak kullanır) ----

export type Verdict = 'yukleniyor' | 'var' | 'adiyla' | 'benzer' | 'eslesmedi' | 'bilinmiyor' | 'baglanti' | 'ulasilamadi' | 'bakiliyor';

/** Kaynak sorgusunun sonuç için gereken kısmı (`LookupState` + çevrimdışı mıydı). */
export type LookView = { done: boolean; status: Record<string, string>; offline: boolean };

/**
 * Okutulan ISBN'in sonucu. Kesin sonuç (ISBN kayıtlı ya da ad tuttu) kaynakların hepsini beklemez;
 * zayıf olan (benzer, eşleşmedi) son yanıtı bekler. Kaynakların hepsi hata verdiyse bağlantı/ulaşılamadı.
 */
export function verdictOf({ catalogReady, exact, name, look }: { catalogReady: boolean; exact: number; name: NameResult | null; look: LookView | null }): Verdict {
  if (!catalogReady) return 'yukleniyor';
  if (exact > 0) return 'var';
  if (name?.kind === 'adiyla') return 'adiyla';
  if (!look?.done) return 'bakiliyor';
  if (name?.kind === 'benzer') return 'benzer';
  if (name?.kind === 'eslesmedi') return 'eslesmedi';
  const unreachable = Object.values(look.status).every((s) => s === 'failed');
  if (unreachable) return look.offline ? 'baglanti' : 'ulasilamadi';
  return 'bilinmiyor';
}

// ---- Aranan kitaplar (Ö2) ----

export function wishAsBook(w: Wish): MatchBook {
  return { id: w.id, title: w.title, author: w.author, authors: w.authors.length ? w.authors : splitAuthors(w.author), publisher: w.publisher, year: w.year, isbn: w.isbn, location: '', shelfPos: null };
}

export const buildWishIndex = (wishes: Wish[]) => buildMatchIndex(wishes.map(wishAsBook));

export type WishHit = { id: string; sure: boolean };

/**
 * Okutulan kitap aranan listende mi? ISBN tutarsa kesin; ad tutarsa kesin, benzerse "olabilir".
 * Liste küçük olduğundan nadirlik ağırlığı az bilgi taşır: "olabilir" yalnız ad benzerliği güçlüyse gösterilir.
 */
export function wishHits(isbn: string, infos: SahafInfo[], idx: MatchIndex): WishHit[] {
  const exact = byIsbn(isbn, idx);
  if (exact.length) return exact.map((id) => ({ id, sure: true }));
  const out = new Map<string, WishHit>();
  for (const info of infos.slice(0, 4)) {
    if (!info.title.trim()) continue;
    const m = matchRead(readOf(isbn, info), idx);
    if (m.kind === 'kesin') for (const c of m.candidates.slice(0, 1)) out.set(c.id, { id: c.id, sure: true });
    else if (m.kind === 'aday') for (const c of m.candidates) if (c.score >= 0.6 && !out.has(c.id)) out.set(c.id, { id: c.id, sure: false });
  }
  return [...out.values()].sort((a, b) => Number(b.sure) - Number(a.sure));
}

/**
 * Aranan kitap zaten kitaplıkta görünüyor mu (alınmış ama listeden düşmemiş olabilir)?
 * ISBN tutarsa ya da ad ve yazar kesin eşleşirse kayıtları döndürür. Benzerlik yetmez: yanlış uyarı vermesin.
 */
export function wishOwned(w: Wish, idx: MatchIndex): string[] {
  if (w.isbn) {
    const ids = byIsbn(w.isbn, idx);
    if (ids.length) return ids;
  }
  const m = matchRead({ ...EMPTY_READ, isKunye: true, title: w.title, authors: w.authors, publisher: w.publisher || null, year: w.year, confidence: 'yuksek' }, idx);
  return m.kind === 'kesin' && m.candidates[0] ? [m.candidates[0].id] : [];
}
