// /tarih 3B kalite seviyeleri (Faz 1; bütçe docs/tarih-3b/arastirma/13). Telefonda varsayılan Dengeli.
export type Seviye = 'hafif' | 'dengeli' | 'yuksek';

export const SEVIYE_ADI: Record<Seviye, string> = { hafif: 'Hafif', dengeli: 'Dengeli', yuksek: 'Yüksek' };
export const SEVIYE_IPUCU: Record<Seviye, string> = {
  hafif: 'Gölgesiz, daha az ev; eski telefonlar için',
  dengeli: 'Gölgeli; çoğu telefon için',
  yuksek: 'Bütün evler, keskin arazi; bilgisayar için',
};

export type SeviyeSpec = {
  /** Piksel oranı üst sınırı. */
  dpr: number;
  antialias: boolean;
  /** Arazi ızgarasında kaç örnekte bir köşe (1 = 30 m). */
  stride: number;
  /** Ev, ağaç, çadır yoğunluğu. */
  density: number;
  /** Gölge haritası kenarı (0 = gölge yok). */
  shadow: number;
};

export const SEVIYELER: Record<Seviye, SeviyeSpec> = {
  hafif: { dpr: 1, antialias: false, stride: 3, density: 0.45, shadow: 0 },
  dengeli: { dpr: 1.5, antialias: true, stride: 2, density: 0.75, shadow: 2048 },
  yuksek: { dpr: 2, antialias: true, stride: 1, density: 1, shadow: 4096 },
};

export const SEVIYE_SIRASI: Seviye[] = ['hafif', 'dengeli', 'yuksek'];

export function isSeviye(v: unknown): v is Seviye {
  return v === 'hafif' || v === 'dengeli' || v === 'yuksek';
}

/** Cihazdan tahmin: dar ekran ya da dokunmatik → Dengeli; az bellek ve az çekirdek → Hafif; geri kalanı Yüksek. */
export function tahminEt(): Seviye {
  if (typeof window === 'undefined') return 'dengeli';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  if (mem <= 3 || (cores <= 4 && (touch || small))) return 'hafif';
  if (touch || small || mem <= 4) return 'dengeli';
  return 'yuksek';
}

const KEY = 'kitaplik:tarih3b-seviye';
export function okuSeviye(): Seviye | null {
  try {
    const v = localStorage.getItem(KEY);
    return isSeviye(v) ? v : null;
  } catch {
    return null;
  }
}
export function yazSeviye(s: Seviye) {
  try {
    localStorage.setItem(KEY, s);
  } catch {
    /* gizli sekme */
  }
}

/** Yüzdelik (sıralı olmayan dizi). */
export function yuzdelik(xs: number[], p: number): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const i = Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1));
  return s[i];
}
