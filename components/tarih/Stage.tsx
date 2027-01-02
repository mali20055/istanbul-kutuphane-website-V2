'use client';
// Sahne: sabit, tam ekran, karanlık. Etkin anın katmanı görünür; komşu anların katmanları önceden yüklenir
// (±2 an), uzaktakiler hiç takılmaz. Harita ve silüet tektir ve bir kez takılınca kalır (kamera sürekliliği).
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Stage as StageT } from '@/lib/tarih/film';
import { sceneKey, stageOf, type Item } from '@/lib/tarih/timeline';
import { CANLI, type CanliId } from '@/lib/tarih/canlandirma';
import { Canlandirma, type CanliFilm } from './Canlandirma';
import { useSahneDurum } from './sahne/durum';
import { SahneKatmani, type SahneAn } from './sahne/SahneKatmani';
import { FilmMap, type HaritaAni } from './FilmMap';
import { FilmImage, FilmVideo } from './FilmMedia';
import { Silhouette } from './Silhouette';
import { HaneChart, NufusChart } from './Charts';
import { AllNames, IstanbulName, OuterNames } from './Names';
import { atlasKey, atlasStage } from '@/lib/tarih/atlas';
import { pickPlace, useAtlas } from './atlas-store';
import type { Rects } from './rects';
import { Yigin } from './yigin';


interface Props {
  items: Item[];
  active: number;
  rects: Rects;
  reduced: boolean;
  paused: boolean;
  still: boolean;
  /** Canlandırma videosu (K-89): oynayan, takılı olanlar ve olayları */
  film: CanliFilm | null;
  canlilar: readonly CanliId[];
  hiz: number;
  onFaz: (f: CanliFilm['faz']) => void;
  onBitti: (oldu: boolean) => void;
  onKonum: (ms: number) => void;
}

/** Açılışın arka planı. Ölçü gerektirmez: Sahne ölçülmeden önce sunucuda da çizilir (OpeningBackdrop). */
function OpeningLayer({ dark }: { dark: boolean }) {
  return (
    <div className="absolute inset-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/gezi/yarimada.webp"
        alt=""
        className="open-bg absolute h-full w-full object-cover"
        style={{ top: 0, left: 0, filter: `brightness(${dark ? 0.32 : 0.62}) saturate(0.9)`, transition: 'filter 1.4s' }}
        fetchPriority="high"
      />
      <div className="open-vig absolute inset-0" />
    </div>
  );
}

/**
 * Sahne ilk çizimden sonra ölçülür (ekran ve çubuk boyları). O ana kadar açılışın arka planı sunucudan gelir: ilk
 * boyamada görünür, Sahne gelince aynı katman yerini alır (geçiş yok, kesinti yok).
 */
export function OpeningBackdrop() {
  return (
    <div className="film-stage" aria-hidden>
      <div className="film-layer" data-gor="" data-on="">
        <OpeningLayer dark={false} />
      </div>
      <div className="film-scrim" />
    </div>
  );
}

