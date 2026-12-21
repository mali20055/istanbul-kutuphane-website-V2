// /tarih 3B Faz 5 (K-66): şehrin katmanları. Kıyı parçalarının yıla göre su/kara kuralı, yerlerin zamanda
// görünürlüğü, eski harita izleri ve yazım. Gerçek veri dosyalarıyla (public/tarih3d/katman/).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, test } from 'vitest';
import { Heightfield, WORLD_H, WORLD_W, toXZ } from '@/lib/tarih3d/geo';
import {
  BUGUN_YIL,
  ILK_YIL,
  allmapsAdresi,
  duraklar,
  haritaYakin,
  halkalardaMi,
  kiyiDurumu,
  parcaBelirsizMi,
  parcaSuMu,
  sonrakiDurak,
  surAyakta,
  tarihYaz,
  yerBaslangici,
  yerGorunumu,
  yerleriAc,
  type HaritalarDosyasi,
  type Kiyilar,
  type YerlerDosyasi,
} from '@/lib/tarih3d/katmanlar';

const DIR = join(process.cwd(), 'public', 'tarih3d', 'katman');
const oku = <T>(f: string): T => JSON.parse(readFileSync(join(DIR, f), 'utf8')) as T;
const kiyilar = oku<Kiyilar>('kiyilar.json');
const yerDosyasi = oku<YerlerDosyasi>('yerler.json');
const yerler = yerleriAc(yerDosyasi);
const haritalar = oku<HaritalarDosyasi>('haritalar.json').haritalar;
const parca = (id: string) => kiyilar.parcalar.find((p) => p.id === id)!;
const yer = (q: number) => yerler.find((y) => y.q === q)!;

