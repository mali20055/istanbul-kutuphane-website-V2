// Şehirde yaklaşınca yakın plan (Faz 18, K-79). Zaman sahnesi simge yapıları uzak ayrıntıyla çizer (en çok ~2 bin
// üçgen). Yüksek seviyede kamera, yakın planı olan bir yapıya yaklaşınca o hâlin yakın plan kütlesi (pencereler,
// alemler, revaklar; 1,6–26 bin üçgen) işçide kurulur. Kütle gelince birleşik ağdaki uzak hâl gölgelendiricide
// gizlenir, yakın plan görünür; uzaklaşınca tersi. Burada yalnız saf kurallar ve kütle: hangi hâl aday, hangileri
// gösterilir (eşikli), kütle nasıl kurulur. Sahne tarafı components/tarih3d/zamanSahne.ts.
import { YAPILAR, halKutlesi, yakinPlanUygun } from './haller';
import { renkle } from './uret';
import type { Look } from './kanit';
import { diziler, etek, type GeoArrays } from './zamanUret';

/** Kamera yapının merkezine bu kadar yaklaşınca yakın plan istenir (m). */
export const YAKIN_GIR = 700;
/** Bu kadar uzaklaşınca uzak ayrıntıya dönülür (m). Aradaki pay sınırda gidip gelmeyi önler. */
export const YAKIN_CIK = 850;
/** Aynı anda en çok bu kadar yakın plan (en yakınlar): Ayasofya ile Sultanahmet 400 m arayla birlikte görünür. */
export const YAKIN_EN_COK = 2;
/** Kurulmuş kütlelerden bellekte tutulan (en son gösterilenler); fazlası bırakılır. */
export const YAKIN_ONBELLEK = 4;

/** Zaman sahnesinde bu parça yakın plana geçebilir mi: `yapi:<id>` simge yapısı ve hâlin yakın planı uygun. */
export function yakinAdayMi(id: string, hal: number): boolean {
  if (!id.startsWith('yapi:')) return false;
  const y = YAPILAR.find((q) => q.id === id.slice(5));
  return !!y && yakinPlanUygun(y, hal);
}

export type YakinIstek = { yapi: string; hal: number; look: Look; dusus: number; by: number };

/**
 * Hâlin yakın plan kütlesi, zaman şehrindeki uzak kütleyle aynı işlemlerden geçer: kanıt boyası (`look`) ve temel
 * eteği. Yerel eksenlerde; sahne yerine koyar. Aday değilse null.
 *
 * Etek inişi (`dusus`) uzak kütlenin taban kutusundan ölçülür (`zamanUret`). Yakın plan kutusu ondan en çok 0,3 m
 * taşar (avlu ve revak uzak kütlede de var; test: kutu 1 m içinde), etek de 0,5 m pay bırakır: yamaçta kenar havada
 * kalmaz. Yakın plan kütlesi uzak kütleden genişlerse iniş bu kütlenin kutusundan yeniden ölçülmeli.
 */
export function yakinUret(i: YakinIstek): GeoArrays | null {
  const y = YAPILAR.find((q) => q.id === i.yapi);
  if (!y || !yakinPlanUygun(y, i.hal)) return null;
  const g = halKutlesi(y, i.hal, 'ozel');
  if (!g) return null;
  renkle(g, i.look);
  etek(g, i.dusus, i.by);
  const d = diziler(g);
  g.dispose();
  return d;
}

export type YakinYer = { x: number; y: number; z: number; /** Hâl bu yılda tam ayakta (yükselmiyor, çökmüyor). */ tam: boolean };

/**
 * Gösterilecek adayların sırası (yer dizisinde): tam ayakta olanlardan kameraya girişte `YAKIN_GIR`, şimdi
 * gösterilende `YAKIN_CIK` içinde kalanlar; en yakın `enCok` tanesi.
 */
export function yakinSec(yerler: readonly YakinYer[], kamera: { x: number; y: number; z: number }, simdiki: ReadonlySet<number>, enCok = YAKIN_EN_COK): number[] {
  const adaylar: [number, number][] = [];
  yerler.forEach((p, i) => {
    if (!p.tam) return;
    const d = Math.hypot(p.x - kamera.x, p.y - kamera.y, p.z - kamera.z);
    if (d <= (simdiki.has(i) ? YAKIN_CIK : YAKIN_GIR)) adaylar.push([i, d]);
  });
  adaylar.sort((a, b) => a[1] - b[1]);
  return adaylar.slice(0, enCok).map((a) => a[0]);
}
