// Sahne verilerinin adresi (Faz 2, K-62). Taban adres `NEXT_PUBLIC_TARIH3B_URL` ile değiştirilebilir (ileride
// veriler ayrı bir CDN'e taşınırsa); verilmezse sitenin kendi /tarih3d klasörü. Her adres içerik özetini taşır
// (`?v=`), next.config bu adreslere bir yıllık değişmez önbellek verir.
import { VARLIKLAR } from './varliklar';

const BASE = (process.env.NEXT_PUBLIC_TARIH3B_URL || '/tarih3d').replace(/\/$/, '');

export function varlikUrl(dir: string, name: string): string {
  const v = VARLIKLAR[dir]?.[name]?.v;
  return `${BASE}/${dir}/${name}${v ? `?v=${v}` : ''}`;
}

/** Bir sahnenin ilk açılışta indirdiği dosyaların toplam boyu (bayt). */
export function sahneBoyu(dir: string, names: readonly string[]): number {
  return names.reduce((s, n) => s + (VARLIKLAR[dir]?.[n]?.bytes ?? 0), 0);
}
