// Gök hesabı (Faz 10, K-71): tarayıcıdaki küçük formüller astronomy-engine (MIT, yalnız geliştirmede) ile aynı göğü
// veriyor mu; takvim dönüşümleri; 1453 olayları.
import * as A from 'astronomy-engine';
import { describe, expect, it } from 'vitest';
import { GOK_KAYITLARI } from '@/lib/tarih3d/gokKayit';
import { GOZLEMCI, deltaT, gokAni, gokYili, gunesGecisi, jdOf, saatYaz, takvimOf, tarihOf, yereldenJd, yerelSaat } from '@/lib/tarih3d/gok';

const OBS = new A.Observer(GOZLEMCI.lat, GOZLEMCI.lon, 0);
/** astronomy-engine'in zamanı: J2000'den UT gün. */
const zaman = (jd: number) => A.MakeTime(jd - 2451545);

/** İki ufuk noktası arasındaki açı (derece). */
function aci(a: { alt: number; az: number }, b: { alt: number; az: number }): number {
  const r = Math.PI / 180;
  const c = Math.sin(a.alt * r) * Math.sin(b.alt * r) + Math.cos(a.alt * r) * Math.cos(b.alt * r) * Math.cos((a.az - b.az) * r);
  return Math.acos(Math.min(1, Math.max(-1, c))) / r;
}

function referans(jd: number) {
  const t = zaman(jd);
  const g = A.Equator(A.Body.Sun, t, OBS, true, true);
  const gh = A.Horizon(t, OBS, g.ra, g.dec);
  const m = A.Equator(A.Body.Moon, t, OBS, true, true);
  const mh = A.Horizon(t, OBS, m.ra, m.dec);
  const il = A.Illumination(A.Body.Moon, t);
  return { gunes: { alt: gh.altitude, az: gh.azimuth }, ay: { alt: mh.altitude, az: mh.azimuth, aydinlik: il.phase_fraction } };
}

describe('takvim', () => {
  it('Jülyen günü bilinen tarihlerde doğru (Meeus örnekleri)', () => {
    expect(jdOf(2000, 1, 1.5)).toBeCloseTo(2451545.0, 6);
    expect(jdOf(1957, 10, 4.81)).toBeCloseTo(2436116.31, 6);
    expect(jdOf(333, 1, 27.5)).toBeCloseTo(1842713.0, 6);
    expect(jdOf(-585, 5, 28.63)).toBeCloseTo(1507900.13, 6); // Meeus'ta -584 gökbilim yılı = MÖ 585
    // 4 Ekim 1582 (Jülyen) perşembesinin ertesi günü 15 Ekim 1582 (Gregoryen) cuma
    expect(jdOf(1582, 10, 15) - jdOf(1582, 10, 4)).toBe(1);
  });

  it('takvim sınırı ve gökbilim yılı', () => {
    expect(takvimOf(1453, 5, 29)).toBe('jul');
    expect(takvimOf(1582, 10, 4)).toBe('jul');
    expect(takvimOf(1582, 10, 15)).toBe('greg');
    expect(takvimOf(1880, 6, 1)).toBe('greg');
    expect(gokYili(-1)).toBe(0);
    expect(gokYili(-700)).toBe(-699);
    expect(gokYili(1453)).toBe(1453);
  });

  it('tarihten güne, günden tarihe aynı', () => {
    for (const [y, m, d] of [
      [-700, 3, 21],
      [330, 5, 11],
      [1453, 5, 29],
      [1582, 10, 4],
      [1582, 10, 15],
      [1880, 6, 1],
      [2026, 12, 22],
    ] as const) {
      const t = tarihOf(jdOf(y, m, d + 0.25));
      expect([t.yil, t.ay, Math.floor(t.gun)]).toEqual([y, m, d]);
    }
  });

  it('1453: 29 Mayıs (Jülyen) Gregoryen 7 Haziran; bir salı', () => {
    const jd = jdOf(1453, 5, 29);
    const g = tarihOf(jd);
    expect(g.takvim).toBe('jul');
    // Gregoryen karşılığı: aynı Jülyen günü Gregoryen takvimle
    expect(jdOf(1453, 6, 7, 'greg')).toBe(jd);
    // haftanın günü: (JD + 1,5) mod 7; 0 pazar … 2 salı
    expect(Math.floor(jd + 1.5) % 7).toBe(2);
  });

  it('yerel güneş saati ile UT arasında gidiş dönüş', () => {
    const jd = yereldenJd(1453, 5, 22, 19.5);
    expect(yerelSaat(jd)).toBeCloseTo(19.5, 6);
    expect(saatYaz(19.5)).toBe('19.30');
    expect(saatYaz(4.45)).toBe('04.27');
  });
});

