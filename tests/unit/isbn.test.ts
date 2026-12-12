import { describe, expect, it } from 'vitest';
import { checkIsbn, cleanIsbn, formatIsbn, isbn10to13, isbnKey } from '@/lib/isbn';

describe('ISBN', () => {
  it('geçerli ISBN-13 (tireli, boşluklu)', () => {
    expect(checkIsbn('978-975-08-0294-2')).toEqual({ ok: true, isbn: '9789750802942' });
    expect(checkIsbn(' 978 0 306 40615 7 ')).toEqual({ ok: true, isbn: '9780306406157' });
  });
  it('ISBN-10 → 13 (X kontrol hanesi dahil)', () => {
    expect(isbn10to13('0306406152')).toBe('9780306406157');
    expect(checkIsbn('0-306-40615-2')).toEqual({ ok: true, isbn: '9780306406157' });
    expect(checkIsbn('080442957X')).toEqual({ ok: true, isbn: '9780804429573' });
  });
  it('hatalı kontrol hanesi reddedilir', () => {
    expect(checkIsbn('9789750802943')).toMatchObject({ ok: false, reason: 'kontrol' });
    expect(checkIsbn('0306406153')).toMatchObject({ ok: false, reason: 'kontrol' });
  });
  it('uzunluk ve boş', () => {
    expect(checkIsbn('')).toMatchObject({ ok: false, reason: 'bos' });
    expect(checkIsbn('12345')).toMatchObject({ ok: false, reason: 'uzunluk' });
  });
  it('dergi (977) ve ürün barkodu ISBN sayılmaz', () => {
    expect(checkIsbn('9771234567003')).toMatchObject({ ok: false, reason: 'isbn-degil' });
    expect(checkIsbn('8690000000005')).toMatchObject({ ok: false, reason: 'isbn-degil' });
  });
  it('kayıttaki farklı biçimler aynı anahtara iner', () => {
    expect(isbnKey('0-306-40615-2')).toBe(isbnKey('978-0-306-40615-7'));
    expect(isbnKey('abc')).toBe('');
  });
  it('temizleme ve gösterim', () => {
    expect(cleanIsbn('isbn: 975-x')).toBe('975X');
    expect(formatIsbn('978-975-08-0294-2')).toBe('9789750802942');
  });
});
