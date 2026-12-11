// Kâtip vektör araması için ortak, saf yardımcılar (K-21). İstemci, sunucu ve testler kullanır.
// Script'ler (scripts/*.mjs) aynı kuralları scripts/lib/vectors.mjs içinde tekrarlar: biri değişirse
// diğeri de değişmeli (testler ikisinin aynı hash'i ürettiğini doğrular).

export const EMBED_DIM = 768;
export const VECTOR_COLLECTION = 'book_vectors';
/** Vektör araması kaç yakın komşu döndürür (K-21). */
export const NEAREST_LIMIT = 40;

/** Gömülecek metin. `mode` mevcut vektörlerin nasıl üretildiğine göre seçilir (scripts:embed-probe). */
export type EmbedTextMode = 'aciklama' | 'ad+aciklama';

const NO_DESCRIPTION = new Set(['AÇIKLAMA YOK']);

/** Açıklama gerçek mi? ("AÇIKLAMA YOK" ve boş sayılmaz.) */
export function cleanDescription(raw: unknown): string {
  const d = typeof raw === 'string' ? raw.trim() : '';
  return NO_DESCRIPTION.has(d.toLocaleUpperCase('tr-TR')) ? '' : d;
}

export function embedText(title: string, description: string, mode: EmbedTextMode): string {
  const d = cleanDescription(description);
  if (!d) return '';
  return mode === 'ad+aciklama' ? `${title.trim()}\n${d}` : d;
}

/** Vektörün hangi metinden üretildiğini izlemek için kısa SHA-256 (ilk 16 onaltılık hane). */
export async function textHash(text: string): Promise<string> {
  const buf = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)]
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Sıra füzyonu (Reciprocal Rank Fusion): her listedeki sıraya göre 1/(k + sıra) puanı toplanır.
 * Ölçekleri farklı skorları (sözcük puanı, kosinüs mesafesi) birleştirmenin sağlam yolu.
 */
export function rrfMerge(lists: { ids: string[]; weight?: number }[], k = 60): string[] {
  const score = new Map<string, number>();
  for (const { ids, weight = 1 } of lists) {
    ids.forEach((id, i) => score.set(id, (score.get(id) ?? 0) + weight / (k + i + 1)));
  }
  return [...score].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}
