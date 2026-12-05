// Duman testi: Vitest, '@/' takma adı ve JSON içe aktarma çalışıyor mu?
import { describe, expect, it } from 'vitest';
import { cn } from '@/lib/utils';
import golden from '@/docs/reference/search-golden-queries.json';

describe('altyapı duman testi', () => {
  it('cn() Tailwind sınıflarını birleştirir, çakışanı sonuncuyla ezer', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });

  it('altın arama sorguları dosyası beklenen biçimde', () => {
    expect(golden.sorgular.length).toBe(22);
    for (const q of golden.sorgular) {
      expect(typeof q.query).toBe('string');
      expect(q.beklenenEnAz).toBeGreaterThan(0);
      expect(Array.isArray(q.mutlakaIcermeli)).toBe(true);
    }
  });

  it('Türkçe sıralama Intl.Collator("tr") ile doğru', () => {
    const collator = new Intl.Collator('tr', { sensitivity: 'base', numeric: true });
    const sorted = ['Ölüm', 'Çarşı', 'İstanbulum 38', 'Istranca', 'İstanbulum 9', 'Cami'].sort(collator.compare);
    expect(sorted).toEqual(['Cami', 'Çarşı', 'Istranca', 'İstanbulum 9', 'İstanbulum 38', 'Ölüm']);
  });
});
