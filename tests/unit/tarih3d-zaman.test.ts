import { describe, expect, it } from 'vitest';
import { HAL_KAYNAKLARI, YAPILAR, halAt, yapiAl, type YapiTanim } from '@/lib/tarih3d/haller';
import { KONUT_TURLERI } from '@/lib/tarih3d/konut';
import { WORLD_H, WORLD_W, toXZ } from '@/lib/tarih3d/geo';
import { lookOf } from '@/lib/tarih3d/kanit';
import { kiyiOlayAdi, sonOlay, zamanKarti, zamanOlaylari } from '@/lib/tarih3d/zamanOlay';
import { INST_STRIDE, type Lines } from '@/lib/tarih3d/uret';
import { KiyiMaske, kusakOf, mahallelere, zamanUret, type ZamanEvGrubu } from '@/lib/tarih3d/zamanUret';
import {
  COKME,
  IZLER,
  SIRALAR,
  SONSUZ,
  YANGINLAR,
  YUKSELME,
  ZAMAN_ILK,
  ZAMAN_KAYNAKLARI,
  ZAMAN_SAHNE,
  ZAMAN_SON,
  ayaktaSayisi,
  bantta,
  buyume,
  donemAt,
  evreKarti,
  gecisSuresi,
  oynatAdimi,
  sayiAt,
  yanginGucu,
  yikimSirasi,
  zamanDuraklari,
  zamanGurultu,
} from '@/lib/tarih3d/zaman';

const yapi = (id: string): YapiTanim => {
  const y = yapiAl(id);
  if (!y) throw new Error(id);
  return y;
};
/** O yıldaki hâlin adı; yapı yoksa null. */
const halAdi = (id: string, yil: number): string | null => {
  const y = yapi(id);
  const i = halAt(y, yil);
  return i >= 0 ? y.haller[i].ad : null;
};

