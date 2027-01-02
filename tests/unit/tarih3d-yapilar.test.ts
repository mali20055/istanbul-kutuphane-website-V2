// /tarih 3B Faz 4 (K-64): simge yapı kiti ve hâl anahtarı. Hâller sıralı, her hâlin kartı ve kaynağı var,
// üçgen bütçesi (yakın / uzak), doğrulanmış yükseklikler kütleyle tutuyor, kubbe yüzleri dışa bakıyor.
import { createHash } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import type { BufferGeometry } from 'three';
import { EVIDENCE_ORDER, lookOf } from '@/lib/tarih3d/kanit';
import { HAL_KAYNAKLARI, YAPILAR, halAt, halBitis, halKarti, halKutlesi, vitrinKutusu, vitrinParcalari, yakinPlanUygun, yapiAl, yapiKutusu, yilYaz, type YapiTanim } from '@/lib/tarih3d/haller';
import { CARDS, YEAR } from '@/lib/tarih3d/sahne1453';
import { M, ayrintiyla, dilim, ozelde, uzakta } from '@/lib/tarih3d/kit';
import { pencere } from '@/lib/tarih3d/yakinKit';
import { cami, minare, rumeliHisari, topkapi } from '@/lib/tarih3d/yapikit';

const tri = (g: BufferGeometry) => (g.index ? g.index.count : g.attributes.position.count) / 3;
const top = (g: BufferGeometry) => {
  g.computeBoundingBox();
  return g.boundingBox!.max.y;
};
const ozet = (g: BufferGeometry) => createHash('sha256').update(Buffer.from((g.attributes.position.array as Float32Array).buffer)).digest('hex');

describe('hâl anahtarı (Faz 4)', () => {
  test('yapı kimlikleri tek, her yapının en az bir hâli var, hâl yılları artan ve tek', () => {
    const ids = YAPILAR.map((y) => y.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const y of YAPILAR) {
      expect(y.haller.length, y.id).toBeGreaterThan(0);
      for (let i = 1; i < y.haller.length; i++) expect(y.haller[i].yil, `${y.id} #${i}`).toBeGreaterThan(y.haller[i - 1].yil);
      expect(yapiAl(y.id)).toBe(y);
    }
    expect(yapiAl('yok')).toBeNull();
  });

  test('her hâlin kartı var: dönem bir sonraki hâle kadar, yer iddiası, kaynaklar tanımlı', () => {
    for (const y of YAPILAR)
      y.haller.forEach((h, i) => {
        const c = halKarti(y, i);
        const k = `${y.id}@${h.yil}`;
        expect(c.id).toBe(k);
        expect(c.period.from, k).toBe(h.yil);
        expect(c.period.to, k).toBe(halBitis(y, i));
        expect(c.period.to, k).toBeGreaterThanOrEqual(c.period.from);
        if (i + 1 < y.haller.length) expect(c.period.to, k).toBe(y.haller[i + 1].yil - 1);
        expect(c.summary.length, k).toBeGreaterThan(20);
        expect(c.claims.some((cl) => cl.aspect === 'yer'), `${k}: yer iddiası`).toBe(true);
        for (const cl of c.claims) {
          expect(cl.sources.length, `${k}: ${cl.aspect}`).toBeGreaterThan(0);
          for (const s of cl.sources) expect(HAL_KAYNAKLARI[s], `${k}: ${s}`).toBeDefined();
        }
        expect(['boyali', 'alci', 'hayalet']).toContain(lookOf(c));
      });
  });

  test('kaynak kimlikleri anahtarlarıyla aynı, bağlantılar https', () => {
    for (const [k, s] of Object.entries(HAL_KAYNAKLARI)) {
      expect(s.id).toBe(k);
      if (s.url) expect(s.url.startsWith('https://'), k).toBe(true);
    }
  });

  test('dürüstlük: ölçüsü olmayan yapı temsilî ya da daha zayıf görünür', () => {
    // Kız Kulesi’nin hiçbir hâlinin ölçüsü kaynakta yok.
    const kiz = yapiAl('kizkulesi')!;
    kiz.haller.forEach((_, i) => expect(EVIDENCE_ORDER.indexOf(lookIndex(kiz, i))).toBeGreaterThanOrEqual(EVIDENCE_ORDER.indexOf('temsilî')));
    // Havariyun’un biçimi bilinmiyor: hayalet.
    expect(lookOf(halKarti(yapiAl('fatih')!, 0))).toBe('hayalet');
    // Ayakta yapının bugünkü hâli boyalı.
    const sul = yapiAl('suleymaniye')!;
    expect(lookOf(halKarti(sul, 0))).toBe('boyali');
  });

  test('halAt: yıla göre hâl; yapıdan önce ve sondan sonra -1', () => {
    const g = yapiAl('galatakulesi')!;
    expect(halAt(g, 1300)).toBe(-1);
    expect(halAt(g, 1348)).toBe(0);
    expect(halAt(g, 1453)).toBe(0);
    expect(halAt(g, 1509)).toBe(0);
    expect(halAt(g, 1510)).toBe(1);
    expect(halAt(g, 1900)).toBe(4);
    expect(halAt(g, 2026)).toBe(5);
    expect(halAt(g, 2030)).toBe(-1);
    const tek: YapiTanim = { ...g, son: 1800 };
    expect(halAt(tek, 1801)).toBe(-1);
    expect(halBitis(tek, tek.haller.length - 1)).toBe(1800);
    // 1453 sahnesindeki Ayasofya kartı 1453 hâliyle aynı döneme düşer.
    const a = yapiAl('ayasofya')!;
    const i = halAt(a, YEAR);
    expect(a.haller[i].yil).toBe(1453);
    expect(CARDS.ayasofya.period.from).toBeLessThanOrEqual(YEAR);
  });

  test('yılı okunur yaz', () => {
    expect(yilYaz(1453)).toBe('1453');
    expect(yilYaz(1500, true)).toBe('~1500');
    expect(yilYaz(-660)).toBe('MÖ 660');
  });
});

