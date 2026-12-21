// “Bu sahne nasıl yapıldı” sayfasının verisi (Faz 14, K-75): maketteki bütün kartlar, tartışmalar ve kaynaklar,
// elle yazılmadan koddaki kartlardan üretilir. Kart değişince sayfa da değişir; ayrı bir liste eskimez.
import { overall, EVIDENCE_ORDER, type Card, type Evidence, type SourceRef, type Tartisma } from './kanit';
import { HAL_KAYNAKLARI, YAPILAR, halKarti } from './haller';
import { SAHNE_1453 } from './sahne1453';
import { ESKI_SURLAR, IZLER, SIRALAR, YANGINLAR, ZAMAN_KAYNAKLARI, evreKarti } from './zaman';
import { izKarti, yanginKarti } from './zamanOlay';
import { bugunKarti } from './bugun';
import { GEMI_TURLERI, canliKarti, GEMI_TARIFLERI } from './canli';

export type KartGrubu = { id: string; baslik: string; aciklama: string; kartlar: Card[] };

const SIRALA = new Intl.Collator('tr');

function tekil(kartlar: Card[]): Card[] {
  const g = new Set<string>();
  return kartlar.filter((c) => (g.has(c.id) ? false : (g.add(c.id), true)));
}

/** Maketin kart grupları: 1453 sahnesi, simge yapıların hâlleri, şehir dokusu ve canlılık. */
export function kartGruplari(): KartGrubu[] {
  const yapilar: Card[] = [];
  for (const y of YAPILAR) {
    if (y.sinif) continue;
    y.haller.forEach((_, i) => yapilar.push(halKarti(y, i)));
  }
  for (const iz of IZLER) {
    const c = izKarti(iz);
    if (c) yapilar.push(c);
  }
  const doku: Card[] = [
    ...SIRALAR.flatMap((s) => s.evreler.map((_, i) => evreKarti(s, i))),
    ...ESKI_SURLAR.map((e) => e.kart),
    ...YANGINLAR.map((f) => yanginKarti(f.id)).filter((c): c is Card => !!c),
    bugunKarti(),
  ];
  const canli = GEMI_TURLERI.map((t) => canliKarti(t, GEMI_TARIFLERI[t].from)).filter((c): c is Card => !!c);
  return [
    {
      id: 'k1453',
      baslik: '1453 maketi',
      aciklama: 'Kuşatmanın şehri: surlar, kiliseler, saraylar, ordugâh ve gemiler. Belgeselin XI. bölümü ve deneme sahnesi.',
      kartlar: tekil(Object.values(SAHNE_1453.cards)),
    },
    {
      id: 'kyapi',
      baslik: 'Simge yapılar, hâl hâl',
      aciklama: 'Her yapının yıllar içindeki hâlleri (kuruluş, onarım, yıkım, ekler) ve yok olan yapıların izleri. Zaman şehri yılına göre doğru hâli çizer.',
      kartlar: yapilar,
    },
    {
      id: 'kdoku',
      baslik: 'Mahalleler, eski surlar, yangınlar, bugünkü şehir',
      aciklama: 'Evlerin dönemleri (yerleşim sıraları), bugün izi olmayan surlar, büyük yangınlar ve bugünkü bina izleri.',
      kartlar: tekil(doku),
    },
    {
      id: 'kcanli',
      baslik: 'Gemiler',
      aciklama: 'Denizdeki gemi türleri ve hangi yıllar arasında görüldükleri. İnsanlar, martılar ve duman temsilîdir; kartları yok.',
      kartlar: canli,
    },
  ];
}

/** Gruplardaki kartların düzey sayıları (sayfanın özeti). */
export function duzeySayilari(gruplar: readonly KartGrubu[]): Record<Evidence, number> {
  const out = Object.fromEntries(EVIDENCE_ORDER.map((e) => [e, 0])) as Record<Evidence, number>;
  for (const g of gruplar) for (const c of g.kartlar) out[overall(c)]++;
  return out;
}

/** Tartışmalı yapılar: aynı tartışma birden çok hâlde yazılıysa bir kez (ilk hâlin adıyla). */
export function tartismalar(gruplar: readonly KartGrubu[]): { ad: string; tartisma: Tartisma }[] {
  const out: { ad: string; tartisma: Tartisma }[] = [];
  const gorulen = new Set<string>();
  for (const g of gruplar)
    for (const c of g.kartlar) {
      if (!c.tartisma) continue;
      const k = c.tartisma.soru + '|' + c.tartisma.secim;
      if (gorulen.has(k)) continue;
      gorulen.add(k);
      out.push({ ad: c.name.replace(/ \(.*\)$/, ''), tartisma: c.tartisma });
    }
  return out;
}

/** Bütün kaynaklar tek listede (kimlikle tekil), türe sonra ada göre sıralı; sayfadaki atıf numaraları buradan. */
export function tumKaynaklar(): SourceRef[] {
  const hepsi = { ...ZAMAN_KAYNAKLARI, ...HAL_KAYNAKLARI };
  return Object.values(hepsi).sort((a, b) => SIRALA.compare(a.kind, b.kind) || SIRALA.compare(a.title, b.title));
}

/** Kartın dönemi: “330–1453”, bugüne kadar sürüyorsa “1609 – bugün” (ek almasın diye). */
export function donemYaz(c: Card, son = 2026): string {
  const y = (n: number) => (n < 0 ? `MÖ ${-n}` : String(n));
  if (c.period.to >= son) return `${y(c.period.from)} – bugün`;
  if (c.period.to === c.period.from) return y(c.period.from);
  return `${y(c.period.from)}–${y(c.period.to)}`;
}

/**
 * Herkese açık sayfada iç başvuruları atar: “(araştırma 03, liman tablosu)”, “(Faz 5 kıyı modeli, K-66)” gibi
 * ayraçlar geliştirme notlarıdır; kaynağı zaten köşeli parantezdeki numara söyler.
 */
export function icNotsuz(s: string): string {
  return s
    .replace(/\s*\([^()]*\b(?:Faz \d+|K-\d+|araştırma \d+|araştırma\/\d+)[^()]*\)/g, '')
    .replace(/\s+([:;,.])/g, '$1')
    .trim();
}
