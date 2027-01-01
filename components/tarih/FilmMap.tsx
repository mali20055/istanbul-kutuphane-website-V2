'use client';
// Belgeselin haritası (K-88): altın gravür, üç boyutlu, canlı. Tek motor ve tek kamera bütün harita anlarını taşır;
// hangi anda ne görüneceği lib/tarih/gravur.ts'te. WebGL açılamazsa aynı haritanın hazır kareleri gösterilir.
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { Stage } from '@/lib/tarih/film';
import { canliKutusu, type Kadraj } from '@/lib/tarih/canlandirma';
import { planOf, type Plan } from '@/lib/tarih/gravur';
import { isLowPower } from '@/lib/motion';
import type { GravurMotor } from './gravur/motor';
import type { Levhalar } from './gravur/levha';
import { perdeSaati } from './perde-saati';
import type { Rects } from './rects';
import { webglVar } from './sahne/durum';

type MapStage = Extract<Stage, { k: 'harita' }>;
/** Haritada gösterilecek an: `id` kurgunun anahtarı, `baslik`: bölüm künyesi (yazısız). */
export interface HaritaAni {
  id: string;
  stage: MapStage;
  baslik?: boolean;
}
interface Props {
  on: boolean;
  an: HaritaAni | null;
  /** Sıradaki harita anı: yapıları ve kıyısı önceden hazırlanır. */
  sonraki: HaritaAni | null;
  /** Perdenin kimliği (anlatımın saati bununla eşlenir). */
  perde: string;
  rects: Rects;
  reduced: boolean;
  /** Canlandırma videosunun ilk karesi: kamera oraya uçar, yazılar çekilir (K-89) */
  kadraj: Kadraj | null;
  /** Üstünü video örttü: çizim durur */
  ortulu: boolean;
  /** Tıklanabilir yerler (kapanış haritası): dokunulan yerin kimliği */
  onPick?: (id: string) => void;
}

const plan = (a: HaritaAni): Plan => planOf(a.id, a.stage, a.baslik);
/** Yedek karenin adı: kapanış haritasında dönemin genel görünüşü. */
const kareAdi = (id: string) => (id.startsWith('atlas:') ? `atlas-${id.split(':')[1]}` : id);