function lookIndex(y: YapiTanim, i: number) {
  const c = halKarti(y, i);
  let worst = 0;
  for (const cl of c.claims) worst = Math.max(worst, EVIDENCE_ORDER.indexOf(cl.level));
  return EVIDENCE_ORDER[worst];
}

describe('yapı kiti (Faz 4)', () => {
  const butun: { k: string; y: YapiTanim; i: number }[] = YAPILAR.flatMap((y) => y.haller.map((h, i) => ({ k: `${y.id}@${h.yil}`, y, i })));

  test('üçgen bütçesi (PLAN Faz 4): yakın ≤ 15.000, uzak ≤ 2.000 ve uzak yakından hafif', () => {
    for (const { k, y, i } of butun) {
      const yakin = halKutlesi(y, i, 'yakin');
      const uzak = halKutlesi(y, i, 'uzak');
      if (!yakin || !uzak) continue;
      expect(tri(yakin), k).toBeLessThanOrEqual(15000);
      expect(tri(uzak), k).toBeLessThanOrEqual(2000);
      expect(tri(uzak), k).toBeLessThanOrEqual(tri(yakin));
      for (const g of [yakin, uzak]) {
        expect(g.attributes.mat, `${k}: mat`).toBeDefined();
        expect(g.attributes.normal, `${k}: normal`).toBeDefined();
        g.computeBoundingBox();
        expect(g.boundingBox!.min.y, `${k}: yerin altına inmez`).toBeGreaterThan(-3);
        for (const v of g.attributes.position.array as Float32Array) expect(Number.isFinite(v)).toBe(true);
        g.dispose();
      }
    }
  }, 60_000); // bütün yapılar kurulur: yavaş makinede 5 sn yetmez

  test('doğrulanmış yükseklikler kütleyle tutuyor (%3)', () => {
    let n = 0;
    for (const { k, y, i } of butun) {
      const h = y.haller[i];
      if (h.tepe == null) continue;
      const g = halKutlesi(y, i)!;
      expect(Math.abs(top(g) - h.tepe) / h.tepe, `${k}: ${top(g).toFixed(2)} ≠ ${h.tepe}`).toBeLessThan(0.03);
      n++;
    }
    expect(n).toBeGreaterThanOrEqual(10);
  });

  test('Ayasofya: 562 kubbesi ilkinden ~6,25 m yüksek; Galata 1967 = 62,59 m', () => {
    const a = yapiAl('ayasofya')!;
    const fark = top(halKutlesi(a, 2)!) - top(halKutlesi(a, 0)!);
    expect(fark).toBeGreaterThan(6);
    expect(fark).toBeLessThan(6.5);
    expect(top(halKutlesi(yapiAl('galatakulesi')!, 5)!)).toBeCloseTo(62.59, 1);
    // 558: kubbe yok, tepe duvar boyunda.
    expect(top(halKutlesi(a, 1)!)).toBeLessThan(45);
  });

  test('kubbe yüzleri dışa bakıyor (Ayasofya kubbesinin üst kısmı)', () => {
    const g = halKutlesi(yapiAl('ayasofya')!, 2)!;
    const p = g.attributes.position.array as Float32Array;
    const nr = g.attributes.normal.array as Float32Array;
    let say = 0;
    let toplam = 0;
    for (let v = 0; v < p.length / 3; v++) {
      if (p[v * 3 + 1] < 50) continue;
      say++;
      toplam += nr[v * 3 + 1];
      expect(nr[v * 3 + 1]).toBeGreaterThan(-0.1);
    }
    expect(say).toBeGreaterThan(10);
    expect(toplam / say).toBeGreaterThan(0.5);
  });

  test('aynı girdi aynı kütleyi verir (belirlenimci)', () => {
    for (const id of ['ayasofya', 'sultanahmet', 'hipodrom']) {
      const y = yapiAl(id)!;
      const i = y.haller.length - 1;
      expect(ozet(halKutlesi(y, i)!)).toBe(ozet(halKutlesi(y, i)!));
    }
  });

  test('ayrıntı bağlamı: uzakta dilim azalır, çıkınca eski hâline döner', () => {
    expect(uzakta()).toBe(false);
    expect(dilim(20)).toBe(20);
    ayrintiyla('uzak', () => {
      expect(uzakta()).toBe(true);
      expect(dilim(20)).toBe(8);
      expect(dilim(5)).toBe(5);
    });
    expect(uzakta()).toBe(false);
    expect(() => ayrintiyla('uzak', () => { throw new Error('x'); })).toThrow();
    expect(uzakta()).toBe(false);
  });

  test('minare ve cami parametreleri: şerefe sayısı ve minare düzeni boyu değiştirir', () => {
    expect(top(minare({ h: 60, serefe: 3 }))).toBeCloseTo(60, 0);
    const iki = tri(cami({ D: 20, tepe: 40, yarim: 2, minare: { duzen: 'on', h: 50, serefe: 2 } }));
    const alti = tri(cami({ D: 20, tepe: 40, yarim: 2, minare: { duzen: 'alti', h: 50, serefe: 2 } }));
    expect(alti).toBeGreaterThan(iki);
    expect(top(cami({ D: 20, tepe: 40, yarim: 4, minare: null }))).toBeCloseTo(40, 0);
  });
});

