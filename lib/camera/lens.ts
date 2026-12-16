// Arka kamera lensi seçimi (K-54). Çok kameralı telefonlarda `facingMode: 'environment'` her zaman ana lensi
// vermiyor: Android'de (özellikle Samsung) tarayıcı çoğu kez ultra geniş ya da telefoto lensi açıyor; bu lensler
// kitap barkodu ve künye mesafesinde netleyemiyor. iPhone Pro'larda ise ana kamera ~15–20 cm'den yakını
// netleyemiyor; telefonun kendi kamerası o zaman kendiliğinden başka lense geçer, web'den bu güvenilir değil.
// Yol: Android'de ana lensi (Android'de kamera kimliği 0) adıyla seç; her telefonda lensi elle değiştirebilmek ve
// seçimi hatırlamak. Kimlikler (deviceId) iPhone'da her sayfa yüklenişinde değişir: tercih lens ADIYLA saklanır.

export type Lens = {
  deviceId: string;
  label: string;
  /** Kullanıcıya gösterilen kısa ad ("Ana lens", "Lens 3", "Ultra geniş"). */
  name: string;
  main: boolean;
};

type DeviceLike = { deviceId: string; label: string; kind: string };

const lower = (s: string) => s.toLocaleLowerCase('tr-TR');

/** Android Chrome: "camera2 0, facing back"; Firefox: "Camera 0, Facing back, Orientation 90". */
const androidIndex = (label: string): number | null => {
  const m = /camera2?\s*(\d+)/i.exec(label);
  return m ? Number(m[1]) : null;
};

const isFront = (l: string) => /facing front|\bfront\b|\buser\b|(^|\s)ön(\s|$)/.test(l);
const isBack = (l: string) => /facing back|\bback\b|\brear\b|\benvironment\b|(^|\s)arka(\s|$)/.test(l);

/** iPhone lensleri (İngilizce ve Türkçe adlarla). Sıra: lens değiştirirken geçiş sırası. */
const IOS_KINDS: { test: RegExp; name: string }[] = [
  { test: /triple|üçlü/, name: 'Üçlü' },
  { test: /dual wide|çift geniş/, name: 'Çift geniş' },
  { test: /dual|çift/, name: 'Çift' },
  { test: /ultra/, name: 'Ultra geniş' },
  { test: /tele/, name: 'Telefoto' },
];

/**
 * Arka lensler, geçiş sırasıyla. Etiketler izin verilmeden boş gelir: o zaman liste boştur (seçim tarayıcıda).
 * Ön kamera hiç girmez; yönü belli olmayan kamera (masaüstü web kamerası) da girmez.
 */
export function parseLenses(devices: DeviceLike[]): Lens[] {
  const video = devices.filter((d) => d.kind === 'videoinput' && d.label && d.deviceId);
  const back = video.filter((d) => {
    const l = lower(d.label);
    return isBack(l) && !isFront(l);
  });
  if (!back.length) return [];
  // Android: kamera kimliğine göre (0 ana lens).
  if (back.every((d) => androidIndex(d.label) != null)) {
    const sorted = [...back].sort((a, b) => androidIndex(a.label)! - androidIndex(b.label)!);
    const mainIdx = androidIndex(sorted[0].label) === 0 ? 0 : -1;
    return sorted.map((d, i) => ({ deviceId: d.deviceId, label: d.label, name: i === mainIdx ? 'Ana lens' : `Lens ${i + 1}`, main: i === mainIdx }));
  }
  // iPhone (ve diğerleri): düz "Back Camera / Arka Kamera" ana kamera; sonra sanal ve ek lensler.
  const kind = (label: string) => {
    const l = lower(label);
    const i = IOS_KINDS.findIndex((k) => k.test.test(l));
    return i;
  };
  const ranked = back
    .map((d, order) => ({ d, k: kind(d.label), order }))
    .sort((a, b) => (a.k === -1 ? -1 : a.k) - (b.k === -1 ? -1 : b.k) || a.order - b.order);
  let plainSeen = false;
  return ranked.map(({ d, k }, i) => {
    const plain = k === -1;
    const main = plain && !plainSeen;
    if (plain) plainSeen = true;
    return { deviceId: d.deviceId, label: d.label, name: plain ? (main ? 'Ana kamera' : `Kamera ${i + 1}`) : IOS_KINDS[k].name, main };
  });
}

/**
 * Tercih yoksa açılacak lens. Android'de ana lens (tarayıcı yanlışını düzeltmek için); iPhone'da `null`:
 * tarayıcının seçimi kalır (Safari zaten ana kamerayı verir; değiştirmek kullanıcıda).
 */
export function defaultLens(lenses: Lens[]): Lens | null {
  if (!lenses.length) return null;
  const android = lenses.every((l) => androidIndex(l.label) != null);
  return android ? (lenses.find((l) => l.main) ?? null) : null;
}

/** Kayıtlı tercih (lens adı) varsa o, yoksa varsayılan. */
export function pickLens(lenses: Lens[], prefLabel: string | null): Lens | null {
  if (prefLabel) {
    const hit = lenses.find((l) => l.label === prefLabel);
    if (hit) return hit;
  }
  return defaultLens(lenses);
}

/** Sıradaki lens (döngü). Şu anki listede değilse ilk lens. */
export function nextLens(lenses: Lens[], currentId: string | null): Lens | null {
  if (!lenses.length) return null;
  const i = lenses.findIndex((l) => l.deviceId === currentId);
  return lenses[(i + 1) % lenses.length];
}

/**
 * Ekrana dokunulan noktanın görüntüdeki yeri (0–1). Görüntü kutuyu `object-cover` ile doldurur: kenarları
 * kırpılmış olabilir, bu yüzden kutu oranı değil görüntünün kendi boyutu esas alınır.
 */
export function coverPoint(px: number, py: number, box: { w: number; h: number }, video: { w: number; h: number }): { x: number; y: number } {
  if (!video.w || !video.h || !box.w || !box.h) return { x: 0.5, y: 0.5 };
  const scale = Math.max(box.w / video.w, box.h / video.h);
  const dw = video.w * scale;
  const dh = video.h * scale;
  const x = (px + (dw - box.w) / 2) / dw;
  const y = (py + (dh - box.h) / 2) / dh;
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  return { x: clamp(x), y: clamp(y) };
}

// ------------------------------------------------------------------ tercih (bu cihazda)

const PREF_KEY = 'kamera:lens:v1';

export function loadLensPref(): string | null {
  try {
    const v = JSON.parse(localStorage.getItem(PREF_KEY) ?? 'null') as { label?: unknown } | null;
    return typeof v?.label === 'string' ? v.label : null;
  } catch {
    return null;
  }
}

export function saveLensPref(label: string | null) {
  try {
    if (label) localStorage.setItem(PREF_KEY, JSON.stringify({ label }));
    else localStorage.removeItem(PREF_KEY);
  } catch {
    // gizli pencere: tercih bu oturumda kalır
  }
}
