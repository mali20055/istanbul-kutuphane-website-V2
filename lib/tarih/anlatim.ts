// Sesli anlatımın dizini (K-86): hangi perdenin sesi var, ne kadar sürer, perde izlerken ne kadar kalır.
// Sesler scripts/tarih/anlatim/uret.mjs ile üretilir; dizin (anlatim.json) onun çıktısıdır, elle değiştirilmez.
import dizin from './anlatim.json';
import { kartAnlatimi, kartKimligi, kunyeAnlatimi, metinOzeti, perdeAnlatimi } from './anlatim-metin';
import { dwell, type Item } from './timeline';

export interface Klip {
  url: string;
  ms: number;
}
/** f: dosya sürümü, ms: süre, m: okunan metnin özeti */
const KLIPLER = dizin.klipler as Record<string, { f: string; ms: number; m: string }>;

/** Perde yerine otururken anlatıcı bekler; metinle kutu arasında ve sonda söz havada kalmasın diye kısa bir es. */
export const BAS_ES = 500;
export const KART_ES = 800;
export const SON_ES = 900;

/** Metin sesten sonra değiştiyse eski ses çalınmaz: ekrandaki yazıyla çelişmesin. */
function klip(id: string, metin: string): Klip | null {
  const k = KLIPLER[id];
  return metin && k && k.m === metinOzeti(metin) ? { url: `/tarih/ses/anlatim/${id}.${k.f}.mp3`, ms: k.ms } : null;
}

/** Perdede sırayla okunan parçalar: metin, ardından varsa “Biliyor muydunuz?” kutusu. Zamanlar perdenin saatinde (ms). */
export interface Parca extends Klip {
  kart: boolean;
  bas: number;
  son: number;
}
const bellek = new WeakMap<Item, Parca[]>();
export function parcalar(item: Item): Parca[] {
  const var_ = bellek.get(item);
  if (var_) return var_;
  const out: Parca[] = [];
  const ekle = (k: Klip | null, kart: boolean) => {
    if (!k) return;
    const bas = out.length ? out.at(-1)!.son + KART_ES : BAS_ES;
    out.push({ ...k, kart, bas, son: bas + k.ms });
  };
  if (item.kind === 'title') ekle(klip(item.id, kunyeAnlatimi(item.chapter, item.ci)), false);
  else if (item.kind === 'beat') {
    ekle(klip(item.id, perdeAnlatimi(item.beat)), false);
    ekle(klip(kartKimligi(item.id), kartAnlatimi(item.beat)), true);
  }
  bellek.set(item, out);
  return out;
}

/** İzlerken perdenin 1× hızdaki süresi (ms). Sesli perde, sessiz okuma süresinden kısa kalmaz. */
export function perdeSuresi(item: Item, anlatim: boolean): number {
  const son = anlatim ? parcalar(item).at(-1)?.son : undefined;
  return son === undefined ? dwell(item) : Math.max(dwell(item), son + SON_ES);
}

export function filmDakikasi(items: Item[], anlatim: boolean): number {
  return Math.round(items.reduce((a, it) => a + perdeSuresi(it, anlatim), 0) / 60_000);
}