describe('kıyı durumları ve parçalar', () => {
  test('durumlar K0–K5 boşluksuz art arda', () => {
    expect(kiyilar.durumlar.map((d) => d.id)).toEqual(['K0', 'K1', 'K2', 'K3', 'K4', 'K5']);
    for (let i = 1; i < kiyilar.durumlar.length; i++) expect(kiyilar.durumlar[i].yil[0]).toBe(kiyilar.durumlar[i - 1].yil[1]);
    expect(kiyiDurumu(kiyilar.durumlar, 1453).id).toBe('K3');
    expect(kiyiDurumu(kiyilar.durumlar, ILK_YIL).id).toBe('K1');
    expect(kiyiDurumu(kiyilar.durumlar, BUGUN_YIL).id).toBe('K5');
    expect(kiyiDurumu(kiyilar.durumlar, -10_000).id).toBe('K0');
    expect(kiyiDurumu(kiyilar.durumlar, 9999).id).toBe('K5');
  });

  test('limanlar araştırma 03’teki yıllarda kapanır', () => {
    expect(parcaSuMu(parca('theodosius'), 1000)).toBe(true);
    expect(parcaSuMu(parca('theodosius'), 1453)).toBe(false);
    expect(parcaBelirsizMi(parca('theodosius'), 1200)).toBe(true);
    expect(parcaBelirsizMi(parca('theodosius'), 1000)).toBe(false);
    expect(parcaSuMu(parca('prosphorion'), 900)).toBe(true);
    expect(parcaSuMu(parca('prosphorion'), 1453)).toBe(false);
    expect(parcaSuMu(parca('kontoskalion'), 1453)).toBe(true);
    expect(parcaSuMu(parca('kontoskalion'), 1850)).toBe(false);
    // kapanma yılı bilinmeyen Neorion: 1900’e kadar su
    expect(parca('neorion').karaYili).toBeNull();
    expect(parcaSuMu(parca('neorion'), 1453)).toBe(true);
    expect(parcaSuMu(parca('neorion'), 1950)).toBe(false);
  });

  test('dolgular kendi yıllarında kara olur', () => {
    expect(parcaSuMu(parca('kennedy'), 1900)).toBe(true);
    expect(parcaSuMu(parca('kennedy'), 1960)).toBe(false);
    expect(parcaSuMu(parca('yenikapi'), 2000)).toBe(true);
    expect(parcaSuMu(parca('yenikapi'), BUGUN_YIL)).toBe(false);
    // bugün hiçbir parça su değil: bugünkü kara bütündür
    for (const p of kiyilar.parcalar) expect(parcaSuMu(p, BUGUN_YIL), p.id).toBe(false);
  });

  test('Haydarpaşa (Faz 15 ek): garın izi 1908’den sonra karada (arazi ya da dolgu), dolgu 1899’dan önce su', async () => {
    const { data, info } = await sharp(join(process.cwd(), 'public/tarih3d/1453/arazi.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const hf = Heightfield.decode(new Uint8Array(data.buffer, data.byteOffset, data.length), info.width, info.height);
    const h = parca('haydarpasa');
    expect(h.tur).toBe('dolgu');
    expect(parcaSuMu(h, 1898)).toBe(true);
    expect(parcaBelirsizMi(h, 1903)).toBe(true);
    expect(parcaSuMu(h, 1908)).toBe(false);
    // garın izi (yapikit.ts haydarpasa: yerel x −5…75, z −36…37; +z yön 143,4°, +x raylara)
    const [gx, gz] = toXZ(40.99611, 29.01851);
    const b = (143.4 * Math.PI) / 180;
    let suda = 0;
    let dolguda = 0;
    for (let lx = -5; lx <= 75; lx += 5)
      for (let lz = -36; lz <= 37; lz += 5) {
        const x = gx + lx * Math.sin(b - Math.PI / 2) + lz * Math.sin(b);
        const z = gz - lx * Math.cos(b - Math.PI / 2) - lz * Math.cos(b);
        const dolgu = halkalardaMi(x, z, h.halkalar);
        if (dolgu) dolguda++;
        else if (hf.at(x, z) < 0.8) suda++;
      }
    expect(suda).toBe(0);
    expect(dolguda).toBeGreaterThan(0);
  });

  test('1453 sahnesinin arazisiyle aynı parçalar su (arazi_1453.py)', () => {
    const su = kiyilar.parcalar.filter((p) => parcaSuMu(p, 1453)).map((p) => p.id);
    expect(su).toContain('kontoskalion');
    expect(su).toContain('kennedy');
    expect(su).toContain('yenikapi');
    expect(su).not.toContain('theodosius');
    expect(su).not.toContain('prosphorion');
  });

  test('her parçanın kaynağa dayalı notu ve kanıt düzeyi var; halkalar kutunun içinde', () => {
    for (const p of kiyilar.parcalar) {
      expect(p.not.length, p.id).toBeGreaterThan(10);
      expect(['ayakta', 'belgeli', 'güçlü tahmin', 'temsilî', 'bilinmiyor']).toContain(p.kesinlik);
      for (const h of p.halkalar) {
        expect(h.length).toBeGreaterThanOrEqual(3);
        for (const [x, z] of h) {
          expect(Math.abs(x)).toBeLessThanOrEqual(WORLD_W / 2 + 1);
          expect(Math.abs(z)).toBeLessThanOrEqual(WORLD_H / 2 + 1);
        }
      }
    }
  });

  test('bugünkü kara: Ayasofya karada, Marmara’nın ortası denizde', () => {
    const [ax, az] = toXZ(41.0086, 28.9802);
    expect(halkalardaMi(ax, az, kiyilar.bugun)).toBe(true);
    const [mx, mz] = toXZ(40.985, 28.99);
    expect(halkalardaMi(mx, mz, kiyilar.bugun)).toBe(false);
    // Haliç suyu (iç halka değil, kıyılar arası) kara sayılmaz
    const [hx, hz] = toXZ(41.03, 28.955);
    expect(halkalardaMi(hx, hz, kiyilar.bugun)).toBe(false);
  });
});

describe('yerler', () => {
  test('her yer kutunun içinde, türü tanımlı, Wikidata kimliği tek', () => {
    expect(yerler.length).toBeGreaterThan(5000);
    const qs = new Set<number>();
    for (const y of yerler) {
      expect(Math.abs(y.x)).toBeLessThanOrEqual(WORLD_W / 2);
      expect(Math.abs(y.z)).toBeLessThanOrEqual(WORLD_H / 2);
      expect(yerDosyasi.turler[y.tur], y.ad).toBeDefined();
      expect(y.ad.length).toBeGreaterThan(0);
      qs.add(y.q);
    }
    expect(qs.size).toBe(yerler.length);
  });

  test('Ayasofya 360’tan beri ayakta, yapım yılı belli', () => {
    const a = yer(12506);
    expect(a.ad).toBe('Ayasofya');
    expect(yerGorunumu(a, 300)).toBeNull();
    expect(yerGorunumu(a, 1453)).toBe('yilli');
    expect(yerGorunumu(a, BUGUN_YIL)).toBe('yilli');
  });

  test('getirilmiş anıtta yıl şehre geliş yılı, notuyla', () => {
    const d = yer(763854);
    expect(d.yapim).toBe(390);
    expect(d.not).toMatch(/Theodosius/);
    expect(yerGorunumu(d, 380)).toBeNull();
    expect(yerGorunumu(d, 400)).toBe('yilli');
  });

  test('yıkılan yer yıkım yılından sonra çizilmez', () => {
    const k = yerler.find((y) => y.ad === 'İncili Köşk')!;
    expect(yerGorunumu(k, 1500)).toBeNull();
    expect(yerGorunumu(k, 1700)).toBe('yilli');
    expect(yerGorunumu(k, 1900)).toBeNull();
  });

  test('yapım yılı olmayan yer dönemin başından itibaren, boş işaretle', () => {
    const o = yerler.find((y) => y.yapim == null && y.donem === 3)!;
    expect(yerBaslangici(o)).toMatchObject({ yil: 1453, kesin: false });
    expect(yerGorunumu(o, 1400)).toBeNull();
    expect(yerGorunumu(o, 1500)).toBe('donemli');
    const b = yerler.find((y) => y.yapim == null && y.donem === 0)!;
    expect(yerBaslangici(b)).toBeNull();
    expect(yerGorunumu(b, 1500)).toBeNull();
    expect(yerGorunumu(b, 1500, true)).toBe('bilinmiyor');
  });

  test('yıkıldığı bilinen ama yılı olmayan yer bugünün haritasında yok', () => {
    const y = yerler.find((v) => v.yikik && v.yikim == null && yerBaslangici(v))!;
    expect(yerGorunumu(y, BUGUN_YIL - 1)).not.toBeNull();
    expect(yerGorunumu(y, BUGUN_YIL)).toBeNull();
  });
});

describe('eski haritalar', () => {
  test('izler kapalı çokgen, kullanılırlık kuralı tutarlı', () => {
    expect(haritalar.length).toBeGreaterThan(20);
    for (const h of haritalar) {
      expect(h.iz.length, h.id).toBeGreaterThanOrEqual(3);
      expect(h.id).toMatch(/^[0-9a-f]{16}$/);
      if (h.kullanilir) {
        expect(h.n).toBeGreaterThanOrEqual(6);
        expect(h.loo!).toBeLessThanOrEqual(80);
      }
      if (h.n < 6) expect(h.loo).toBeNull();
      expect(h.lisans.length).toBeGreaterThan(0);
    }
    expect(haritalar.filter((h) => h.kullanilir).length).toBeGreaterThanOrEqual(5);
  });

  test('yıla yakın haritalar ve Allmaps adresi', () => {
    const yillar = haritalar.filter((h) => haritaYakin(h, 1918)).map((h) => h.yil!);
    expect(yillar).toContain(1918);
    expect(yillar).toContain(1904);
    expect(yillar.every((y) => y >= 1878 && y <= 1958)).toBe(true);
    expect(haritalar.filter((h) => haritaYakin(h, 1453))).toEqual([]);
    expect(haritaYakin({ yil: null }, 1918)).toBe(false);
    expect(allmapsAdresi('726e97152babfb33')).toBe(
      'https://viewer.allmaps.org/?url=https%3A%2F%2Fannotations.allmaps.org%2Fmaps%2F726e97152babfb33',
    );
  });
});

describe('surlar', () => {
  test('sur katmanları yapım ve yıkım yıllarına göre', () => {
    const cz = JSON.parse(readFileSync(join(process.cwd(), 'public', 'tarih3d', '1453', 'cizgiler.json'), 'utf8')) as Record<string, unknown>;
    for (const id of ['kara_ic', 'kara_dis', 'deniz', 'blakherna', 'galata']) {
      expect(Array.isArray(cz[id]), id).toBe(true);
      expect(surAyakta(id, 1453), id).toBe(true);
    }
    expect(surAyakta('kara_ic', 400)).toBe(false);
    expect(surAyakta('kara_ic', BUGUN_YIL)).toBe(true);
    expect(surAyakta('galata', 1200)).toBe(false);
    expect(surAyakta('galata', 1900)).toBe(false);
    expect(surAyakta('yok', 1453)).toBe(false);
  });
});

describe('yazım ve duraklar', () => {
  test('yıl kesinliğiyle yazılır', () => {
    expect(tarihYaz(1453)).toBe('1453');
    expect(tarihYaz(-679)).toBe('MÖ 679');
    expect(tarihYaz(1450, 1)).toBe('1450’ler');
    expect(tarihYaz(1460, 1)).toBe('1460’lar');
    expect(tarihYaz(1490, 1)).toBe('1490’lar');
    expect(tarihYaz(1500, 1)).toBe('1500’ler');
    expect(tarihYaz(320, 1)).toBe('320’ler');
    expect(tarihYaz(1401, 2)).toBe('15. yüzyıl');
    expect(tarihYaz(301, 2)).toBe('4. yüzyıl');
    expect(tarihYaz(-500, 2)).toBe('MÖ 5. yüzyıl');
    expect(tarihYaz(1001, 3)).toBe('2. binyıl');
  });

  test('duraklar sıralı, uçlar ve 1453 içinde; ileri-geri gezinme', () => {
    const ds = duraklar(kiyilar);
    expect(ds[0]).toBe(ILK_YIL);
    expect(ds[ds.length - 1]).toBe(BUGUN_YIL);
    expect(ds).toContain(1453);
    expect(ds).toContain(1300);
    for (let i = 1; i < ds.length; i++) expect(ds[i]).toBeGreaterThan(ds[i - 1]);
    expect(sonrakiDurak(ds, 1453, 1)).toBeGreaterThan(1453);
    expect(sonrakiDurak(ds, 1453, -1)).toBeLessThan(1453);
    expect(sonrakiDurak(ds, BUGUN_YIL, 1)).toBe(BUGUN_YIL);
    expect(sonrakiDurak(ds, ILK_YIL, -1)).toBe(ILK_YIL);
  });
});