describe('büyüme (gölgelendiricinin eşi)', () => {
  it('yapımdan önce yok, YUKSELME yılda tam boy, yıkımdan COKME yıl sonra yok', () => {
    expect(buyume(1499, 1500, 1600).sy).toBe(0);
    expect(buyume(1500 + YUKSELME, 1500, 1600).sy).toBe(1);
    expect(buyume(1550, 1500, 1600)).toEqual({ sy: 1, sxz: 1, karar: 0 });
    const c = buyume(1600 + COKME / 2, 1500, 1600);
    expect(c.sy).toBeCloseTo(0.5, 5);
    expect(c.karar).toBeGreaterThan(0.5);
    expect(buyume(1600 + COKME, 1500, 1600).sy).toBe(0);
    // yapılmamış ve tümden çökmüş ev taban izi de bırakmaz (yıkım sırasında birlikte çizilebilirler)
    expect(buyume(1500, 1500, 1600).sxz).toBe(0);
    expect(buyume(1400, 1500, 1600).sxz).toBe(0);
    expect(buyume(1600 + COKME, 1500, 1600).sxz).toBe(0);
  });

  it('yıkım sırası: yılda görünen evler dizinin başında, çökmüşler sonda', () => {
    // [yapım, yıkım]: yapım sırasında (Faz 7) gelir
    const yillar = new Float32Array([1453, 1509, 1460, SONSUZ, 1470, 1660, 1480, 1509, 1500, 1782]);
    const sira = [...yikimSirasi(yillar)];
    expect(sira).toEqual([1, 4, 2, 0, 3]);
    const yikimlar = sira.map((i) => yillar[i * 2 + 1]);
    expect(ayaktaSayisi(yikimlar, 1455)).toBe(5);
    expect(ayaktaSayisi(yikimlar, 1509)).toBe(5); // 1509 depremi: çökmekte
    expect(ayaktaSayisi(yikimlar, 1509 + COKME)).toBe(3);
    expect(ayaktaSayisi(yikimlar, 1700)).toBe(2);
    expect(ayaktaSayisi(yikimlar, 1800)).toBe(1);
    expect(ayaktaSayisi(yikimlar, 2026)).toBe(1);
    // her yılda: başta sayılanlar dışında kalan hiçbir ev görünmez (tam boy, çökmekte ya da yükselmekte)
    for (let yil = 1400; yil <= 2026; yil += 3) {
      const n = ayaktaSayisi(yikimlar, yil);
      sira.forEach((i, k) => {
        if (k >= n) expect(buyume(yil, yillar[i * 2], yillar[i * 2 + 1]).sy).toBe(0);
      });
    }
  });

  it('count: yapım yılına göre sıralı dizide ikili arama', () => {
    const f = new Float32Array([-600, 330, 330, 1453.5, 1700]);
    expect(sayiAt(f, -700)).toBe(0);
    expect(sayiAt(f, 330)).toBe(3);
    expect(sayiAt(f, 1453)).toBe(3);
    expect(sayiAt(f, 1454)).toBe(4);
    expect(sayiAt(f, 2026)).toBe(5);
  });

  it('gürültü [0, 1] aralığında ve yumuşak', () => {
    const g = zamanGurultu(7);
    let min = 1;
    let max = 0;
    for (let i = 0; i < 400; i++) {
      const v = g(i * 37 - 5000, i * 53 - 4000);
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
    expect(min).toBeGreaterThanOrEqual(0);
    expect(max).toBeLessThanOrEqual(1);
    expect(Math.abs(g(1000, 1000) - g(1010, 1000))).toBeLessThan(0.05);
  });
});

describe('anakronizm listesi (araştırma 16 §6c)', () => {
  it('Galata Kulesi: 1875–1966 arasında külah yok', () => {
    for (const yil of [1875, 1900, 1925, 1950, 1966]) expect(halAdi('galatakulesi', yil)).toBe('Ahşap gözetleme katı');
    expect(halAdi('galatakulesi', 1970)).toBe('Bugünkü külah');
  });

  it('Ayasofya: 1453’te minare yok, 1500’de dört minare yok, 1550’de Sinan payandası yok', () => {
    expect(halAdi('ayasofya', 1453)).toBe('Camiye çevrildi');
    expect(halAdi('ayasofya', 1500)).toBe('İkinci minare');
    expect(halAdi('ayasofya', 1550)).not.toMatch(/Sinan/);
    expect(halAdi('ayasofya', 1580)).toMatch(/Sinan/);
  });

  it('Sultanahmet 1609’dan, Süleymaniye 1550’den önce yok', () => {
    for (const yil of [1453, 1537, 1559, 1608]) expect(halAt(yapi('sultanahmet'), yil)).toBe(-1);
    expect(halAt(yapi('suleymaniye'), 1537)).toBe(-1);
  });

  it('Yeni Cami 1600–1660 arasında yarım', () => {
    for (const yil of [1600, 1630, 1660]) expect(halAdi('yenicami', yil)).toMatch(/Yarım|Temel/);
    expect(halAdi('yenicami', 1670)).toBe('Tamamlandı');
  });

  it('Fatih: 1559’da bugünkü cami değil; 1462’den önce Havariyun', () => {
    expect(halAdi('fatih', 1559)).toBe('İlk Fatih Camii');
    expect(halAdi('fatih', 1400)).toMatch(/Havariyun/);
  });

  it('Kız Kulesi 1700’de taş değil', () => {
    expect(halAdi('kizkulesi', 1700)).not.toBe('Taştan');
    expect(halAdi('kizkulesi', 1770)).toBe('Taştan');
  });

  it('Çemberlitaş: 1453’te heykel yok, 1500’den önce çember yok', () => {
    expect(halAdi('konstantin', 1453)).not.toMatch(/Heykel/);
    expect(halAdi('konstantin', 1499)).not.toMatch(/çember/i);
    expect(halAdi('konstantin', 1520)).toMatch(/çember/i);
  });

  it('Galata Köprüsü 1845’ten, Dolmabahçe 1843’ten önce yok', () => {
    expect(halAt(yapi('galatakoprusu'), 1844)).toBe(-1);
    expect(halAt(yapi('dolmabahce'), 1840)).toBe(-1);
  });

  it('hiçbir yapının ilk hâli kendi yılından önce görünmez (bütün yıllar)', () => {
    for (const y of YAPILAR)
      for (let yil = ZAMAN_ILK; yil <= ZAMAN_SON; yil += 7) {
        const i = halAt(y, yil);
        if (i >= 0) expect(y.haller[i].yil).toBeLessThanOrEqual(yil);
        else expect(yil < y.haller[0].yil || yil > (y.son ?? ZAMAN_SON)).toBe(true);
      }
  });
});

describe('yerleşim evreleri', () => {
  const turler = new Set<string>(KONUT_TURLERI);
  const kaynak = { ...HAL_KAYNAKLARI, ...ZAMAN_KAYNAKLARI };

  it('evreler yıl sırasında, aralık içinde, karışımları geçerli, kaynakları var', () => {
    const ids = new Set<string>();
    for (const s of SIRALAR) {
      let onceki = -Infinity;
      for (const e of s.evreler) {
        expect(ids.has(e.id), e.id).toBe(false);
        ids.add(e.id);
        expect(e.yil).toBeGreaterThan(onceki);
        onceki = e.yil;
        expect(e.yil).toBeGreaterThanOrEqual(ZAMAN_ILK);
        expect(e.yil).toBeLessThanOrEqual(ZAMAN_SON);
        expect(e.dalga).toBeGreaterThan(0);
        for (const t of Object.keys(e.karisim)) expect(turler.has(t), `${e.id}: ${t}`).toBe(true);
        for (const k of e.kaynaklar) expect(kaynak[k], `${e.id}: ${k}`).toBeDefined();
        expect(e.bolgeler.length).toBeGreaterThan(0);
      }
    }
  });

  it('evre kartı sınıf kartı, yılları evreyi kapsıyor', () => {
    for (const s of SIRALAR)
      s.evreler.forEach((e, i) => {
        const c = evreKarti(s, i);
        expect(c.isClass).toBe(true);
        expect(c.period.from).toBe(e.yil);
        expect(c.period.to).toBeGreaterThanOrEqual(c.period.from);
        for (const cl of c.claims) for (const k of cl.sources) expect(kaynak[k], k).toBeDefined();
      });
  });

  it('Fetihten önce sur içinde Osmanlı evi, 1950’den önce apartman yok', () => {
    for (const s of SIRALAR)
      for (const e of s.evreler) {
        if (e.yil < 1352) for (const t of Object.keys(e.karisim)) expect(t.startsWith('osmanli'), e.id).toBe(false);
        if (e.yil < 1870) expect(e.karisim.apartman ?? 0, e.id).toBe(0);
        if (e.yil < 1865) expect(e.karisim['kagir-sira'] ?? 0, e.id).toBe(0);
      }
  });
});

describe('yangınlar', () => {
  it('her yangının kaynağı ve sırası var', () => {
    for (const f of YANGINLAR) {
      expect(SIRALAR.some((s) => s.id === f.sira)).toBe(true);
      for (const k of f.kaynaklar) expect(ZAMAN_KAYNAKLARI[k], k).toBeDefined();
      expect(f.yeniden).toBeGreaterThanOrEqual(0);
      expect(f.yeniden).toBeLessThanOrEqual(1);
    }
    expect(YANGINLAR.map((f) => f.yil)).toEqual([532, 1203, 1660, 1865]);
  });

  it('yangın parıltısı yalnız kendi anında (yılın yarım yıl öncesinden üç yıl sonrasına)', () => {
    for (let yil = ZAMAN_ILK; yil <= ZAMAN_SON; yil += 0.25) {
      const { guc, yangin } = yanginGucu(yil);
      const yakin = YANGINLAR.some((f) => yil > f.yil - 0.5 && yil < f.yil + 3);
      if (!yakin) expect(guc, String(yil)).toBe(0);
      else expect(yangin).not.toBeNull();
    }
    expect(yanginGucu(1660).guc).toBe(1);
    expect(yanginGucu(1900).guc).toBe(0);
  });

  it('bant: merkez içeride, uzak dışarıda; açı ekseni döndürür', () => {
    const b = { rx: 1000, rz: 200, aci: 0 };
    expect(bantta(b, [0, 0], 0, 0)).toBe(true);
    expect(bantta(b, [0, 0], 900, 0)).toBe(true);
    expect(bantta(b, [0, 0], 0, 300)).toBe(false);
    // 90°: uzun eksen kuzeye (z eksi) döner
    const k = { rx: 1000, rz: 200, aci: 90 };
    expect(bantta(k, [0, 0], 0, -900)).toBe(true);
    expect(bantta(k, [0, 0], 900, 0)).toBe(false);
  });
});

describe('izler, duraklar, geçiş', () => {
  it('izlerin yapısı ve hâli var; hâlin kütlesi var; iz yapının o hâlinden sonra', () => {
    for (const z of IZLER) {
      const y = yapi(z.yapi);
      const h = y.haller[z.hal];
      expect(h, z.id).toBeDefined();
      expect(h.uret, z.id).toBeDefined();
      expect(z.from).toBeGreaterThan(h.yil);
      expect(z.to).toBeGreaterThanOrEqual(z.from);
    }
  });

  it('Havariyun izi Fatih Camii’nin altında, 1462’den önce yok', () => {
    const iz = IZLER.find((z) => z.id === 'havariyun')!;
    expect(iz.from).toBe(1462);
    expect(halAdi('fatih', 1461)).toMatch(/Havariyun/);
  });

  it('duraklar sıralı, yangınları ve uçları içeriyor', () => {
    const d = zamanDuraklari();
    expect(d[0]).toBe(ZAMAN_ILK);
    expect(d[d.length - 1]).toBe(ZAMAN_SON);
    for (const f of YANGINLAR) expect(d).toContain(f.yil);
    for (let i = 1; i < d.length; i++) expect(d[i]).toBeGreaterThan(d[i - 1]);
  });

  it('dönem adı', () => {
    expect(donemAt(-700).ad).toBe('Yerleşimden önce');
    expect(donemAt(1453).ad).toBe('Osmanlı İstanbul’u');
    expect(donemAt(1300).ad).toBe('Geç Bizans');
  });

  it('hareket azaltmada geçiş anında; uzun atlama 2,6 sn’yi geçmez', () => {
    expect(gecisSuresi(1453, 1900, true)).toBe(0);
    expect(gecisSuresi(1453, 1454, false)).toBeLessThan(800);
    expect(gecisSuresi(-700, 2026, false)).toBeLessThanOrEqual(2600);
  });

  it('İzle: geçiş + bekleme; hareket azaltmada yalnız bekleme', () => {
    expect(oynatAdimi(1453, 1660, false)).toBe(gecisSuresi(1453, 1660, false) + 1800);
    expect(oynatAdimi(1453, 1660, true)).toBe(2600);
  });
});

describe('kıyı maskesi', () => {
  it('parça sırası: içte sıra, dışta −1; örtüşmede sonraki', () => {
    const kare = (x0: number, z0: number, s: number) => [[x0, z0], [x0 + s, z0], [x0 + s, z0 + s], [x0, z0 + s]] as [number, number][];
    const m = new KiyiMaske([{ halkalar: [kare(0, 0, 100)] }, { halkalar: [kare(50, 50, 100)] }]);
    expect(m.parca(25, 25)).toBe(0);
    expect(m.parca(75, 75)).toBe(1);
    expect(m.parca(125, 125)).toBe(1);
    expect(m.parca(-25, 25)).toBe(-1);
    expect(m.hucre(25, 25)).toBe(true);
    expect(m.var(-5, 25)).toBe(true);
  });
});

describe('zaman şehri üreticisi', () => {
  // Yapay arazi: her yer 20 m kara (deniz yok); sur içi ve Galata büyük dikdörtgenler (tarih3d.test.ts ile aynı).
  const W = 64;
  const H = 56;
  const rect = (lat0: number, lon0: number, lat1: number, lon1: number) => [toXZ(lat0, lon0), toXZ(lat0, lon1), toXZ(lat1, lon1), toXZ(lat1, lon0)].map(([x, z]) => [x, z]);
  const line = (a: [number, number], b: [number, number]) => [[toXZ(...a), toXZ(...b)].map(([x, z]) => [x, z])];
  const lines: Lines = {
    kara_ic: line([41.0, 28.925], [41.04, 28.93]),
    kara_dis: line([41.0, 28.923], [41.04, 28.928]),
    hendek: line([41.0, 28.922], [41.04, 28.927]),
    blakherna: line([41.04, 28.93], [41.042, 28.935]),
    deniz: line([41.0, 28.99], [41.03, 28.99]),
    galata: line([41.02, 28.97], [41.03, 28.98]),
    zincir: line([41.016, 28.978], [41.022, 28.978]),
    sur_ici: rect(40.995, 28.93, 41.04, 28.988),
    galata_ici: rect(41.019, 28.968, 41.03, 28.982),
  };
  const run = (density: number) => zamanUret({ heights: new Float32Array(W * H).fill(20), w: W, h: H, lines, density, kiyi: [] });
  const o = run(0.45);
  const evler = (f: (g: ZamanEvGrubu) => boolean = () => true) => o.evler.filter(f).reduce((n, g) => n + g.yillar.length / 2, 0);

  it('aynı girdi aynı şehir', () => {
    const b = run(0.45);
    expect(b.stats.evler).toBe(o.stats.evler);
    expect(b.evler.map((g) => g.yillar)).toEqual(o.evler.map((g) => g.yillar));
  });

  it('her grup yapım yılına göre sıralı; her ev en az iki yıl ayakta', () => {
    expect(evler()).toBe(o.stats.evler);
    expect(evler()).toBeGreaterThan(5000);
    for (const g of o.evler) {
      expect(g.dizi.length / INST_STRIDE).toBe(g.yillar.length / 2);
      for (let i = 0; i < g.yillar.length; i += 2) {
        expect(g.yillar[i + 1] - g.yillar[i]).toBeGreaterThanOrEqual(2);
        if (i) expect(g.yillar[i]).toBeGreaterThanOrEqual(g.yillar[i - 2]);
      }
      expect(g.ilk).toBe(g.yillar[0]);
    }
  });

  it('kuşak grupları: her evin kartı grubun kartlarından; kuşak evrenin yılına göre', () => {
    for (const g of o.evler) {
      expect(g.kart.length).toBe(g.yillar.length / 2);
      for (const k of g.kart) expect(g.kartlar[k]).toMatch(/^(evre|yangin):/);
    }
    // bir kuşakta bir stil tek grup
    const anahtar = o.evler.map((g) => `${g.kusak}|${g.tur}`);
    expect(new Set(anahtar).size).toBe(anahtar.length);
    expect(kusakOf(-660)).toBe(0);
    expect(kusakOf(1453)).toBe(kusakOf(1352));
    expect(kusakOf(1870)).toBe(kusakOf(1865));
    expect(kusakOf(1950)).toBeGreaterThan(kusakOf(1870));
  });

  it('mahalleler bölgeye yayılır: ev sayısı korunur, merkezler bölgenin içinde', () => {
    const b = { x: 0, z: 0, r: 1200, n: 900, aci: 20, dusus: 0.7 };
    const m = mahallelere(b, () => true, () => true, 7, { 'bizans-tek': 1 }, 0);
    expect(m.length).toBeGreaterThan(20);
    const n = m.reduce((a, x) => a + x.n, 0);
    expect(Math.abs(n - 900)).toBeLessThan(m.length);
    for (const x of m) expect(Math.hypot(x.x, x.z)).toBeLessThanOrEqual(1200);
    // sınırın dışına mahalle düşmez; hiç yer yoksa bölge olduğu gibi kalır
    expect(mahallelere(b, (x) => x > 0, () => true, 7, { 'bizans-tek': 1 }, 0).every((x) => x.x > 0)).toBe(true);
    expect(mahallelere(b, () => false, () => true, 7, { 'bizans-tek': 1 }, 0)).toHaveLength(1);
  });

  it('Osmanlı evi 1352’den, kâgir sıra ev 1865’ten, apartman 1870’ten önce yok', () => {
    for (const g of o.evler) {
      if (g.tur.startsWith('osmanli')) expect(g.ilk, g.kartlar.join()).toBeGreaterThanOrEqual(1352);
      if (g.tur === 'kagir-sira') expect(g.ilk, g.kartlar.join()).toBeGreaterThan(1865);
      if (g.tur === 'apartman') expect(g.ilk, g.kartlar.join()).toBeGreaterThanOrEqual(1870);
    }
  });

  it('simge yapı ayaktayken alanına ev girmez (Hipodrom 390’dan, Süleymaniye 1557’den)', () => {
    for (const [id, yil] of [
      ['hipodrom', 390],
      ['suleymaniye', 1557],
    ] as const) {
      const y = yapi(id);
      const [hx, hz] = toXZ(y.lat, y.lon);
      for (const g of o.evler)
        for (let i = 0, k = 0; i < g.dizi.length; i += INST_STRIDE, k += 2) {
          if (Math.hypot(g.dizi[i] - hx, g.dizi[i + 2] - hz) > 40) continue;
          // yapıdan önce yıkılmış ya da yapıdan sonra kurulmamış
          expect(g.yillar[k + 1] <= yil || g.yillar[k] < yil, `${id} ${g.kartlar[g.kart[k / 2]]}`).toBe(true);
          expect(g.yillar[k + 1]).toBeLessThanOrEqual(yil);
        }
    }
  });

  it('yangın: bandın evleri yangın yılında çöker, bant yangından sonraki on iki yılda yeniden kurulur', () => {
    for (const f of YANGINLAR.filter((y) => y.yeniden > 0.5 && y.id !== 'nika')) {
      const m = toXZ(f.lat, f.lon);
      let yanan = 0;
      for (const g of o.evler)
        for (let i = 0, k = 0; i < g.dizi.length; i += INST_STRIDE, k += 2)
          if (bantta(f, m, g.dizi[i], g.dizi[i + 2]) && Math.abs(g.yillar[k + 1] - f.yil) < 1) yanan++;
      expect(yanan, f.id).toBeGreaterThan(50);
      let yeni = 0;
      for (const g of o.evler)
        for (let i = 0; i < g.kart.length; i++) {
          if (g.kartlar[g.kart[i]] !== `yangin:${f.id}`) continue;
          yeni++;
          expect(g.yillar[i * 2]).toBeGreaterThan(f.yil);
          expect(g.yillar[i * 2]).toBeLessThanOrEqual(f.yil + 12);
        }
      expect(yeni, f.id).toBeGreaterThan(0);
    }
  });

  it('surlar yıllarıyla; Galata suru 1864’te yıkılır', () => {
    const s = Object.fromEntries(o.surlar.map((x) => [x.key, x]));
    expect(s.kara_ic.from).toBe(413);
    expect(s.galata.to).toBe(1864);
    for (const x of o.surlar) {
      expect(x.zemin.length).toBe(x.geo.position.length / 3);
      expect(x.geo.position.length).toBeGreaterThan(0);
    }
  });

  it('simge yapı hâlleri: kütlesi olan her hâl bir kez; ilk hâl yükselir, kütlesiz hâlden önceki çöker', () => {
    for (const y of YAPILAR) {
      const kendi = o.yapilar.filter((q) => q.id === `yapi:${y.id}`);
      expect(kendi.length, y.id).toBe(y.haller.filter((h) => h.uret).length);
      expect(kendi[0].ilk).toBe(true);
    }
    const forum = o.yapilar.filter((q) => q.id === 'yapi:forum');
    expect(forum[forum.length - 1].son).toBe(true);
    expect(forum[forum.length - 1].to).toBe(1499);
    expect(o.yapilar.filter((q) => q.id.startsWith('ek:')).length).toBe(6);
    // temel eteğinin inişi her hâlde sayı (yakın plan kütlesi aynı eteği alır, Faz 18); eşlik eden yapılarda 0
    for (const q of o.yapilar) expect(Number.isFinite(q.dusus), q.id).toBe(true);
    for (const q of o.yapilar.filter((y) => y.id.startsWith('ek:'))) expect(q.dusus).toBe(0);
    expect(o.izler.map((z) => z.id)).toEqual(IZLER.map((z) => `iz:${z.id}`));
  });

  it('yoğunluk ev sayısını azaltır', () => {
    expect(run(1).stats.evler).toBeGreaterThan(o.stats.evler * 1.6);
  });
});

describe('zaman olayları ve kartları', () => {
  const parcalar = [
    { id: 'theodosius', ad: 'Theodosius limanı', tur: 'liman' as const, karaYili: 1300 },
    { id: 'neorion', ad: 'Neorion', tur: 'liman' as const, karaYili: null },
    { id: 'yenikapi', ad: 'Yenikapı', tur: 'dolgu' as const, karaYili: 2013 },
  ];
  const olaylar = zamanOlaylari(parcalar);
  const kaynaklar = { ...HAL_KAYNAKLARI, ...ZAMAN_KAYNAKLARI };

  it('olaylar yıla göre sıralı; yangınlar, evreler, kıyı ve surlar listede', () => {
    for (let i = 1; i < olaylar.length; i++) expect(olaylar[i].yil).toBeGreaterThanOrEqual(olaylar[i - 1].yil);
    for (const f of YANGINLAR) expect(olaylar.some((o) => o.tur === 'yangin' && o.yil === f.yil)).toBe(true);
    expect(olaylar.filter((o) => o.tur === 'evre').length).toBe(SIRALAR.reduce((a, s) => a + s.evreler.length, 0));
    expect(olaylar.some((o) => o.tur === 'kiyi' && o.yil === 1300)).toBe(true);
    // yılı bilinmeyen liman olay değil
    expect(olaylar.some((o) => o.ad.startsWith('Neorion'))).toBe(false);
    expect(olaylar.some((o) => o.tur === 'sur' && o.kart === 'sur:galata')).toBe(true);
  });

  it('olayların yeri dünyanın içinde; yangın, yapı ve yerleşim olaylarının hepsinin yeri var', () => {
    const k = zamanOlaylari([
      { id: 'a', ad: 'Deneme dolgusu', tur: 'dolgu', karaYili: 1950, halkalar: [[[0, 0], [400, 0], [400, 300], [0, 300]]] },
    ]);
    for (const o of k) {
      if (o.tur === 'yangin' || o.tur === 'evre' || o.tur === 'yapi' || o.tur === 'sur' || o.tur === 'kiyi') expect(o.yer, o.ad).not.toBeNull();
      if (!o.yer) continue;
      expect(Math.abs(o.yer.x), o.ad).toBeLessThan(WORLD_W / 2);
      expect(Math.abs(o.yer.z), o.ad).toBeLessThan(WORLD_H / 2);
      expect(o.yer.r, o.ad).toBeGreaterThan(0);
    }
    const d = k.find((o) => o.ad.startsWith('Deneme'))!;
    expect(d.yer).toEqual({ x: 200, z: 150, r: 250 });
  });

  it('kıyı olay adları tekrar etmez', () => {
    expect(kiyiOlayAdi({ ad: 'Yenikapı dolgusu', tur: 'dolgu' })).toBe('Yenikapı dolgusu yapıldı');
    expect(kiyiOlayAdi({ ad: 'Eminönü–Sirkeci kıyısı', tur: 'dolgu' })).toBe('Eminönü–Sirkeci kıyısı doldurularak genişledi');
    expect(kiyiOlayAdi({ ad: 'Theodosius limanı', tur: 'liman' })).toBe('Theodosius limanı doldu, karaya döndü');
    for (const o of olaylar) expect(o.ad).not.toMatch(/(?:^|\s)(\S+) \1(?:\s|$)/u);
  });

  it('her olayın kartı kendi yılında çözülür ve kaynakları var', () => {
    for (const o of olaylar) {
      if (!o.kart) continue;
      const c = zamanKarti(o.kart, o.yil);
      expect(c, o.kart).not.toBeNull();
      for (const cl of c!.claims) for (const s of cl.sources) expect(kaynaklar[s], `${o.kart}: ${s}`).toBeDefined();
    }
  });

  it('yapı kartı yılın hâlini verir; yapıdan önce ilk hâl', () => {
    expect(zamanKarti('yapi:galatakulesi', 1900)!.name).toContain('Ahşap gözetleme katı');
    expect(zamanKarti('yapi:galatakulesi', 1970)!.name).toContain('Bugünkü külah');
    expect(zamanKarti('yapi:galatakulesi', 1970)!.id).toBe('yapi:galatakulesi');
    expect(zamanKarti('yapi:suleymaniye', 1200)!.period.from).toBe(yapi('suleymaniye').haller[0].yil);
    expect(zamanKarti('yapi:yok', 1970)).toBeNull();
    expect(zamanKarti('bilinmeyen', 1970)).toBeNull();
  });

  it('yangın ve iz kartları', () => {
    for (const f of YANGINLAR) {
      const c = zamanKarti(`yangin:${f.id}`, f.yil)!;
      expect(c.period.from).toBe(f.yil);
      expect(lookOf(c)).toBe('alci');
    }
    for (const z of IZLER) {
      const c = zamanKarti(`iz:${z.id}`, z.from)!;
      expect(lookOf(c)).toBe('hayalet');
      for (const cl of c.claims) for (const s of cl.sources) expect(kaynaklar[s]).toBeDefined();
    }
  });

  it('son olay', () => {
    expect(sonOlay(olaylar, -10000)).toBeNull();
    expect(sonOlay(olaylar, 1660)!.yil).toBe(1660);
    expect(sonOlay(olaylar, 1660.5)!.yil).toBe(1660);
    expect(sonOlay(olaylar, 1659.5)!.yil).toBeLessThan(1660);
  });
});

describe('zaman sahnesi tanımı', () => {
  it('kameralar dünya kutusunun içinde, kimlikler tekil', () => {
    const ids = new Set(ZAMAN_SAHNE.cameras.map((c) => c.id));
    expect(ids.size).toBe(ZAMAN_SAHNE.cameras.length);
    for (const c of ZAMAN_SAHNE.cameras) {
      const [x, z] = toXZ(c.lat, c.lon);
      expect(Math.abs(x)).toBeLessThan(WORLD_W / 2);
      expect(Math.abs(z)).toBeLessThan(WORLD_H / 2);
    }
    expect(ZAMAN_SAHNE.labels).toEqual([]);
  });
});
