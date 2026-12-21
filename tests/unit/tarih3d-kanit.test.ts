// /tarih 3B Faz 14 (K-75): kanıt katmanı. Renkler ayrışıyor (normal görüş ve renk körlüğü), desen rengin yanında
// ikinci işaret, liste tekrarsız ve sıralı, görsel etiketler düzeyden türüyor, tartışmaların kaynakları tanımlı ve
// hiçbir kart “yapay zekâ” etiketi taşımıyor (K-37: sitede yapay zekâ üretimi tarihî görsel yok).
import { describe, expect, test } from 'vitest';
import { EVIDENCE_ORDER, overall, type Card, type Evidence } from '@/lib/tarih3d/kanit';
import {
  KANIT_ADI,
  KANIT_DESEN,
  KANIT_RENK,
  KURULUS,
  gorselEtiketler,
  kanitAciklama,
  kanitListesi,
  kanitNo,
  kartDuzeyi,
  kurulusTuru,
  renkHex,
} from '@/lib/tarih3d/kanitKatmani';
import { HAL_KAYNAKLARI, YAPILAR, halKarti } from '@/lib/tarih3d/haller';
import { CARDS, SOURCES } from '@/lib/tarih3d/sahne1453';
import { ZAMAN_KAYNAKLARI } from '@/lib/tarih3d/zaman';
import { yapiHalKarti, yildakiNesneler, zamanKarti } from '@/lib/tarih3d/zamanOlay';
import { BUGUN_KAYNAKLARI, bugunKarti } from '@/lib/tarih3d/bugun';

// ---------------------------------------------------------------- renk ölçüsü (OKLab, dataviz denetçisinin yöntemi)

