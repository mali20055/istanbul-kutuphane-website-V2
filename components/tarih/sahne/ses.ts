// Sahne sesleri: hepsi tarayıcıda sentezlenir (kayıt yok, telif yok). Katmanlar ağır ağır değişen süzülmüş gürültü ve
// kısa vuruşlardan kurulur; sahneler yalnız ses düzeylerini verir: { ruzgar, deniz, kalabalik, davul, … } 0..1.
export const SES_KATMANLARI = ['ruzgar', 'deniz', 'dalga', 'kalabalik', 'tezahurat', 'ates', 'kus', 'marti', 'at', 'davul', 'cekic', 'kurek', 'damla', 'can', 'zil', 'kilic', 'yagmur', 'makine', 'ilahi', 'yanki'] as const;
export type SesKatmani = (typeof SES_KATMANLARI)[number];
interface Katman {
  g: GainNode;
  vurus?: { ara: [number, number]; vur: (t: number, g: AudioNode) => void; sonraki: number };
}
export class SahneSesi {
  private ctx: AudioContext | null = null;
  private ana!: GainNode;
  private oda!: GainNode;
  private gurultu!: AudioBuffer;
  private k = new Map<string, Katman>();
  private hedef: Record<string, number> = {};
  private zaman: ReturnType<typeof setInterval> | null = null;
  private yan = 1;
  acik = false;

