// Faz 15 ek: Boğaz'ın dar yerindeki anlarda kamera maketin kenarını göstermez. Maketin kuzey kenarı gemi köprüsünün
// (Rumelihisarı–Anadoluhisarı) yalnız ~1 km ötesinde; eski açılarda (kuzeye alçaktan) tahtanın kenarı ve arkasındaki
// boşluk kadrajın üçte birini kaplıyordu. Hesap: güvenli alandaki her ışın yere kutunun içinde (ya da sisin ardında) düşer.
import { describe, expect, it } from 'vitest';
import { BOX, toLatLon, toXZ } from '@/lib/tarih3d/geo';
import { pozKonum, receteyePoz, viewOffset } from '@/lib/tarih3d/kamera';
import { BELGESEL_RECETE, gorunumOf } from '@/lib/tarih3d/belgesel';
import { gokAyari } from '@/lib/tarih3d/gokIsik';

type V = [number, number, number];
const fark = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const capraz = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const birim = (a: V): V => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};
const nokta = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// components/tarih/rects.ts ile aynı güvenli alanlar; görüş açısı motor.fovFor, telefonda yükseliş +10 (BelgeselMaket)
const EKRANLAR = [
  { ad: '1440', w: 1440, h: 900, safe: { x: 620.8, y: 100, w: 707.2, h: 688 } },
  { ad: '390', w: 390, h: 844, safe: { x: 14, y: 66, w: 362, h: 420 } },
];

/** Güvenli alanda kutunun dışını (sisle örtülmeden) gösteren ışınların oranı ve bir noktanın güvenli alandaki yeri. */
function olc(id: string, e: (typeof EKRANLAR)[number], ll: readonly [number, number]) {
  const r = BELGESEL_RECETE[id];
  const dik = e.w < e.h;
  const fov = dik ? 42 : 32;
  const poz = receteyePoz({ view: gorunumOf(r), bearing: r.bearing, elevation: Math.min(70, r.elevation + (dik ? 10 : 0)) }, e, e.safe, fov);
  const { eye, target } = pozKonum(poz);
  const f = birim(fark(target, eye));
  const sag = birim(capraz(f, [0, 1, 0]));
  const ust = capraz(sag, f);
  const tv = Math.tan((fov * Math.PI) / 360);
  const th = tv * (e.w / e.h);
  const { ox, oy } = viewOffset(e, e.safe);
  // motor.clamp: sis kameranın uzaklığına göre
  const sisYakin = Math.max(1800, poz.dist * 1.25);
  const sisUzak = sisYakin + Math.max(4000, poz.dist * 2.6);
  let disari = 0;
  let toplam = 0;
  for (let i = 0; i <= 24; i++)
    for (let j = 0; j <= 18; j++) {
      toplam++;
      const xn = ((e.safe.x + (i / 24) * e.safe.w + ox) / e.w) * 2 - 1;
      const yn = 1 - ((e.safe.y + (j / 18) * e.safe.h + oy) / e.h) * 2;
      const d: V = [0, 1, 2].map((k) => f[k] + sag[k] * xn * th + ust[k] * yn * tv) as V;
      if (d[1] >= 0) {
        disari++;
        continue;
      }
      const t = -eye[1] / d[1];
      const p: V = [eye[0] + d[0] * t, 0, eye[2] + d[2] * t];
      const sis = (nokta(fark(p, eye), f) - sisYakin) / (sisUzak - sisYakin);
      const { lat, lon } = toLatLon(p[0], p[2]);
      const ic = lat >= BOX.lat0 && lat <= BOX.lat1 && lon >= BOX.lon0 && lon <= BOX.lon1;
      if (!ic && sis < 0.85) disari++;
    }
  const [hx, hz] = toXZ(ll[0], ll[1]);
  const v = fark([hx, 0, hz], eye);
  const z = nokta(v, f);
  const px = ((nokta(v, sag) / z / th + 1) / 2) * e.w - ox;
  const py = ((1 - nokta(v, ust) / z / tv) / 2) * e.h - oy;
  return { disari: disari / toplam, x: (px - e.safe.x) / e.safe.w, y: (py - e.safe.y) / e.safe.h };
}

// gemi köprüsünün ortası (geo.json `gemikoprusu`, hesap) ve hisarların arası
const KOPRU = [41.0861, 29.0615] as const;

describe('Boğaz’ın dar yeri: maketin kenarı kadrajda değil (Faz 15 ek)', () => {
  for (const id of ['gemi-koprusu', 'mandrokles', 'hisarlar'])
    for (const e of EKRANLAR)
      it(`${id} ${e.ad}: güvenli alanda kutunun dışı görünmez, köprü kadrajda`, () => {
        const o = olc(id, e, KOPRU);
        expect(o.disari).toBe(0);
        expect(o.x).toBeGreaterThan(0.1);
        expect(o.x).toBeLessThan(0.9);
        expect(o.y).toBeGreaterThan(0.1);
        expect(o.y).toBeLessThan(0.9);
      });
});

describe('gece seçilir (Faz 15 ek)', () => {
  const an = (gAlt: number) =>
    gokAyari({ jd: 0, gunes: { alt: gAlt, az: 180 }, ay: { alt: -10, az: 90, aydinlik: 0.5, buyuyor: true, km: 384000, geoAlt: -9.1 }, golge: { ayrilik: 40, umbra: 0.7, yari: 1.25, ayR: 0.26, ortulme: 0 } });
  it('Aysız gecede de yarıküre ışığı maketi seçtirecek kadar; akşamdan geceye güç azalmaz', () => {
    expect(an(-25).hemi.guc).toBeGreaterThanOrEqual(2.4);
    for (let h = -3; h >= -30; h -= 1) expect(an(h - 1).hemi.guc).toBeGreaterThanOrEqual(an(h).hemi.guc - 1e-9);
  });
});
