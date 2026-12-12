// ISBN yardımcıları (raf sayımı). Kayıtta biçim: 13 hane, tiresiz (ISBN-10 girilirse 13'e çevrilir).
// Kitap arkasındaki EAN-13 barkodu 978/979 ile başlıyorsa ISBN'dir; 977 dergi (ISSN), diğerleri ürün kodudur.

/** Rakam ve (ISBN-10 sonundaki) X dışındaki her şeyi atar. */
export function cleanIsbn(raw: string): string {
  return raw.toUpperCase().replace(/[^0-9X]/g, '');
}

function valid13(d: string): boolean {
  if (!/^\d{13}$/.test(d)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(d[i]) * (i % 2 ? 3 : 1);
  return (10 - (sum % 10)) % 10 === Number(d[12]);
}

function valid10(d: string): boolean {
  if (!/^\d{9}[\dX]$/.test(d)) return false;
  let sum = 0;
  for (let i = 0; i < 10; i++) sum += (d[i] === 'X' ? 10 : Number(d[i])) * (10 - i);
  return sum % 11 === 0;
}

/** ISBN-10 → ISBN-13 (978 önekiyle, kontrol hanesi yeniden hesaplanır). */
export function isbn10to13(d10: string): string {
  const body = `978${d10.slice(0, 9)}`;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(body[i]) * (i % 2 ? 3 : 1);
  return `${body}${(10 - (sum % 10)) % 10}`;
}

export type IsbnCheck =
  | { ok: true; isbn: string }
  | { ok: false; reason: 'bos' | 'uzunluk' | 'kontrol' | 'isbn-degil'; digits: string };

/**
 * Okutulan ya da yazılan değeri denetler. Başarılıysa 13 haneli kanonik ISBN döner.
 * 978/979 dışında başlayan geçerli EAN-13 "isbn-degil" sayılır (dergi, ürün barkodu).
 */
export function checkIsbn(raw: string): IsbnCheck {
  const d = cleanIsbn(raw);
  if (!d) return { ok: false, reason: 'bos', digits: d };
  if (d.length === 10) return valid10(d) ? { ok: true, isbn: isbn10to13(d) } : { ok: false, reason: 'kontrol', digits: d };
  if (d.length !== 13) return { ok: false, reason: 'uzunluk', digits: d };
  if (!valid13(d)) return { ok: false, reason: 'kontrol', digits: d };
  if (!/^97[89]/.test(d)) return { ok: false, reason: 'isbn-degil', digits: d };
  return { ok: true, isbn: d };
}

/** Kayıttaki (her biçimde olabilir) ISBN'i karşılaştırma anahtarına çevirir; geçersizse ham rakamlar. */
export function isbnKey(raw: string): string {
  const c = checkIsbn(raw);
  return c.ok ? c.isbn : c.digits;
}

/** Ekranda gösterim: tiresiz rakamlar (doğru tireleme yayıncı aralık tablosu ister; yanlış tire yanıltır). */
export function formatIsbn(raw: string): string {
  const d = cleanIsbn(raw);
  return d.length === 13 || d.length === 10 ? d : raw;
}

export const ISBN_REASON: Record<Exclude<IsbnCheck, { ok: true }>['reason'], string> = {
  bos: 'ISBN boş.',
  uzunluk: 'ISBN 10 ya da 13 haneli olmalı.',
  kontrol: 'Son hane tutmuyor; bir rakam yanlış okunmuş ya da yazılmış.',
  'isbn-degil': 'Bu bir ISBN değil (dergi ya da ürün barkodu olabilir).',
};
