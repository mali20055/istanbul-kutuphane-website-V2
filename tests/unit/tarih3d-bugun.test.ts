// Faz 13 (K-74): bugünkü şehir katmanı. Gerçek veri dosyaları çözülür, düzey seçimi dosyalarla ve veri betiğiyle aynı,
// boyut ve üçgen bütçeleri, duvar ve çatı yönleri (ışık ve gölge doğru düşsün), bölge ızgarası, kart ve olay.
import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import {
  BUGUN_BOLGELERI,
  BUGUN_GECIS,
  BUGUN_SECIMI,
  BUGUN_SECIMI_DAR,
  bugunAgi,
  bugunAtifi,
  bugunDosyalari,
  bugunKarti,
  bugunUret,
  cozBugun,
  cozIzgara,
  izgaraBolgesi,
  type BugunDuzey,
  type BugunBolge,
  ZEMIN_ADIM,
} from '@/lib/tarih3d/bugun';
import { Heightfield, toXZ } from '@/lib/tarih3d/geo';
import { EVIDENCE_ORDER } from '@/lib/tarih3d/kanit';
import { ZAMAN_KAYNAKLARI } from '@/lib/tarih3d/zaman';
import { yildakiNesneler, zamanKarti, zamanOlaylari } from '@/lib/tarih3d/zamanOlay';
import { SEVIYE_SIRASI } from '@/components/tarih3d/kalite';

const DIZIN = 'public/tarih3d/bugun';
const oku = (ad: string): ArrayBuffer => {
  const b = readFileSync(`${DIZIN}/${ad}`);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
};
const duz = new Heightfield(2, 2, new Float32Array([10, 10, 10, 10]));

/** Testte veri üretmek için kodlayıcı (scripts/tarih3d/bugun.py `yaz` ile aynı biçim, 0,5 m adım). */
function kodla(binalar: { halkalar: [number, number][][]; h: number; sinif?: number }[], X0 = -100, Z0 = -100): ArrayBuffer {
  const out: number[] = [];
  const vi = (v: number) => {
    for (;;) {
      const b = v & 0x7f;
      v = Math.floor(v / 128);
      if (v) out.push(b | 0x80);
      else {
        out.push(b);
        return;
      }
    }
  };
  const zz = (v: number) => (v >= 0 ? v * 2 : -v * 2 - 1);
  const bas = new ArrayBuffer(19);
  const dv = new DataView(bas);
  [...'IST1'].forEach((c, i) => dv.setUint8(i, c.charCodeAt(0)));
  dv.setUint16(4, 1, true);
  dv.setUint32(6, binalar.length, true);
  dv.setFloat32(10, X0, true);
  dv.setFloat32(14, Z0, true);
  dv.setUint8(18, 50);
  for (const b of binalar) {
    vi(b.halkalar.length);
    out.push(b.h, b.sinif ?? 0);
    for (const h of b.halkalar) {
      vi(h.length);
      let px = 0;
      let pz = 0;
      h.forEach(([x, z], k) => {
        const qx = Math.round((x - X0) / 0.5);
        const qz = Math.round((z - Z0) / 0.5);
        vi(zz(k ? qx - px : qx));
        vi(zz(k ? qz - pz : qz));
        px = qx;
        pz = qz;
      });
    }
  }
  const r = new Uint8Array(19 + out.length);
  r.set(new Uint8Array(bas));
  r.set(out, 19);
  return r.buffer;
}

/** Üçgenlerin normalleri: çatı (yukarı), duvar (yatay; merkeze göre yönü). */
function yuzler(pos: Float32Array, idx: Uint32Array) {
  const out: { n: [number, number, number]; c: [number, number, number] }[] = [];
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]].map((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n: [number, number, number] = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    out.push({ n, c: [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3] });
  }
  return out;
}

