// Faz 6 (K-67): konut stilleri, konut kiti ve mahalle dokusu.
import { describe, expect, test } from 'vitest';
import type { BufferGeometry } from 'three';
import { ayrintiyla, M } from '@/lib/tarih3d/kit';
import { DOKU_DONEMLERI, KONUT_KAYNAKLARI, KONUT_STILLERI, KONUT_TURLERI, dokuDonemi, nominal, turSec, type KonutTuru } from '@/lib/tarih3d/konut';
import { dokuKutlesi, konutGeo, konutTepe } from '@/lib/tarih3d/konutKit';
import { DOKU_STRIDE, dokuUret, sat, type DokuGirdi } from '@/lib/tarih3d/doku';

const tri = (g: BufferGeometry) => g.attributes.position.count / 3;
const kanallar = (g: BufferGeometry) => new Set(Array.from(g.attributes.mat.array as Float32Array));

describe('konut stilleri', () => {
  test('ölçü aralıkları düzgün, kaynaklar tanımlı', () => {
    for (const t of KONUT_TURLERI) {
      const s = KONUT_STILLERI[t];
      expect(s.tur).toBe(t);
      for (const [a, b] of [s.cephe, s.derinlik, s.ara]) expect(a, t).toBeLessThanOrEqual(b);
      expect(s.kat, t).toBeGreaterThanOrEqual(1);
      for (const k of s.kaynak) expect(KONUT_KAYNAKLARI, `${t}: ${k}`).toHaveProperty(k);
      expect(s.neden.length, t).toBeGreaterThan(20);
    }
  });

  test('dürüstlük: biçimi temsilî olan stilde pencere yok', () => {
    for (const t of KONUT_TURLERI) {
      const s = KONUT_STILLERI[t];
      if (s.kanit === 'temsilî' || s.kanit === 'bilinmiyor') expect(s.pencere, t).toBe(false);
    }
  });

  test('ölçülü değerler kaynakla tutuyor: çıkma 0,8–1,0 m, sıra ev parseli 5–6 × 8–10 m', () => {
    for (const t of ['osmanli-iki', 'osmanli-uc'] as const) {
      expect(KONUT_STILLERI[t].cikma).toBeGreaterThanOrEqual(0.8);
      expect(KONUT_STILLERI[t].cikma).toBeLessThanOrEqual(1.0);
    }
    expect(KONUT_STILLERI['osmanli-uc'].cephe).toEqual([5, 6]);
    expect(KONUT_STILLERI['osmanli-uc'].derinlik).toEqual([8, 10]);
    // 1726: Müslüman evleri en çok ~9 m (12 zira); üç katlı sıra ev duvarı bunu aşmaz
    expect(KONUT_STILLERI['osmanli-uc'].kat * KONUT_STILLERI['osmanli-uc'].katYuk).toBeLessThanOrEqual(9);
    // Zenon: Bizans evleri arası ~3,6 m (12 ayak); avlulu evde en az bu kadar
    expect(KONUT_STILLERI['bizans-avlu'].ara[0]).toBeGreaterThanOrEqual(3.6);
  });

  test('doku dönemleri: yıllar artan, karışımdaki stiller tanımlı; 18. yüzyıl oranları Özkaya’dan', () => {
    for (let i = 1; i < DOKU_DONEMLERI.length; i++) expect(DOKU_DONEMLERI[i].yil).toBeGreaterThan(DOKU_DONEMLERI[i - 1].yil);
    for (const d of DOKU_DONEMLERI) {
      for (const t of Object.keys(d.karisim)) expect(KONUT_TURLERI, `${d.id}: ${t}`).toContain(t);
      for (const k of d.kaynak) expect(KONUT_KAYNAKLARI).toHaveProperty(k);
    }
    expect(dokuDonemi(1453).id).toBe('erken-osmanli');
    expect(dokuDonemi(1452).id).toBe('bizans');
    expect(dokuDonemi(1559).id).toBe('erken-osmanli');
    expect(dokuDonemi(1750).karisim).toEqual({ 'osmanli-tek': 0.09, 'osmanli-iki': 0.59, 'osmanli-uc': 0.32 });
    expect(dokuDonemi(-500).id).toBe('bizans');
  });

  test('ağırlıklı seçim: oranlar tutuyor, belirlenimci', () => {
    const k = { 'osmanli-tek': 0.09, 'osmanli-iki': 0.59, 'osmanli-uc': 0.32 };
    const say: Record<string, number> = {};
    for (let i = 0; i < 1000; i++) {
      const t = turSec(k, (i + 0.5) / 1000);
      say[t] = (say[t] ?? 0) + 1;
    }
    expect(say['osmanli-tek']).toBe(90);
    expect(say['osmanli-iki']).toBe(590);
    expect(say['osmanli-uc']).toBe(320);
  });
});

