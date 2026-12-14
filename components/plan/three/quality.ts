// 3D kalite seviyeleri (K-33). Cihaza göre otomatik seçilir; kullanıcı Görünüm menüsünden değiştirebilir.
// Yüksek: gerçek gölge + ortam kapanması (GTAO) + son işlem. Dengeli: gölge, gömülü ortam kapanması.
// Hafif: gölgesiz, düşük çözünürlük. Üçünde de ton eşleme, ortam ışığı, ahşap dokusu ve kitap başlıkları var.
export type Tier = 'high' | 'medium' | 'low';
export type QualityPref = 'auto' | Tier;
export type LightMode = 'day' | 'evening';
export type Prefs = { quality: QualityPref; light: LightMode };

export const TIER_LABEL: Record<Tier, string> = { high: 'Yüksek', medium: 'Dengeli', low: 'Hafif' };

export type TierSpec = {
  /** Piksel oranı üst sınırı. */
  dpr: number;
  shadows: boolean;
  shadowSize: number;
  /** EffectComposer: GTAO, parlama, alan derinliği. */
  post: boolean;
  /** Gömülü ortam kapanmasının gücü (GTAO açıkken azalır). */
  bakedAO: number;
  /** Kitap sırtı başlıkları: kameraya en çok bu kadar metre yakın gözler. */
  spineDist: number;
  /** Sırt dokusu çözünürlüğü (piksel/cm) ve aynı anda tutulan göz sayısı. */
  spinePx: number;
  spineCap: number;
  /** Tavan lambası sayısı (her biri bütün malzemelere ışık hesabı ekler). */
  lamps: number;
};

export const TIERS: Record<Tier, TierSpec> = {
  high: { dpr: 2, shadows: true, shadowSize: 2048, post: true, bakedAO: 0.6, spineDist: 4.2, spinePx: 10, spineCap: 60, lamps: 6 },
  medium: { dpr: 1.75, shadows: true, shadowSize: 1024, post: false, bakedAO: 1, spineDist: 2.8, spinePx: 7, spineCap: 32, lamps: 4 },
  low: { dpr: 1.25, shadows: false, shadowSize: 512, post: false, bakedAO: 1, spineDist: 1.8, spinePx: 5, spineCap: 16, lamps: 2 },
};

const KEY = 'kitaplik:plan3d';
const AUTO_KEY = 'kitaplik:plan3d-oto';

export function readPrefs(): Prefs {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Prefs>;
    return {
      quality: o.quality === 'high' || o.quality === 'medium' || o.quality === 'low' ? o.quality : 'auto',
      light: o.light === 'evening' ? 'evening' : 'day',
    };
  } catch {
    return { quality: 'auto', light: 'day' };
  }
}

export function writePrefs(p: Prefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* gizli sekme: tercih yalnız bu oturumda */
  }
}

/** Kare süresi koruması seviyeyi düşürdüyse bu oturumda öyle kalsın. */
export function readAutoDowngrade(): Tier | null {
  try {
    const t = sessionStorage.getItem(AUTO_KEY);
    return t === 'medium' || t === 'low' ? t : null;
  } catch {
    return null;
  }
}
export function writeAutoDowngrade(t: Tier) {
  try {
    sessionStorage.setItem(AUTO_KEY, t);
  } catch {
    /* yok say */
  }
}

/** Ekran kartı ve cihaz bilgisinden seviye tahmini. Yanılırsa kare süresi koruması düzeltir. */
export function detectTier(gl: WebGLRenderingContext | WebGL2RenderingContext, small: boolean): Tier {
  let gpu = '';
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
  } catch {
    /* bazı tarayıcılar gizler */
  }
  if (/swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i.test(gpu)) return 'low';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  if (mem <= 2 || cores <= 2) return 'low';
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  if (coarse || small) return /mali-4|mali-t|adreno \(tm\) [1-5]\d\d|powervr sgx/i.test(gpu) ? 'low' : 'medium';
  if (mem <= 4 || cores <= 4 || /intel.*(hd|uhd) graphics [1-6]\d\d\b/i.test(gpu)) return 'medium';
  return 'high';
}

export const lower = (t: Tier): Tier => (t === 'high' ? 'medium' : 'low');

/** Seviyeyi, asıl sahne kurulmadan küçük bir deneme bağlamıyla tahmin eder (kenar yumuşatma seçimi buna bağlı). */
export function probeTier(small: boolean): Tier {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGL2RenderingContext | WebGLRenderingContext | null;
    if (!gl) return 'low';
    const t = detectTier(gl, small);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return t;
  } catch {
    return 'low';
  }
}