describe('ΔT', () => {
  it('astronomy-engine ile aynı (Espenak ve Meeus 2006)', () => {
    for (const y of [-700, -500, 0, 330, 1000, 1453, 1650, 1750, 1830, 1880, 1910, 1930, 1950, 1970, 1995, 2020]) {
      const jd = jdOf(y, 7, 1);
      const ref = A.DeltaT_EspenakMeeus(jd - 2451545);
      expect(Math.abs(deltaT(2000 + (jd - 2451545) / 365.25) - ref)).toBeLessThan(Math.max(1, Math.abs(ref) * 0.002));
    }
  });
});

describe('Güneş ve Ay konumu', () => {
  const ornekler: number[] = [];
  for (const y of [-700, -300, 1, 330, 537, 1000, 1204, 1453, 1509, 1660, 1750, 1880, 1923, 1955, 2000, 2026])
    for (const [m, d, s] of [
      [1, 15, 9],
      [3, 21, 6.5],
      [5, 22, 19.4],
      [6, 1, 12],
      [8, 10, 22],
      [10, 3, 17.2],
      [12, 21, 3],
    ] as const)
      ornekler.push(yereldenJd(y, m, d, s));

  it('Güneş astronomy-engine ile ≤ 0,05° (MÖ 700 – 2026)', () => {
    let enKotu = 0;
    for (const jd of ornekler) enKotu = Math.max(enKotu, aci(gokAni(jd).gunes, referans(jd).gunes));
    expect(enKotu).toBeLessThan(0.05);
  });

  it('Ay astronomy-engine ile 1000 sonrası ≤ 0,1°, antik çağda ≤ 0,5° (yüzeyden, paralakslı)', () => {
    // fark geçmişe doğru büyür (MÖ 700'de 0,47°): kısaltılmış seride uzun dönem terimleri yok. Gökte çizilen
    // Ay için önemsiz; belgelenmiş olaylar (tutulma) betikte astronomy-engine'le hesaplanır.
    let yeni = 0;
    let eski = 0;
    for (const jd of ornekler) {
      const f = aci(gokAni(jd).ay, referans(jd).ay);
      if (jd >= jdOf(1000, 1, 1)) yeni = Math.max(yeni, f);
      else eski = Math.max(eski, f);
    }
    expect(yeni).toBeLessThan(0.1);
    expect(eski).toBeLessThan(0.5);
  });

  it('Ay evresi astronomy-engine ile ≤ 0,01', () => {
    for (const jd of ornekler) expect(Math.abs(gokAni(jd).ay.aydinlik - referans(jd).ay.aydinlik)).toBeLessThan(0.01);
  });

  it('Güneşin doğuşu astronomy-engine ile ≤ 2 dk', () => {
    for (const [y, m, d] of [
      [1453, 5, 29],
      [1660, 7, 24],
      [1880, 6, 1],
      [2026, 12, 22],
    ] as const) {
      const s = gunesGecisi(y, m, d, true)!;
      const bas = zaman(yereldenJd(y, m, d, 0));
      const ref = A.SearchRiseSet(A.Body.Sun, OBS, +1, bas, 1)!;
      expect(Math.abs(s - yerelSaat(ref.ut + 2451545)) * 60).toBeLessThan(2);
    }
  });
});

