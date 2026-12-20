// /tarih 3B Faz 4 (K-64): oran levhaları. Her levhanın görseli, künyesi ve dosyaları var; levhanın yılı yapının bir
// hâline düşer (vitrin o hâle gider); yön ve eğim kameranın kabul ettiği aralıkta.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { IMAGES } from '@/lib/tarih/images';
import { halAt, yapiAl } from '@/lib/tarih3d/haller';
import { LEVHALAR, commonsSayfasi, levhalar } from '@/lib/tarih3d/levhalar';

const PUB = join(process.cwd(), 'public', 'tarih', 'img');

describe('oran levhaları', () => {
  test('her levha bir yapıya ve o yapının bir hâline bağlı', () => {
    expect(LEVHALAR.length).toBeGreaterThanOrEqual(4);
    for (const l of LEVHALAR) {
      const y = yapiAl(l.yapi);
      expect(y, l.yapi).not.toBeNull();
      expect(halAt(y!, l.yil), `${l.yapi}@${l.yil}`).toBeGreaterThanOrEqual(0);
      expect(l.bakis).toBeGreaterThanOrEqual(0);
      expect(l.bakis).toBeLessThan(360);
      // OrbitControls en çok 0,47π kutup açısına izin verir: yerden ~5,4° yukarı
      expect(l.egim).toBeGreaterThanOrEqual(6);
      expect(l.egim).toBeLessThanOrEqual(60);
      expect(l.not.length).toBeGreaterThan(20);
    }
  });

  test('görselin künyesi, lisansı ve dosyaları var', () => {
    for (const l of LEVHALAR) {
      const m = IMAGES[l.img];
      expect(m, l.img).toBeDefined();
      expect(m.by.length).toBeGreaterThan(0);
      expect(m.lic.length).toBeGreaterThan(0);
      for (const f of [...m.sizes.map((x) => `${l.img}-${x}.avif`), `${l.img}-960.webp`]) expect(existsSync(join(PUB, f)), f).toBe(true);
    }
  });

  test('yapıya göre süzme ve Commons bağlantısı', () => {
    expect(levhalar('galatakoprusu').map((l) => l.yil)).toEqual([1885, 2014]);
    expect(levhalar('yok')).toEqual([]);
    expect(commonsSayfasi('A b (c).jpg')).toBe('https://commons.wikimedia.org/wiki/File:A_b_(c).jpg');
  });
});
