#!/usr/bin/env node
// Belgelenmiş gök olaylarının hesap kaydı (Faz 10, K-71): astronomy-engine 2.1.19 (MIT, yalnız geliştirme
// bağımlılığı) ile bir kez hesaplanır, lib/tarih3d/gokKayit.ts'e yazılır. Sayfa kitaplığı yüklemez, kaydı okur.
// Birim test (tests/unit/tarih3d-gok.test.ts) kaydı astronomy-engine'le yeniden hesaplayıp karşılaştırır.
//
//   node scripts/tarih3d/gok.mjs
//
// Takvim: 1453 tarihleri Jülyen. Saatler yerel ortalama güneş saati (Ayasofya boylamı); ΔT belirsizliği yüzünden
// birkaç dakikalık pay vardır, saniye kesinliği iddia edilmez.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as A from 'astronomy-engine';

const ROOT = new URL('../../', import.meta.url).pathname;
const OUT = join(ROOT, 'lib/tarih3d/gokKayit.ts');
const SURUM = '2.1.19';
const LAT = 41.0086;
const LON = 28.9802;
const OBS = new A.Observer(LAT, LON, 0);
const RAD = Math.PI / 180;

/** Jülyen takviminde tarih → Jülyen günü (Meeus 7.1, B = 0). */
function jdJul(y, m, d) {
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d - 1524.5;
}
const zaman = (jd) => A.MakeTime(jd - 2451545);
const jdOf = (t) => t.ut + 2451545;
/** Yerel ortalama güneş saati (0–24). */
function yerel(jd) {
  const f = jd + 0.5 + LON / 15 / 24;
  return (f - Math.floor(f)) * 24;
}
const yuvarla = (v, n = 2) => Math.round(v * 10 ** n) / 10 ** n;

/** Ufuk konumu (geometrik, kırılmasız; tarayıcıdaki hesapla aynı ölçü). */
function ufuk(body, jd) {
  const t = zaman(jd);
  const q = A.Equator(body, t, OBS, true, true);
  const h = A.Horizon(t, OBS, q.ra, q.dec);
  return { alt: yuvarla(h.altitude), az: yuvarla(h.azimuth) };
}

/** Ay'ın gölgeyle (umbra) örtülen kesri, 0–1: iki dairenin kesişim alanı. */
function ortulme(jd) {
  const t = zaman(jd);
  const S = A.GeoVector(A.Body.Sun, t, true);
  const M = A.GeoVector(A.Body.Moon, t, true);
  const KM = 149597870.7;
  const ls = Math.hypot(S.x, S.y, S.z);
  const lm = Math.hypot(M.x, M.y, M.z);
  const cosd = -(S.x * M.x + S.y * M.y + S.z * M.z) / (ls * lm);
  const d = Math.acos(Math.min(1, Math.max(-1, cosd)));
  const piM = Math.asin(6378.14 / (lm * KM));
  const piS = Math.asin(6378.14 / (ls * KM));
  const sS = Math.asin(696000 / (ls * KM));
  const sM = Math.asin(1737.4 / (lm * KM));
  const rU = 1.02 * (piM + piS - sS);
  if (d >= rU + sM) return 0;
  if (d <= rU - sM) return 1;
  const r1 = sM;
  const r2 = rU;
  const a1 = r1 * r1 * Math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1));
  const a2 = r2 * r2 * Math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2));
  const a3 = 0.5 * Math.sqrt((-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2));
  return (a1 + a2 - a3) / (Math.PI * r1 * r1);
}

function ay(jd) {
  const u = ufuk(A.Body.Moon, jd);
  const il = A.Illumination(A.Body.Moon, zaman(jd));
  const buyuyor = A.MoonPhase(zaman(jd)) < 180;
  return { ...u, aydinlik: yuvarla(il.phase_fraction, 3), buyuyor };
}

function kayit(id, ad, tarih, jd, olaylar, not) {
  return {
    id,
    ad,
    tarih,
    jd: yuvarla(jd, 5),
    saat: yuvarla(yerel(jd), 3),
    gunes: ufuk(A.Body.Sun, jd),
    ay: ay(jd),
    tutulma: yuvarla(ortulme(jd), 3),
    olaylar: olaylar
      .sort((x, y) => x[1] - y[1])
      .map(([a, j, ek]) => ({ ad: a, saat: yuvarla(yerel(j), 3), ...(ek ? { ek } : {}) })),
    deltaT: Math.round(A.DeltaT_EspenakMeeus(jd - 2451545)),
    not,
  };
}

