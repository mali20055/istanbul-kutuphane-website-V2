// Serbest gezinmeyle aynı V12 yerleşiminden kuşbakışı konutlar.
// Ara yılları, yangınları, anıt alanlarını ve kıyıları belgesel hesaplar.
import { KONUT_STILLERI, duvarBoyu, nominal, type KonutTuru } from './konut';

export type Izler = Partial<Record<number, ArrayBuffer>>;
export const EVRELER: Readonly<Record<string, number>> = {
  byzantion: 1, konstantin: 2, 'gec-bizans': 3, 'galata-ceneviz': 3, 'osmanli-19': 4, 'pera-19': 4,
};

export function gecerliIz(b: ArrayBuffer) {
  return b.byteLength > 4 && (b.byteLength - 4) % 9 === 0 && new DataView(b).getUint32(0) === 0x4b4e5431;
}

export function yerlesim(
  iz: ArrayBuffer | undefined, donem: number, sinir: (x: number, z: number) => boolean,
  taban: (x: number, z: number, r: number) => number, adet: number, galata = false,
) {
  if (!iz || !gecerliIz(iz) || !adet) return null;
  const data = new DataView(iz);
  const gruplar: Partial<Record<KonutTuru, number[]>> = {};
  let sayi = 0;
  for (let i = 4; i < data.byteLength && sayi < adet; i += 9) {
    const x = data.getInt16(i, true) / 4;
    const z = data.getInt16(i + 2, true) / 4;
    if (!sinir(x, z)) continue;
    const aci = data.getInt16(i + 4, true) * Math.PI / 18000;
    const w = data.getUint8(i + 6) / 4;
    const d = data.getUint8(i + 7) / 4;
    const h = data.getUint8(i + 8) / 4;
    if (Math.min(w,d,h) < 2) continue;
    const tur: KonutTuru = galata ? (donem === 4 ? 'kagir-sira' : 'galata-tas')
      : donem === 4 ? (h < 6 ? 'osmanli-tek' : h < 10 ? 'osmanli-iki' : 'osmanli-uc')
      : h < 6 ? 'bizans-tek' : Math.min(w, d) > 12 ? 'bizans-avlu' : 'bizans-gurfe';
    const stil = KONUT_STILLERI[tur];
    const temel = nominal(stil);
    const y = taban(x,z,Math.max(w,d) / 2) - .2;
    const sy = Math.max(.45, (h - 1.5) / duvarBoyu(stil));
    (gruplar[tur] ??= []).push(x, y, z, aci, w / temel.w, sy, d / temel.d, (i % 101) / 101);
    sayi++;
  }
  if (!sayi) return null;
  const evler: Partial<Record<KonutTuru, Float32Array>> = {};
  for (const tur of Object.keys(gruplar) as KonutTuru[]) evler[tur] = new Float32Array(gruplar[tur]!);
  return { evler, sayi };
}