describe('konut kiti', () => {
  test('üçgen bütçesi: uzakta ≤ 30, yakında ≤ 80; uzak yakından hafif ya da eşit', () => {
    for (const t of KONUT_TURLERI) {
      const yakin = konutGeo(t);
      const uzak = ayrintiyla('uzak', () => konutGeo(t));
      expect(tri(uzak), t).toBeLessThanOrEqual(30);
      expect(tri(yakin), t).toBeLessThanOrEqual(80);
      expect(tri(uzak), t).toBeLessThanOrEqual(tri(yakin));
    }
  });

  test('pencere kanalı yalnız pencereli stilde ve yalnız yakında', () => {
    for (const t of KONUT_TURLERI) {
      const yakin = kanallar(konutGeo(t));
      const uzak = kanallar(ayrintiyla('uzak', () => konutGeo(t)));
      expect(uzak.has(M.pencere), t).toBe(false);
      expect(yakin.has(M.pencere), t).toBe(KONUT_STILLERI[t].pencere);
    }
  });

  test('tepe yüksekliği hesapla tutuyor; taban parselin içinde (çıkma ve saçak payıyla)', () => {
    for (const t of KONUT_TURLERI) {
      const g = konutGeo(t);
      g.computeBoundingBox();
      const b = g.boundingBox!;
      expect(b.max.y, t).toBeCloseTo(konutTepe(t), 2);
      expect(b.min.y, t).toBeCloseTo(0, 5);
      const s = KONUT_STILLERI[t];
      const { w, d } = nominal(s);
      expect(b.max.x - b.min.x, t).toBeLessThanOrEqual(w + 2 * s.sacak + 0.31);
      expect(b.max.z, t).toBeLessThanOrEqual(d / 2 + s.cikma + s.sacak + 0.16);
      expect(b.min.z, t).toBeGreaterThanOrEqual(-d / 2 - s.sacak - 0.16);
    }
  });

  test('yüzler dışa bakıyor: çatı ve üst yüz normalleri yukarı, ön duvar +z', () => {
    const g = konutGeo('osmanli-iki');
    const n = g.attributes.normal;
    const p = g.attributes.position;
    let yukari = 0;
    let asagi = 0;
    for (let i = 0; i < n.count; i++) {
      if (Math.abs(n.getY(i)) < 0.1) continue;
      // alt yüz yalnız çıkmanın altında (y = kat yüksekliği)
      if (n.getY(i) < 0) {
        expect(p.getY(i)).toBeCloseTo(KONUT_STILLERI['osmanli-iki'].katYuk, 5);
        asagi++;
      } else yukari++;
    }
    expect(yukari).toBeGreaterThan(asagi);
  });

  test('doku kütlesi: örnekleri tek geometriye çevirir', () => {
    const dizi = new Float32Array([0, 0, 0, 0, 1, 1, 1, 0.5, 20, 0, 0, Math.PI / 2, 1, 1, 1, 0.5]);
    const g = dokuKutlesi({ 'bizans-tek': dizi });
    expect(tri(g)).toBe(2 * tri(konutGeo('bizans-tek')));
    expect(tri(dokuKutlesi({}))).toBe(0);
  });
});