// 22 Mayıs 1453 (Jülyen): kısmi Ay tutulması; Ay tutulmuş doğdu
const tut = A.SearchLunarEclipse(zaman(jdJul(1453, 5, 20)));
const tepe = jdOf(tut.peak);
const ayDogus = jdOf(A.SearchRiseSet(A.Body.Moon, OBS, +1, zaman(jdJul(1453, 5, 22.4)), 1));
const gunBatis = jdOf(A.SearchRiseSet(A.Body.Sun, OBS, -1, zaman(jdJul(1453, 5, 22.4)), 1));
const kisSon = tepe + tut.sd_partial / 1440;
const kisBas = tepe - tut.sd_partial / 1440;
// sahne anı: Ay doğduktan 12 dk sonra (ufkun hemen üstünde, hâlâ tutulmuş)
const tutAn = ayDogus + 12 / 1440;

// 29 Mayıs 1453 (Jülyen): son saldırının şafağı
const gunDogus = jdOf(A.SearchRiseSet(A.Body.Sun, OBS, +1, zaman(jdJul(1453, 5, 28.9)), 1));
const safakAn = gunDogus - 25 / 1440;

const KAYITLAR = [
  kayit(
    'tutulma-1453',
    'Ay tutulmuş doğuyor',
    '22 Mayıs 1453 (Jülyen; Gregoryen 31 Mayıs)',
    tutAn,
    [
      ['Kısmi evrenin başı', kisBas],
      ['Güneş batışı', gunBatis],
      ['Tutulmanın en büyük anı', tepe, `örtülme %${Math.round(tut.obscuration * 100)}; Ay ufkun ${Math.abs(ufuk(A.Body.Moon, tepe).alt).toFixed(1).replace('.', ',')}° altında`],
      ['Ay doğuşu', ayDogus],
      ['Kısmi evrenin sonu', kisSon],
    ],
    'Kısmi Ay tutulması. En büyük anında Ay İstanbul’da henüz doğmamıştı; tutulmuş hâlde doğdu.',
  ),
  kayit(
    'safak-1453',
    'Son saldırının şafağı',
    '29 Mayıs 1453 (Jülyen; Gregoryen 7 Haziran)',
    safakAn,
    [['Güneş doğuşu', gunDogus]],
    'Güneş doğmadan 25 dakika önce. Ay azalıyor (son dördünden sonra).',
  ),
];

const govde = `// Üretildi: scripts/tarih3d/gok.mjs (astronomy-engine ${SURUM}). Elle değiştirmeyin; betiği çalıştırın.
// Belgelenmiş gök olaylarının hesap kaydı (Faz 10, K-71). Saatler yerel ortalama güneş saati; yükseklikler
// geometrik (kırılmasız), azimut kuzeyden saat yönünde. ΔT saniye (Espenak ve Meeus 2006).

export type GokKaydi = {
  id: string;
  ad: string;
  tarih: string;
  /** Sahne anının Jülyen günü (UT). */
  jd: number;
  /** Sahne anının yerel güneş saati. */
  saat: number;
  gunes: { alt: number; az: number };
  ay: { alt: number; az: number; aydinlik: number; buyuyor: boolean };
  /** Ay'ın gölgeyle örtülen kesri (0–1) sahne anında. */
  tutulma: number;
  olaylar: readonly { ad: string; saat: number; ek?: string }[];
  deltaT: number;
  not: string;
};

export const GOK_HESAP = { kitaplik: 'astronomy-engine ${SURUM}', gozlemci: { lat: ${LAT}, lon: ${LON} } } as const;

export const GOK_KAYITLARI: Record<string, GokKaydi> = ${JSON.stringify(Object.fromEntries(KAYITLAR.map((k) => [k.id, k])), null, 2)};
`;
writeFileSync(OUT, govde);
for (const k of KAYITLAR) console.log(k.id, k.saat, JSON.stringify(k.gunes), JSON.stringify(k.ay), 'tutulma', k.tutulma, JSON.stringify(k.olaylar));
console.log('en büyük anda örtülme (kitaplık / bizim):', tut.obscuration.toFixed(3), ortulme(tepe).toFixed(3));
console.log('yazıldı:', OUT);