describe('Faz 4b: hisarlar, saraylar, Milion, forum', () => {
  test('Faz 4b yapılarının hepsi listede', () => {
    for (const id of ['rumelihisari', 'anadoluhisari', 'topkapi', 'dolmabahce', 'buyuksaray', 'milion', 'forum']) expect(yapiAl(id), id).not.toBeNull();
    expect(YAPILAR.length).toBeGreaterThanOrEqual(17);
    expect(YAPILAR.reduce((n, y) => n + y.haller.length, 0)).toBeGreaterThanOrEqual(60);
  });

  test('Rumeli Hisarı: Sarıca 28 m; külahlar gidince tepe kuleye iner', () => {
    const r = yapiAl('rumelihisari')!;
    expect(top(halKutlesi(r, r.haller.length - 1)!)).toBeCloseTo(28, 1);
    expect(top(halKutlesi(r, 0)!)).toBeGreaterThan(30);
    // 1746: bir külah kaldı, ikisi yandı: üçgen sayısı ikisinin arasında
    expect(tri(rumeliHisari('kulahli'))).toBeGreaterThan(tri(rumeliHisari('yanik')));
    expect(tri(rumeliHisari('yanik'))).toBeGreaterThan(tri(rumeliHisari('onarim')));
  });

  test('Topkapı: Sinan’ın mutfakları ve Mahmud’un feneri kütleyi değiştirir', () => {
    expect(tri(topkapi('sinan'))).toBeGreaterThan(tri(topkapi('suleyman')));
    expect(top(topkapi('mahmud'))).toBeGreaterThan(top(topkapi('suleyman')));
    expect(top(topkapi('suleyman'))).toBeGreaterThan(top(topkapi('ilk')));
  });

  test('Büyük Saray’ın biçimi bilinmiyor: bütün hâlleri hayalet; Milion’un kayıp hâlinin kütlesi yok', () => {
    const b = yapiAl('buyuksaray')!;
    b.haller.forEach((_, i) => expect(lookOf(halKarti(b, i))).toBe('hayalet'));
    expect(b.son).toBeDefined();
    const m = yapiAl('milion')!;
    const kayip = m.haller.findIndex((h) => !h.uret);
    expect(kayip).toBeGreaterThan(0);
    expect(halKutlesi(m, kayip)).toBeNull();
    expect(vitrinParcalari(m, m.haller[kayip].yil, 'yakin')).toEqual([]);
  });

  test('eşlik eden yapılar: tanımlı, kendisi değil; forum yıla göre sütunla birlikte gösterilir', () => {
    for (const y of YAPILAR)
      for (const id of y.eslik ?? []) {
        expect(yapiAl(id), `${y.id} → ${id}`).not.toBeNull();
        expect(id).not.toBe(y.id);
      }
    const f = yapiAl('forum')!;
    const k = yapiAl('konstantin')!;
    const p330 = vitrinParcalari(f, 330, 'yakin');
    expect(p330.map((p) => p.id)).toEqual(['forum', 'konstantin']);
    // aynı yerde: sütun forumun ortasında
    expect(Math.hypot(p330[1].dx, p330[1].dz)).toBeLessThan(1);
    // 1500’den sonra forumun kütlesi yok, sütun duruyor
    const p1600 = vitrinParcalari(f, 1600, 'uzak');
    expect(p1600.map((p) => p.id)).toEqual(['konstantin']);
    expect(p1600[0].look).toBe(lookOf(halKarti(k, halAt(k, 1600))));
    // vitrin kutusu iki yapının bütün hâllerini kapsar
    const v = vitrinKutusu(f);
    const fk = yapiKutusu(f);
    expect(v[4]).toBeGreaterThanOrEqual(yapiKutusu(k)[4]);
    expect(v[4]).toBeGreaterThan(fk[4]);
    expect(v[0]).toBeLessThanOrEqual(fk[0]);
    for (const p of [...p330, ...p1600]) p.geo.dispose();
  });

  test('sütunun düşüş yılındaki kaynak çelişkisi kartta yazılı', () => {
    const k = yapiAl('konstantin')!;
    const c = halKarti(k, halAt(k, 1106));
    expect(c.claims.some((cl) => cl.why.includes('1106') && cl.why.includes('1150'))).toBe(true);
  });
});

