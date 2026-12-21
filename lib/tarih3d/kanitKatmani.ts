// Kanıt katmanı (Faz 14, K-75): “ne biliniyor, ne tahmin” düğmesiyle şehir kanıt rengine boyanır.
// Araştırma: docs/tarih-3b/arastirma/16-tarihsel-dogruluk.md §3, §7, §9. Kurallar:
//  1. Renk tek başına anlam taşımaz: her düzeyin bir deseni, lejantta adı ve ipucu, ekran okuyucu için listesi var.
//  2. Beş rengin her çifti renk körlüğü benzetiminde ayrışır (dataviz denetçisi, “--pairs all”: en kötü ΔE 12,7
//     döteran, tritan 13,7, normal görüş 17,7). Temsilî ve bilinmiyorun doygunluğu düşük: bu bilerek (az renk = az bilgi).
//  3. Sıra sıcaktan soğuğa: varak (ayakta) → kiremit (belgeli) → lapis (güçlü tahmin) → kâğıt grisi (temsilî) → mor
//     mürekkep (bilinmiyor).
import { EVIDENCE_HINT, EVIDENCE_ORDER, overall, type Card, type Evidence, type GorselEtiket } from './kanit';

export const KANIT_RENK: Record<Evidence, number> = {
  ayakta: 0xf1d27a,
  belgeli: 0xd76f0d,
  'güçlü tahmin': 0x258ed8,
  temsilî: 0xaca8a8,
  bilinmiyor: 0x9d5285,
};

export function renkHex(n: number): string {
  return `#${n.toString(16).padStart(6, '0')}`;
}

/**
 * Desen: renk körlüğünde ve siyah-beyaz ekran görüntüsünde de ayrışsın diye. Ayakta ile belgeli ikisi de dolu
 * (ikisi de “biliniyor”); renkleri ve parlaklıkları ayrı.
 */
export type Desen = 'dolu' | 'tarama' | 'nokta' | 'kafes';

export const KANIT_DESEN: Record<Evidence, Desen> = {
  ayakta: 'dolu',
  belgeli: 'dolu',
  'güçlü tahmin': 'tarama',
  temsilî: 'nokta',
  bilinmiyor: 'kafes',
};

export const DESEN_ADI: Record<Desen, string> = {
  dolu: 'dolu',
  tarama: 'eğik çizgili',
  nokta: 'noktalı',
  kafes: 'kafes çizgili',
};

export const KANIT_ADI: Record<Evidence, string> = {
  ayakta: 'Ayakta',
  belgeli: 'Belgeli',
  'güçlü tahmin': 'Güçlü tahmin',
  temsilî: 'Temsilî',
  bilinmiyor: 'Bilinmiyor',
};

/** Gölgelendiricideki düzey numarası (0 ayakta … 4 bilinmiyor). */
export function kanitNo(e: Evidence): number {
  return EVIDENCE_ORDER.indexOf(e);
}

/** Kartın görünen düzeyi; kart yoksa bilinmiyor (kartsız nesne zaten çizilmez; güvenli yan). */
export function kartDuzeyi(card: Card | null | undefined): Evidence {
  return card ? overall(card) : 'bilinmiyor';
}

/** Lejant satırının ekran okuyucu metni: “Güçlü tahmin, mavi, eğik çizgili: Kaynak var ama bulanık…”. */
export function kanitAciklama(e: Evidence): string {
  return `${KANIT_ADI[e]}, ${RENK_ADI[e]}, ${DESEN_ADI[KANIT_DESEN[e]]}: ${EVIDENCE_HINT[e]}`;
}

// ---------------------------------------------------------------- nasıl kuruldu (Extended Matrix'ten esinli)

/**
 * Extended Matrix'in (CNR-ISPC) üç düğüm türü: US bulunan, USVs yapısal kanıtla kurulan, USVn tipolojiyle (benzerlerine
 * bakarak) kurulan. Biçimi bilinmeyen yapı kurulmaz: yalnız yeri ve kabaca kütlesi (hayalet). Eşleme araştırma 16 §8.
 */
export type KurulusTuru = 'US' | 'USVs' | 'USVn' | 'yok';

