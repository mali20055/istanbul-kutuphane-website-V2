'use client';
// Arka kamerayı doğru lensle açmak ve görüntü sırasında denetlemek (lens, yakınlaştırma, dokunarak netleme). K-54.
import { loadLensPref, nextLens, parseLenses, pickLens, saveLensPref, type Lens } from './lens';

export type CameraPurpose = 'barcode' | 'photo';

export type OpenedCamera = { stream: MediaStream; lenses: Lens[]; lensId: string };

/**
 * Barkod: 1080p (720p'de telefon ~20 cm uzakta tutulunca çizgiler seçilemiyordu; iPhone Pro'larda ana kamera
 * daha yakını netleyemediği için uzak tutmak gerekebiliyor). Künye: 4K'ya dek (küçük puntolu yazı).
 */
const SIZE: Record<CameraPurpose, MediaTrackConstraints> = {
  barcode: { width: { ideal: 1920 }, height: { ideal: 1080 } },
  photo: { width: { ideal: 3840 }, height: { ideal: 2160 } },
};

/** Chromium yakınlaştırmayı ancak istenirse açar (PTZ izni); Safari ve Firefox'ta istenmez (bilinmeyen kısıt). */
const wantsPtz = () => typeof navigator !== 'undefined' && 'userAgentData' in navigator;

async function listDevices(): Promise<MediaDeviceInfo[]> {
  try {
    return (await navigator.mediaDevices.enumerateDevices?.()) ?? [];
  } catch {
    return [];
  }
}

export function stopStream(s: MediaStream | null | undefined) {
  s?.getTracks().forEach((t) => t.stop());
}

const trackOf = (s: MediaStream | null | undefined) => s?.getVideoTracks()[0];
const currentId = (s: MediaStream) => trackOf(s)?.getSettings?.().deviceId ?? '';

/**
 * Arka kamerayı açar. Sıra: bu cihazda seçilmiş lens (adıyla) → Android'de ana lens → tarayıcının seçimi.
 * İlk açılışta lens adları izin verilene dek boş gelir: tarayıcının seçimiyle açılır, sonra Android'de ana lens
 * değilse kapatılıp ana lensle yeniden açılır (bir kez; sonraki açılışlar doğrudan). Hata olursa tarayıcının
 * seçimine düşer; o da olmazsa hata çağırana gider (izin yok, kamera yok…).
 */
export async function openRearCamera(purpose: CameraPurpose): Promise<OpenedCamera> {
  if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('getUserMedia yok'), { name: 'NotFoundError' });
  const base: MediaTrackConstraints = { ...SIZE[purpose], ...(wantsPtz() ? ({ zoom: true } as MediaTrackConstraints) : {}) };
  const gum = (video: MediaTrackConstraints) => navigator.mediaDevices.getUserMedia({ audio: false, video });
  const byId = (id: string) => gum({ ...base, deviceId: { exact: id } }).catch(() => null);
  const byFacing = () => gum({ ...base, facingMode: { ideal: 'environment' } });

  const pref = loadLensPref();
  const before = pickLens(parseLenses(await listDevices()), pref);
  let stream = (before && (await byId(before.deviceId))) || (await byFacing());

  const lenses = parseLenses(await listDevices());
  if (!before) {
    const want = pickLens(lenses, pref);
    if (want && want.deviceId !== currentId(stream)) {
      // Android'de aynı anda iki kamera açılamayabilir: önce kapat.
      stopStream(stream);
      stream = (await byId(want.deviceId)) ?? (await byFacing());
    }
  }
  await keepFocusing(stream);
  return { stream, lenses, lensId: currentId(stream) };
}

/** Sürekli odak (destekleyen tarayıcılarda; Android Chrome). */
async function keepFocusing(s: MediaStream) {
  const t = trackOf(s);
  const modes = (t?.getCapabilities?.() as { focusMode?: string[] } | undefined)?.focusMode ?? [];
  if (!modes.includes('continuous')) return;
  try {
    await t!.applyConstraints({ advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet] });
  } catch {
    // desteklenmiyor: sorun değil
  }
}

// ------------------------------------------------------------------ görüntü sırasında

export type CameraCaps = {
  /** Yakınlaştırma aralığı (yoksa null). */
  zoom: { min: number; max: number } | null;
  /** Dokunarak netleme yapılabilir mi (odak noktası ya da tek seferlik odak). */
  tapFocus: boolean;
  torch: boolean;
};

type Caps = { zoom?: { min: number; max: number }; focusMode?: string[]; torch?: boolean };

