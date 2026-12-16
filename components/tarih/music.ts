// Belgeselin fon müziği: beş parçadan yumuşak geçişlerle birleştirilmiş tek dosya (~18 dk), döngüde. Yalnız izlerken (ya da kullanıcı açınca) çalar, yumuşakça açılıp
// kısılır. Dosya ilk istekte yüklenir. iPhone'da ses düzeyi koddan değiştirilemez: orada açılış ve kapanış ani olur.
export const MUSIC = {
  webm: '/tarih/ses/fon-muzigi.webm',
  m4a: '/tarih/ses/fon-muzigi.m4a',
} as const;

const PREF = 'tarih-muzik';

/** Kayıtlı tercih (varsayılan açık; Veri Tasarrufu açıksa kapalı). */
export function readMusicPref(): boolean {
  try {
    const v = localStorage.getItem(PREF);
    if (v === '0') return false;
    if (v === '1') return true;
  } catch {}
  const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !c?.saveData;
}
export function writeMusicPref(on: boolean) {
  try {
    localStorage.setItem(PREF, on ? '1' : '0');
  } catch {}
}

export class FilmMusic {
  private el: HTMLAudioElement | null = null;
  private on = false;
  private raf = 0;
  private stopT = 0;
  constructor(private level = 0.8) {}

  private ensure(): HTMLAudioElement {
    if (this.el) return this.el;
    const el = new Audio();
    el.loop = true;
    el.preload = 'auto';
    el.src = el.canPlayType('audio/webm; codecs="opus"') ? MUSIC.webm : MUSIC.m4a;
    el.volume = 0;
    this.el = el;
    return el;
  }

  private fade(to: number, ms: number, done?: () => void) {
    const el = this.el;
    if (!el) return;
    cancelAnimationFrame(this.raf);
    // Gizli sayfada requestAnimationFrame çalışmaz: söndürme hiç bitmez, pause() çağrılmazdı (H13).
    if (typeof document !== 'undefined' && document.hidden) {
      el.volume = Math.max(0, Math.min(1, to));
      done?.();
      return;
    }
    const from = el.volume;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      el.volume = Math.max(0, Math.min(1, from + (to - from) * k * k * (3 - 2 * k)));
      if (k < 1) this.raf = requestAnimationFrame(tick);
      else done?.();
    };
    this.raf = requestAnimationFrame(tick);
  }

  /**
   * Bir dokunuş ya da tuş olayının içinde çağrılır: Safari sesi ancak kullanıcı hareketiyle başlatır. Hemen
   * ardından `set(true)` gelmezse kendini durdurur.
   */
  prime() {
    const el = this.ensure();
    if (el.paused) el.play().catch(() => {});
    window.clearTimeout(this.stopT);
    this.stopT = window.setTimeout(() => {
      if (!this.on) el.pause();
    }, 1500);
  }

  set(on: boolean) {
    if (on === this.on) return;
    this.on = on;
    window.clearTimeout(this.stopT);
    if (on) {
      const el = this.ensure();
      if (el.paused) el.play().catch(() => {});
      this.fade(this.level, 1800);
    } else if (this.el) {
      const el = this.el;
      this.fade(0, 700, () => {
        if (!this.on) el.pause();
      });
    }
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.stopT);
    if (this.el) {
      this.el.pause();
      this.el.removeAttribute('src');
      this.el.load();
      this.el = null;
    }
  }
}
