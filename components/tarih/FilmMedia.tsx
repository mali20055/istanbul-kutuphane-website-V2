'use client';
// Görsel (Ken Burns + thumbhash ön izleme + künye) ve video (sessiz, geç yüklenen; hareket azaltılınca son kare).
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { thumbHashToDataURL } from 'thumbhash';
import { IMAGES } from '@/lib/tarih/images';
import type { Stage, VideoId } from '@/lib/tarih/film';
import type { Rects } from './rects';

function thumbUrl(th: string): string {
  try {
    const bin = atob(th);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return thumbHashToDataURL(bytes);
  } catch {
    return '';
  }
}

/** Görsel her açılışta Ken Burns'ü baştan başlatsın diye açılış sayacı. */
function useOnCount(on: boolean) {
  const [n, setN] = useState(0);
  const prev = useRef(false);
  useEffect(() => {
    if (on && !prev.current) setN((x) => x + 1);
    prev.current = on;
  }, [on]);
  return n;
}

type ImgStage = Extract<Stage, { k: 'gorsel' }>;

export const FilmImage = memo(function FilmImage({ stage, note, on, rects }: { stage: ImgStage; note?: string; on: boolean; rects: Rects }) {
  const meta = IMAGES[stage.img];
  const th = useMemo(() => (meta ? thumbUrl(meta.th) : ''), [meta]);
  const [ok, setOk] = useState(false);
  const n = useOnCount(on);
  if (!meta) return null;
  const { area, safe, desktop } = rects;
  const ia = meta.w / meta.h;
  const aa = area.w / area.h;
  // Oranı alana yakınsa alanı kaplar (sinema), değilse güvenli alana sığar ve arkası kendi renginde bulanık
  const cover = ia / aa > 0.78 && ia / aa < 1.5;
  let frame: { left: number; top: number; width: number; height: number };
  if (cover) frame = { left: area.x, top: area.y, width: area.w, height: area.h };
  else {
    // Masaüstünde altta künye için yer bırak (künye resmin üstüne binmesin)
    const capH = desktop ? (note ? 58 : 30) : 0;
    const s = Math.min(safe.w / meta.w, (safe.h - capH) / meta.h);
    const w = meta.w * s;
    const h = meta.h * s;
    frame = { left: safe.x + (safe.w - w) / 2, top: safe.y + (safe.h - capH - h) / 2, width: w, height: h };
  }
  const px = Math.round(frame.width * (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1));
  return (
    <>
      {cover ? null : <div className="fi-back" style={{ backgroundImage: th ? `url(${th})` : undefined }} />}
      <div className="fi-frame" style={{ ...frame, borderRadius: cover ? 0 : 4, boxShadow: cover ? undefined : '0 30px 80px -20px rgb(0 0 0 / .85)' }}>
        <div key={n} className="fi-kb" data-kb={stage.kb ?? 'in'} style={{ transformOrigin: stage.pos ?? '50% 50%' }}>
          {th ? <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${th})`, filter: 'blur(6px)', transform: 'scale(1.04)' }} /> : null}
          <picture>
            <source type="image/avif" srcSet={`/tarih/img/${meta.id}-640.avif 640w, /tarih/img/${meta.id}-1280.avif 1280w`} sizes={`${Math.round(frame.width)}px`} />
            <img
              src={`/tarih/img/${meta.id}-960.webp`}
              alt=""
              decoding="async"
              data-ok={ok ? '' : undefined}
              onLoad={() => setOk(true)}
              style={{ objectFit: 'cover', objectPosition: stage.pos ?? '50% 50%' }}
              width={px}
            />
          </picture>
        </div>
      </div>
      <p
        className="film-credit"
        data-over={cover || !desktop ? '' : undefined}
        style={
          !desktop
            ? { top: area.y + area.h - 8, transform: 'translateY(-100%)', right: 14 }
            : cover
              ? { bottom: 26 + 84, right: 96 }
              : { top: frame.top + frame.height + 10, right: rects.vw - frame.left - frame.width, maxWidth: Math.max(320, frame.width) }
        }
      >
        {note && desktop ? <em>{note}</em> : null}
        <b>{meta.by}</b>, {meta.year} · {meta.lic} · Wikimedia Commons
      </p>
    </>
  );
});

const VIDEO_CREDIT: Record<VideoId, string> = {
  ucus: 'Canlandırma: gerçek yükselti verisi (Mapzen Terrarium), yükseklikler 3 kat abartılı; kıyılar bugünkü hâliyle.',
  bogaz: 'Canlandırma: gerçek yükselti verisi (Mapzen Terrarium), yükseklikler 3 kat abartılı.',
  gemiler: 'Canlandırma: yol şematik, yükseltiden en az eğimli güzergâh. Zincir: Sémhur’un haritasından.',
  lorichs: 'Melchior Lorichs, 1559 · Leiden Üniversitesi Kütüphanesi · Kamu malı · Wikimedia Commons',
};

export const FilmVideo = memo(function FilmVideo({
  v,
  on,
  paused,
  still,
  near,
  rects,
}: {
  v: VideoId;
  on: boolean;
  paused: boolean;
  /** Hareket azaltıldı ya da veri tasarrufu: video yok, son kare */
  still: boolean;
  near: boolean;
  rects: Rects;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const wasOn = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (on && !paused) {
      if (!wasOn.current) {
        try {
          el.currentTime = 0;
        } catch {
          /* henüz yüklenmedi */
        }
      }
      el.play().catch(() => {});
    } else el.pause();
    wasOn.current = on;
  }, [on, paused]);
  const { area, desktop } = rects;
  return (
    <div className="fv absolute" style={{ left: area.x, top: area.y, width: area.w, height: area.h }}>
      {still ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/tarih/video/${v}-1.avif`} alt="" decoding="async" />
      ) : (
        <video ref={ref} muted playsInline preload={near ? 'auto' : 'none'} poster={`/tarih/video/${v}-0.avif`} disablePictureInPicture>
          <source src={`/tarih/video/${v}.webm`} type="video/webm" />
          <source src={`/tarih/video/${v}.mp4`} type="video/mp4" />
        </video>
      )}
      <p className="film-credit" data-over="" style={desktop ? { bottom: 26 + 84, right: 96 } : { bottom: 10, right: 14 }}>
        {VIDEO_CREDIT[v]}
      </p>
    </div>
  );
});