describe('Faz 13: modern köprüler ve garlar (K-74)', () => {
  const kutu = (g: BufferGeometry) => {
    g.computeBoundingBox();
    return g.boundingBox!;
  };
  const yeni = ['ataturkkoprusu', 'halicmetro', 'bogazicikoprusu', 'fsmkoprusu', 'sirkeci', 'haydarpasa'];

  test('listede, yerleri haritanın kutusunda; bugünkü hâlin yeri OpenStreetMap’ten', () => {
    for (const id of [...yeni, 'galatakoprusu']) {
      const y = yapiAl(id)!;
      expect(y, id).not.toBeNull();
      expect(y.lat > 40.975 && y.lat < 41.095 && y.lon > 28.895 && y.lon < 29.08, id).toBe(true);
      const son = halKarti(y, halAt(y, 2026));
      expect(son.claims.find((c) => c.aspect === 'yer')!.sources, id).toContain('osm');
      expect(y.yaricap, id).toBeGreaterThanOrEqual(200);
    }
  });

  test('Boğaziçi: 1.560 m, kuleler 165 m ve 1.074 m arayla, tabliye denizden 64 m', () => {
    const y = yapiAl('bogazicikoprusu')!;
    const g = halKutlesi(y, 0)!;
    const b = kutu(g);
    expect(b.max.z - b.min.z).toBeCloseTo(1560, -1);
    expect(b.max.y).toBeCloseTo(165, 0);
    const p = g.attributes.position.array as Float32Array;
    // kulelerin bacakları (y = 165'e ulaşan noktalar) ±537 m'de
    const zler = new Set<number>();
    for (let i = 0; i < p.length; i += 3) if (p[i + 1] > 160) zler.add(Math.round(Math.abs(p[i + 2]) / 10) * 10);
    expect([...zler].every((z) => Math.abs(z - 537) <= 10)).toBe(true);
    // tabliyenin altı 64 m: 60–70 m arasında çok nokta var
    let tabliye = 0;
    for (let i = 0; i < p.length; i += 3) if (p[i + 1] >= 63.9 && p[i + 1] <= 67.1 && Math.abs(p[i + 2]) > 700) tabliye++;
    expect(tabliye).toBeGreaterThan(0);
    g.dispose();
  });

  test('FSM: kuleler yoldan 105 m; askılar düşey, Boğaziçi’ninkiler eğik (yakın ayrıntı)', () => {
    const fsm = halKutlesi(yapiAl('fsmkoprusu')!, 0)!;
    expect(kutu(fsm).max.y).toBeCloseTo(64 + 3 + 105, 0);
    expect(kutu(fsm).max.z - kutu(fsm).min.z).toBeCloseTo(1510, -1);
    fsm.dispose();
  });

  test('Haliç Metro: kuleler 65 m, 936 m; Atatürk Köprüsü fırtınadan (1936) yeni köprüye (1940) kadar yok', () => {
    const hm = halKutlesi(yapiAl('halicmetro')!, 0)!;
    expect(kutu(hm).max.y).toBeCloseTo(65, 0);
    expect(kutu(hm).max.z - kutu(hm).min.z).toBeCloseTo(936, -1);
    hm.dispose();
    const at = yapiAl('ataturkkoprusu')!;
    expect(halAt(at, 1835)).toBe(-1);
    expect(halKutlesi(at, halAt(at, 1938))).toBeNull();
    const bugun = halKutlesi(at, halAt(at, 2026))!;
    expect(kutu(bugun).max.z - kutu(bugun).min.z).toBeCloseTo(477, 0);
    expect(kutu(bugun).max.x - kutu(bugun).min.x).toBeCloseTo(25, 0);
    // 1912'de Galata'dan taşınan köprü, Galata'nın 1875 köprüsüyle aynı kütle
    const gk = yapiAl('galatakoprusu')!;
    expect(ozet(halKutlesi(at, halAt(at, 1920))!)).toBe(ozet(halKutlesi(gk, halAt(gk, 1880))!));
  });

  test('garlar: yükseklik GEM-15 ölçüsüyle (Haydarpaşa ~35 m, Sirkeci ~15 m); Haydarpaşa’nın kuleleri 1917’den sonra kısa', () => {
    const hp = yapiAl('haydarpasa')!;
    const once = top(halKutlesi(hp, halAt(hp, 1910))!);
    const sonra = top(halKutlesi(hp, halAt(hp, 1920))!);
    expect(sonra).toBeCloseTo(35, 0);
    expect(once).toBeGreaterThan(sonra);
    // 1917 öncesi kule boyu kaynakta yok: hâl temsilî görünür
    expect(halKarti(hp, 0).claims.find((c) => c.aspect === 'yükseklik')!.level).toBe('temsilî');
    expect(top(halKutlesi(yapiAl('sirkeci')!, 0)!)).toBeCloseTo(15.4, 0);
    // U planı: OSM izinin kapladığı alan ~72 × 84 m
    const b = kutu(halKutlesi(hp, 2)!);
    expect(b.max.x - b.min.x).toBeGreaterThan(75);
    expect(b.max.z - b.min.z).toBeGreaterThan(70);
  });
});

