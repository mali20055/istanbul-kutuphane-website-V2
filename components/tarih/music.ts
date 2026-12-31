// Belgeselin fon müziği: beş parçadan yumuşak geçişlerle birleştirilmiş tek dosya (~18 dk), döngüde. Yalnız izlerken (ya da kullanıcı açınca) çalar, yumuşakça açılıp
// kısılır. Dosya ilk istekte yüklenir. Anlatıcı konuşurken (K-86) fonda kalır, susunca biraz yükselir.
// iPhone'da ses düzeyi koddan değiştirilemez: orada açılış ve kapanış ani olur, anlatım açıkken de baştan kısık kaydedilmiş dosya çalar.
export const MUSIC = {
  webm: '/tarih/ses/fon-muzigi.webm',
  m4a: '/tarih/ses/fon-muzigi.m4a',
  /** Aynı kayıt 14 dB kısık: ses düzeyi koddan değişmeyen tarayıcılarda anlatımın altına */
  kisik: '/tarih/ses/fon-muzigi-kisik.m4a',
} as const;

/** Ses düzeyleri. Kayıt −20 LUFS, anlatım −18 LUFS: konuşurken müzik ~18 dB altta kalır, söz anlaşılır. */
const DUZEY = { yalniz: 0.8, ara: 0.32, konusma: 0.16 } as const;

const PREF = 'tarih-muzik';

/** Kayıtlı tercih (varsayılan açık; Veri Tasarrufu açıksa kapalı). */
export function ayarOku(anahtar: string): boolean {
  try {
    const v = localStorage.getItem(anahtar);
    if (v === '0') return false;
    if (v === '1') return true;
  } catch {}
  const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !c?.saveData;
}
export function ayarYaz(anahtar: string, on: boolean) {
  try {
    localStorage.setItem(anahtar, on ? '1' : '0');
  } catch {}
}
export const readMusicPref = () => ayarOku(PREF);
export const writeMusicPref = (on: boolean) => ayarYaz(PREF, on);

/** iPhone ve iPad'de `volume` yazılamaz, hep 1 okunur. */
function duzeyDegisir(el: HTMLAudioElement): boolean {
  const v = el.volume;
  el.volume = 0.5;
  const ok = el.volume === 0.5;
  el.volume = v;
  return ok;
}

export class FilmMusic {
  private el: HTMLAudioElement | null = null;
  private on = false;
  private raf = 0;
  private stopT = 0;
  private anlatim = false;
  private konusuyor = false;

  private get level() {
    return !this.anlatim ? DUZEY.yalniz : this.konusuyor ? DUZEY.konusma : DUZEY.ara;
  }
  private kaynak(el: HTMLAudioElement): string {
    if (this.anlatim && !duzeyDegisir(el)) return MUSIC.kisik;
    return el.canPlayType('audio/webm; codecs="opus"') ? MUSIC.webm : MUSIC.m4a;
  }

  /** Anlatımla birlikte mi çalıyor? Dokunuştan önce bilinmeli: iPhone'da dosya da değişir. */
  setAnlatim(on: boolean) {
    if (on === this.anlatim) return;
    this.anlatim = on;
    const el = this.el;
    if (!el) return;
    const src = this.kaynak(el);
    if (!el.src.endsWith(src)) {
      const t = el.currentTime;
      const caliyor = !el.paused;
      el.src = src;
      el.currentTime = t;
      if (caliyor) el.play().catch(() => {});
    }
    if (this.on) this.fade(this.level, 800);
  }

  /** Anlatıcı konuşuyor: müzik çabuk çekilir, susunca ağır ağır döner. */
  setKonusma(on: boolean) {
    if (on === this.konusuyor) return;
    this.konusuyor = on;
    if (this.on && this.anlatim) this.fade(this.level, on ? 500 : 1600);
  }

  private ensure(): HTMLAudioElement {
    if (this.el) return this.el;
    const el = new Audio();
    el.loop = true;
    el.preload = 'auto';
    el.src = this.kaynak(el);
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
