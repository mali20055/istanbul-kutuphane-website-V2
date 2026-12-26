'use client';
// Sahne: sabit, tam ekran, karanlık. Etkin anın katmanı görünür; komşu anların katmanları önceden yüklenir
// (±2 an), uzaktakiler hiç takılmaz. Harita ve silüet tektir ve bir kez takılınca kalır (kamera sürekliliği).
import { memo, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Stage as StageT } from '@/lib/tarih/film';
import { camFromVideoEnd, dwell, sceneKey, stageOf, type Item } from '@/lib/tarih/timeline';
import { receteOf, sonrakiSahne, yakinRecete } from '@/lib/tarih3d/belgesel';
import { SEHIRLER } from '@/lib/tarih3d/sehirler';
import { FilmMap } from './FilmMap';
import { FilmImage, FilmVideo } from './FilmMedia';
import { Silhouette } from './Silhouette';
import { AyasofyaDrawing, HipodromDrawing } from './Drawings';
import { HaneChart, NufusChart } from './Charts';
import { AllNames, IstanbulName, OuterNames } from './Names';
import { atlasKey, atlasStage } from '@/lib/tarih/atlas';
import { pickPlace, useAtlas } from './atlas-store';
import type { Rects } from './rects';

// 3B maket (K-63): kod ve veri yalnız XI. bölüme yaklaşınca indirilir
const BelgeselMaket = dynamic(() => import('@/components/tarih3d/BelgeselMaket').then((m) => m.BelgeselMaket), { ssr: false });

type MapStage = Extract<StageT, { k: 'harita' }>;
type SilStage = Extract<StageT, { k: 'siluet' }>;

interface Props {
  items: Item[];
  active: number;
  rects: Rects;
  reduced: boolean;
  paused: boolean;
  still: boolean;
  /** İzle kipinin hızı ve oynuyor mu (3B uçuş süresi anın süresine sığsın). */
  speed?: number;
  playing?: boolean;
  /** 3B maket açık mı (veri tasarrufunda kapalı). */
  maket?: boolean;
}

/** Açılışın arka planı. Ölçü gerektirmez: Sahne ölçülmeden önce sunucuda da çizilir (OpeningBackdrop). */
function OpeningLayer({ dark }: { dark: boolean }) {
  return (
    <div className="absolute inset-0">
      <picture>
        <source type="image/webp" srcSet="/gezi/yarimada.webp" />
        <img
          src="/tarih/video/ucus-0.avif"
          alt=""
          className="open-bg absolute h-full w-full object-cover"
          style={{ top: 0, left: 0, filter: `brightness(${dark ? 0.32 : 0.62}) saturate(0.9)`, transition: 'filter 1.4s' }}
          fetchPriority="high"
        />
      </picture>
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
      <div className="film-layer" data-on="">
        <OpeningLayer dark={false} />
      </div>
      <div className="film-scrim" />
    </div>
  );
}