/**
 * Odak noktası seçilebilir mi: tarayıcının genel desteği yetmez (Chrome her kamerada "destekliyorum" der),
 * kameranın o anki ayarlarında da `pointsOfInterest` bulunmalı.
 */
function canPointFocus(t: MediaStreamTrack | undefined): boolean {
  const supported = (navigator.mediaDevices?.getSupportedConstraints?.() ?? {}) as { pointsOfInterest?: boolean };
  return !!supported.pointsOfInterest && !!t && 'pointsOfInterest' in (t.getSettings?.() ?? {});
}

export function cameraCaps(s: MediaStream | null): CameraCaps {
  const t = trackOf(s);
  const caps = (t?.getCapabilities?.() ?? {}) as Caps;
  const zoom = caps.zoom && caps.zoom.max > caps.zoom.min ? { min: caps.zoom.min, max: caps.zoom.max } : null;
  const modes = caps.focusMode ?? [];
  // Sabit odaklı lens (ultra geniş, telefoto) odak modu bildirmez: dokunarak netleme düğmesi de çıkmaz.
  return { zoom, tapFocus: modes.includes('single-shot') || canPointFocus(t), torch: !!caps.torch };
}

export async function setZoom(s: MediaStream | null, level: number) {
  await trackOf(s)?.applyConstraints({ advanced: [{ zoom: level } as MediaTrackConstraintSet] });
}

/**
 * Dokunulan noktaya netle (x, y: görüntüde 0–1). Odak noktası destekleniyorsa o nokta, tek seferlik odak varsa
 * o; 3 sn sonra sürekli odağa döner (kitap değişince yeniden netlesin). Desteklenmiyorsa `false`.
 */
export async function focusAt(s: MediaStream | null, x: number, y: number): Promise<boolean> {
  const t = trackOf(s);
  if (!t) return false;
  const modes = ((t.getCapabilities?.() ?? {}) as Caps).focusMode ?? [];
  const set: Record<string, unknown> = {};
  if (canPointFocus(t)) set.pointsOfInterest = [{ x, y }];
  if (modes.includes('single-shot')) set.focusMode = 'single-shot';
  else if (modes.includes('continuous')) set.focusMode = 'continuous';
  if (!Object.keys(set).length) return false;
  try {
    await t.applyConstraints({ advanced: [set as MediaTrackConstraintSet] });
  } catch {
    return false;
  }
  if (set.focusMode === 'single-shot' && modes.includes('continuous')) {
    window.setTimeout(() => {
      if (t.readyState === 'live') void t.applyConstraints({ advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet] }).catch(() => {});
    }, 3000);
  }
  return true;
}

// ------------------------------------------------------------------ bileşenlere

/** Kamera denetimleri: CameraView ve künye kamerasının üstündeki düğmeler bunları kullanır. */
export type CameraApi = {
  lenses: Lens[];
  lensId: string;
  switchLens: () => void;
  zoom: { level: number; max: number; toggle: () => void } | null;
  tapFocus: boolean;
  focus: (x: number, y: number) => Promise<boolean>;
};

export type CameraInfo = { lenses: Lens[]; lensId: string; caps: CameraCaps; zoom: number };
export const NO_CAMERA: CameraInfo = { lenses: [], lensId: '', caps: { zoom: null, tapFocus: false, torch: false }, zoom: 1 };

/**
 * Lens değiştirme (kamerayı yeniden açtırır: `reopen`), yakınlaştırma ve odak. Barkod ve künye kamerası ortak
 * kullanır. Kanca biçiminde: yayın ref'i yalnız düğmeye basınca okunur. `setInfo` bileşenin durum ayarlayıcısıdır.
 */
export function useCameraApi(
  streamRef: { readonly current: MediaStream | null },
  info: CameraInfo,
  setInfo: (fn: (i: CameraInfo) => CameraInfo) => void,
  reopen: () => void,
): CameraApi {
  const z = info.caps.zoom;
  return {
    lenses: info.lenses,
    lensId: info.lensId,
    switchLens: () => {
      const n = nextLens(info.lenses, info.lensId);
      if (!n) return;
      saveLensPref(n.label);
      reopen();
    },
    zoom: z
      ? {
          level: info.zoom,
          max: z.max,
          toggle: () => {
            const target = info.zoom >= 1.9 ? Math.max(1, z.min) : Math.min(2, z.max);
            void setZoom(streamRef.current, target)
              .then(() => setInfo((i) => ({ ...i, zoom: target })))
              .catch(() => setInfo((i) => ({ ...i, caps: { ...i.caps, zoom: null } })));
          },
        }
      : null,
    tapFocus: info.caps.tapFocus,
    focus: (x, y) => focusAt(streamRef.current, x, y),
  };
}
