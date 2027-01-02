'use client';
// Belgeselin canlı sahne katmanı: sayfa boyunca tek tuval. Kare resmi hemen görünür; canlı sahne hazır olunca onun
// yerini alır. Aynı sahnenin anları arasında kamera uçar. Sahne değişince yeni sahnenin karesi eskisinin üstünde belirir;
// canlı görüntü onun altında aynı kareden başlar ve kare söner: ne karartma ne atlama görünür. Motor yeniden kurulmaz.
import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { okuSeviye, tahminEt } from '@/components/tarih3d/kalite';
import type { Rects } from '../rects';
import { Yigin } from '../yigin';
import { dusur, sahneDurum, sahneSeviyesi, useSahneDurum, webglVar } from './durum';
import type { SahneMotoru } from './motor';

export interface SahneAn {
  id: string;
  an: string;
}
interface Props {
  /** Ekrandaki an canlı sahneyse o; değilse null (katman gizlidir, motor durur). */
  aktif: SahneAn | null;
  /** Yaklaşan ve komşu anlar, yakından uzağa: kareleri takılır, sahneleri önceden hazırlanır. */
  yakin: SahneAn[];
  rects: Rects;
  reduced: boolean;
  /** Veri tasarrufu ya da hareket azaltma: yalnız kareler; canlı sahne ancak “İçeri gir” ile açılır. */
  yalin: boolean;
  /** Üstünü canlandırma videosu örttü */
  ortulu: boolean;
}
/** Belgesel katmanının (.film-layer) ve karenin (.sahne-kare) belirme süreleri */
const KATMAN = 1160;
const KARE = 800;
/** An değişince kaydırma ve geçişler bu süre içinde biter; hazırlık ondan sonra başlar */
const SAKIN = 1500;
const bekle = (ms: number) => new Promise<void>((c) => setTimeout(c, ms));

const kareler = async (n: number) => {
  while (n--) await new Promise<void>((c) => requestAnimationFrame(() => c()));
};

