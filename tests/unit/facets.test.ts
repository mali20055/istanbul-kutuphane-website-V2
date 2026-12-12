import { describe, expect, it } from 'vitest';
import { toBook } from '@/lib/books/schema';
import { ERAS, EMPTY_FILTERS, applyFilters, computeFacets } from '@/lib/search/facets';

const mk = (id: string, year: number, categories: string[]) => toBook(id, { title: `K${id}`, author: 'A', publisher: 'P', year, categories }).book;
const list = [mk('1', 1890, ['Bizans Dönemi', 'Mimari']), mk('2', 1995, ['Bizans Dönemi']), mk('3', 2012, ['Mimari']), mk('4', 0, ['Mimari'])];
const ctx = { shelfIds: new Set<string>(), now: Date.UTC(2026, 11, 12) };

describe('süzgeç: konu ve dönem', () => {
  it('konular daraltır: seçilenlerin hepsini taşıyan kitap kalır', () => {
    const f = { ...EMPTY_FILTERS, topics: ['Bizans Dönemi', 'Mimari'] };
    expect(applyFilters(list, f, ctx).map((b) => b.id)).toEqual(['1']);
  });
  it('konu sayıları mevcut sonuçtan: "bunu da seçersen kaç kalır"', () => {
    const facets = computeFacets(list, { ...EMPTY_FILTERS, topics: ['Bizans Dönemi'] }, ctx, (id) => id);
    expect(facets.topics.find((o) => o.key === 'Mimari')?.count).toBe(1);
    expect(facets.topics.find((o) => o.key === 'Bizans Dönemi')?.count).toBe(2);
  });
  it('dönem sayıları; yılı 0 olan kayıt hiçbir döneme girmez', () => {
    const facets = computeFacets(list, EMPTY_FILTERS, ctx, (id) => id);
    const at = (k: string) => facets.eras[ERAS.findIndex((e) => e.key === k)];
    expect([at('eski'), at('1990'), at('2010'), at('2020')]).toEqual([1, 1, 1, 0]);
    expect(facets.eras.reduce((a, b) => a + b, 0)).toBe(3);
  });
});
