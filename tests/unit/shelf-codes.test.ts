import { describe, expect, it } from 'vitest';
import { MAX_BULK_SHELVES, shelfCodes } from '@/lib/shelves/codes';

describe('shelfCodes', () => {
  it('önekli kodlar sıfırla doldurulur', () => {
    expect(shelfCodes('a', 1, 3)).toEqual(['A-01', 'A-02', 'A-03']);
    expect(shelfCodes('i-', 9, 10)).toEqual(['İ-09', 'İ-10']);
    expect(shelfCodes('B', 99, 100)).toEqual(['B-099', 'B-100']);
  });
  it('öneksiz düz numara', () => {
    expect(shelfCodes('', 1, 3)).toEqual(['1', '2', '3']);
  });
  it('geçersiz aralık boş döner', () => {
    expect(shelfCodes('A', 5, 2)).toEqual([]);
    expect(shelfCodes('A', 1.5, 3)).toEqual([]);
    expect(shelfCodes('A', 1, MAX_BULK_SHELVES + 1)).toEqual([]);
  });
});
