// Gök ve ışık (Faz 10, K-71): tutulma gölgesi, ışık ayarı, gün içi anlar, belgeseldeki hesap kartlarının hesap
// kaydıyla birebir aynı olması.
import { describe, expect, it } from 'vitest';
import { GOK_KAYITLARI } from '@/lib/tarih3d/gokKayit';
import { diskOrtusu, gokAni, gokYonu, gunesGecisi, saatYaz } from '@/lib/tarih3d/gok';
import { GOK_KIPLERI, gokAn, gokAyari, kayitAyari, kipSaati } from '@/lib/tarih3d/gokIsik';
import { offsetFor } from '@/lib/tarih3d/kamera';
import { BELGESEL_RECETE } from '@/lib/tarih3d/belgesel';
import { CHAPTERS } from '@/lib/tarih/film';

const yakin = (a: number, b: number, e: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(e);

describe('Ay tutulması (yerin gölgesi)', () => {
  it('disk örtüsü: uç durumlar ve simetri', () => {
    expect(diskOrtusu(1, 2.6, 5)).toBe(0);
    expect(diskOrtusu(1, 2.6, 1)).toBe(1);
    yakin(diskOrtusu(1, 1, 0.000001), 1, 1e-4);
    const yari = diskOrtusu(1, 1000, 1000); // çok büyük daire, kenarı diskin ortasından geçer
    yakin(yari, 0.5, 0.01);
    // d büyüdükçe azalır
    let onceki = 1;
    for (let d = 1.6; d <= 3.6; d += 0.2) {
      const k = diskOrtusu(1, 2.6, d);
      expect(k).toBeLessThanOrEqual(onceki + 1e-12);
      onceki = k;
    }
  });

  it('22 Mayıs 1453: en büyük anda örtülme kayıttakiyle (%77) aynı, sahne anında kayıtla aynı', () => {
    const k = GOK_KAYITLARI['tutulma-1453'];
    const tepe = k.olaylar.find((o) => o.ad.includes('en büyük'))!;
    const jdTepe = k.jd + (tepe.saat - k.saat) / 24;
    yakin(gokAni(jdTepe).golge.ortulme, 0.77, 0.03);
    yakin(gokAni(k.jd).golge.ortulme, k.tutulma, 0.05);
    // tutulmadan bir gün önce ve sonra gölge yok
    expect(gokAni(k.jd - 1).golge.ortulme).toBe(0);
    expect(gokAni(k.jd + 1).golge.ortulme).toBe(0);
  });
});

describe('gök yönü', () => {
  it('kameranın yön kuralıyla aynı: kuzey −z, doğu +x, tepe +y', () => {
    for (const [alt, az] of [
      [10, 0],
      [30, 90],
      [5, 245],
      [-12, 160],
    ]) {
      const a = gokYonu(alt, az);
      const b = offsetFor(az, alt, 1);
      for (let i = 0; i < 3; i++) yakin(a[i], b[i], 1e-12);
    }
    const t = gokYonu(90, 0);
    yakin(t[1], 1, 1e-12);
  });
});

describe('ışık ayarı', () => {
  const an = (gAlt: number, ayAlt: number, aydinlik = 0.5) =>
    gokAyari({ jd: 0, gunes: { alt: gAlt, az: 180 }, ay: { alt: ayAlt, az: 90, aydinlik, buyuyor: true, km: 384000, geoAlt: ayAlt + 0.9 }, golge: { ayrilik: 40, umbra: 0.7, yari: 1.25, ayR: 0.26, ortulme: 0 } });

  it('öğle: güneş ışığı, pencere sönük, yıldız yok, maket odasına yakın güç', () => {
    const a = an(60, -20);
    expect(a.isik.kaynak).toBe('gunes');
    expect(a.gece).toBe(0);
    expect(a.yildiz).toBe(0);
    expect(a.hemi.guc).toBeGreaterThan(1.3);
    expect(a.isik.guc).toBeGreaterThan(2.5);
  });

  it('gece: Ay ufkun üstündeyse ışık Ay’dan, değilse yönlü ışık yok; pencereler yanık, yıldızlar var', () => {
    const ayli = an(-25, 30, 0.9);
    expect(ayli.isik.kaynak).toBe('ay');
    expect(ayli.isik.guc).toBeGreaterThan(0.2);
    expect(ayli.gece).toBe(1);
    const aysiz = an(-25, -10);
    expect(aysiz.isik.kaynak).toBe('yok');
    expect(aysiz.isik.guc).toBe(0);
    expect(aysiz.yildiz).toBeGreaterThan(0.9);
    // dolunay yıldızları biraz söndürür
    expect(ayli.yildiz).toBeLessThan(aysiz.yildiz);
  });

  it('ışığın yönü en az 5° yüksek (gölgeler ufka yatmasın); kubbedeki Güneş gerçek yerinde', () => {
    for (const h of [-2, 0, 1, 3, 4.9]) {
      const a = an(h, -20);
      expect(a.isik.yon[1]).toBeGreaterThanOrEqual(Math.sin((5 * Math.PI) / 180) - 1e-9);
      yakin(a.gunes.yon[1], Math.sin((h * Math.PI) / 180), 1e-9);
    }
  });

  it('güneş alçaldıkça her şey sürekli değişir (sıçrama yok)', () => {
    let o = an(40, -20);
    for (let h = 39.5; h >= -30; h -= 0.5) {
      const a = an(h, -20);
      expect(Math.abs(a.hemi.guc - o.hemi.guc)).toBeLessThan(0.08);
      expect(Math.abs(a.gece - o.gece)).toBeLessThan(0.1);
      o = a;
    }
  });

  it('tutulma kaydında Ay gölgenin içinde ve kenarında: tam gölge diskin bir kısmını örter', () => {
    const a = kayitAyari('tutulma-1453')!;
    const d = Math.hypot(...a.ay.golge);
    expect(a.ay.ortulme).toBeGreaterThan(0.5);
    expect(d).toBeGreaterThan(a.ay.umbra - 1);
    expect(d).toBeLessThan(a.ay.umbra + 1);
    expect(a.ay.parlak).toBeGreaterThan(0.3);
    // Güneş az önce battı: ışık hâlâ Güneş'ten, alacakaranlık
    expect(a.gunes.disk).toBeLessThan(0.2);
    expect(kayitAyari('yok')).toBeNull();
  });
});

describe('gün içi anlar (Gez ve zaman sayfası)', () => {
  it('kipler: maket + dört an', () => {
    expect(GOK_KIPLERI.map((k) => k.id)).toEqual(['maket', 'safak', 'ogle', 'aksam', 'gece']);
  });

  it('şafak doğuştan önce, akşam batıştan önce, gece batıştan sonra; Güneş buna uygun', () => {
    for (const yil of [-500, 537, 1453, 1880, 2020]) {
      const dog = gunesGecisi(yil, 6, 1, true)!;
      const bat = gunesGecisi(yil, 6, 1, false)!;
      expect(kipSaati(yil, 'safak')).toBeLessThan(dog);
      expect(kipSaati(yil, 'aksam')).toBeLessThan(bat);
      expect(kipSaati(yil, 'gece')).toBeGreaterThan(bat + 2);
      expect(gokAn(yil, 'safak').ani.gunes.alt).toBeLessThan(0);
      expect(gokAn(yil, 'safak').ani.gunes.alt).toBeGreaterThan(-9);
      expect(gokAn(yil, 'aksam').ani.gunes.alt).toBeGreaterThan(0);
      expect(gokAn(yil, 'ogle').ani.gunes.alt).toBeGreaterThan(65);
      expect(gokAn(yil, 'gece').ani.gunes.alt).toBeLessThan(-15);
    }
  });

  it('yazı: tarih, takvim ve saat; MÖ yılı', () => {
    const a = gokAn(1453, 'safak');
    expect(a.kisa).toMatch(/^1 Haziran 1453 · \d\d\.\d\d · Ay/);
    expect(a.satirlar[0]).toContain('Jülyen takvimi');
    expect(gokAn(1880, 'ogle').satirlar[0]).toContain('Gregoryen takvimi');
    expect(gokAn(-660, 'ogle').kisa).toMatch(/^1 Haziran MÖ 660/);
  });
});

describe('belgeselde gök (XI)', () => {
  const xi = CHAPTERS.find((c) => c.id === 'fetih')!;
  const beat = (id: string) => xi.beats.find((b) => b.id === id)!;

  it('reçetelerdeki gök kayıtları var', () => {
    for (const [id, r] of Object.entries(BELGESEL_RECETE)) if (r.gok) expect(GOK_KAYITLARI[r.gok], id).toBeDefined();
    expect(BELGESEL_RECETE.tutulma.gok).toBe('tutulma-1453');
    expect(BELGESEL_RECETE['son-saldiri'].gok).toBe('safak-1453');
  });

  it('tutulma kartındaki saatler ve oran hesap kaydıyla aynı', () => {
    const k = GOK_KAYITLARI['tutulma-1453'];
    const t = beat('tutulma').card!.t;
    for (const o of k.olaylar) expect(t, o.ad).toContain(saatYaz(o.saat));
    const tepe = k.olaylar.find((o) => o.ad.includes('en büyük'))!;
    expect(tepe.ek).toBeDefined();
    expect(t).toContain(tepe.ek!.match(/%\d+/)![0]);
    expect(t).toContain(tepe.ek!.match(/\d+,\d°/)![0]);
    expect(beat('tutulma').tag).toBe('hesap');
  });

  it('son saldırı kartı: Güneş doğuşu ve Ay kayıtla aynı', () => {
    const k = GOK_KAYITLARI['safak-1453'];
    const t = beat('son-saldiri').card!.t;
    expect(t).toContain(saatYaz(k.olaylar.find((o) => o.ad.includes('doğuşu'))!.saat));
    expect(t).toContain(`%${Math.round(k.ay.aydinlik * 100)}`);
    expect(t).toContain(`${Math.round(k.ay.alt)}°`);
    expect(k.ay.buyuyor).toBe(false);
    expect(t).toContain('küçülen');
  });
});
