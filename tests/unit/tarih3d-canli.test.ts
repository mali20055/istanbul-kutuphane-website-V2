// Canlılık (Faz 9, K-70): deniz yolları suda mı, gemiler dönemine uygun mu, hareket sıçramıyor mu, bütçe tutuyor mu.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { beforeAll, describe, expect, it } from 'vitest';
import { Heightfield, WORLD_H, WORLD_W, inPolygon, toXZ } from '@/lib/tarih3d/geo';
import { dumanGeo, izGeo, martiGeo, ucgenSayisi, yayaGeo } from '@/lib/tarih3d/canliKit';
import { overall } from '@/lib/tarih3d/kanit';
import {
  CANLI_BUTCE,
  CANLI_KAYNAKLARI,
  CANLI_SIKLIK,
  GEMI_TURLERI,
  KIYAFETLER,
  canliKarti,
  evDumani,
  gemi,
  gemiDevri,
  gemiDumani,
  gemiKonumu,
  gemiPlani,
  gemiSayisi,
  karma,
  kiyafet,
  kusKonumu,
  kusPlani,
  yaya,
  yuzeyY,
  yolNoktasi,
  yolYonu,
  yollar,
  type Gemi,
} from '@/lib/tarih3d/canli';
import { zamanKarti } from '@/lib/tarih3d/zamanOlay';
import { ZAMAN_KAYNAKLARI } from '@/lib/tarih3d/zaman';

const KOK = process.cwd();
let hf: Heightfield;
let halkalar: number[][][];

