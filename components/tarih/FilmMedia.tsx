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

/** Katmanın örtülüp kalkma süresi (film.css .film-layer): o ana dek görüntü altta hareketini sürdürür. */
const ORTULME = 1200;

type ImgStage = Extract<Stage, { k: 'gorsel' }>;

/** Bir özgün pikselin en çok kaç CSS pikseline büyüyeceği (Ken Burns'ün 1,16 katı hariç) */
const MAX_UP = 1.5;

export const FilmImage = memo(function FilmImage({ stage, note, on, rects }: { stage: ImgStage; note?: string; on: boolean; rects: Rects }) {
  const meta = IMAGES[stage.img];
  const th = useMemo(() => (meta ? thumbUrl(meta.th) : ''), [meta]);
  const [ok, setOk] = useState(false);
  // Ken Burns her açılışta baştan başlar. Resim yeniden takılmaz (takılsa çözülene dek bulanık ön izleme görünürdü).
  const kb = useRef<HTMLDivElement>(null);
  const kapandi = useRef(-Infinity);
  useEffect(() => {
    if (!on) return;
    if (performance.now() - kapandi.current > ORTULME) kb.current?.getAnimations?.().forEach((a) => (a.currentTime = 0));
    return () => {
      kapandi.current = performance.now();
    };
  }, [on]);
  if (!meta) return null;
  const { area, safe, desktop } = rects;
  const ia = meta.w / meta.h;
  const aa = area.w / area.h;
  // Oranı alana yakınsa alanı kaplar (sinema), değilse güvenli alana sığar ve arkası kendi renginde bulanık.
  // Özgünü küçük olan görsel (ör. 996 px'lik gravür) büyük ekranda kaplamaya yayılınca bulanıklaşır: bir
  // özgün pikseli en çok MAX_UP CSS pikseline büyür, aşarsa görsel levha olur (çerçeveli, kendi boyuna yakın).
  const coverW = Math.max(area.w, area.h * ia);
  const cover = ia / aa > 0.78 && ia / aa < 1.5 && coverW / meta.w <= MAX_UP;
  let frame: { left: number; top: number; width: number; height: number };
  if (cover) frame = { left: area.x, top: area.y, width: area.w, height: area.h };
  else {
    // Masaüstünde altta künye için yer bırak (künye resmin üstüne binmesin)
    const capH = desktop ? (note ? 58 : 30) : 0;
    const s = Math.min(safe.w / meta.w, (safe.h - capH) / meta.h, MAX_UP);
    const w = meta.w * s;
    const h = meta.h * s;
    frame = { left: safe.x + (safe.w - w) / 2, top: safe.y + (safe.h - capH - h) / 2, width: w, height: h };
  }
  const px = Math.round(frame.width * (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1));
  return (
    <>
      {cover ? null : <div className="fi-back" style={{ backgroundImage: th ? `url(${th})` : undefined }} />}
      <div className="fi-frame" style={{ ...frame, borderRadius: cover ? 0 : 4, boxShadow: cover ? undefined : '0 30px 80px -20px rgb(0 0 0 / .85)' }}>
        <div ref={kb} className="fi-kb" data-kb={stage.kb ?? 'in'} style={{ transformOrigin: stage.pos ?? '50% 50%' }}>
          {th ? <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${th})`, filter: 'blur(6px)', transform: 'scale(1.04)' }} /> : null}
          <picture>
            {/* Masaüstünde yavaş yakınlaşma (en çok 1,16×) için bir boy büyüğü seçilsin; tam ekranda özgünün en büyük
                boyu. Telefonda payı eklemiyoruz: 3× ekranda bile 1280 yetiyor, 1920 boşuna veri harcar. */}
            <source
              type="image/avif"
              srcSet={meta.sizes.map((x) => `/tarih/img/${meta.id}-${x}.avif ${x}w`).join(', ')}
              sizes={`${Math.round(frame.width * (desktop ? 1.16 : 1))}px`}
            />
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
      {/* Telefonda künye akıştaki metnin altında (Sections): görüntü alanının dibinde uzun metnin altında kalıyordu */}
      {desktop ? (
        <p
          className="film-credit"
          data-over={cover ? '' : undefined}
          style={
            cover
              ? { bottom: 26 + 84, right: 96 }
              : { top: frame.top + frame.height + 10, right: rects.vw - frame.left - frame.width, maxWidth: Math.max(320, frame.width) }
          }
        >
          {note ? <em>{note}</em> : null}
          <b>{meta.by}</b>, {meta.year} · {meta.lic} · Wikimedia Commons
        </p>
      ) : null}
    </>
  );
});

export const VIDEO_CREDIT: Record<VideoId, string> = {
  ucus: 'Canlandırma: gerçek yükselti verisi (Copernicus DEM, 30 m), yükseklikler 1,5 kat abartılı; kıyılar bugünkü hâliyle.',
  bogaz: 'Canlandırma: gerçek yükselti verisi (Copernicus DEM, 30 m), yükseklikler 1,5 kat abartılı.',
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
  // Tarayıcı kendiliğinden oynatmayı reddetti (iOS Düşük Güç Modu, veri tasarrufu): ilk karede donup kalmasın;
  // son kare (videonun vardığı yer, bilgi orada) ve elle oynatma düğmesi görünür.
  const [blocked, setBlocked] = useState(false);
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
      el.play().then(
        () => setBlocked(false),
        (e: unknown) => {
          // AbortError: oynatma bir pause() ile kesildi (kaydırıp geçildi); engel değil
          if (!(e instanceof DOMException && e.name === 'AbortError')) setBlocked(true);
        },
      );
    }
    const once = wasOn.current;
    wasOn.current = on;
    if (on && !paused) return;
    // Geçiş sürerken video altta akmaya devam eder: donmuş kare görünmesin
    const t = setTimeout(() => el.pause(), !on && once && !paused ? ORTULME : 0);
    return () => clearTimeout(t);
  }, [on, paused]);
  const playByHand = () => {
    const el = ref.current;
    if (!el) return;
    el.play().then(
      () => setBlocked(false),
      () => {
        /* elle de oynamıyorsa son kare kalır */
      },
    );
  };
  const { area, desktop } = rects;
  return (
    <div className="fv absolute" style={{ left: area.x, top: area.y, width: area.w, height: area.h }}>
      {still ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/tarih/video/${v}-1.avif`} alt="" decoding="async" />
      ) : (
        <>
          <video ref={ref} muted playsInline preload={near ? 'auto' : 'none'} poster={`/tarih/video/${v}-0.avif`} disablePictureInPicture>
            <source src={`/tarih/video/${v}.webm`} type="video/webm" />
            <source src={`/tarih/video/${v}.mp4`} type="video/mp4" />
          </video>
          {blocked && on ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/tarih/video/${v}-1.avif`} alt="" decoding="async" />
              {/* Sahne aria-hidden: düğme klavye sırasına girmez (bilgi metinde ve son karede); dokunmatik/fare için */}
              <button
                type="button"
                className="fv-play"
                tabIndex={-1}
                onClick={playByHand}
                style={{ left: rects.safe.x - area.x + rects.safe.w / 2, top: rects.safe.y - area.y + rects.safe.h / 2 }}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
                </svg>
                Videoyu oynat
              </button>
            </>
          ) : null}
        </>
      )}
      {desktop ? (
        <p className="film-credit" data-over="" style={{ bottom: 26 + 84, right: 96 }}>
          {VIDEO_CREDIT[v]}
        </p>
      ) : null}
    </div>
  );
});
