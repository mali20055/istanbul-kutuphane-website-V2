'use client';
// Belgeselin canlı sahne katmanı: sayfa boyunca tek tuval. Kare resmi hemen görünür; canlı sahne hazır olunca onun
// yerini alır. Aynı sahnenin anları arasında kamera uçar, sahne değişince kısa bir karartma olur. Motor yeniden kurulmaz.
import { memo, useEffect, useRef, useState } from 'react';
import { okuSeviye, tahminEt } from '@/components/tarih3d/kalite';
import type { Rects } from '../rects';
import { sahneDurum, useSahneDurum, webglVar } from './durum';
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
}
const bekle = (ms: number) => new Promise<void>((c) => setTimeout(c, ms));

export const SahneKatmani = memo(function SahneKatmani({ aktif, yakin, rects, reduced, yalin }: Props) {
  const kok = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const [motor, setMotor] = useState<SahneMotoru | null>(null);
  const [olmaz, setOlmaz] = useState(false);
  const { gez } = useSahneDurum();
  const canli = !olmaz && (!yalin || !!gez);

  // Motor bir kez kurulur; sayfadan çıkınca bırakılır
  const kurulu = useRef<SahneMotoru | null>(null);
  useEffect(() => {
    if (!canli || kurulu.current) return;
    let iptal = false;
    void (async () => {
      if (!webglVar()) throw new Error('WebGL2 yok');
      const { SahneMotoru: M } = await import('./motor');
      if (iptal || !tuval.current || kurulu.current) return;
      const m = new M(tuval.current, okuSeviye() ?? tahminEt(), reduced);
      m.onOlay = (o) => {
        if (o.tur === 'kayip') {
          // Ekran kartı bağlamı gitti: kareler görünmeye devam eder
          kok.current?.removeAttribute('data-canli');
          sahneDurum.cik();
          setOlmaz(true);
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
  }, [canli, reduced]);
  useEffect(
    () => () => {
      kurulu.current?.birak();
      kurulu.current = null;
      sahneDurum.cik();
    },
    [],
  );

  // Ölçü: belgeselde görüntü alanı, gezintide bütün ekran. Konu, metnin örtmediği güvenli alanın ortasına kayar
  const { area, safe, desktop, vw, vh } = rects;
  const h = desktop ? area.h : Math.min(vh - area.y, Math.round(area.h * 1.14));
  useEffect(() => {
    if (!motor) return;
    if (gez) motor.boyut(vw, vh, 0, 0);
    else motor.boyut(area.w, h, desktop ? (safe.x + safe.w / 2) / area.w - 0.5 : 0, (safe.y + safe.h / 2 - area.y) / h - 0.5);
  }, [motor, gez, area, safe, desktop, vw, vh, h]);

  // Yaklaşan sahneler sırayla, kare aralarında hazırlanır
  const sira = [...new Set(yakin.map((y) => y.id))].join(' ');
  useEffect(() => {
    if (!motor || yalin || !sira) return;
    let iptal = false;
    void (async () => {
      for (const id of sira.split(' ').slice(0, motor.seviye === 'hafif' ? 2 : 3)) {
        if (iptal) return;
        await motor.hazirla(id).catch(() => {});
      }
    })();
    return () => {
      iptal = true;
    };
  }, [motor, sira, yalin]);

  // Geçiş
  const id = aktif?.id;
  const an = aktif?.an;
  useEffect(() => {
    const k = kok.current;
    if (!motor || !k) return;
    if (!id || !an || (yalin && !gez)) {
      const t = setTimeout(() => {
        motor.dur();
        k.removeAttribute('data-canli');
      }, 1150);
      return () => clearTimeout(t);
    }
    if (motor.sahne?.v.id === id && k.hasAttribute('data-canli')) {
      motor.git(id, an);
      motor.basla();
      return;
    }
    let iptal = false;
    const vardi = k.hasAttribute('data-canli');
    const t0 = performance.now();
    void (async () => {
      k.removeAttribute('data-canli');
      await motor.hazirla(id);
      const gecen = performance.now() - t0;
      if (vardi) await bekle(Math.max(0, 480 - gecen));
      if (iptal) return;
      // Kare uzun süre göründüyse kamera doğrudan o karede başlar (atlama olmaz); hazırsa yukarıdan süzülür
      await motor.git(id, an, { dogrudan: gecen > 900 });
      if (iptal) return;
      motor.basla();
      requestAnimationFrame(() => !iptal && k.setAttribute('data-canli', ''));
    })().catch(() => {});
    return () => {
      iptal = true;
    };
  }, [motor, id, an, yalin, gez]);

  // “İçeri gir”
  useEffect(() => {
    if (!motor || !gez) return;
    let iptal = false;
    void motor
      .hazirla(gez.id)
      .then(() => motor.git(gez.id, gez.an, { dogrudan: true }))
      .then(() => {
        if (iptal || !motor.iceri()) return;
        kok.current?.setAttribute('data-canli', '');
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
    <div ref={kok} className="sahne-kok">
      {yakin.map((y, i) => (
        <picture key={y.an} className="sahne-kare" data-on={y.an === an ? '' : undefined} style={yer}>
          <source media="(max-width: 1023px)" srcSet={`/tarih/sahne/${y.id}/kare-${y.an}-dar.webp`} type="image/webp" />
          <img src={`/tarih/sahne/${y.id}/kare-${y.an}.webp`} alt="" decoding="async" fetchPriority={i === 0 ? 'high' : 'low'} />
        </picture>
      ))}
      <canvas ref={tuval} className="sahne-tuval" style={gez ? { left: 0, top: 0, width: vw, height: vh } : yer} />
    </div>
  );
});