export const FilmMap = memo(function FilmMap({ on, an, sonraki, perde, rects, reduced, kadraj, ortulu, onPick }: Props) {
  const tuval = useRef<HTMLCanvasElement>(null);
  const yazi = useRef<HTMLDivElement>(null);
  const motor = useRef<GravurMotor | null>(null);
  const levha = useRef<Levhalar | null>(null);
  const [hazir, setHazir] = useState(0);
  const [yedek, setYedek] = useState(false);
  const p = useMemo(() => (an ? plan(an) : null), [an]);
  // Yedek kareler: yenisi eskisinin üstünde belirir, arada boşluk kalmaz
  const [kareler, setKareler] = useState<string[]>([]);
  const kare = yedek && an ? kareAdi(an.id) : null;
  if (kare && kareler[kareler.length - 1] !== kare) setKareler([...kareler.filter((k) => k !== kare).slice(-1), kare]);
  const simdi = useRef({ on, p, rects, perde });
  useEffect(() => {
    simdi.current = { on, p, rects, perde };
  });

  useEffect(() => {
    let canli = true;
    let m: GravurMotor | null = null;
    let l: Levhalar | null = null;
    void (async () => {
      if (!webglVar()) throw new Error('WebGL yok');
      const [{ GravurMotor: M }, { Levhalar: L }] = await Promise.all([import('./gravur/motor'), import('./gravur/levha')]);
      if (!canli || !tuval.current || !yazi.current) return;
      m = motor.current = new M(tuval.current, isLowPower() || window.innerWidth < 700, reduced);
      l = levha.current = new L(yazi.current, reduced);
      m.onKare = () => l!.kare(m!);
      m.onKayip = () => setYedek(true);
      m.saatOku = () => {
        const s = perdeSaati;
        if (s.durum === 'elle' || s.id !== simdi.current.perde) return { s: null, dur: false };
        return { s: s.ms / 1000, dur: s.durum === 'durdu' };
      };
      const s = simdi.current;
      m.boyut(s.rects);
      if (s.p) {
        m.git(s.p, { ani: true });
        l.kur(s.p.yazi);
      }
      setHazir((n) => n + 1);
      await m.kur(s.p?.yil ?? 400);
    })().catch((e: unknown) => {
      if (!canli) return;
      console.warn('Harita kurulamadı, hazır kareler gösteriliyor', e);
      setYedek(true);
    });
    return () => {
      canli = false;
      m?.birak();
      l?.birak();
      motor.current = null;
      levha.current = null;
    };
  }, [reduced]);

  useEffect(() => {
    if (!yedek) return;
    motor.current?.birak();
    motor.current = null;
  }, [yedek]);

  useEffect(() => {
    motor.current?.boyut(rects);
    levha.current?.olcuDegisti();
    if (reduced) motor.current?.ciz(0);
  }, [rects, reduced, hazir]);

  useEffect(() => {
    const m = motor.current;
    if (!m) return;
    if (on && !ortulu) m.basla();
    else {
      // üstteki katman örtene dek kıpırdamaya devam eder
      const t = window.setTimeout(() => m.dur(), 1300);
      return () => window.clearTimeout(t);
    }
  }, [on, ortulu, hazir]);

  useEffect(() => {
    motor.current?.filme(kadraj, canliKutusu(rects.vw, rects.vh));
    if (reduced) motor.current?.ciz(0);
  }, [kadraj, rects, reduced, hazir]);

  // Yeni an: kamera uçar, levhalar değişir
  const once = useRef<{ p: Plan | null; on: boolean }>({ p: null, on: false });
  useEffect(() => {
    const m = motor.current;
    if (!m || !p) return;
    const o = once.current;
    once.current = { p, on };
    if (!on) {
      m.onden(p);
      return;
    }
    if (o.on && o.p === p) return;
    m.git(p, { gelis: !o.on });
    levha.current?.kur(p.yazi);
    if (reduced) m.ciz(0);
  }, [p, on, reduced, hazir]);
  useEffect(() => {
    if (!sonraki) return;
    const t = window.setTimeout(() => motor.current?.onden(plan(sonraki)), 2500);
    return () => window.clearTimeout(t);
  }, [sonraki, hazir]);

  return (
    <div className="gravur absolute inset-0" data-kadraj={kadraj ? '' : undefined}>
      {yedek ? (
        kareler.map((k) => (
          <picture key={k}>
            <source media="(max-width: 1023px)" srcSet={`/tarih/gravur/kare/${k}-dik.webp`} />
            <img src={`/tarih/gravur/kare/${k}.webp`} alt="" className="gl-kare absolute inset-0 h-full w-full object-cover" />
          </picture>
        ))
      ) : (
        <canvas ref={tuval} className="gl-tuval" />
      )}
      {/* Tıklanabilir yerler ekran okuyucuya kapalı: aynı seçim kartta düğme listesi olarak var (AtlasSection). */}
      <div
        ref={yazi}
        className="gl-kok"
        aria-hidden
        hidden={yedek}
        onClick={(e) => {
          const el = (e.target as HTMLElement).closest<HTMLElement>('[data-pick][data-on]');
          if (el && onPick) onPick(el.dataset.pick!);
        }}
      />
      <p className="gl-not" data-atlas={an?.id.startsWith('atlas:') || undefined} aria-hidden style={{ left: rects.safe.x, top: rects.safe.y + rects.safe.h - 14, maxWidth: rects.safe.w }}>
        Evler ve ağaçlar temsilî; yapılar ve yükseklikler büyütülmüş
      </p>
    </div>
  );
});