export const SahneKatmani = memo(function SahneKatmani({ aktif, yakin, rects, reduced, yalin, ortulu }: Props) {
  const kok = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const [motor, setMotor] = useState<SahneMotoru | null>(null);
  const [olmaz, setOlmaz] = useState(false);
  /** Ekran kartı bağlamı düşünce artar: yeni tuval, yeni motor */
  const [tur, setTur] = useState(0);
  const { gez } = useSahneDurum();
  const canli = !olmaz && (!yalin || !!gez);

  // Kareler: yalnız Yigin gösterir/gizler
  const yigin = useRef<Yigin | null>(null);
  const kareGoster = (an: string, hemen: boolean) => {
    const el = kok.current?.querySelector<HTMLElement>(`[data-an="${CSS.escape(an)}"]`);
    yigin.current ??= new Yigin(KARE);
    if (el) yigin.current.goster(el, hemen);
  };
  const sonAn = useRef<string | null>(null);

  // Motor bir kez kurulur; sayfadan çıkınca bırakılır
  const kurulu = useRef<SahneMotoru | null>(null);
  useEffect(() => {
    if (!canli || kurulu.current) return;
    let iptal = false;
    void (async () => {
      if (!webglVar()) throw new Error('WebGL2 yok');
      const { SahneMotoru: M } = await import('./motor');
      if (iptal || !tuval.current || kurulu.current) return;
      const secim = okuSeviye();
      const m = new M(tuval.current, sahneSeviyesi(secim ?? tahminEt(), !!secim), reduced);
      m.onOlay = (o) => {
        if (o.tur === 'kayip') {
          // Ekran kartı çizimi düşürdü: kare görünür, motor bir alt düzeyde yeniden kurulur; “İçeri gir” isteği durur
          kok.current?.removeAttribute('data-canli');
          if (sonAn.current) kareGoster(sonAn.current, true);
          const surer = document.hidden || dusur(m.seviye) !== null;
          kurulu.current = null;
          setMotor(null);
          setTimeout(() => m.birak());
          if (surer) {
            sahneDurum.bekle();
            setTimeout(() => takili.current && setTur((n) => n + 1), 1200);
          } else {
            setOlmaz(true);
            sahneDurum.hata();
          }
        } else if (o.tur === 'hata' && sahneDurum.oku().gez?.id === o.id) sahneDurum.hata();
      };
      kurulu.current = m;
      setMotor(m);
    })().catch(() => {
      if (iptal) return;
      setOlmaz(true);
      sahneDurum.hata();
    });
    return () => {
      iptal = true;
    };
  }, [canli, reduced, tur]);
  // Daha önce açılamadıysa “İçeri gir” yeniden dener
  const [istek, setIstek] = useState(gez);
  if (gez !== istek) {
    setIstek(gez);
    if (gez && olmaz) {
      setOlmaz(false);
      setTur(tur + 1);
    }
  }
  const takili = useRef(false);
  useEffect(() => {
    takili.current = true;
    return () => {
      takili.current = false;
      yigin.current?.birak();
      kurulu.current?.birak();
      kurulu.current = null;
      // Katman “İçeri gir” isteğiyle takılmış olabilir: hemen yeniden takılıyorsa (React geliştirme kipi) istek düşmez
      setTimeout(() => takili.current || sahneDurum.cik());
    };
  }, []);

  // Ölçü: belgeselde görüntü alanı, gezintide bütün ekran. Konu, metnin örtmediği güvenli alanın ortasına kayar
  const { area, safe, desktop, vw, vh } = rects;
  const h = desktop ? area.h : Math.min(vh - area.y, Math.round(area.h * 1.14));
  useEffect(() => {
    if (!motor) return;
    if (gez) motor.boyut(vw, vh, 0, 0);
    else {
      // Yatay küçük ekranda metin sütunu (46vw + 60 px) solda durur: konu kalan boşluğun ortasına gelir (film.css)
      const yatay = !desktop && vw >= 640 && vw > vh;
      const x = desktop ? (safe.x + safe.w / 2) / area.w : yatay ? (1.46 * vw + 60) / 2 / vw : 0.5;
      motor.boyut(area.w, h, x - 0.5, (safe.y + safe.h / 2 - area.y) / h - 0.5);
    }
  }, [motor, gez, area, safe, desktop, vw, vh, h]);

  // Yaklaşan sahneler sırayla, kare aralarında hazırlanır
  const sira = [...new Set(yakin.map((y) => y.id))].join(' ');
  useEffect(() => {
    if (!motor || yalin || !sira || gez) return;
    let iptal = false;
    void (async () => {
      // Ağır hazırlık (doku, gölgelendirici) geçişin ortasında başlamaz: önce kaydırma ve belirme biter
      motor.kuyruk.beklet(SAKIN);
      await bekle(SAKIN);
      for (const id of sira.split(' ').slice(0, motor.seviye === 'hafif' ? 2 : 3)) {
        if (iptal) return;
        await motor.hazirla(id).catch(() => {});
      }
    })();
    return () => {
      iptal = true;
    };
  }, [motor, sira, yalin, gez]);

  // Geçiş
  const id = aktif?.id;
  const an = aktif?.an;
  // Kare, katman belirmeye başlamadan yerinde olmalı (iki geçiş üst üste binip kararmasın)
  const acildi = useRef(0);
  useLayoutEffect(() => {
    const k = kok.current;
    if (!k || !id || !an || gez) return;
    const ilk = !sonAn.current;
    sonAn.current = an;
    if (ilk) acildi.current = performance.now();
    // Canlı sahnenin içinde yeni ana kamera uçar: kare gerekmez
    if (!ilk && k.hasAttribute('data-canli') && kurulu.current?.sahne?.v.id === id) return;
    kareGoster(an, ilk);
  }, [id, an, gez]);
  useEffect(() => {
    const k = kok.current;
    // Gezintide motor yalnız gezilen sahnenindir: arkadaki an karışmaz, çıkınca yerine gelir
    if (!motor || !k || gez) return;
    if (id && an && yalin) {
      // Yalnız kareler: gezintiden dönüldüyse tuval durur, kare yerine gelir
      motor.dur();
      if (k.hasAttribute('data-canli')) kareGoster(an, true);
      k.removeAttribute('data-canli');
      return;
    }
    if (!id || !an) {
      const t = setTimeout(() => {
        motor.dur();
        k.removeAttribute('data-canli');
        sonAn.current = null;
      }, KATMAN);
      return () => clearTimeout(t);
    }
    if (motor.sahne?.v.id === id && k.hasAttribute('data-canli')) {
      motor.git(id, an);
      motor.basla();
      return;
    }
    let iptal = false;
    const vardi = k.hasAttribute('data-canli');
    // Sahne değişimi (ilk çizimin yükü dahil) ancak kare tam örtünce yapılır: takılma varsa duran karenin altında kalır
    const ortulu = Math.max(vardi ? performance.now() + KARE + 60 : 0, acildi.current + KATMAN);
    void (async () => {
      k.removeAttribute('data-canli');
      await bekle(Math.max(0, ortulu - performance.now()));
      if (iptal) return;
      await motor.hazirla(id);
      if (iptal) return;
      await motor.git(id, an, { dogrudan: true });
      if (iptal) return;
      motor.basla();
      await kareler(3); // ilk kareler ağırdır; akış oturunca örtü kalkar
      if (iptal) return;
      k.setAttribute('data-canli', '');
      yigin.current?.sondur();
    })().catch(() => {});
    return () => {
      iptal = true;
    };
  }, [motor, id, an, yalin, gez]);

  // Üstünü canlandırma videosu örtünce çizim durur, video kalkarken sürer (K-89)
  useEffect(() => {
    const k = kok.current;
    if (!motor || !ortulu || gez) return;
    const t = setTimeout(() => motor.dur(), 1300);
    return () => {
      clearTimeout(t);
      if (k?.hasAttribute('data-canli')) motor.basla();
    };
  }, [motor, ortulu, gez]);

  // “İçeri gir”
  useEffect(() => {
    if (!motor || !gez) return;
    let iptal = false;
    void motor
      .git(gez.id, gez.an, { dogrudan: true })
      .then(() => {
        if (iptal || !motor.iceri()) return;
        kok.current?.setAttribute('data-canli', '');
        yigin.current?.sondur();
        sahneDurum.hazir(motor);
      })
      .catch(() => !iptal && sahneDurum.hata());
    return () => {
      iptal = true;
      motor.disari();
    };
  }, [motor, gez]);

  // Fareyle hafif bakış kayması
  useEffect(() => {
    if (!motor || reduced || !window.matchMedia('(pointer: fine)').matches) return;
    const f = (e: PointerEvent) => motor.yonetmen.kay.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    window.addEventListener('pointermove', f, { passive: true });
    return () => window.removeEventListener('pointermove', f);
  }, [motor, reduced]);

  const yer = { left: area.x, top: area.y, width: area.w, height: h };
  return (
    <div ref={kok} className="sahne-kok" data-olmaz={olmaz ? '' : undefined}>
      <canvas key={tur} ref={tuval} className="sahne-tuval" style={gez ? { left: 0, top: 0, width: vw, height: vh } : yer} />
      {yakin.map((y, i) => (
        <picture key={y.an} className="sahne-kare" data-an={y.an} style={yer}>
          <source media="(max-width: 1023px)" srcSet={`/tarih/sahne/${y.id}/kare-${y.an}-dar.webp`} type="image/webp" />
          <img src={`/tarih/sahne/${y.id}/kare-${y.an}.webp`} alt="" decoding="async" fetchPriority={i === 0 ? 'high' : 'low'} />
        </picture>
      ))}
    </div>
  );
});