describe('mahalle dokusu', () => {
  const duz = (o: Partial<DokuGirdi> = {}): DokuGirdi => ({
    tohum: 7,
    bolgeler: [{ x: 0, z: 0, r: 260, n: 600, aci: 20, karisim: { 'osmanli-iki': 0.6, 'osmanli-uc': 0.4 } }],
    uygun: () => true,
    ...o,
  });

  const hepsi = (e: Partial<Record<KonutTuru, Float32Array>>) =>
    (Object.entries(e) as [KonutTuru, Float32Array][]).flatMap(([t, a]) => {
      const out: { t: KonutTuru; x: number; z: number; ry: number; hx: number; hz: number }[] = [];
      const s = KONUT_STILLERI[t];
      const { w, d } = nominal(s);
      for (let i = 0; i < a.length; i += DOKU_STRIDE) out.push({ t, x: a[i], z: a[i + 2], ry: a[i + 3], hx: (a[i + 4] * w) / 2, hz: (a[i + 6] * d) / 2 });
      return out;
    });

  test('SAT: kesişen, değen ve ayrık dikdörtgenler', () => {
    expect(sat(0, 0, 2, 1, 1, 0, 3, 0, 2, 1, 1, 0)).toBe(true);
    expect(sat(0, 0, 2, 1, 1, 0, 4, 0, 2, 1, 1, 0)).toBe(false); // kenar kenara
    expect(sat(0, 0, 2, 1, 1, 0, 0, 2.5, 2, 1, Math.SQRT1_2, Math.SQRT1_2)).toBe(true);
    expect(sat(0, 0, 1, 1, 1, 0, 2.9, 0, 1, 1, Math.SQRT1_2, Math.SQRT1_2)).toBe(false);
  });

  test('aynı tohum aynı doku; başka tohum başka doku', () => {
    const a = dokuUret(duz());
    const b = dokuUret(duz());
    expect(a.evler).toEqual(b.evler);
    const c = dokuUret(duz({ tohum: 8 }));
    expect(c.evler['osmanli-iki']).not.toEqual(a.evler['osmanli-iki']);
  });

  test('hedef sayıya ulaşır, evler çakışmaz, hepsi bölgede', () => {
    const o = dokuUret(duz());
    expect(o.sayi).toBe(600);
    expect(o.sokakSayisi).toBeGreaterThan(5);
    const ev = hepsi(o.evler);
    expect(ev.length).toBe(600);
    for (let i = 0; i < ev.length; i++) {
      const a = ev[i];
      expect(Math.hypot(a.x, a.z)).toBeLessThan(260 * 1.2);
      for (let j = i + 1; j < ev.length; j++) {
        const b = ev[j];
        if (Math.abs(a.x - b.x) > 30 || Math.abs(a.z - b.z) > 30) continue;
        const k = sat(a.x, a.z, a.hx - 0.2, a.hz - 0.2, Math.cos(a.ry), -Math.sin(a.ry), b.x, b.z, b.hx - 0.2, b.hz - 0.2, Math.cos(b.ry), -Math.sin(b.ry));
        expect(k, `${i}–${j}`).toBe(false);
      }
    }
  });

  test('yasak alana ev girmez (köşeleriyle); bölge sınırı uyulur', () => {
    const o = dokuUret(duz({ uygun: (x) => Math.abs(x) > 25, bolgeler: [{ x: 0, z: 0, r: 260, n: 500, aci: 20, karisim: { 'bizans-tek': 1 }, icinde: (_x, z) => z < 120 }] }));
    const s = KONUT_STILLERI['bizans-tek'];
    for (const e of hepsi(o.evler)) {
      expect(Math.abs(e.x) - Math.hypot(e.hx, e.hz)).toBeGreaterThan(25 - Math.hypot(s.cephe[1], s.derinlik[1]) / 2 - 0.01);
      expect(Math.abs(e.x)).toBeGreaterThan(25);
      expect(e.z).toBeLessThan(120);
    }
  });

  test('evler sokağa bakar: komşu evlerin çoğu aynı yöne dönük ya da tam ters (sıra düzeni)', () => {
    const ev = hepsi(dokuUret(duz()).evler);
    let hizali = 0;
    let toplam = 0;
    for (let i = 0; i < ev.length; i++) {
      let en = -1;
      let ed = Infinity;
      for (let j = 0; j < ev.length; j++) {
        if (i === j) continue;
        const d = Math.hypot(ev[i].x - ev[j].x, ev[i].z - ev[j].z);
        if (d < ed) {
          ed = d;
          en = j;
        }
      }
      const fark = Math.abs(Math.cos(ev[i].ry - ev[en].ry));
      toplam++;
      if (fark > Math.cos((20 * Math.PI) / 180)) hizali++;
    }
    expect(hizali / toplam).toBeGreaterThan(0.8);
  });

  test('düşüş: merkez çevresi dış halkadan sık', () => {
    const ev = hepsi(dokuUret(duz({ bolgeler: [{ x: 0, z: 0, r: 400, n: 700, aci: 0, karisim: { 'bizans-tek': 1 } }] })).evler);
    const ic = ev.filter((e) => Math.hypot(e.x, e.z) < 200).length / (Math.PI * 200 ** 2);
    const dis = ev.filter((e) => Math.hypot(e.x, e.z) >= 200).length / (Math.PI * (480 ** 2 - 200 ** 2));
    expect(ic).toBeGreaterThan(dis * 2);
  });

  test('50.000 ev: süre ölçülür (kabul Worker’da ≤ 200 ms, burada geniş sınır)', () => {
    const o = dokuUret({
      tohum: 3,
      bolgeler: [{ x: 0, z: 0, r: 2600, n: 50000, aci: 30, karisim: { 'osmanli-tek': 0.09, 'osmanli-iki': 0.59, 'osmanli-uc': 0.32 }, dusus: 0 }],
      uygun: () => true,
    });
    console.info(`[doku] 50k: ${o.sayi} ev, ${o.sokakSayisi} sokak, ${(o.sokakBoyu / 1000).toFixed(0)} km, ${o.ms} ms (${o.asamalar.join(' + ')})`);
    expect(o.sayi).toBe(50000);
    expect(o.ms).toBeLessThan(2000);
  });
});