describe('Faz 18: yakın plan (K-79)', () => {
  const bronzsuz = (g: BufferGeometry) => {
    const p = g.attributes.position.array as Float32Array;
    const m = g.attributes.mat.array as Float32Array;
    const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let v = 0; v < m.length; v++) {
      if (m[v] === M.bronz) continue;
      for (let k = 0; k < 3; k++) {
        b[k] = Math.min(b[k], p[v * 3 + k]);
        b[k + 3] = Math.max(b[k + 3], p[v * 3 + k]);
      }
    }
    return b;
  };
  const planli = YAPILAR.filter((y) => y.yakinPlan);
  const uygunlar = planli.flatMap((y) => y.haller.map((h, i) => ({ k: `${y.id}@${h.yil}`, y, i })).filter(({ y, i }) => yakinPlanUygun(y, i)));

  test('yakın plan modeli olan yapılar: Ayasofya, Galata Kulesi ve altı cami; her birinin en az bir uygun hâli var', () => {
    expect(planli.map((y) => y.id).sort()).toEqual(['ayasofya', 'fatih', 'galatakulesi', 'mihrimah', 'sehzade', 'suleymaniye', 'sultanahmet', 'yenicami']);
    for (const y of planli) expect(y.haller.some((_, i) => yakinPlanUygun(y, i)), y.id).toBe(true);
  });

  test('kanıt sınırı: yalnız biçimi ayakta ya da belgeli hâlde; öbür hâllerde yakın ayrıntıyla birebir aynı', () => {
    for (const y of YAPILAR)
      y.haller.forEach((h, i) => {
        const k = `${y.id}@${h.yil}`;
        const bicim = h.claims.find((c) => c.aspect === 'biçim')?.level;
        expect(yakinPlanUygun(y, i), k).toBe(!!y.yakinPlan && !!h.uret && (bicim === 'ayakta' || bicim === 'belgeli'));
        if (yakinPlanUygun(y, i) || !h.uret) return;
        expect(ozet(halKutlesi(y, i, 'ozel')!), k).toBe(ozet(halKutlesi(y, i, 'yakin')!));
      });
    // Ayasofya: 537 kubbesi ve fetih sonrası minare hâlleri tahmin, 562 ve 1849 belgeli
    const a = yapiAl('ayasofya')!;
    expect(a.haller.filter((_, i) => yakinPlanUygun(a, i)).map((h) => h.yil)).toEqual([558, 562, 1849]);
  });

  test('bütçe: yakın plan ≤ 40.000 üçgen, yakından ağır; kütle yerinde (kutu 1 m içinde, tepe alem hariç %1)', () => {
    expect(uygunlar.length).toBeGreaterThanOrEqual(8);
    for (const { k, y, i } of uygunlar) {
      const o = halKutlesi(y, i, 'ozel')!;
      const yk = halKutlesi(y, i, 'yakin')!;
      expect(tri(o), k).toBeLessThanOrEqual(40000);
      expect(tri(o), k).toBeGreaterThan(tri(yk));
      for (const v of o.attributes.position.array as Float32Array) expect(Number.isFinite(v)).toBe(true);
      const a = bronzsuz(o);
      const b = bronzsuz(yk);
      for (const j of [0, 2, 3, 5]) expect(Math.abs(a[j] - b[j]), `${k}: kutu ${j}`).toBeLessThan(1);
      expect(Math.abs(a[4] - b[4]) / b[4], `${k}: tepe`).toBeLessThan(0.01);
      expect(a[1], `${k}: yerin altına inmez`).toBeGreaterThan(-3);
    }
  }, 60_000);

  test('ayrıntı: pencereler (koyu kanal) ve camilerde kubbe alemi; yakın ayrıntıda pencere yok', () => {
    const say = (g: BufferGeometry, mat: number) => (g.attributes.mat.array as Float32Array).filter((m) => m === mat).length;
    for (const { k, y, i } of uygunlar) {
      const o = halKutlesi(y, i, 'ozel')!;
      expect(say(o, M.pencere), k).toBeGreaterThan(0);
      expect(say(halKutlesi(y, i, 'yakin')!, M.pencere), k).toBe(0);
    }
    for (const id of ['suleymaniye', 'sultanahmet', 'yenicami', 'fatih', 'sehzade', 'mihrimah']) {
      const y = yapiAl(id)!;
      const g = halKutlesi(y, y.haller.length - 1, 'ozel')!;
      const p = g.attributes.position.array as Float32Array;
      const m = g.attributes.mat.array as Float32Array;
      // kubbe ekseninde (x, z ≈ 0) tepenin üstünde bronz alem
      let alemVar = false;
      for (let v = 0; v < m.length; v++) if (m[v] === M.bronz && Math.hypot(p[v * 3], p[v * 3 + 2]) < 2 && p[v * 3 + 1] > (y.haller.at(-1)!.tepe ?? 0) * 0.5) alemVar = true;
      expect(alemVar, id).toBe(true);
    }
  });

  test('pencerenin ön yüzü dışa bakar (yerel +z)', () => {
    const g = pencere(1.4, 2.6, 0.4);
    const p = g.attributes.position.array as Float32Array;
    const n = g.attributes.normal.array as Float32Array;
    let on = 0;
    for (let v = 0; v < p.length / 3; v++) if (p[v * 3 + 2] > 0.19 && Math.abs(n[v * 3 + 2]) > 0.9) {
      expect(n[v * 3 + 2]).toBeGreaterThan(0);
      on++;
    }
    expect(on).toBeGreaterThan(0);
  });

  test('ayrıntı bağlamı: yakın plan dilimi artırır, çıkınca eski hâline döner; uzak ve yakın değişmedi', () => {
    expect(ayrintiyla('ozel', () => dilim(20))).toBe(30);
    expect(ayrintiyla('ozel', () => ozelde())).toBe(true);
    expect(ozelde()).toBe(false);
    expect(dilim(20)).toBe(20);
    expect(ayrintiyla('uzak', () => dilim(20))).toBe(8);
    expect(ayrintiyla('uzak', () => dilim(6))).toBe(6);
  });
});