export const Stage = memo(function Stage({ items, active, rects, reduced, paused, still, film, canlilar, hiz, onFaz, onBitti, onKonum }: Props) {
  const item = items[active];
  const st = stageOf(item);
  const key = sceneKey(st);

  // `son`: az önce geçilen anlar; hızlı ilerlerken alttaki katman sökülmesin (yenisi örtene dek görünür)
  const [track, setTrack] = useState({ active, son: [active] });
  if (track.active !== active) setTrack({ active, son: [track.active, ...track.son].slice(0, 3) });

  // Komşu sahneler (±2 an); aynı anahtar için en yakın anın sahnesi
  const near = useMemo(() => {
    const m = new Map<string, { stage: StageT; note?: string; dist: number }>();
    for (let i = Math.max(0, active - 2); i <= Math.min(items.length - 1, active + 2); i++) {
      const it = items[i];
      const s = stageOf(it);
      const k = sceneKey(s);
      const d = Math.abs(i - active);
      const had = m.get(k);
      if (!had || d < had.dist) m.set(k, { stage: s, note: it.kind === 'beat' ? it.beat.note : it.first.note, dist: d });
    }
    for (const i of track.son) {
      const it = items[i];
      const s = stageOf(it);
      const k = sceneKey(s);
      if (!m.has(k)) m.set(k, { stage: s, note: it.kind === 'beat' ? it.beat.note : it.first.note, dist: 9 });
    }
    return m;
  }, [items, active, track.son]);

  // Harita ve silüet bir kez takılınca kalır
  const wantMap = near.has('map');
  const wantSil = near.has('sil');
  const [mounted, setMounted] = useState({ map: false, sil: false });
  if ((wantMap && !mounted.map) || (wantSil && !mounted.sil)) setMounted({ map: mounted.map || wantMap, sil: mounted.sil || wantSil });

  // Canlı sahneler: komşu anların kareleri ve sıradaki sahneler (yakından uzağa). Katman bir kez takılınca kalır.
  const sahneYakin = useMemo(() => {
    const L: SahneAn[] = [];
    const al = (i: number) => {
      const s = i >= 0 && i < items.length ? stageOf(items[i]) : null;
      if (s?.k === 'sahne' && !L.some((x) => x.an === s.an)) L.push({ id: s.id, an: s.an });
    };
    for (const d of [0, 1, 2, 3, -1, -2]) al(active + d);
    return L;
  }, [items, active]);
  // “İçeri gir” sayfa bir sahnenin yakınına gelmeden de istenebilir (hızlı kaydırma, sahne listesi)
  const { gez } = useSahneDurum();
  const [sahneMounted, setSahneMounted] = useState(false);
  if ((sahneYakin.length || gez) && !sahneMounted) setSahneMounted(true);

  const silStage = useMemo(() => {
    for (const L of [items.slice(0, active + 1).reverse(), items.slice(active + 1)])
      for (const it of L) {
        const s = stageOf(it);
        if (s.k === 'siluet') return s;
      }
    return null;
  }, [items, active]);
  // Kapanış haritası: dönem ve seçili yer kartla paylaşılan durumdan
  const atlas = useAtlas();
  const isAtlas = st.k === 'atlas';
  // Haritanın anı ve sıradaki harita anı (önceden hazırlanır); etkin an harita değilse sıradaki harita bekler
  const harita = useMemo(() => {
    const al = (i: number): HaritaAni | null => {
      const it = items[i];
      const s = it && stageOf(it);
      return s?.k === 'harita' ? { id: it!.kind === 'beat' ? it!.id : it!.first.id, stage: s, baslik: it!.kind === 'title' } : null;
    };
    const ileri = (i: number): { an: HaritaAni; i: number } | null => {
      for (let n = i; n < Math.min(items.length, i + 6); n++) {
        const an = al(n);
        if (an) return { an, i: n };
      }
      return null;
    };
    const su = ileri(active);
    return { an: su?.an ?? null, sonraki: su ? (ileri(su.i + 1)?.an ?? null) : null };
  }, [items, active]);
  const atlasAn = useMemo<HaritaAni | null>(() => (isAtlas ? { id: atlasKey(atlas), stage: atlasStage(atlas) } : null), [isAtlas, atlas]);

  const dim = item.kind === 'title';
  const ortulu = film?.faz === 'acik';
  const bilgi = film && film.faz !== 'bekliyor' ? CANLI[film.id] : null;
  const kadraj = bilgi && 'kadraj' in bilgi ? bilgi.kadraj : null;

  // Gezintide üstte daima canlı sahne durur: liste, harita ya da görsel gösteren bir perdede de olabilir
  const ust = gez ? 'sahne' : key;
  // Katmanların görünürlüğü ve sırası (yigin.ts): etkin katman üstte belirir, eskisi örtülünce kalkar
  const kap = useRef<HTMLDivElement>(null);
  const yigin = useRef<Yigin | null>(null);
  useLayoutEffect(() => {
    const el = kap.current?.querySelector<HTMLElement>(`:scope > [data-k="${CSS.escape(ust)}"]`);
    if (!el) return;
    const ilk = !yigin.current;
    yigin.current ??= new Yigin(reduced ? 250 : 1100);
    yigin.current.goster(el, ilk);
  }, [ust, reduced]);
  useEffect(
    () => () => {
      yigin.current?.birak();
      yigin.current = null;
    },
    [reduced],
  );

  return (
    <div className={`film-stage${reduced ? ' film-reduced' : ''}`} aria-hidden>
      <div ref={kap} className="film-katmanlar">
      {mounted.map || wantMap ? (
        <div className="film-layer" data-k="map">
          <FilmMap
            on={ust === 'map'}
            an={atlasAn ?? harita.an}
            sonraki={atlasAn ? null : harita.sonraki}
            perde={item.id}
            rects={rects}
            reduced={reduced}
            kadraj={kadraj}
            ortulu={ortulu}
            onPick={isAtlas ? pickPlace : undefined}
          />
        </div>
      ) : null}
      {(mounted.sil || wantSil) && silStage ? (
        <div className="film-layer" data-k="sil">
          <Silhouette upto={silStage.upto} fire={!!silStage.fire} on={key === 'sil'} rects={rects} reduced={reduced} />
        </div>
      ) : null}
      {sahneMounted ? (
        <div className="film-layer" data-k="sahne">
          <SahneKatmani aktif={st.k === 'sahne' ? st : null} yakin={sahneYakin} rects={rects} reduced={reduced} yalin={still} ortulu={ortulu} />
        </div>
      ) : null}
      {[...near.entries()]
        .filter(([k]) => k !== 'map' && k !== 'sil' && k !== 'sahne')
        .map(([k, v]) => {
          const on = k === key;
          const s = v.stage;
          let el: React.ReactNode = null;
          if (s.k === 'acilis' || s.k === 'epigraf') el = <OpeningLayer dark={item.id !== 'acilis'} />;
          else if (s.k === 'video') el = <FilmVideo v={s.v} on={on} paused={paused} still={still} near={v.dist <= 1} rects={rects} />;
          else if (s.k === 'gorsel') el = <FilmImage stage={s} note={v.note} on={on} rects={rects} />;
          else if (s.k === 'grafik') el = s.g === 'nufus' ? <NufusChart on={on} rects={rects} reduced={reduced} /> : <HaneChart on={on} rects={rects} reduced={reduced} />;
          else if (s.k === 'adlar') {
            const set = s.set;
            el = set === 'disaridan' ? <OuterNames on={on} rects={rects} reduced={reduced} /> : set === 'istanbul' ? <IstanbulName on={on} rects={rects} reduced={reduced} /> : <AllNames on={on} rects={rects} reduced={reduced} />;
          }
          return (
            <div key={k} className="film-layer" data-k={k}>
              {el}
            </div>
          );
        })}
      </div>
      {canlilar.map((id) => (
        <Canlandirma key={id} id={id} film={film?.id === id ? film : null} hiz={hiz} rects={rects} onFaz={onFaz} onBitti={onBitti} onKonum={onKonum} />
      ))}
      <div className="film-scrim" />
      <div className="film-dim" data-on={dim ? '' : undefined} />
    </div>
  );
});
