// Haritanın levhaları (K-88): yerin üstünde altın bir direk ve adı yazan koyu levha. Konuşulan yerin levhası büyük,
// öncekiler küçülüp yalnız adıyla kalır; üst üste gelen levhanın direği uzar. Deniz ve yaka adları çizgisiz durur.
import type { Yazi } from '@/lib/tarih/gravur';
import { toXZ } from '@/lib/tarih3d/geo';
import type { GravurMotor } from './motor';

interface Kayit {
  el: HTMLElement;
  plaka: HTMLElement;
  y: Yazi;
  x: number;
  z: number;
  uz: number;
  yan: number;
  /** Ölçüler (büyük, küçük) */
  w: number[];
  h: number[];
  op: number;
  kucuk: boolean;
}

export class Levhalar {
  private L: Kayit[] = [];
  private giden: Kayit[] = [];
  private son = 0;
  constructor(
    private kok: HTMLElement,
    private azalt: boolean,
  ) {}

  /** Yeni anın yazıları; aynı kalanlar yerinde durur, gidenler söner. */
  kur(Y: readonly Yazi[]) {
    const eski = new Map(this.L.map((k) => [k.y.key, k]));
    this.L = Y.map((y) => {
      const v = eski.get(y.key);
      if (v && v.y.ad === y.ad && v.y.alt === y.alt) {
        eski.delete(y.key);
        v.y = y;
        v.el.toggleAttribute('data-sel', !!y.sel);
        return v;
      }
      return this.ekle(y);
    });
    for (const k of eski.values()) this.giden.push(k);
    for (const k of this.giden) k.el.removeAttribute('data-pick');
  }
  private ekle(y: Yazi): Kayit {
    const el = document.createElement('div');
    el.className = y.tur === 'su' ? 'gl gl-su' : 'gl';
    el.dataset.key = y.key;
    if (y.pick) el.dataset.pick = y.pick;
    el.toggleAttribute('data-sel', !!y.sel);
    const plaka = document.createElement('b');
    plaka.append(y.ad);
    if (y.alt) {
      const s = document.createElement('small');
      s.textContent = y.alt;
      plaka.append(s);
    }
    if (y.tur !== 'su') el.append(document.createElement('i'), document.createElement('u'));
    el.append(plaka);
    el.style.opacity = '0';
    this.kok.append(el);
    const [x, z] = toXZ(y.ll[0], y.ll[1]);
    return { el, plaka, y, x, z, uz: -1, yan: 0, w: [0, 0], h: [0, 0], op: 0, kucuk: false };
  }
  olcuDegisti() {
    for (const k of this.L) k.w = [0, 0];
  }

