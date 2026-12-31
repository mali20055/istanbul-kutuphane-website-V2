// Belgeselin anlatıcısı (K-86): tek ses öğesi, perde perde klip. Belgeselin saati bu sesin konumudur (Film.tsx).
// Tek öğe kullanılır: Safari sesi yalnız bir dokunuşun içinde başlatır, bir kez başlatılmış öğe sonra kendi başına çalabilir.
import { ayarOku, ayarYaz } from './music';

const PREF = 'tarih-anlatim';
export const readAnlatimPref = () => ayarOku(PREF);
export const writeAnlatimPref = (on: boolean) => ayarYaz(PREF, on);

/** 0,05 sn sessizlik: ses öğesinin kilidini dokunuş içinde açar. */
function sessizlik(): string {
  const n = 400;
  const b = new Uint8Array(44 + n).fill(128, 44);
  const v = new DataView(b.buffer);
  const yaz = (o: number, s: string) => [...s].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
  yaz(0, 'RIFF');
  v.setUint32(4, 36 + n, true);
  yaz(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true);
  v.setUint32(28, 8000, true);
  v.setUint16(32, 1, true);
  v.setUint16(34, 8, true);
  yaz(36, 'data');
  v.setUint32(40, n, true);
  return `data:audio/wav;base64,${btoa(String.fromCharCode(...b))}`;
}

/** Bu kadar süre ses ilerlemezse (ağ koptu, dosya yok) belgesel sessiz sürer. */
const SABIR = 8000;

export class Anlatici {
  private el: HTMLAudioElement | null = null;
  private url = ''; // istenen klip
  private yuklu = ''; // öğeye takılı klip (indirme sürerken istenenden farklıdır)
  private calsin = false; // indirme bitince çalsın mı (araya duraklatma girmiş olabilir)
  private hiz = 1;
  private acik = false; // kilit açıldı mı
  private bozuk = false;
  private sonKonum = -1;
  private sonIlerleme = 0;
  private raf = 0;
  private indirilen = new Map<string, Promise<string | null>>();

  private ensure(): HTMLAudioElement {
    if (this.el) return this.el;
    const el = new Audio();
    el.preload = 'auto';
    el.addEventListener('error', () => {
      if (this.yuklu) this.bozuk = true;
    });
    return (this.el = el);
  }

  /** Dokunuş ya da tuş olayının içinde çağrılır. */
  prime() {
    if (this.acik) return;
    const el = this.ensure();
    this.acik = true;
    el.src = sessizlik();
    el.play().catch(() => {
      this.acik = false;
    });
  }

  /** Sıradaki klibi önceden indirir: perdeler arasında ağ beklenmesin. En çok üç klip bellekte durur. */
  hazirla(url: string): Promise<string | null> {
    let p = this.indirilen.get(url);
    if (p) return p;
    p = fetch(url)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => URL.createObjectURL(b))
      .catch(() => {
        this.indirilen.delete(url);
        return null;
      });
    this.indirilen.set(url, p);
    for (const [u, eski] of this.indirilen) {
      if (this.indirilen.size <= 3) break;
      if (u === url || u === this.url) continue;
      this.indirilen.delete(u);
      void eski.then((b) => b && URL.revokeObjectURL(b));
    }
    return p;
  }

  /** Klibi `ms` konumundan çalar; aynı klip duraklatılmışsa kaldığı yerden sürer. */
  cal(url: string, ms: number, hiz: number) {
    const el = this.ensure();
    cancelAnimationFrame(this.raf);
    el.volume = 1;
    this.hiz = hiz;
    this.bozuk = false;
    this.calsin = true;
    this.sonKonum = -1;
    this.sonIlerleme = performance.now();
    const baslat = () => {
      if (this.url !== url || !this.calsin) return;
      if (Math.abs(el.currentTime * 1000 - ms) > 250) el.currentTime = ms / 1000;
      el.playbackRate = this.hiz;
      el.play().catch((e: Error) => {
        // AbortError: araya duraklatma girdi, bozuk değil
        if (e.name !== 'AbortError' && this.url === url) this.bozuk = true;
      });
    };
    if (this.yuklu === url && !el.error) {
      this.url = url;
      baslat();
      return;
    }
    el.pause();
    this.url = url;
    this.yuklu = '';
    void this.hazirla(url).then((b) => {
      if (this.url !== url || this.yuklu === url) return;
      el.src = b ?? url;
      this.yuklu = url;
      el.defaultPlaybackRate = this.hiz; // src değişince hız buna döner
      baslat();
    });
  }

  setHiz(h: number) {
    this.hiz = h;
    if (this.el) {
      this.el.defaultPlaybackRate = h;
      this.el.playbackRate = h;
    }
  }

  /** Klibin durumu: konum (ms), bitti mi, çalınamıyor mu (bozuk), uzun süredir ilerlemiyor mu (takildi). */
  durum(url: string): { ms: number; bitti: boolean; bozuk: boolean; takildi: boolean } {
    const el = this.el;
    if (!el || this.url !== url) return { ms: 0, bitti: false, bozuk: false, takildi: false };
    const hazir = this.yuklu === url;
    const ms = hazir ? el.currentTime * 1000 : 0;
    const bitti = hazir && el.ended;
    const now = performance.now();
    if (ms !== this.sonKonum) {
      this.sonKonum = ms;
      this.sonIlerleme = now;
    }
    return { ms, bitti, bozuk: this.bozuk, takildi: now - this.sonIlerleme > SABIR };
  }

  /** Susar. Söz ortasında kesilirken tık sesi çıkmasın diye çok kısa söner. */
  sus(hemen = false) {
    this.calsin = false;
    const el = this.el;
    if (!el || el.paused) return;
    cancelAnimationFrame(this.raf);
    if (hemen || document.hidden) {
      el.pause();
      return;
    }
    const t0 = performance.now();
    const adim = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 90));
      el.volume = 1 - k;
      if (k < 1) this.raf = requestAnimationFrame(adim);
      else el.pause();
    };
    this.raf = requestAnimationFrame(adim);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.url = this.yuklu = '';
    this.calsin = false;
    if (this.el) {
      this.el.pause();
      this.el.removeAttribute('src');
      this.el.load();
      this.el = null;
    }
    for (const p of this.indirilen.values()) void p.then((b) => b && URL.revokeObjectURL(b));
    this.indirilen.clear();
  }
}