  ac(v: boolean) {
    this.acik = v;
    if (v && !this.ctx) this.kur();
    if (!this.ctx) return;
    if (v) void this.ctx.resume();
    this.ana.gain.setTargetAtTime(v ? 0.9 : 0, this.ctx.currentTime, 0.25);
    if (v && !this.zaman) this.zaman = setInterval(() => this.vuruslar(), 120);
    if (!v && this.zaman) {
      clearInterval(this.zaman);
      this.zaman = null;
      const c = this.ctx;
      setTimeout(() => !this.acik && c.state === 'running' && void c.suspend(), 900);
    }
    if (v) this.uygula();
  }
  /** Sahnenin ses karışımı. */
  sahne(s: Record<string, number>) {
    this.hedef = s;
    this.uygula();
  }
  private uygula() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (const [ad, q] of this.k) q.g.gain.setTargetAtTime(this.hedef[ad] ?? 0, t, 0.8);
    this.oda.gain.setTargetAtTime(this.hedef.yanki ?? 0, t, 0.6);
  }
  private g(cik: AudioNode, v: number) {
    const g = this.ctx!.createGain();
    g.gain.value = v;
    g.connect(cik);
    return g;
  }
  private bant(cik: AudioNode, hz: number, q: number, t0 = 0, sure = 0, tip: BiquadFilterType = 'bandpass') {
    const c = this.ctx!;
    const f = c.createBiquadFilter();
    f.type = tip;
    f.frequency.value = hz;
    f.Q.value = q;
    f.connect(cik);
    const s = c.createBufferSource();
    s.buffer = this.gurultu;
    s.loop = true;
    s.connect(f);
    s.start(t0, Math.random() * 4);
    if (sure) s.stop(t0 + sure);
    return f;
  }
  private salin(cik: AudioNode, hz: number, v: number, hiz: number, q = 0.8) {
    const g = this.g(cik, v);
    this.bant(g, hz, q);
    const o = this.ctx!.createOscillator();
    o.frequency.value = hiz;
    o.connect(this.g(g.gain as unknown as AudioNode, v * 0.65));
    o.start();
  }
  private darbe(cik: AudioNode, t: number, hz: number, v: number, sure: number, q: number) {
    const g = this.g(cik, 0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    this.bant(g, hz * (0.92 + Math.random() * 0.16), q, t, sure + 0.02);
  }
  private ton(cik: AudioNode, t: number, hz: number, v: number, sure: number, son = hz, tip: OscillatorType = 'sine') {
    const c = this.ctx!;
    const g = this.g(cik, 0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + Math.min(0.02, sure * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    const o = c.createOscillator();
    o.type = tip;
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, son), t + sure);
    o.connect(g);
    o.start(t);
    o.stop(t + sure + 0.02);
  }
  private kur() {
    const A = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!A) return;
    const c = (this.ctx = new A());
    const sik = c.createDynamicsCompressor();
    sik.connect(c.destination);
    this.ana = this.g(sik, 0);
    this.gurultu = c.createBuffer(1, c.sampleRate * 5, c.sampleRate);
    const v = this.gurultu.getChannelData(0);
    for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
    // Yankı: kubbe ya da sarnıç
    const L = c.sampleRate * 2.6;
    const ir = c.createBuffer(2, L, c.sampleRate);
    for (const ch of [0, 1]) {
      const d = ir.getChannelData(ch);
      let y = 0;
      for (let i = 0; i < L; i++) {
        const a = 1 - i / L;
        y += (Math.random() * 2 - 1 - y) * (0.12 + 0.5 * a);
        d[i] = y * Math.pow(a, 3.2);
      }
    }
    const con = c.createConvolver();
    con.buffer = ir;
    this.oda = this.g(this.ana, 0);
    con.connect(this.oda);
    const hat = (ad: string) => {
      const g = this.g(this.ana, 0);
      g.connect(con);
      this.k.set(ad, { g });
      return g;
    };
    const vur = (ad: string, ara: [number, number], f: (t: number, g: AudioNode) => void) => {
      const g = this.k.get(ad)?.g ?? hat(ad);
      this.k.get(ad)!.vurus = { ara, vur: f, sonraki: 0 };
      return g;
    };
    let g: AudioNode = hat('ruzgar');
    this.salin(g, 290, 0.24, 0.088);
    this.salin(g, 1450, 0.045, 0.141);
    g = hat('deniz');
    this.salin(g, 190, 0.34, 0.137);
    this.salin(g, 770, 0.15, 0.172);
    this.salin(g, 3000, 0.045, 0.227);
    g = hat('dalga');
    this.salin(g, 420, 0.1, 0.31);
    vur('dalga', [1.6, 4], (t, q) => (this.darbe(q, t, 620, 0.32, 0.9, 0.7), this.darbe(q, t + 0.12, 1900, 0.09, 0.7, 0.8)));
    // Uğultu: insan sesi bantlarında dalgalanan gürültü
    g = hat('kalabalik');
    this.salin(g, 240, 0.2, 0.31, 2.4);
    this.salin(g, 520, 0.16, 0.47, 3);
    this.salin(g, 1150, 0.05, 0.73, 3);
    vur('kalabalik', [0.25, 1.1], (t, q) => {
      const h = 140 + Math.random() * 190;
      this.ton(q, t, h, 0.022, 0.16 + Math.random() * 0.2, h * (0.8 + Math.random() * 0.35), 'triangle');
    });
    g = hat('tezahurat');
    this.salin(g, 480, 0.34, 0.21, 1.4);
    this.salin(g, 980, 0.2, 0.33, 1.6);
    this.salin(g, 2100, 0.06, 0.27, 1.2);
    g = hat('ates');
    this.salin(g, 130, 0.2, 0.6);
    vur('ates', [0.04, 0.35], (t, q) => this.darbe(q, t, 2600 + Math.random() * 2500, 0.18 + Math.random() * 0.25, 0.03, 1.6));
    vur('kus', [0.5, 3.4], (t, q) => {
      const h = 2600 + Math.random() * 1700;
      const n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) this.ton(q, t + i * 0.11, h * (1 + 0.12 * Math.sin(i * 2)), 0.026, 0.08, h * 1.25);
    });
    vur('marti', [2.5, 8], (t, q) => {
      const n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) this.ton(q, t + i * 0.34, 1250 + Math.random() * 120, 0.035, 0.3, 780, 'triangle');
    });
    let na = 0;
    vur('at', [0.15, 0.21], (t, q) => {
      na++;
      if (na % 4 === 3) return;
      this.darbe(q, t, 420, 0.5, 0.06, 2.4);
      this.darbe(q, t + 0.01, 1500, 0.16, 0.04, 2);
    });
    let nd = 0;
    vur('davul', [0.42, 0.42], (t, q) => {
      nd = (nd + 1) % 8;
      const v2 = [1, 0, 0.45, 0, 0.9, 0.35, 0.5, 0][nd]!;
      if (v2) (this.ton(q, t, 108, 0.75 * v2, 0.34, 52), this.darbe(q, t, 260, 0.35 * v2, 0.07, 1));
    });
    vur('cekic', [0.35, 1.5], (t, q) => {
      const h = 1700 + Math.random() * 1500;
      this.ton(q, t, h, 0.09, 0.16, h * 0.97);
      this.darbe(q, t, 900, 0.35, 0.05, 1.6);
    });
    vur('kurek', [2.4, 2.6], (t, q) => (this.darbe(q, t, 520, 0.4, 0.5, 0.8), this.darbe(q, t + 0.75, 240, 0.12, 0.14, 5), this.ton(q, t + 0.7, 210, 0.03, 0.2, 170, 'sawtooth')));
    vur('damla', [0.5, 2.8], (t, q) => {
      const h = 900 + Math.random() * 900;
      this.ton(q, t, h, 0.12, 0.09, h * 1.9);
    });
    vur('can', [3, 5.5], (t, q) => {
      for (const [m, v2, s] of [
        [1, 0.16, 3.4],
        [2.02, 0.09, 2.4],
        [2.74, 0.07, 1.8],
        [5.1, 0.03, 0.8],
      ] as const)
        this.ton(q, t, 196 * m, v2, s);
    });
    vur('zil', [0.5, 1.6], (t, q) => this.ton(q, t, 2300 + Math.random() * 300, 0.05, 0.5));
    vur('kilic', [0.12, 0.8], (t, q) => {
      const h = 2100 + Math.random() * 2300;
      this.ton(q, t, h, 0.055, 0.22, h * 0.98, 'triangle');
      this.darbe(q, t, 3300, 0.2, 0.05, 2);
    });
    g = hat('yagmur');
    this.salin(g, 3800, 0.16, 0.11, 0.5);
    this.salin(g, 900, 0.06, 0.17, 0.5);
    g = hat('makine');
    this.salin(g, 95, 0.4, 0.9, 1.6);
    vur('makine', [0.36, 0.38], (t, q) => (this.darbe(q, t, 340, 0.3, 0.16, 0.9), this.darbe(q, t + 0.16, 1700, 0.08, 0.12, 0.7)));
    // Uzaktan ilahi: üç sesli, sözsüz
    g = hat('ilahi');
    for (const [h, d] of [
      [146.8, 0.07],
      [220, 0.05],
      [293.7, 0.05],
    ] as const) {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = h;
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 620;
      const l = c.createOscillator();
      l.frequency.value = d;
      l.connect(this.g(o.detune as unknown as AudioNode, 14));
      l.start();
      const q = this.g(g, 0.035);
      const l2 = c.createOscillator();
      l2.frequency.value = d * 1.7;
      l2.connect(this.g(q.gain as unknown as AudioNode, 0.018));
      l2.start();
      o.connect(f);
      f.connect(q);
      o.start();
    }
  }
  private vuruslar() {
    const c = this.ctx;
    if (!c || c.state !== 'running') return;
    const t = c.currentTime;
    for (const [ad, q] of this.k) {
      const v = q.vurus;
      if (!v || !(this.hedef[ad]! > 0.01)) continue;
      if (v.sonraki < t) v.sonraki = t + 0.02;
      while (v.sonraki < t + 0.3) {
        v.vur(v.sonraki, q.g);
        v.sonraki += v.ara[0] + (v.ara[1] - v.ara[0]) * Math.random();
      }
    }
  }
  adim(tur: 'tas' | 'toprak' | 'tahta' = 'tas') {
    if (!this.acik || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.yan = -this.yan;
    const p = this.ctx.createStereoPanner();
    p.pan.value = this.yan * 0.12;
    p.connect(this.ana);
    this.darbe(p, t, tur === 'tahta' ? 205 : 135, 0.9, 0.15, 1.6);
    if (tur === 'tas') this.darbe(p, t + 0.008, 1840, 0.28, 0.065, 1.4);
    this.darbe(p, t + 0.045, tur === 'toprak' ? 780 : 1280, 0.15, 0.13, 1);
  }
  /** Tek seferlik büyük sesler: top, çöküş, nal. */
  patla(guc = 1) {
    if (!this.acik || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.ton(this.ana, t, 86, 0.9 * guc, 1.4, 28);
    this.darbe(this.ana, t, 180, 1.4 * guc, 0.9, 0.5);
    this.darbe(this.ana, t + 0.02, 900, 0.5 * guc, 0.35, 0.5);
  }
  birak() {
    if (this.zaman) clearInterval(this.zaman);
    this.zaman = null;
    void this.ctx?.close();
    this.ctx = null;
    this.k.clear();
  }
}