  /** Her kareden sonra. Ölçü yalnız levha ilk göründüğünde okunur: uçuşta yerleşim hesabı yok. */
  kare(m: GravurMotor) {
    const { saat, olcu } = m.durum;
    const { safe, vw, vh } = olcu;
    const simdi = performance.now();
    const dt = this.son ? Math.min(0.1, (simdi - this.son) / 1000) : 1;
    this.son = simdi;
    const yerler = this.L.filter((k) => k.y.tur !== 'su' && !k.y.pick);
    const acik = (k: Kayit) => saat >= k.y.t && !(k.y.son != null && saat >= k.y.son);
    const sonuncu = yerler.filter(acik).reduce<Kayit | null>((a, k) => (!a || k.y.t >= a.y.t ? k : a), null);
    const bitti = !!sonuncu && saat > Math.max(...yerler.map((k) => k.y.t)) + 4.5;
    const K: { k: Kayit; x: number; y: number }[] = [];
    for (const liste of [this.L, this.giden])
      for (const k of liste) {
        const tepe = k.y.yapi ? m.tepe(k.y.yapi) : null;
        const p = tepe ? m.ekranda(...tepe) : m.ekranda(k.x, (k.y.tur === 'su' ? 0 : m.yuk(k.x, k.z)) + 4, k.z);
        // güvenli alanın dışında (metnin altında, ekranın kenarında) yazı durmaz
        const pay = k.y.tur === 'su' ? 40 : -14;
        const ust = k.y.tur === 'su' ? 0 : k.kucuk ? 16 : 36 + (k.h[0] || 50) - 34;
        const icinde = !!p && p[0] > safe.x + pay && p[0] < safe.x + safe.w + 50 - Math.max(0, pay) && p[1] > safe.y + ust && p[1] < safe.y + safe.h + 16;
        const hedef = liste === this.L && icinde && acik(k) ? 1 : 0;
        k.op = this.azalt ? hedef : hedef > k.op ? Math.min(1, k.op + dt / 0.55) : Math.max(0, k.op - dt / 0.35);
        const op = k.op.toFixed(2);
        if (k.el.style.opacity !== op) k.el.style.opacity = op;
        k.el.toggleAttribute('data-on', k.op > 0.5);
        if (k.op > 0 && p) K.push({ k, x: p[0], y: p[1] });
      }
    this.giden = this.giden.filter((k) => k.op > 0 || (k.el.remove(), false));
    // aşağıdaki levha önce yerleşir; üstüne gelen yukarı uzar
    K.sort((a, b) => b.y - a.y);
    const D: { x: number; w: number; u: number; a: number }[] = [];
    const yogun = this.L.filter((k) => k.y.pick).length > 0;
    for (const { k, x, y } of K) {
      const kucuk = k.y.tur === 'su' ? false : k.y.pick ? !k.y.sel : k !== sonuncu && !(bitti && yerler.length < 4);
      if (kucuk !== k.kucuk || !k.w[0]) {
        k.kucuk = kucuk;
        k.el.toggleAttribute('data-kucuk', kucuk);
      }
      const i = kucuk ? 1 : 0;
      if (!k.w[i]) {
        k.w[i] = k.plaka.offsetWidth;
        k.h[i] = k.plaka.offsetHeight;
      }
      const w = k.w[i]! + 8;
      const h = k.h[i]! + 5;
      if (k.y.tur === 'su') {
        k.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        continue;
      }
      const yan = Math.min(Math.min(vw - 8, safe.x + safe.w + 6) - w / 2, Math.max(Math.max(8, safe.x - 24) + w / 2, x)) - x;
      let uz = kucuk ? (yogun ? 15 : 20) : 36;
      for (let n = 0; n < 24; n++) {
        const s = D.find((d) => Math.abs(d.x - x - yan) < (d.w + w) / 2 && y - uz > d.u - 1 && y - uz - h < d.a);
        if (!s) break;
        uz = y - s.u + 3;
      }
      // telefonda kapanış haritası sıkışır: direği fazla uzayan levha noktaya iner, yine dokunulur
      const nokta = kucuk && yogun && vw < 1024 && uz > 92;
      k.el.toggleAttribute('data-nokta', nokta);
      if (nokta) uz = 15;
      else D.push({ x: x + yan, w, u: y - uz - h, a: y - uz });
      k.uz = k.uz < 0 || this.azalt ? uz : k.uz + (uz - k.uz) * Math.min(1, dt * 9);
      k.yan = yan;
      k.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      const dik = `translate(calc(-50% + ${k.yan.toFixed(1)}px), ${(-k.uz).toFixed(1)}px)`;
      if (k.plaka.style.transform !== dik) {
        k.plaka.style.transform = dik;
        (k.el.firstElementChild as HTMLElement).style.transform = `scaleY(${(k.uz / 100).toFixed(3)})`;
      }
      if (y - k.uz - h < 0 || y > vh) k.el.style.opacity = '0';
    }
  }
  birak() {
    for (const k of [...this.L, ...this.giden]) k.el.remove();
    this.L = [];
    this.giden = [];
  }
}
