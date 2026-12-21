// Kaynak kartı (paradata) ve kanıt düzeyleri: docs/tarih-3b/arastirma/16-tarihsel-dogruluk.md §7–9'daki taslağın
// pilot (Faz 1) için sadeleştirilmiş hâli. Kurallar (birim test denetler: tests/unit/tarih3d.test.ts):
//  1. Sahnedeki her nesnenin bir kartı var; kartsız nesne çizilmez.
//  2. `overall`, yön yön iddiaların en zayıfıdır; elle yalnız düşürülebilir.
//  3. `period` sahnenin yılını kapsar (anakronizm yok).
//  4. Ev dokusu, gemiler, çadırlar gibi binlerce örnek tek bir sınıf kartı paylaşır.

/** Görünüş için kanıt düzeyi (03'teki ●●●/●●/●/○ ölçeği ve Apollonio 7+1 ölçeğine eşlenir). */
export type Evidence = 'ayakta' | 'belgeli' | 'güçlü tahmin' | 'temsilî' | 'bilinmiyor';

export const EVIDENCE_ORDER: readonly Evidence[] = ['ayakta', 'belgeli', 'güçlü tahmin', 'temsilî', 'bilinmiyor'];

export const EVIDENCE_HINT: Record<Evidence, string> = {
  ayakta: 'Bugün duruyor ya da kazıyla ölçülü.',
  belgeli: 'Açık çağdaş kaynak var (ölçülü çizim, ayrıntılı tarif, harita).',
  'güçlü tahmin': 'Kaynak var ama bulanık; benzerleriyle tamamlandı.',
  temsilî: 'Böyle yapılar vardı; tek tek bunlar değil.',
  bilinmiyor: 'Kaynak yok ya da çelişiyor; bir öneri gösteriyoruz.',
};

/** Görünüşün yönü: bir yapının yeri kesin, biçimi tahmin olabilir. */
export type Aspect = 'yer' | 'plan' | 'yükseklik' | 'biçim' | 'malzeme' | 'renk';

export const ASPECT_LABEL: Record<Aspect, string> = {
  yer: 'Yer',
  plan: 'Plan',
  yükseklik: 'Yükseklik',
  biçim: 'Biçim',
  malzeme: 'Malzeme',
  renk: 'Renk',
};

export type SourceKind =
  | 'ayakta yapı'
  | 'kazı'
  | 'ölçülü çizim'
  | 'çağdaş metin'
  | 'çağdaş görsel'
  | 'geç görsel'
  | 'harita'
  | 'veri'
  | 'modern araştırma';

export type SourceRef = {
  id: string;
  kind: SourceKind;
  title: string;
  /** Kaynağın tarihi; olayla arasındaki fark “geç kaynak” uyarısını besler. */
  date?: string;
  url?: string;
};

export type Claim = { aspect: Aspect; level: Evidence; sources: string[]; why: string };

/**
 * Görsel iddia etiketleri (Faz 14, K-75; araştırma 16 §7). Metin etiketlerinden (`lib/tarih/film.ts` `Tag`) ayrı:
 * bir cümlenin değil, bir görüntünün ne iddia ettiğini söyler. `yapay zekâ` yalnız şemada: K-37 gereği hiçbir
 * sahnede kullanılmaz (birim test denetler).
 */
export type GorselEtiket = 'canlandırma' | 'temsilî' | 'varsayım' | 'bugünden' | 'yapay zekâ';

/** Tartışmalı yapı: uzmanların anlaşmadığı soru, görüşler ve sahnenin seçimi (Ename 2.4, Seville 4.1). */
export type Gorus = { ad: string; ozet: string; sources: string[] };
export type Tartisma = { soru: string; gorusler: Gorus[]; secim: string };

export type Card = {
  id: string;
  name: string;
  /** Bu biçimin var olduğu yıllar (en erken / en geç). */
  period: { from: number; to: number };
  state: 'yeni' | 'bakımlı' | 'yıpranmış' | 'harabe' | 'yapım hâlinde';
  /** Elle düşürmek için; yazılmazsa iddiaların en zayıfı. */
  overallCap?: Evidence;
  claims: Claim[];
  /** Kartın ilk cümlesi, halka açık dilde. */
  summary: string;
  /** Sınıf kartı: binlerce örnek (ev, gemi, çadır) aynı kartı paylaşır. */
  isClass?: boolean;
  origin: { method: 'elle' | 'kuralla'; tool: string };
  /** Kendiliğinden çıkmayan görsel etiketler (ör. `bugünden`); `temsilî` ve `varsayım` düzeyden türetilir. */
  etiketler?: GorselEtiket[];
  /** Uzmanların anlaşmadığı yapılarda öteki yorumlar ve bizim seçimimiz. */
  tartisma?: Tartisma;
};

/** Yön yön iddiaların en zayıfı; `overallCap` ancak daha zayıfsa geçerli. */
export function overall(card: Card): Evidence {
  let worst = 0;
  for (const c of card.claims) worst = Math.max(worst, EVIDENCE_ORDER.indexOf(c.level));
  if (card.overallCap) worst = Math.max(worst, EVIDENCE_ORDER.indexOf(card.overallCap));
  return EVIDENCE_ORDER[worst];
}

/**
 * Malzemeyle belirsizlik (K-60, araştırma 13 §Kısaca 6): belgeli = gerçek malzeme rengiyle boyalı,
 * temsilî = boyasız alçı, bilinmiyor = yarı saydam hayalet + altın kontur.
 * Biçimi bilinmeyen ama yeri bilinen yapı da hayalettir (biçim iddiası “bilinmiyor”).
 */
export type Look = 'boyali' | 'alci' | 'hayalet';

export function lookOf(card: Card): Look {
  const form = card.claims.find((c) => c.aspect === 'biçim')?.level ?? overall(card);
  if (form === 'bilinmiyor') return 'hayalet';
  const o = overall(card);
  if (o === 'temsilî' || o === 'bilinmiyor') return 'alci';
  return 'boyali';
}
