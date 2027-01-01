import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CANLI, CANLI_ETIKET, CIKIS, canliKutusu, canliSuresi, type CanliId } from '@/lib/tarih/canlandirma';
import { buildItems } from '@/lib/tarih/timeline';

const perdeler = buildItems().flatMap((it) => (it.kind === 'beat' && it.beat.canli ? [it.beat] : []));

describe('canlandırma videoları (K-89)', () => {
  it('her videonun bir perdesi, her perdenin dosyaları var', () => {
    expect(perdeler.map((b) => b.canli).sort()).toEqual(Object.keys(CANLI).sort());
    for (const id of Object.keys(CANLI) as CanliId[]) {
      for (const ek of ['-1080.webm', '-1080.mp4', '.mp3', ...('genis' in CANLI[id] ? ['-1440.webm', '-1440.mp4'] : [])]) {
        const f = `public/tarih/video/canli-${id}${ek}`;
        expect(existsSync(f), f).toBe(true);
        expect(statSync(f).size, f).toBeLessThan(15_000_000);
      }
      expect(existsSync(`scripts/tarih/canlandirma/${id}.txt`), id).toBe(true);
    }
  });
  it('temsilî olduğu ekranda ve künyede yazar', () => {
    expect(CANLI_ETIKET).toMatch(/Temsilî.*yapay zekâ/);
    expect(readFileSync('components/tarih/Sections.tsx', 'utf8')).toContain('Canlandırma videoları');
  });
  it('çıkış payı videodan kısa; haritadan açılan video kadraja uçuşu da sayar', () => {
    for (const id of Object.keys(CANLI) as CanliId[]) expect(CANLI[id].ms).toBeGreaterThan(CIKIS * 3);
    expect(canliSuresi('fatih')).toBeGreaterThan(CANLI.fatih.ms);
  });
  it('yatay ekranı kaplar, dik ekranda enine dolar ve ekrandan taşmaz', () => {
    expect(canliKutusu(1440, 900)).toEqual({ x: 0, y: 0, w: 1440, h: 900 });
    const k = canliKutusu(390, 844);
    expect([k.x, k.w, k.h]).toEqual([0, 390, 312]);
    expect(k.y).toBeGreaterThan(60);
    expect(k.y + k.h).toBeLessThan(844 - 160);
  });
});
