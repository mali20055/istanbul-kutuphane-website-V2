// Sesli anlatımın dizini (K-86): hangi perdenin sesi var, ne kadar sürer, perde izlerken ne kadar kalır.
// Sesler scripts/tarih/anlatim/uret.mjs ile üretilir; dizin (anlatim.json) onun çıktısıdır, elle değiştirilmez.
import dizin from './anlatim.json';
import { kunyeAnlatimi, metinOzeti, perdeAnlatimi } from './anlatim-metin';
import { dwell, type Item } from './timeline';

export interface Klip {
  url: string;
  ms: number;
}
/** f: dosya sürümü, ms: süre, m: okunan metnin özeti */
const KLIPLER = dizin.klipler as Record<string, { f: string; ms: number; m: string }>;

/** Perde yerine otururken anlatıcı bekler; bitince söz havada kalmasın diye kısa bir es. */
export const BAS_ES = 500;
export const SON_ES = 900;

const bellek = new WeakMap<Item, Klip | null>();
export function klipOf(item: Item): Klip | null {
  const var_ = bellek.get(item);
  if (var_ !== undefined) return var_;
  const metin = item.kind === 'title' ? kunyeAnlatimi(item.chapter, item.ci) : perdeAnlatimi(item.beat);
  const k = KLIPLER[item.id];
  // Metin sesten sonra değiştiyse eski ses çalınmaz: ekrandaki yazıyla çelişmesin
  const klip = metin && k && k.m === metinOzeti(metin) ? { url: `/tarih/ses/anlatim/${item.id}.${k.f}.mp3`, ms: k.ms } : null;
  bellek.set(item, klip);
  return klip;
}

/** İzlerken perdenin 1× hızdaki süresi (ms). Sesli perde, sessiz okuma süresinden kısa kalmaz: kutular da okunabilsin. */
export function perdeSuresi(item: Item, anlatim: boolean): number {
  const k = anlatim ? klipOf(item) : null;
  return k ? Math.max(dwell(item), BAS_ES + k.ms + SON_ES) : dwell(item);
}

export function filmDakikasi(items: Item[], anlatim: boolean): number {
  return Math.round(items.reduce((a, it) => a + perdeSuresi(it, anlatim), 0) / 60_000);
}
