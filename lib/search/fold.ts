// Türkçe ve tarihi yazıma toleranslı katlama (SEARCH.md §4.1). 1:1 karakter eşlemesi korunur.
const MAP: Record<string, string> = {
  İ: 'i', I: 'i', ı: 'i', Ğ: 'g', ğ: 'g', Ş: 's', ş: 's', Ç: 'c', ç: 'c', Ö: 'o', ö: 'o', Ü: 'u', ü: 'u',
  Â: 'a', â: 'a', Î: 'i', î: 'i', Û: 'u', û: 'u',
};

/** Tek karakteri katlar (sonuç boş veya birden fazla karakter olabilir: konum haritası için). */
export function foldChar(ch: string): string {
  const m = MAP[ch];
  if (m) return m;
  return ch.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function fold(s: string | null | undefined): string {
  let out = '';
  for (const ch of String(s ?? '')) out += foldChar(ch);
  return out;
}