describe('1453 olayları (araştırma 12, Deney 3)', () => {
  it('22 Mayıs (Jülyen) kısmi Ay tutulması: en büyük anda Ay ufkun altında, az sonra tutulmuş doğar', () => {
    const e = A.SearchLunarEclipse(zaman(jdOf(1453, 5, 20)));
    expect(e.kind).toBe('partial');
    const tepe = e.peak.ut + 2451545;
    const t = tarihOf(tepe);
    expect([t.yil, t.ay, Math.floor(t.gun)]).toEqual([1453, 5, 22]);
    const an = gokAni(tepe);
    expect(an.ay.alt).toBeLessThan(0);
    expect(an.ay.alt).toBeGreaterThan(-4);
    // kısmi evrenin sonunda (tepe + yarım süre) Ay ufkun üstünde
    const son = gokAni(tepe + e.sd_partial / 1440);
    expect(son.ay.alt).toBeGreaterThan(0);
  });

  it('29 Mayıs (Jülyen) Güneş yerel saatle ~04.27 doğar; Ay azalan', () => {
    const s = gunesGecisi(1453, 5, 29, true)!;
    expect(s).toBeGreaterThan(4.3);
    expect(s).toBeLessThan(4.6);
    const an = gokAni(yereldenJd(1453, 5, 29, s));
    expect(an.gunes.az).toBeGreaterThan(55);
    expect(an.gunes.az).toBeLessThan(65);
    expect(an.ay.buyuyor).toBe(false);
  });
});

describe('hesap kaydı (scripts/tarih3d/gok.mjs)', () => {
  it('kayıt astronomy-engine ile yeniden hesaplanınca aynı', () => {
    const t = GOK_KAYITLARI['tutulma-1453'];
    const e = A.SearchLunarEclipse(zaman(jdOf(1453, 5, 20)));
    const tepe = t.olaylar.find((o) => o.ad === 'Tutulmanın en büyük anı')!;
    expect(Math.abs(tepe.saat - yerelSaat(e.peak.ut + 2451545)) * 60).toBeLessThan(1);
    expect(tepe.ek).toContain(`%${Math.round(e.obscuration * 100)}`);
    const dogus = A.SearchRiseSet(A.Body.Moon, OBS, +1, zaman(jdOf(1453, 5, 22.4)), 1)!;
    expect(Math.abs(t.olaylar.find((o) => o.ad === 'Ay doğuşu')!.saat - yerelSaat(dogus.ut + 2451545)) * 60).toBeLessThan(1);
    const s = GOK_KAYITLARI['safak-1453'];
    const gd = A.SearchRiseSet(A.Body.Sun, OBS, +1, zaman(jdOf(1453, 5, 28.9)), 1)!;
    expect(Math.abs(s.olaylar[0].saat - yerelSaat(gd.ut + 2451545)) * 60).toBeLessThan(1);
  });

  it('sahne anları: Ay ufkun üstünde ve tutulmuş; şafakta Güneş ufkun altında', () => {
    const t = GOK_KAYITLARI['tutulma-1453'];
    expect(t.ay.alt).toBeGreaterThan(0);
    expect(t.tutulma).toBeGreaterThan(0.5);
    expect(t.gunes.alt).toBeLessThan(0);
    const s = GOK_KAYITLARI['safak-1453'];
    expect(s.gunes.alt).toBeLessThan(-2);
    expect(s.gunes.alt).toBeGreaterThan(-8);
    expect(s.tutulma).toBe(0);
    // olaylar saat sırasında
    for (const k of Object.values(GOK_KAYITLARI))
      for (let i = 1; i < k.olaylar.length; i++) expect(k.olaylar[i].saat).toBeGreaterThanOrEqual(k.olaylar[i - 1].saat);
  });

  it('tarayıcıdaki hesap kayıttaki göğü veriyor (≤ 0,1°)', () => {
    for (const k of Object.values(GOK_KAYITLARI)) {
      const an = gokAni(k.jd);
      expect(aci(an.gunes, k.gunes)).toBeLessThan(0.1);
      expect(aci(an.ay, k.ay)).toBeLessThan(0.1);
      expect(Math.abs(an.ay.aydinlik - k.ay.aydinlik)).toBeLessThan(0.01);
    }
  });
});