export const Stage = memo(function Stage({ items, active, rects, reduced, paused, still, speed = 1, playing = false, maket = true }: Props) {
  const item = items[active];
  const st = stageOf(item);
  const key = sceneKey(st);

  // Önceki an (videodan haritaya devir için): önceki çizimden gelen bilgi, durum olarak tutulur
  const [track, setTrack] = useState({ active, prev: active });
  if (track.active !== active) setTrack({ active, prev: track.active });
  const prevItem = items[track.active !== active ? track.active : track.prev];
  const prevIndex = track.active !== active ? track.active : track.prev;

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
    return m;
  }, [items, active]);

  // Harita ve silüet bir kez takılınca kalır
  const wantMap = near.has('map');
  const wantSil = near.has('sil');
  const [mounted, setMounted] = useState({ map: false, sil: false });
  if ((wantMap && !mounted.map) || (wantSil && !mounted.sil)) setMounted({ map: mounted.map || wantMap, sil: mounted.sil || wantSil });

  // 3B maket: reçetesi olan anlara ±2 yaklaşınca takılır, ±5 uzaklaşınca bırakılır (GPU belleği geri verilir)
  const maketAt = useMemo(() => items.flatMap((it, i) => (receteOf(it.id) ? [i] : [])), [items]);
  const maketDist = maketAt.length ? Math.min(...maketAt.map((i) => Math.abs(i - active))) : Infinity;
  const [maketMounted, setMaketMounted] = useState(false);
  const wantMaket = maket && (maketDist <= 2 || (maketMounted && maketDist <= 5));
  if (wantMaket !== maketMounted) setMaketMounted(wantMaket);
  // Hangi maket: en yakın reçetenin sahnesi (I–X zaman şehri, XI 1453); sahne değişince maket yeniden takılır
  const ids = useMemo(() => items.map((it) => it.id), [items]);
  const maketId = useMemo(() => yakinRecete(ids, active), [ids, active]);
  const maketSahne = maketId ? (receteOf(maketId)?.sahne ?? null) : null;
  const sonraki = useMemo(() => sonrakiSahne(ids, active, maketSahne), [ids, active, maketSahne]);

  const lastOf = useMemo(() => {
    const find = <K extends 'harita' | 'siluet'>(k: K) => {
      for (let i = active; i >= 0; i--) {
        const s = stageOf(items[i]);
        if (s.k === k) return s as Extract<StageT, { k: K }>;
      }
      for (let i = active + 1; i < items.length; i++) {
        const s = stageOf(items[i]);
        if (s.k === k) return s as Extract<StageT, { k: K }>;
      }
      return null;
    };
    return { map: find('harita'), sil: find('siluet') };
  }, [items, active]);
  // Kapanış haritası: dönem ve seçili yer kartla paylaşılan durumdan
  const atlas = useAtlas();
  const isAtlas = st.k === 'atlas';
  const atlasMap = useMemo(() => (isAtlas ? atlasStage(atlas) : null), [isAtlas, atlas]);
  const mapStage: MapStage | null = atlasMap ?? lastOf.map;
  const silStage: SilStage | null = lastOf.sil;

  // Videonun son karesinden haritaya
  const prevStage = stageOf(prevItem);
  const from = key === 'map' && prevStage.k === 'video' && Math.abs(prevIndex - active) === 1 ? camFromVideoEnd(prevStage.v, rects.area, rects.safe) : null;

  const dim = item.kind === 'title';

  return (
    <div className={`film-stage${reduced ? ' film-reduced' : ''}`} aria-hidden>
      {mounted.map || wantMap ? (
        <div className="film-layer" data-on={key === 'map' ? '' : undefined}>
          <FilmMap
            on={key === 'map'}
            stage={mapStage}
            stageKey={key !== 'map' ? 'off' : isAtlas ? atlasKey(atlas) : item.id}
            from={from}
            rects={rects}
            reduced={reduced}
            onPick={isAtlas ? pickPlace : undefined}
          />
        </div>
      ) : null}
      {(mounted.sil || wantSil) && silStage ? (
        <div className="film-layer" data-on={key === 'sil' ? '' : undefined}>
          <Silhouette upto={silStage.upto} fire={!!silStage.fire} on={key === 'sil'} rects={rects} reduced={reduced} />
        </div>
      ) : null}
      {/* 3B maket harita ve silüet katmanlarının üstünde (Faz 12: silüet anları da 3B); açılmazsa altta 2B kalır */}
      {wantMaket && maketSahne ? (
        <BelgeselMaket
          key={maketSahne}
          sahne={maketSahne}
          yakinId={maketId}
          onYukle={sonraki}
          itemId={item.id}
          on={(key === 'map' || key === 'sil') && !!receteOf(item.id)}
          index={active}
          rects={rects}
          reduced={reduced}
          speed={speed}
          dwellMs={playing ? Math.round(dwell(item) / speed) : null}
        />
      ) : null}
      {[...near.entries()]
        .filter(([k]) => k !== 'map' && k !== 'sil')
        .map(([k, v]) => {
          const on = k === key;
          const s = v.stage;
          let el: React.ReactNode = null;
          if (s.k === 'acilis' || s.k === 'epigraf') el = <OpeningLayer dark={item.id !== 'acilis'} />;
          else if (s.k === 'video') el = <FilmVideo v={s.v} on={on} paused={paused} still={still} near={v.dist <= 1} rects={rects} />;
          else if (s.k === 'gorsel') el = <FilmImage stage={s} note={v.note} on={on} rects={rects} />;
          else if (s.k === 'ayasofya') el = <AyasofyaDrawing on={on} rects={rects} reduced={reduced} />;
          else if (s.k === 'hipodrom') el = <HipodromDrawing on={on} rects={rects} reduced={reduced} />;
          else if (s.k === 'grafik') el = s.g === 'nufus' ? <NufusChart on={on} rects={rects} reduced={reduced} /> : <HaneChart on={on} rects={rects} reduced={reduced} />;
          else if (s.k === 'adlar') {
            const set = s.set;
            el = set === 'disaridan' ? <OuterNames on={on} rects={rects} reduced={reduced} /> : set === 'istanbul' ? <IstanbulName on={on} rects={rects} reduced={reduced} /> : <AllNames on={on} rects={rects} reduced={reduced} />;
          }
          return (
            <div key={k} className="film-layer" data-on={on ? '' : undefined}>
              {el}
            </div>
          );
        })}
      {/* Yalnız ilgili bölüm kartının komşuluğunda. Harita ve kanıt katmanının üstünü anlatımda örtmez. */}
      {maket && SEHIRLER.map(d => {
        const id = 'bolum-' + d.bolum;
        if (!items.slice(Math.max(0, active - 1), active + 2).some(t => t.id === id)) return null;
        return <div key={id} className="film-layer film-sehir" data-on={item.id === id ? '' : undefined}
          style={{ backgroundImage: `url(/gezi/${d.id}.webp)` }} />;
      })}
      <div className="film-scrim" />
      <div className="film-dim" data-on={dim ? '' : undefined} />
    </div>
  );
});
