import { describe, expect, it, vi } from 'vitest';
import { CommitError } from '@/lib/backend/types';
import { syncNote, writeErrorMessage } from '@/lib/books/write-feedback';
import { settleWithin } from '@/lib/backend/pending';

describe('yazma geri bildirimi (H2, H24)', () => {
  it('izin reddi: oturum mesajı', () => {
    expect(writeErrorMessage(new CommitError('x', 0, 10, 'permission-denied'))).toMatch(/izni yok/);
  });
  it('yarım kalan toplu iş: kaçının yazıldığını söyler', () => {
    expect(writeErrorMessage(new CommitError('x', 450, 1200))).toBe(
      '1.200 kitaptan 450 tanesi kaydedildi, kalanı kaydedilemedi. Bağlantını kontrol edip aynı işi tekrar yap; kaydedilenler zarar görmez.',
    );
    // çöp kutusu: kitap başına iki işlem
    expect(writeErrorMessage(new CommitError('x', 450, 1000), 2)).toMatch(/^500 kitaptan 225 tanesi/);
  });
  it('hiç yazılmadıysa genel mesaj', () => {
    expect(writeErrorMessage(new CommitError('x', 0, 3))).toMatch(/^Kaydedilemedi/);
    expect(writeErrorMessage(new Error('?'))).toMatch(/^Kaydedilemedi/);
  });
  it('kuyruktaki yazma notu', () => {
    expect(syncNote({ synced: true })).toBe('');
    expect(syncNote({ synced: false })).toMatch(/bağlantı gelince/);
    expect(syncNote(undefined)).toBe('');
  });
});

describe('settleWithin (H3)', () => {
  it('zamanında çözülürse true, süre dolarsa false, ret aynen fırlar', async () => {
    vi.useFakeTimers();
    try {
      const fast = settleWithin(Promise.resolve(), 100);
      await expect(fast).resolves.toBe(true);
      const slow = settleWithin(new Promise(() => {}), 100);
      vi.advanceTimersByTime(101);
      await expect(slow).resolves.toBe(false);
      await expect(settleWithin(Promise.reject(new Error('red')), 100)).rejects.toThrow('red');
    } finally {
      vi.useRealTimers();
    }
  });
});
