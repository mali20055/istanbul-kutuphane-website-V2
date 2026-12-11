// Sorgu tarafı hafif Türkçe ek atma. Amaç geri çağırma: "yalılarıyla" yazan "Boğaziçi Yalıları"nı,
// "sokağında" yazan "Sokak"ı, "kitabı" yazan "Kitap"ı bulsun. Belirteçler katlanmıştır (ı→i, ğ→g, ş→s…).
// Kök ÖNEK olarak aranır ve asıl terimle VEYA'lanır: sonuç kümesi yalnızca genişler, hiçbir kitap kaybolmaz.

// Uzundan kısaya: ilk eşleşen ek atılır. Katlanmış biçimler (ı/i, u/ü, o/ö tek harf).
const SUFFIXES = [
  'larindaki', 'lerindeki', 'larindan', 'lerinden', 'larinda', 'lerinde', 'larinin', 'lerinin', 'larina', 'lerine',
  'lariyla', 'leriyle', 'larini', 'lerini', 'lari', 'leri', 'lar', 'ler',
  'sindaki', 'sindeki', 'sundaki', 'ndaki', 'ndeki', 'daki', 'deki', 'taki', 'teki',
  'sindan', 'sinden', 'sundan', 'ndan', 'nden', 'dan', 'den', 'tan', 'ten',
  'sinda', 'sinde', 'sunda', 'nda', 'nde', 'da', 'de', 'ta', 'te',
  'sinin', 'sunun', 'nin', 'nun', 'in', 'un',
  'siyla', 'siyle', 'suyla', 'yla', 'yle', 'la', 'le',
  'sina', 'sine', 'suna', 'ya', 'ye',
  'si', 'su', 'yi', 'yu', 'i', 'u', 'a', 'e',
];

const MIN_STEM = 4;
// Ünsüz yumuşaması: kitabı → kitab → kitap, sokağı → sokag → sokak, yurdu → yurd → yurt
const HARDEN: Record<string, string> = { b: 'p', d: 't', g: 'k', c: 'c' };

function stripOnce(t: string): string | null {
  for (const s of SUFFIXES) {
    if (t.length - s.length >= MIN_STEM && t.endsWith(s)) return t.slice(0, -s.length);
  }
  return null;
}

/**
 * Terimin olası kökleri (terimin kendisi hariç), en çok iki ek katmanı. Rakam içeren ya da kısa
 * terimlere dokunulmaz. Örn. "yalilariyla" → ["yalilari", "yali"], "kitabi" → ["kitab", "kitap"].
 */
export function stems(t: string): string[] {
  if (t.length < MIN_STEM + 1 || /\d/.test(t)) return [];
  const out = new Set<string>();
  let cur: string | null = t;
  for (let layer = 0; layer < 2 && cur; layer++) {
    cur = stripOnce(cur);
    if (!cur) break;
    out.add(cur);
    const last = cur.at(-1)!;
    const hard = HARDEN[last];
    if (hard && hard !== last) out.add(cur.slice(0, -1) + hard);
  }
  out.delete(t);
  return [...out];
}