describe('bugünkü şehir: veri dosyaları', () => {
  const dosyalar = readdirSync(DIZIN).filter((f) => f.endsWith('.bin'));
  const secilen = new Set(
    [...SEVIYE_SIRASI.flatMap((s) => bugunDosyalari(s)), ...bugunDosyalari('dengeli', true)].map((d) => d.ad),
  );

  test('her dosya çözülür; başlık, köşe ve bayt sayısı tutarlı', () => {
    for (const f of dosyalar) {
      if (f === 'bolge.bin') continue;
      const c = cozBugun(oku(f));
      expect(c.n, f).toBeGreaterThan(100);
      expect(c.halka.reduce((a, b) => a + b, 0), f).toBe(c.halkaBoy.length);
      expect(c.xz.length, f).toBe(c.halkaBoy.reduce((a, b) => a + b, 0) * 2);
      for (const h of c.yukseklik) expect(h).toBeGreaterThanOrEqual(3);
    }
    expect(() => cozBugun(new Uint8Array([1, 2, 3]).buffer)).toThrow();
    const kesik = oku('beyoglu.ada.bin').slice(0, 2000);
    expect(() => cozBugun(kesik)).toThrow(/kesik/);
  });

  test('klasörde yalnız seviyelerin kullandığı dosyalar; veri betiğinin listesiyle aynı', () => {
    expect(new Set(dosyalar)).toEqual(new Set([...secilen, 'bolge.bin']));
    // scripts/tarih3d/bugun.py KULLANILAN kümesi
    const py = readFileSync('scripts/tarih3d/bugun.py', 'utf8');
    const blok = py.slice(py.indexOf('KULLANILAN = {'), py.indexOf('}', py.indexOf('KULLANILAN = {')));
    const pyAdlar = new Set([...blok.matchAll(/\('(\w+)', '(\w+)'\)/g)].map((m) => `${m[1]}.${m[2]}.bin`));
    expect(pyAdlar).toEqual(secilen);
  });

  test('her seviye (Hafif dışında) bütün bölgeleri kapsar; Hafif katmansız', () => {
    expect(bugunDosyalari('hafif')).toEqual([]);
    for (const sec of [BUGUN_SECIMI.dengeli, BUGUN_SECIMI.yuksek, BUGUN_SECIMI_DAR])
      expect(Object.keys(sec).sort()).toEqual([...BUGUN_BOLGELERI].sort());
    // telefonda bayrak yalnız Dengeli'yi değiştirir
    expect(bugunDosyalari('yuksek', true)).toEqual(bugunDosyalari('yuksek'));
  });

  test('indirme bütçesi: yarımada ≤ 1 MB, seviyeler ölçülü', () => {
    expect(statSync(`${DIZIN}/fatih.bina.bin`).size).toBeLessThanOrEqual(1024 * 1024);
    const boyut = (ds: { ad: string }[]) => ds.reduce((a, d) => a + statSync(`${DIZIN}/${d.ad}`).size, statSync(`${DIZIN}/bolge.bin`).size);
    expect(boyut(bugunDosyalari('yuksek'))).toBeLessThanOrEqual(1.4 * 1024 * 1024);
    expect(boyut(bugunDosyalari('dengeli'))).toBeLessThanOrEqual(0.5 * 1024 * 1024);
    expect(boyut(bugunDosyalari('dengeli', true))).toBeLessThanOrEqual(0.4 * 1024 * 1024);
  });

  test('üçgen bütçesi (katman tek başına): Yüksek ≤ 1 milyon, Dengeli ≤ 400 bin, telefon ≤ 300 bin', () => {
    const say = (ds: { bolge: BugunBolge; duzey: BugunDuzey; ad: string }[]) =>
      bugunUret({ heights: duz.data, w: 2, h: 2, dosyalar: ds.map((d) => ({ ...d, buf: oku(d.ad) })), alanlar: [], kara: [] }).stats.ucgen;
    expect(say(bugunDosyalari('yuksek'))).toBeLessThanOrEqual(1_000_000);
    expect(say(bugunDosyalari('dengeli'))).toBeLessThanOrEqual(400_000);
    expect(say(bugunDosyalari('dengeli', true))).toBeLessThanOrEqual(300_000);
  }, 30_000);
});

