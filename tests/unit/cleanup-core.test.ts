// Faz 3 temizlik çekirdeği (scripts/lib/cleanup-core.mjs): canlıya yazacak script'lerin kararları.
import { describe, expect, it } from 'vitest';
import * as core from '../../scripts/lib/cleanup-core.mjs';

const BUCKET = 'istanbulkutuphane.firebasestorage.app';

describe('cleanBookPatch (M1–M3)', () => {
  it('temiz kitapta hiçbir şey değişmez', () => {
    const r = core.cleanBookPatch('123', { id: '123', title: 'GALATA', author: 'X', publisher: 'Y', size: '', pages: 200, description: 'Güzel', bilinmeyen: 1 });
    expect(r.patch).toEqual({});
    expect(r.changes).toEqual([]);
  });
  it('M1: fazla boşluk temizlenir, büyük harfe dokunulmaz', () => {
    const r = core.cleanBookPatch('1', { id: '1', title: '  BOĞAZİÇİ   YALILARI ', author: 'İlber  Ortaylı' });
    expect(r.patch).toEqual({ title: 'BOĞAZİÇİ YALILARI', author: 'İlber Ortaylı' });
    expect(r.changes[0]).toMatchObject({ rule: 'M1', field: 'title', before: '  BOĞAZİÇİ   YALILARI ' });
  });
  it('M2: eksik id belge kimliği olur; farklı id yalnız not', () => {
    expect(core.cleanBookPatch('abc', { title: 'A' }).patch).toEqual({ id: 'abc' });
    const r = core.cleanBookPatch('abc', { id: 'xyz', title: 'A' });
    expect(r.patch).toEqual({});
    expect(r.notes[0]).toMatch(/farklı/);
  });
  it('M3: metin sayfa sayıya, anlamsız sayfa null', () => {
    expect(core.cleanBookPatch('1', { id: '1', pages: ' 1.250 ' }).patch).toEqual({ pages: 1250 });
    expect(core.cleanBookPatch('1', { id: '1', pages: 'bilinmiyor' }).patch).toEqual({ pages: null });
    expect(core.cleanBookPatch('1', { id: '1', pages: 300 }).patch).toEqual({});
  });
  it('M3: "AÇIKLAMA YOK" boşalır, gerçek açıklamaya dokunulmaz', () => {
    expect(core.cleanBookPatch('1', { id: '1', description: ' açıklama yok ' }).patch).toEqual({ description: '' });
    expect(core.cleanBookPatch('1', { id: '1', description: '  Bu kitap  yalıları anlatır. ' }).patch).toEqual({});
  });
  it('serbest metinli raf alanı değiştirilmez, raporlanır', () => {
    const r = core.cleanBookPatch('1', { id: '1', location: '2 ADET VAR' });
    expect(r.patch).toEqual({});
    expect(r.notes[0]).toMatch(/location/);
  });
});

describe('yearIssue ve parseYearSets (M4)', () => {
  it('sınıflar', () => {
    expect(core.yearIssue(2055, 2026)).toBe('gelecek');
    expect(core.yearIssue(0, 2026)).toBe('sıfır');
    expect(core.yearIssue(null, 2026)).toBe('yok');
    expect(core.yearIssue('1990', 2026)).toBe('sayı-değil');
    expect(core.yearIssue(1990, 2026)).toBeNull();
  });
  it('--set argümanları; hatalı olanlar reddedilir', () => {
    const { sets, errors } = core.parseYearSets(['--apply', '--set=A1:1955', '--set=B2:bos', '--set=C3:2099', '--set=bozuk'], 2026);
    expect([...sets]).toEqual([['A1', 1955], ['B2', null]]);
    expect(errors).toHaveLength(2);
  });
});

describe('kapak yolları ve küçük kapak kararı (M5)', () => {
  it('üç URL biçiminden nesne yolu', () => {
    expect(core.coverObjectPath(`https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o/kapak_gorselleri%2F12.jpg?alt=media&token=t`, BUCKET)).toBe('kapak_gorselleri/12.jpg');
    expect(core.coverObjectPath(`https://storage.googleapis.com/${BUCKET}/kapak_gorselleri/12.jpg`, BUCKET)).toBe('kapak_gorselleri/12.jpg');
    expect(core.coverObjectPath('https://ornek.com/a.jpg', BUCKET)).toBeNull();
    expect(core.coverObjectPath('', BUCKET)).toBeNull();
  });
  it('karar', () => {
    expect(core.thumbDecision({}, null, undefined, undefined)).toBe('url-tanınmadı');
    expect(core.thumbDecision({}, 'p', undefined, undefined)).toBe('kapak-yok');
    expect(core.thumbDecision({}, 'p', { generation: '1' }, undefined)).toBe('üret');
    expect(core.thumbDecision({ thumbUrl: 'u' }, 'p', { generation: '2' }, { sourceGeneration: '1' })).toBe('yenile');
    expect(core.thumbDecision({ thumbUrl: 'u' }, 'p', { generation: '2' }, { sourceGeneration: '2' })).toBe('güncel');
    expect(core.thumbDecision({ thumbUrl: 'u' }, 'p', { generation: '2' }, { sourceGeneration: '2' }, { force: true })).toBe('üret');
  });
  it('indirme URL biçimi', () => {
    expect(core.downloadUrl(BUCKET, 'kapak_kucuk/1.webp', 'tok')).toBe(`https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o/kapak_kucuk%2F1.webp?alt=media&token=tok`);
  });
  it('baskın renk koyulaştırılır', () => {
    expect(core.dominantColorFromRgb(new Uint8Array([200, 100, 50, 200, 100, 50]))).toBe(`#${[200, 100, 50].map((v) => Math.round(v * 0.62).toString(16).padStart(2, '0')).join('')}`);
    expect(core.dominantColorFromRgb(new Uint8Array([]))).toBe('#3a2a1c');
  });
});

describe('toCsv (M6)', () => {
  it('BOM, noktalı virgül, CRLF, tırnak kaçışı', () => {
    const csv = core.toCsv(['id', 'ad'], [['1', 'A; "B"'], ['2', null]]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.slice(1)).toBe('id;ad\r\n1;"A; ""B"""\r\n2;\r\n');
  });
});