function lin(c: number) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}
function rgb(n: number): [number, number, number] {
  return [lin((n >> 16) & 255), lin((n >> 8) & 255), lin(n & 255)];
}
function oklab([r, g, b]: [number, number, number]): [number, number, number] {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
/** Machado 2009, şiddet 1,0 (doğrusal RGB'de). */
const CVD: Record<string, number[][]> = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
function benzet(c: [number, number, number], M: number[][]): [number, number, number] {
  const k = (v: number) => Math.min(1, Math.max(0, v));
  return [k(M[0][0] * c[0] + M[0][1] * c[1] + M[0][2] * c[2]), k(M[1][0] * c[0] + M[1][1] * c[1] + M[1][2] * c[2]), k(M[2][0] * c[0] + M[2][1] * c[1] + M[2][2] * c[2])];
}
function dE(a: [number, number, number], b: [number, number, number]) {
  const [x, y] = [oklab(a), oklab(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100;
}
const ciftler = EVIDENCE_ORDER.flatMap((a, i) => EVIDENCE_ORDER.slice(i + 1).map((b) => [a, b] as const));

describe('kanıt katmanı renkleri ve desenleri (Faz 14)', () => {
  test('beş düzeyin her birinin rengi, deseni, adı ve sırası var', () => {
    for (const e of EVIDENCE_ORDER) {
      expect(KANIT_RENK[e], e).toBeTypeOf('number');
      expect(KANIT_DESEN[e], e).toBeTruthy();
      expect(KANIT_ADI[e].length, e).toBeGreaterThan(3);
      expect(renkHex(KANIT_RENK[e])).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(EVIDENCE_ORDER.map(kanitNo)).toEqual([0, 1, 2, 3, 4]);
    expect(renkHex(0x0000ff)).toBe('#0000ff');
  });

  test('normal görüşte her çift ayrışır (OKLab ΔE ≥ 15)', () => {
    for (const [a, b] of ciftler) expect(dE(rgb(KANIT_RENK[a]), rgb(KANIT_RENK[b])), `${a} / ${b}`).toBeGreaterThanOrEqual(15);
  });

  test('renk körlüğü benzetiminde her çift ayrışır (ΔE ≥ 8, desen ikinci işaret)', () => {
    for (const [ad, M] of Object.entries(CVD))
      for (const [a, b] of ciftler) expect(dE(benzet(rgb(KANIT_RENK[a]), M), benzet(rgb(KANIT_RENK[b]), M)), `${ad}: ${a} / ${b}`).toBeGreaterThanOrEqual(8);
  });

  test('desen tek başına da ayırır: yalnız “biliniyor” düzeyleri (ayakta, belgeli) dolu', () => {
    for (const [a, b] of ciftler) {
      const ikisiDeBiliniyor = kanitNo(a) <= 1 && kanitNo(b) <= 1;
      if (ikisiDeBiliniyor) expect(KANIT_DESEN[a]).toBe(KANIT_DESEN[b]);
      else expect(KANIT_DESEN[a], `${a} / ${b}`).not.toBe(KANIT_DESEN[b]);
    }
  });

  test('ekran okuyucu metni ad, renk, desen ve ipucunu söyler', () => {
    expect(kanitAciklama('güçlü tahmin')).toMatch(/^Güçlü tahmin, mavi, eğik çizgili: /);
    expect(kanitAciklama('bilinmiyor')).toMatch(/^Bilinmiyor, mor, kafes çizgili: /);
    for (const e of EVIDENCE_ORDER) expect(kanitAciklama(e).length, e).toBeGreaterThan(30);
  });
});

// ---------------------------------------------------------------- liste ve etiketler

const kart = (id: string, level: Evidence, ek: Partial<Card> = {}): Card => ({
  id,
  name: id,
  period: { from: 0, to: 2026 },
  state: 'bakımlı',
  claims: [{ aspect: 'yer', level, sources: [], why: '' }],
  summary: '',
  origin: { method: 'elle', tool: 'deneme' },
  ...ek,
});

describe('sahnedeki nesnelerin listesi', () => {
  test('aynı karta varan kimlikler bir kez, sıra düzey sonra ad (Türkçe), sayılar tutar', () => {
    const k: Record<string, Card> = {
      a: kart('Çinili', 'temsilî'),
      b: kart('Ayakta olan', 'ayakta'),
      c: kart('Cami', 'temsilî'),
      d: kart('Çinili', 'temsilî'), // aynı kart kimliği: tekrar
      e: kart('Hayalet', 'bilinmiyor', { tartisma: { soru: '?', gorusler: [], secim: '' }, isClass: true }),
    };
    const l = kanitListesi(['a', 'b', 'c', 'd', 'e', 'yok'], (id) => k[id] ?? null);
    expect(l.satirlar.map((s) => s.ad)).toEqual(['Ayakta olan', 'Cami', 'Çinili', 'Hayalet']);
    expect(l.satirlar[0].id).toBe('b');
    expect(l.sayilar).toEqual({ ayakta: 1, belgeli: 0, 'güçlü tahmin': 0, temsilî: 2, bilinmiyor: 1 });
    expect(l.satirlar[3]).toMatchObject({ sinif: true, tartismali: true });
  });

  test('kartsız nesne bilinmiyor sayılır (güvenli yan)', () => {
    expect(kartDuzeyi(null)).toBe('bilinmiyor');
    expect(kartDuzeyi(undefined)).toBe('bilinmiyor');
    expect(kartDuzeyi(kart('x', 'belgeli'))).toBe('belgeli');
  });

  test('görsel etiketler: bugünkü doku “bugünden” ve “temsilî”, Havariyun “varsayım”, ayakta yapı etiketsiz', () => {
    expect(gorselEtiketler(bugunKarti())).toEqual(expect.arrayContaining(['bugünden', 'temsilî']));
    expect(gorselEtiketler(CARDS.havariyun)).toContain('varsayım');
    expect(gorselEtiketler(kart('x', 'ayakta'))).toEqual([]);
    expect(gorselEtiketler(kart('x', 'belgeli', { isClass: true }))).toEqual(['temsilî']);
  });

  test('1453 sahnesi ve zaman şehri: liste her yılda dolu, her satırın düzeyi kartın düzeyi', () => {
    const l1453 = kanitListesi(Object.keys(CARDS), (id) => CARDS[id]);
    expect(l1453.satirlar.length).toBe(new Set(Object.values(CARDS).map((c) => c.id)).size);
    for (const yil of [-500, 330, 1000, 1453, 1559, 1750, 1880, 1950, 2026]) {
      const ids = yildakiNesneler(yil);
      const l = kanitListesi(ids, (id) => zamanKarti(id, yil));
      expect(l.satirlar.length, String(yil)).toBeGreaterThan(0);
      for (const s of l.satirlar) expect(s.duzey, `${yil} ${s.id}`).toBe(overall(zamanKarti(s.id, yil)!));
      const toplam = Object.values(l.sayilar).reduce((a, b) => a + b, 0);
      expect(toplam, String(yil)).toBe(l.satirlar.length);
    }
  });

  test('yapiHalKarti: hâl sırasıyla kart, ek yapı 1453 kartından, bilinmeyen null', () => {
    const y = YAPILAR.find((x) => x.id === 'buyuksaray')!;
    expect(yapiHalKarti('yapi:buyuksaray', 0)?.id).toBe(halKarti(y, 0).id);
    expect(yapiHalKarti('yapi:buyuksaray', 99)).toBeNull();
    expect(yapiHalKarti('ek:ayairini', 0)?.id).toBe('ek:ayairini');
    expect(yapiHalKarti('sur:kara', 0)).toBeNull();
    expect(yapiHalKarti('yapi:yok', 0)).toBeNull();
  });
});

// ---------------------------------------------------------------- dürüstlük denetimleri

/** Bütün kartlar: 1453, simge yapıların her hâli, bugünkü doku ve zaman şehrinin birkaç yılı. */
function butunKartlar(): Card[] {
  const out: Card[] = [...Object.values(CARDS), bugunKarti(), bugunKarti('ada')];
  for (const y of YAPILAR) y.haller.forEach((_, i) => out.push(halKarti(y, i)));
  for (const yil of [-600, 0, 330, 600, 1000, 1204, 1453, 1509, 1660, 1782, 1870, 1919, 1960, 2026])
    for (const id of yildakiNesneler(yil)) {
      const c = zamanKarti(id, yil);
      if (c) out.push(c);
    }
  return out;
}

describe('dürüstlük (K-37, K-75)', () => {
  test('hiçbir kart “yapay zekâ” etiketi taşımıyor; etiketler bilinen türden', () => {
    const tanimli = ['canlandırma', 'temsilî', 'varsayım', 'bugünden', 'yapay zekâ'];
    for (const c of butunKartlar()) {
      for (const e of c.etiketler ?? []) expect(tanimli, c.id).toContain(e);
      expect(gorselEtiketler(c), c.id).not.toContain('yapay zekâ');
    }
  });

  test('tartışmalar: en az üç yapıda, her görüşün kaynağı tanımlı, seçimimiz yazılı', () => {
    const kaynaklar = { ...SOURCES, ...HAL_KAYNAKLARI, ...ZAMAN_KAYNAKLARI, ...BUGUN_KAYNAKLARI };
    const tartismali = new Map<string, Card>();
    for (const c of butunKartlar()) if (c.tartisma) tartismali.set(c.name, c);
    expect(tartismali.size).toBeGreaterThanOrEqual(3);
    for (const [ad, c] of tartismali) {
      const t = c.tartisma!;
      expect(t.soru.endsWith('?'), ad).toBe(true);
      expect(t.gorusler.length, ad).toBeGreaterThanOrEqual(2);
      expect(t.secim.length, ad).toBeGreaterThan(20);
      for (const g of t.gorusler) {
        expect(g.sources.length, `${ad}: ${g.ad}`).toBeGreaterThan(0);
        for (const s of g.sources) expect(kaynaklar[s], `${ad}: ${s}`).toBeDefined();
      }
      // tartışmalı kart kendiliğinden “varsayım” etiketi alır
      expect(gorselEtiketler(c), ad).toContain('varsayım');
    }
  });

  test('kartsız nesne yok: zaman şehrinde listelenen her kimliğin kartı açılır', () => {
    for (const yil of [-600, 330, 1453, 1660, 1919, 2026]) for (const id of yildakiNesneler(yil)) expect(zamanKarti(id, yil), `${yil} ${id}`).not.toBeNull();
  });

  test('kayıp yapıların izleri listede ve “bilinmiyor” (sahnede mor kontur; lejant sayısı sahneyle aynı)', () => {
    const l1880 = yildakiNesneler(1880);
    for (const id of ['iz:havariyun', 'iz:buyuksaray', 'iz:forum', 'iz:milion']) {
      expect(l1880, id).toContain(id);
      expect(kartDuzeyi(zamanKarti(id, 1880)), id).toBe('bilinmiyor');
    }
    expect(yildakiNesneler(1400).some((id) => id.startsWith('iz:'))).toBe(false); // yapılar ayaktayken iz yok
    expect(yildakiNesneler(2026)).not.toContain('iz:milion'); // parçası 1960'larda kazıda bulundu: iz 1967'de biter
  });
});

describe('nasıl kuruldu (Extended Matrix: US / USVs / USVn)', () => {
  test('biçim iddiası belirler: hayalet kurulmadı, temsilî benzerlerinden, belgeli ve güçlü tahmin kanıttan', () => {
    expect(kurulusTuru(CARDS.havariyun)).toBe('yok');
    expect(kurulusTuru(CARDS.ev)).toBe('USVn');
    const k = (bicim: Evidence, yer: Evidence = 'ayakta'): Card => ({
      id: 'deneme',
      name: 'Deneme',
      period: { from: 1000, to: 1100 },
      state: 'bakımlı',
      claims: [
        { aspect: 'yer', level: yer, sources: [], why: '' },
        { aspect: 'biçim', level: bicim, sources: [], why: '' },
      ],
      summary: '',
      origin: { method: 'elle', tool: 'deneme' },
    });
    expect(kurulusTuru(k('ayakta'))).toBe('US');
    expect(kurulusTuru(k('belgeli'))).toBe('USVs');
    expect(kurulusTuru(k('güçlü tahmin'))).toBe('USVs');
    expect(kurulusTuru(k('temsilî'))).toBe('USVn');
    // biçim iddiası yoksa genel düzey
    expect(kurulusTuru({ ...k('ayakta'), claims: [{ aspect: 'yer', level: 'temsilî', sources: [], why: '' }] })).toBe('USVn');
    for (const t of Object.values(KURULUS)) expect(t.aciklama.endsWith('.')).toBe(true);
  });
});

describe('“Bu sahne nasıl yapıldı” sayfasının verisi', () => {
  test('gruplar dolu, kart kimlikleri grup içinde tek, düzey sayıları kart sayısına eşit', async () => {
    const { kartGruplari, duzeySayilari, tartismalar, tumKaynaklar } = await import('@/lib/tarih3d/nasilYapildi');
    const g = kartGruplari();
    expect(g.map((x) => x.id)).toEqual(['k1453', 'kyapi', 'kdoku', 'kcanli']);
    for (const x of g) {
      expect(x.kartlar.length, x.id).toBeGreaterThan(0);
      expect(new Set(x.kartlar.map((c) => c.id)).size, x.id).toBe(x.kartlar.length);
    }
    const s = duzeySayilari(g);
    expect(Object.values(s).reduce((a, b) => a + b, 0)).toBe(g.reduce((a, x) => a + x.kartlar.length, 0));
    expect(tartismalar(g).length).toBeGreaterThanOrEqual(3);
    // her kartın her kaynağı listede (sayfadaki numara boş kalmasın)
    const ids = new Set(tumKaynaklar().map((k) => k.id));
    for (const x of g) for (const c of x.kartlar) for (const cl of c.claims) for (const id of cl.sources) expect(ids.has(id), `${c.id}: ${id}`).toBe(true);
  });

  test('iç notlar herkese açık metinden çıkar, olağan ayraçlar kalır', async () => {
    const { icNotsuz, donemYaz } = await import('@/lib/tarih3d/nasilYapildi');
    expect(icNotsuz('Limanlar (araştırma 03, liman tablosu): açık; Theodosius bostan (Faz 5 kıyı modeli, K-66).')).toBe('Limanlar: açık; Theodosius bostan.');
    expect(icNotsuz('Kubbe (~31 m) kurşun kaplı.')).toBe('Kubbe (~31 m) kurşun kaplı.');
    const c = { ...kart('x', 'belgeli'), period: { from: -660, to: 2026 } };
    expect(donemYaz(c)).toBe('MÖ 660 – bugün');
    expect(donemYaz({ ...c, period: { from: 330, to: 1453 } })).toBe('330–1453');
  });
});