describe('bugünkü şehir: ağ', () => {
  const kare: [number, number][] = [
    [0, 0],
    [20, 0],
    [20, 20],
    [0, 20],
  ];
  const avlu: [number, number][] = [
    [6, 6],
    [14, 6],
    [14, 14],
    [6, 14],
  ];

  test.each([
    ['saat yönünde', kare, avlu],
    ['saatin tersine', [...kare].reverse(), [...avlu].reverse()],
  ] as const)('%s halka: çatı yukarı, duvarlar dışa, avlu duvarları avluya bakar', (_ad, dis, ic) => {
    const c = cozBugun(kodla([{ halkalar: [dis.map((p) => [...p] as [number, number]), ic.map((p) => [...p] as [number, number])], h: 12 }]));
    const { ag } = bugunAgi(c, duz, 'fatih', 'bina', [], []);
    expect(ag.bina).toBe(1);
    const f = yuzler(ag.position, ag.index);
    let cati = 0;
    let duvarDis = 0;
    let duvarIc = 0;
    for (const { n, c: m } of f) {
      const len = Math.hypot(...n);
      if (len < 1e-6) continue;
      if (Math.abs(n[1]) / len > 0.9) {
        expect(n[1]).toBeGreaterThan(0);
        expect(m[1]).toBeCloseTo(22, 3);
        cati++;
        continue;
      }
      expect(Math.abs(n[1]) / len).toBeLessThan(0.01);
      // avlu duvarı mı (merkeze 4 m'den yakın kenar ortası)?
      const dx = m[0] - 10;
      const dz = m[2] - 10;
      const ic2 = Math.max(Math.abs(dx), Math.abs(dz)) < 5;
      const disa = n[0] * dx + n[2] * dz;
      if (ic2) {
        expect(disa).toBeLessThan(0);
        duvarIc++;
      } else {
        expect(disa).toBeGreaterThan(0);
        duvarDis++;
      }
    }
    expect(duvarDis).toBe(8);
    expect(duvarIc).toBe(8);
    // avlulu karenin çatısı (8 köşe, 1 delik) en az 8 üçgen
    expect(cati).toBeGreaterThanOrEqual(8);
    expect(ag.ucgen).toBe(f.length);
  });

  test('taban arazinin altına iner, çatı ortalama arazi + yükseklik; renk RGBA', () => {
    const c = cozBugun(kodla([{ halkalar: [kare.map((p) => [...p] as [number, number])], h: 9, sinif: 3 }]));
    const { ag } = bugunAgi(c, duz, 'fatih', 'bina', [], []);
    const ys = [...ag.position].filter((_, i) => i % 3 === 1);
    expect(Math.min(...ys)).toBeCloseTo(8.8, 3);
    expect(Math.max(...ys)).toBeCloseTo(19, 3);
    expect(ag.renk.length).toBe((ag.position.length / 3) * 4);
    for (let i = 0; i < ag.taban.length; i += 2) {
      expect(ag.taban[i]).toBeCloseTo(8.8, 3);
      expect(ag.taban[i + 1]).toBeGreaterThanOrEqual(0);
      expect(ag.taban[i + 1]).toBeLessThanOrEqual(1);
    }
  });

  test('yamaçta bina en yüksek köşesinin zemininden yükselir: hiçbir yeri toprakta kalmaz; taban köşelerinde 0 (Faz 15 ek)', () => {
    // doğuya doğru yükselen arazi: ~%19 eğim, 20 m'lik binanın iki yanı arasında ~4 m
    const W = 1001;
    const d = new Float32Array(W * 2);
    for (let i = 0; i < W; i++) d[i] = d[W + i] = 40 + i * 3;
    const yamac = new Heightfield(W, 2, d);
    const c = cozBugun(kodla([{ halkalar: [kare.map((p) => [...p] as [number, number])], h: 12 }]));
    const { ag } = bugunAgi(c, yamac, 'fatih', 'bina', [], []);
    expect(ag.bina).toBe(1);
    const n = ag.position.length / 3;
    const ys = Array.from({ length: n }, (_, i) => ag.position[i * 3 + 1]);
    const cati = Math.max(...ys);
    let enYuksekZemin = -Infinity;
    for (let i = 0; i < n; i++) enYuksekZemin = Math.max(enYuksekZemin, yamac.at(ag.position[i * 3], ag.position[i * 3 + 2]));
    const baslar = new Set<number>();
    for (let i = 0; i < n; i++) {
      const tab = ag.taban[i * 2];
      const a = ag.renk[i * 4 + 3];
      if (ys[i] < cati) {
        expect(a).toBe(0);
        continue;
      }
      const basla = tab + a * ZEMIN_ADIM;
      // ilk karede çatı her köşede zeminin üstünde (yamaçta yarı gömülü kıymık yok), çatının altında
      expect(basla).toBeGreaterThan(enYuksekZemin);
      expect(basla).toBeLessThan(enYuksekZemin + 0.3 + ZEMIN_ADIM + 1e-4);
      expect(basla).toBeLessThanOrEqual(cati);
      baslar.add(a);
    }
    // çatı düz kalkar: bütün çatı köşeleri aynı yerden
    expect(baslar.size).toBe(1);
  });

  test('simge yapının alanındaki ve denizdeki bina atlanır; dolgu karadaysa kalır', () => {
    const c = cozBugun(kodla([{ halkalar: [kare.map((p) => [...p] as [number, number])], h: 9 }]));
    const alan = { cx: 10, cz: 10, ry: 0, lx: -30, lz: -30, hx: 30, hz: 30 };
    expect(bugunAgi(c, duz, 'fatih', 'bina', [alan], []).ag.bina).toBe(0);
    const deniz = new Heightfield(2, 2, new Float32Array([0, 0, 0, 0]));
    expect(bugunAgi(c, deniz, 'fatih', 'bina', [], []).ag.bina).toBe(0);
    const dolgu = [
      [
        [-50, -50],
        [50, -50],
        [50, 50],
        [-50, 50],
      ] as const,
    ];
    expect(bugunAgi(c, deniz, 'fatih', 'bina', [], dolgu).ag.bina).toBe(1);
  });
});