export const KURULUS: Record<KurulusTuru, { ad: string; aciklama: string }> = {
  US: { ad: 'Bulunan', aciklama: 'Yapı bugün duruyor ya da kazıda ölçüldü; maket onu izler.' },
  USVs: { ad: 'Kanıttan kuruldu', aciklama: 'Biçim bu yapının kendi kaynaklarından (çizim, tarif, harita) kuruldu.' },
  USVn: { ad: 'Benzerlerinden kuruldu', aciklama: 'Bu yapının kendi kaynağı yok; biçim aynı türden yapılara bakarak verildi.' },
  yok: { ad: 'Kurulmadı', aciklama: 'Biçimi bilinmiyor; yalnız yeri ve kabaca büyüklüğü gösteriliyor.' },
};

const KURULUS_DUZEY: Record<Evidence, KurulusTuru> = {
  ayakta: 'US',
  belgeli: 'USVs',
  'güçlü tahmin': 'USVs',
  temsilî: 'USVn',
  bilinmiyor: 'yok',
};

/** Kartın kuruluş türü: biçim iddiası varsa ondan, yoksa genel düzeyden (yer kesin, biçim tahmin olabilir). */
export function kurulusTuru(card: Card): KurulusTuru {
  const bicim = card.claims.find((c) => c.aspect === 'biçim')?.level;
  return KURULUS_DUZEY[bicim ?? overall(card)];
}

const RENK_ADI: Record<Evidence, string> = {
  ayakta: 'parlak altın',
  belgeli: 'kiremit',
  'güçlü tahmin': 'mavi',
  temsilî: 'gri',
  bilinmiyor: 'mor',
};

// ---------------------------------------------------------------- sahnedeki nesnelerin listesi

export type KanitSatiri = {
  /** Seçim kimliği (sahnede dokununca açılan kartla aynı). */
  id: string;
  ad: string;
  duzey: Evidence;
  ozet: string;
  sinif: boolean;
  tartismali: boolean;
};

export type KanitListesi = { satirlar: KanitSatiri[]; sayilar: Record<Evidence, number> };

const SIRALA = new Intl.Collator('tr');

/**
 * Sahnedeki nesnelerin kanıt listesi (3B'ye erişemeyenlere eşdeğer yol, lejantın sayıları). Aynı karta varan
 * kimlikler bir kez yazılır; sıra: düzey, sonra ad.
 */
export function kanitListesi(ids: readonly string[], kart: (id: string) => Card | null | undefined): KanitListesi {
  const sayilar = Object.fromEntries(EVIDENCE_ORDER.map((e) => [e, 0])) as Record<Evidence, number>;
  const gorulen = new Set<string>();
  const satirlar: KanitSatiri[] = [];
  for (const id of ids) {
    const c = kart(id);
    if (!c || gorulen.has(c.id)) continue;
    gorulen.add(c.id);
    const duzey = overall(c);
    sayilar[duzey]++;
    satirlar.push({ id, ad: c.name, duzey, ozet: c.summary, sinif: !!c.isClass, tartismali: !!c.tartisma });
  }
  satirlar.sort((a, b) => kanitNo(a.duzey) - kanitNo(b.duzey) || SIRALA.compare(a.ad, b.ad));
  return { satirlar, sayilar };
}

// ---------------------------------------------------------------- görsel etiketler

export const GORSEL_ETIKET_IPUCU: Record<GorselEtiket, string> = {
  canlandırma: 'Kaynaklara dayanarak bizim kurduğumuz 3B görünüm; fotoğraf değil.',
  temsilî: 'Böyle yapılar ve insanlar vardı; tek tek bunlar değil.',
  varsayım: 'Kaynak yok ya da çelişiyor; bir öneri gösteriyoruz.',
  bugünden: 'Bugünkü hâlinden kuruldu; o yıl farklı olabilir.',
  'yapay zekâ': 'Yapay zekâyla üretildi; ayrıntılar uydurulmuş olabilir.',
};

/**
 * Kartın görsel etiketleri: elle yazılanlar + düzeyden türeyenler. `canlandırma` sahnenin künyesindedir, karta
 * yazılmaz (her kart zaten bir canlandırmanın parçası).
 */
export function gorselEtiketler(card: Card): GorselEtiket[] {
  const out = new Set<GorselEtiket>(card.etiketler ?? []);
  const d = overall(card);
  if (d === 'temsilî' || card.isClass) out.add('temsilî');
  if (d === 'bilinmiyor' || card.tartisma) out.add('varsayım');
  return [...out];
}
