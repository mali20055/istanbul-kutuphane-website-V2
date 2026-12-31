// Üst üste geçiş: yeni katman eskisinin ÜSTÜNDE belirir; eskisi tam örtülünce kalkar. İki katman aynı anda yarı saydam
// olmadığı için geçişin ortasında zemin görünmez, görüntü kararıp açılmaz (K-85).
// data-gor: katman takılı ve görünür · data-on: opaklığı 1'e gider. İkisini de yalnız bu dosya yazar (React yazmaz).

export class Yigin {
  private z = 1;
  private sira = 0;
  private sure = 0;
  private saat: ReturnType<typeof setTimeout> | undefined;
  private acik = new Set<HTMLElement>();

  /** `ms`: CSS'teki opaklık geçişinin süresi */
  constructor(private ms: number) {}

  private gizle(el: HTMLElement) {
    el.removeAttribute('data-gor');
    el.removeAttribute('data-on');
    this.acik.delete(el);
  }
  private sonra(is: () => void) {
    const n = ++this.sira;
    clearTimeout(this.saat);
    this.saat = setTimeout(() => n === this.sira && is(), this.sure);
  }

  /** Katmanı öne getir. `hemen`: geçişsiz (ilk çizim, ya da üstündeki kap zaten belirerek geliyor). */
  goster(el: HTMLElement, hemen = false) {
    for (const x of this.acik) if (!x.isConnected) this.acik.delete(x);
    this.sure = this.ms + 60;
    if (hemen) {
      el.style.transition = 'none';
      el.style.zIndex = String(++this.z);
      el.setAttribute('data-gor', '');
      el.setAttribute('data-on', '');
      void el.offsetWidth;
      el.style.transition = '';
      this.sure = 0;
      this.acik.add(el);
    } else if (this.acik.has(el)) {
      // Hâlâ altta görünüyor (hızlı ileri-geri): öne alınırsa zıplar; üstündekiler söner
      el.setAttribute('data-on', '');
      const benim = Number(el.style.zIndex);
      for (const x of this.acik) if (Number(x.style.zIndex) > benim) x.removeAttribute('data-on');
    } else {
      el.style.zIndex = String(++this.z);
      el.setAttribute('data-gor', '');
      void el.offsetWidth; // 0 opaklık işlensin ki geçiş oradan başlasın
      el.setAttribute('data-on', '');
      this.acik.add(el);
    }
    this.sonra(() => {
      for (const x of [...this.acik]) if (x !== el) this.gizle(x);
    });
  }

  /** Hepsini söndür: altındaki görünür. */
  sondur() {
    this.sure = this.ms + 60;
    for (const x of this.acik) x.removeAttribute('data-on');
    this.sonra(() => [...this.acik].forEach((x) => this.gizle(x)));
  }
  birak() {
    clearTimeout(this.saat);
    this.sira++;
  }
}