describe('bugünkü şehir: bölge ızgarası, kart, olay', () => {
  const iz = cozIzgara(oku('bolge.bin'));

  test('ızgara çözülür; bilinen yerler doğru bölgede', () => {
    expect(iz.hucre).toBe(100);
    const yer = (lat: number, lon: number) => izgaraBolgesi(iz, ...toXZ(lat, lon));
    expect(yer(41.0086, 28.9802)).toBe('fatih'); // Ayasofya
    expect(yer(41.0164, 28.9497)).toBe('fatih'); // Fatih Camii
    expect(yer(41.0256, 28.9742)).toBe('beyoglu'); // Galata Kulesi
    expect(yer(41.0475, 29.0265)).toBe('besiktas'); // Ortaköy (Beşiktaş iskelesi 41.0436: “beyoglu” bölgesinde)
    expect(yer(41.0262, 29.0155)).toBe('uskudar'); // Üsküdar iskelesi
    expect(yer(40.9905, 29.0237)).toBe('kadikoy'); // Kadıköy
    expect(yer(41.0475, 28.934)).toBe('kuzey'); // Eyüp
    // dünyanın dışı: kenar hücresi (hata yok)
    expect(BUGUN_BOLGELERI).toContain(izgaraBolgesi(iz, -1e6, 1e6));
    expect(() => cozIzgara(oku('bolge.bin').slice(0, 100))).toThrow();
  });

  test('kart: dört iddia, kaynakları tanımlı; düzeye göre plan iddiası', () => {
    for (const d of [undefined, 'bina', 'ada', 'kaba', 'uzak'] as const) {
      const k = bugunKarti(d);
      expect(k.claims.length).toBe(4);
      for (const cl of k.claims) {
        expect(EVIDENCE_ORDER).toContain(cl.level);
        for (const s of cl.sources) expect(ZAMAN_KAYNAKLARI[s], s).toBeDefined();
      }
      expect(k.claims.find((c) => c.aspect === 'plan')!.level).toBe(d && d !== 'bina' ? 'temsilî' : 'ayakta');
    }
    expect(zamanKarti('bugun:doku', 2026)?.id).toBe('bugun:doku');
    expect(zamanKarti('bugun:kaba', 2026)?.claims.find((c) => c.aspect === 'plan')?.level).toBe('temsilî');
    expect(zamanKarti('bugun:yok', 2026)).toBeNull();
  });

  test('olay listesinde geçiş yılı; yıl nesnelerinde yalnız geçişten sonra', () => {
    const o = zamanOlaylari([]).find((x) => x.kart === 'bugun:doku');
    expect(o?.yil).toBe(BUGUN_GECIS);
    expect(o?.yer).not.toBeNull();
    expect(yildakiNesneler(BUGUN_GECIS - 1)).not.toContain('bugun:doku');
    expect(yildakiNesneler(2026)).toContain('bugun:doku');
  });
});

test('ODbL atfı: bugünkü binaların göründüğü yıllarda künyede (plan kabulü, Faz 13)', () => {
  expect(bugunAtifi(BUGUN_GECIS - 1)).toBeNull();
  const a = bugunAtifi(BUGUN_GECIS);
  expect(a).toContain('OpenStreetMap');
  expect(a).toContain('ODbL');
  expect(bugunAtifi(2026)).toBe(a);
});
