// Türkçe ve tarihi yazıma toleranslı katlama (SEARCH.md §4.1). 1:1 karakter eşlemesi korunur.
const MAP: Record<string, string> = {
  İ: 'i', I: 'i', ı: 'i', Ğ: 'g', ğ: 'g', Ş: 's', ş: 's', Ç: 'c', ç: 'c', Ö: 'o', ö: 'o', Ü: 'u', ü: 'u',
  Â: 'a', â: 'a', Î: 'i', î: 'i', Û: 'u', û: 'u',
};

// Harf → katlanmış biçim önbelleği. Dizin kurulurken en pahalı iş buydu (her harfte NFD + Unicode düzenli
// ifadesi; telefonda ~565 ms, H19). Katalogdaki farklı harf sayısı birkaç yüzü geçmez.
const CACHE = new Map<string, string>(Object.entries(MAP));
const ASCII = /^[\x20-\x7e]$/;

/** Tek karakteri katlar (sonuç boş veya birden fazla karakter olabilir: konum haritası için). */
export function foldChar(ch: string): string {
  const hit = CACHE.get(ch);
  if (hit !== undefined) return hit;
  const out = ASCII.test(ch) ? ch.toLowerCase() : ch.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  if (CACHE.size < 4096) CACHE.set(ch, out);
  return out;
}

export function fold(s: string | null | undefined): string {
  let out = '';
  for (const ch of String(s ?? '')) out += foldChar(ch);
  return out;
}
