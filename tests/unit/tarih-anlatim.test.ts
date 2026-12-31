import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import dizin from '@/lib/tarih/anlatim.json';
import { BAS_ES, SON_ES, filmDakikasi, klipOf, perdeSuresi } from '@/lib/tarih/anlatim';
import { kunyeAnlatimi, metinOzeti, perdeAnlatimi } from '@/lib/tarih/anlatim-metin';
import { buildItems, dwell } from '@/lib/tarih/timeline';
import { okunus, sayi, sira } from '../../scripts/tarih/anlatim/okunus.mjs';

const items = buildItems();
const SES = join(process.cwd(), 'public/tarih/ses/anlatim');

describe('okunuş: yazılı metin kulağa göre', () => {
  it('sayılar ve sıra sayıları', () => {
    expect(sayi(1453)).toBe('bin dört yüz elli üç');
    expect(sayi(827750)).toBe('sekiz yüz yirmi yedi bin yedi yüz elli');
    expect(sayi(2016)).toBe('iki bin on altı');
    expect(sayi(100)).toBe('yüz');
    expect(sayi(1000)).toBe('bin');
    expect(sira(16)).toBe('on altıncı');
    expect(sira(4)).toBe('dördüncü');
  });

  it.each([
    ['Kuşatma 6 Nisan 1453’te başladı.', 'Kuşatma altı Nisan bin dört yüz elli üçte başladı.'],
    ['1204’ün ağırlığı', 'Bin iki yüz dördün ağırlığı'],
    ['1330’larda II. Mehmed ve XI. Konstantinos', 'Bin üç yüz otuzlarda İkinci Mehmed ve On birinci Konstantinos'],
    ['MÖ 5. ve 4. yüzyıllarda', 'Milattan önce beşinci ve dördüncü yüzyıllarda'],
    ['nüfus 1453. Sonra', 'nüfus bin dört yüz elli üç. Sonra'],
    ['yaklaşık 2,8 kilometre', 'yaklaşık iki virgül sekiz kilometre'],
    ['16.324 hane', 'On altı bin üç yüz yirmi dört hane'],
    ['Şehir *Nova Roma* oldu.', 'Şehir Nova Roma oldu.'],
  ])('%s', (a, b) => {
    const ilk = (s: string) => s[0]!.toLocaleLowerCase('tr-TR') + s.slice(1);
    expect(ilk(okunus(a))).toBe(ilk(b));
  });

  it('belgeselin hiçbir metninde rakam, kısaltma ya da işaret kalmaz', () => {
    for (const it of items) {
      const m = okunus(it.kind === 'title' ? kunyeAnlatimi(it.chapter, it.ci) : perdeAnlatimi(it.beat));
      expect(m, it.id).not.toMatch(/[0-9*()[\]–]|(?<!\p{L})(MÖ|MS|[IVX]{1,4}\.)(?!\p{L})/u);
    }
  });
});

describe('anlatım dizini', () => {
  const klipler = Object.entries(dizin.klipler as Record<string, { f: string; ms: number; m: string }>);

  it('her klibin dosyası var, boş değil; artık dosya yok', () => {
    for (const [id, k] of klipler) {
      const f = join(SES, `${id}.${k.f}.mp3`);
      expect(existsSync(f), id).toBe(true);
      // 96 kb/sn: süreyle dosya boyu tutmalı
      expect(statSync(f).size / 12, id).toBeGreaterThan(k.ms * 0.9);
    }
    expect(readdirSync(SES).length).toBe(klipler.length);
  });

  it('klip yalnız ekrandaki metne aitse kullanılır', () => {
    const it0 = items.find((i) => i.kind === 'beat' && klipOf(i))!;
    if (it0.kind !== 'beat') throw new Error();
    expect(klipOf(it0)!.url).toContain(it0.id);
    expect(klipOf({ ...it0, beat: { ...it0.beat, text: `${it0.beat.text} Yeni cümle.` } })).toBeNull();
    expect(metinOzeti('a')).not.toBe(metinOzeti('b'));
  });

  it('sesli perde sözden de sessiz okumadan da kısa kalmaz', () => {
    for (const it of items) {
      const k = klipOf(it);
      const ms = perdeSuresi(it, true);
      expect(ms).toBeGreaterThanOrEqual(dwell(it));
      if (k) expect(ms).toBeGreaterThanOrEqual(BAS_ES + k.ms + SON_ES);
      expect(perdeSuresi(it, false)).toBe(dwell(it));
    }
    expect(filmDakikasi(items, true)).toBeGreaterThan(filmDakikasi(items, false));
    expect(filmDakikasi(items, true)).toBeLessThan(60);
  });
});