beforeAll(async () => {
  const { data, info } = await sharp(join(KOK, 'public/tarih3d/1453/arazi.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  hf = Heightfield.decode(new Uint8Array(data.buffer, data.byteOffset, data.length), info.width, info.height);
  const k = JSON.parse(readFileSync(join(KOK, 'public/tarih3d/katman/kiyilar.json'), 'utf8')) as { parcalar: { halkalar: number[][][] }[] };
  halkalar = k.parcalar.flatMap((p) => p.halkalar);
});

/** Nokta açık suda mı: `pay` metre çevresinde arazi ≤ 0 ve hiçbir kıyı dolgusunun içinde değil. */
function suda(x: number, z: number, pay: number): boolean {
  for (const dx of [-pay, 0, pay]) for (const dz of [-pay, 0, pay]) if (hf.at(x + dx, z + dz) > 0) return false;
  return !halkalar.some((r) => inPolygon(x, z, r));
}

describe('deniz yolları', () => {
  it('su denetimi karayı ve dolguyu yakalar (Ayasofya karada, Yenikapı dolgusu suda sayılmaz)', () => {
    const [ax, az] = toXZ(41.0086, 28.9802);
    expect(suda(ax, az, 0)).toBe(false);
    const [mx, mz] = toXZ(41.012, 28.995);
    expect(suda(mx, mz, 20)).toBe(true);
    expect(halkalar.length).toBeGreaterThan(5);
    const [r0] = halkalar;
    const cx = r0.reduce((a, p) => a + p[0], 0) / r0.length;
    const cz = r0.reduce((a, p) => a + p[1], 0) / r0.length;
    if (inPolygon(cx, cz, r0)) expect(suda(cx, cz, 0)).toBe(false);
  });

  it('her yol iki yana sapma payı kadar suda ve kıyı dolgularının dışında', () => {
    for (const y of yollar()) {
      const sorun: string[] = [];
      for (let s = 0; s <= y.L; s += 10) {
        const [px, pz] = yolNoktasi(y, s);
        const [dx, dz] = yolYonu(y, s);
        for (const yan of [-y.en, 0, y.en]) {
          const x = px - dz * yan;
          const z = pz + dx * yan;
          if (!suda(x, z, 20)) sorun.push(`${Math.round(s)}/${yan}`);
        }
      }
      expect(sorun, y.id).toEqual([]);
    }
  });

  it('gemiler bütün devirleri boyunca (dönüş yayları dahil) suda', () => {
    const gemiler: Gemi[] = [];
    for (const tur of GEMI_TURLERI) for (let i = 0; i < 40; i++) gemiler.push(gemi(tur, i));
    for (const g of gemiler) {
      const T = gemiDevri(g) / g.hiz;
      for (let k = 0; k < 400; k++) {
        const p = gemiKonumu(g, (k / 400) * T);
        expect(suda(p.x, p.z, 12), `${g.tur}#${g.sira} t=${k}`).toBe(true);
      }
    }
  });

  it('hareket sıçramaz: kısa aralıkta yer değişimi hızla sınırlı, yön birim vektör', () => {
    for (const tur of GEMI_TURLERI)
      for (let i = 0; i < 6; i++) {
        const g = gemi(tur, i);
        const T = gemiDevri(g) / g.hiz;
        const dt = 0.5;
        let onceki = gemiKonumu(g, 0, { x: 0, z: 0, dx: 0, dz: 0, durgun: false });
        for (let t = dt; t < T * 1.05; t += dt) {
          const p = gemiKonumu(g, t, { x: 0, z: 0, dx: 0, dz: 0, durgun: false });
          const d = Math.hypot(p.x - onceki.x, p.z - onceki.z);
          expect(d).toBeLessThanOrEqual(g.hiz * dt * 1.6 + 0.01);
          expect(Math.hypot(p.dx, p.dz)).toBeCloseTo(1, 3);
          onceki = p;
        }
      }
  });

  it('aynı tür ve sıra her zaman aynı gemi; yoğunluk ilk n gemiyi alır', () => {
    expect(gemi('kayik', 3)).toEqual(gemi('kayik', 3));
    const az = gemiPlani(1700, CANLI_SIKLIK.hafif).map((g) => `${g.tur}#${g.sira}`);
    const cok = new Set(gemiPlani(1700, 1).map((g) => `${g.tur}#${g.sira}`));
    expect(az.length).toBeGreaterThan(0);
    for (const k of az) expect(cok.has(k)).toBe(true);
  });
});

describe('dönem uygunluğu (anakronizm yok)', () => {
  const turler = (yil: number) => new Set(gemiPlani(yil).map((g) => g.tur));

  it('vapur 1854’ten önce yok, kürekli savaş gemisi 1800’den sonra yok', () => {
    for (const yil of [-700, -500, 330, 1000, 1453, 1600, 1800, 1850]) {
      expect(turler(yil).has('carkli'), String(yil)).toBe(false);
      expect(turler(yil).has('vapur'), String(yil)).toBe(false);
    }
    for (const yil of [1801, 1880, 1950, 2026]) expect(turler(yil).has('kurekli'), String(yil)).toBe(false);
    expect(turler(1860).has('carkli')).toBe(true);
    expect(turler(2026).has('vapur')).toBe(true);
    expect(turler(2026).has('yelkenli')).toBe(false);
    expect(turler(2026).has('carkli')).toBe(false);
  });

  it('yerleşimden önce yalnız kayık; Byzantion’da kürekli gemi var', () => {
    expect([...turler(-700)]).toEqual(['kayik']);
    expect(turler(-600).has('kurekli')).toBe(true);
  });

  it('duman: buharlı vapur tüter, bugünkü vapur ve evler tütmez', () => {
    expect(gemiDumani('carkli', 1870)).toBe(true);
    expect(gemiDumani('vapur', 1950)).toBe(true);
    expect(gemiDumani('vapur', 2026)).toBe(false);
    expect(gemiDumani('kayik', 1700)).toBe(false);
    expect(evDumani(1700)).toBe(true);
    expect(evDumani(2026)).toBe(false);
  });

  it('kıyafet: sarık 1453–1829, fes 1829–1925, şapka 1925’ten; Bizans’ta sarık yok', () => {
    expect(kiyafet(1452).bas).toBe('yok');
    expect(kiyafet(1452).siluet).toBe('tunik');
    expect(kiyafet(1453).bas).toBe('sarik');
    expect(kiyafet(1453).siluet).toBe('kaftan');
    expect(kiyafet(1828).bas).toBe('sarik');
    expect(kiyafet(1829).bas).toBe('fes');
    expect(kiyafet(1924).bas).toBe('fes');
    expect(kiyafet(1925).bas).toBe('sapka');
    expect(kiyafet(2026).id).toBe('bugun');
    expect(kiyafet(-700).id).toBe('antik');
  });

  it('kıyafet dönemleri sıralı, her paleti dolu; yaya seçimi paletten', () => {
    for (let i = 1; i < KIYAFETLER.length; i++) expect(KIYAFETLER[i].from).toBeGreaterThan(KIYAFETLER[i - 1].from);
    for (const d of KIYAFETLER) {
      for (const p of [d.govde, d.basRenk, d.kadinGovde, d.kadinBas]) expect(p.length).toBeGreaterThan(0);
      for (const r of [0, 0.3, 0.999]) {
        const y = yaya(d, r, r, r);
        expect((y.kadin ? d.kadinGovde : d.govde).includes(y.govde)).toBe(true);
        expect((y.kadin ? d.kadinBas : d.basRenk).includes(y.bas)).toBe(true);
      }
    }
  });
});

describe('bütçe', () => {
  it('Hafif: gemiler ve martılar az; sayı yoğunlukla ölçeklenir', () => {
    for (const yil of [-600, 600, 1453, 1700, 1880, 1950, 2026]) {
      const n = gemiPlani(yil, CANLI_SIKLIK.hafif).length;
      expect(n, String(yil)).toBeLessThanOrEqual(24);
      expect(gemiPlani(yil, 1).length).toBeGreaterThanOrEqual(n);
    }
    expect(kusPlani(CANLI_SIKLIK.hafif).length).toBeLessThanOrEqual(80);
    expect(gemiSayisi('kayik', 1700, 0.45)).toBe(14);
    expect(gemiSayisi('carkli', 1700)).toBe(0);
  });

  it('seviye bütçeleri araştırma 12’deki sınırlarda', () => {
    expect(CANLI_BUTCE.hafif.cagri).toBeLessThanOrEqual(8);
    expect(CANLI_BUTCE.hafif.ucgen).toBeLessThanOrEqual(60_000);
    expect(CANLI_BUTCE.hafif.cpuMs).toBeLessThanOrEqual(2);
    expect(CANLI_BUTCE.dengeli.cagri).toBeLessThanOrEqual(16);
    expect(CANLI_BUTCE.hafif.fps).toBe(30);
  });

  it('martılar sürünün çevresinde ve havada; yön değişimi yumuşak', () => {
    for (const k of kusPlani(1)) {
      const a = kusKonumu(k, 0);
      const b = kusKonumu(k, 0.1);
      expect(Math.hypot(a.x - k.cx, a.z - k.cz)).toBeLessThan(k.r * 1.25);
      expect(a.y).toBeGreaterThan(10);
      expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeLessThan(2);
    }
  });

  it('yüzey yüksekliği: tam ızgarada arazinin kendisi, seyrek ızgarada köşelerde aynı', () => {
    for (const [lat, lon] of [
      [41.0086, 28.9802],
      [41.03, 28.95],
      [41.06, 29.03],
    ] as const) {
      const [x, z] = toXZ(lat, lon);
      expect(yuzeyY(hf, 1, x, z)).toBeCloseTo(hf.at(x, z), 0);
    }
    // seyrek ızgaranın köşesi (sütun 30, satır 36; ikisi de 3'ün katı): çizilen arazinin köşesiyle aynı
    const x = (30 / (hf.w - 1) - 0.5) * WORLD_W;
    const z = (36 / (hf.h - 1) - 0.5) * WORLD_H;
    expect(yuzeyY(hf, 3, x, z)).toBeCloseTo(hf.data[36 * hf.w + 30], 1);
  });

  it('karma 0–1 arasında ve kararlı', () => {
    for (let i = 0; i < 1000; i++) {
      const v = karma(i, 7);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      expect(karma(i, 7)).toBe(v);
    }
  });
});

describe('kartlar', () => {
  it('canlıların kartı temsilî, kaynakları tanımlı, adı döneme göre', () => {
    for (const tur of GEMI_TURLERI) {
      const c = canliKarti(tur, 1600);
      expect(c).not.toBeNull();
      expect(overall(c!)).toBe('temsilî');
      expect(c!.isClass).toBe(true);
      for (const cl of c!.claims) for (const s of cl.sources) expect(CANLI_KAYNAKLARI[s] ?? ZAMAN_KAYNAKLARI[s], s).toBeDefined();
    }
    expect(canliKarti('kurekli', 1500)!.name).toBe('Kadırga');
    expect(canliKarti('kurekli', 900)!.name).toMatch(/Dromon/);
    expect(canliKarti('yok', 1500)).toBeNull();
  });

  it('zaman kartı çözücüsü canlı kartlarını tanır; kaynaklar ortak sözlükte', () => {
    expect(zamanKarti('canli:vapur', 1950)?.name).toBe('Şehir vapuru');
    for (const id of Object.keys(CANLI_KAYNAKLARI)) expect(ZAMAN_KAYNAKLARI[id]).toBeDefined();
  });
});

describe('geometriler', () => {
  it('yaya, martı ve duman küçük: Hafif bütçesine yüzlercesi sığar', () => {
    for (const d of KIYAFETLER)
      for (const kadin of [false, true]) {
        const g = yayaGeo(d.siluet, d.bas, kadin);
        expect(ucgenSayisi(g)).toBeLessThanOrEqual(120);
        expect(g.getAttribute('parca').count).toBe(g.getAttribute('position').count);
        g.computeBoundingBox();
        expect(g.boundingBox!.max.y).toBeGreaterThan(1.5);
        expect(g.boundingBox!.max.y).toBeLessThan(2.1);
      }
    expect(ucgenSayisi(martiGeo())).toBeLessThanOrEqual(16);
    expect(ucgenSayisi(dumanGeo(0))).toBe(20);
    expect(ucgenSayisi(dumanGeo(1))).toBe(80);
    // Hafif tavanında bile canlılık üçgeni bütçenin altında
    const h = CANLI_BUTCE.hafif;
    expect(h.insan * 120 + 80 * 16 + (h.duman + 24) * 5 * 20).toBeLessThan(h.ucgen);
  });

  it('dümen suyu yatay, üstten görünür, kıçtan geriye uzanır', () => {
    const g = izGeo(-29, 8, 90, [0.6, 0.65, 0.64], [0.1, 0.17, 0.19]);
    const p = g.getAttribute('position').array;
    for (let t = 0; t < p.length; t += 9) {
      const ux = p[t + 3] - p[t], uz = p[t + 5] - p[t + 2];
      const vx = p[t + 6] - p[t], vz = p[t + 8] - p[t + 2];
      expect(uz * vx - ux * vz).toBeGreaterThan(0); // normal +y
    }
    let xmin = Infinity, xmax = -Infinity;
    for (let i = 0; i < p.length; i += 3) {
      expect(p[i + 1]).toBeCloseTo(0.8, 5);
      xmin = Math.min(xmin, p[i]);
      xmax = Math.max(xmax, p[i]);
    }
    expect(xmax).toBe(-29);
    expect(xmin).toBe(-29 - 90);
  });
});
