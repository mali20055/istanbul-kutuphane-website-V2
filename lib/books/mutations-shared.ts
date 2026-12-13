// Form ve yazma katmanının ortak küçük yardımcıları (istemci/sunucu fark etmez).
import { checkIsbn } from '@/lib/isbn';

/** Geçerli ISBN → 13 haneli tiresiz; boş → ''; geçersiz → kırpılmış ham değer (eski kayıtlar bozulmasın). */
export function normalizeIsbn(raw: string | null | undefined): string {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  const c = checkIsbn(s);
  return c.ok ? c.isbn : s;
}
