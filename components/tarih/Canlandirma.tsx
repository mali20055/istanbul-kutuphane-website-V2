'use client';
// Canlandırma videosu (K-89): anlatım bitince sahnenin üstünde belirir, biterken altından sıradaki sahne çıkar.
// Görüntü hep sessizdir (tarayıcı engellemesin); ortam sesini anlatıcının öğesi çalar (Film.tsx).
import { memo, useEffect, useRef, useState } from 'react';
import { CANLI, CANLI_ETIKET, CIKIS, UCUS, canliKutusu, type CanliId } from '@/lib/tarih/canlandirma';
import type { Rects } from './rects';

export interface CanliFilm {
  /** Perdenin sırası */
  i: number;
  id: CanliId;
  /** bekliyor: video yükleniyor · ucus: harita kadraja iniyor · acik: video görünüyor */
  faz: 'bekliyor' | 'ucus' | 'acik';
  dur: boolean;
}

interface Props {
  id: CanliId;
  film: CanliFilm | null;
  hiz: number;
  rects: Rects;
  onFaz: (faz: CanliFilm['faz']) => void;
  /** `oldu`: video gösterildi mi (yüklenemediyse belgesel beklemeden sürer) */
  onBitti: (oldu: boolean) => void;
  onKonum: (ms: number) => void;
}

export const Canlandirma = memo(function Canlandirma({ id, film, hiz, rects, onFaz, onBitti, onKonum }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const acik = film?.faz === 'acik';
  const basladi = !!film;
  const dur = !!film?.dur;
  const geri = useRef({ onFaz, onBitti, onKonum });
  useEffect(() => {
    geri.current = { onFaz, onBitti, onKonum };
  });

  // Hazır olunca (harita anında kadraja uçulduktan sonra) açılır
  useEffect(() => {
    const el = ref.current;
    if (!basladi || !el) return;
    let iptal = false;
    let saat = 0;
    const ac = () => {
      if (iptal) return;
      window.clearTimeout(saat);
      el.removeEventListener('canplay', ac);
      if ('kadraj' in CANLI[id]) {
        geri.current.onFaz('ucus');
        saat = window.setTimeout(() => geri.current.onFaz('acik'), UCUS);
      } else geri.current.onFaz('acik');
    };
    const olmadi = () => !iptal && geri.current.onBitti(false);
    el.addEventListener('error', olmadi, true);
    try {
      el.currentTime = 0;
    } catch {
      /* henüz yüklenmedi */
    }
    if (el.readyState >= 3) ac();
    else {
      el.preload = 'auto';
      if (el.networkState !== el.NETWORK_LOADING) el.load();
      el.addEventListener('canplay', ac);
      // Ağ yavaşsa belgesel boş yere beklemesin
      saat = window.setTimeout(olmadi, 3000);
    }
    return () => {
      iptal = true;
      window.clearTimeout(saat);
      el.removeEventListener('canplay', ac);
      el.removeEventListener('error', olmadi, true);
    };
  }, [basladi, id]);

  // Oynat / duraklat; sonuna yaklaşınca çıkış
  useEffect(() => {
    const el = ref.current;
    if (!el || !acik) return;
    if (dur) {
      el.pause();
      return;
    }
    let bitti = false;
    const bit = (oldu: boolean) => {
      if (bitti) return;
      bitti = true;
      window.clearInterval(sayac);
      geri.current.onBitti(oldu);
    };
    el.play().catch((e: unknown) => {
      if (!(e instanceof DOMException && e.name === 'AbortError')) bit(false);
    });
    let onceki = -1;
    let bekledi = performance.now();
    const sayac = window.setInterval(() => {
      const ms = el.currentTime * 1000;
      const simdi = performance.now();
      if (ms !== onceki) {
        onceki = ms;
        bekledi = simdi;
      }
      geri.current.onKonum(ms);
      if (el.ended || ms >= CANLI[id].ms - CIKIS) bit(true);
      else if (simdi - bekledi > 6000) bit(true); // ağ koptu
    }, 60);
    return () => window.clearInterval(sayac);
  }, [acik, dur, id]);

  // Kapanınca altında sıradaki sahne belirene dek oynar, sonra durur
  useEffect(() => {
    const el = ref.current;
    if (!el || basladi) return;
    const t = window.setTimeout(() => el.pause(), 2000);
    return () => window.clearTimeout(t);
  }, [basladi]);

  useEffect(() => {
    if (ref.current) ref.current.defaultPlaybackRate = ref.current.playbackRate = hiz;
  }, [hiz]);

  const k = canliKutusu(rects.vw, rects.vh);
  const tam = k.h === rects.vh;
  // Ekranın gerçek pikseline göre: retina ve geniş ekranda 1440p, telefonda ve küçük ekranda 1080p
  const [boy] = useState(() => ('genis' in CANLI[id] && rects.vw * window.devicePixelRatio > 2000 ? 1440 : 1080));
  return (
    <div className="canli" data-canli={id} data-acik={acik ? '' : undefined} data-tam={tam ? '' : undefined}>
      <video ref={ref} muted playsInline preload="auto" disablePictureInPicture style={{ left: k.x, top: k.y, width: k.w, height: k.h }}>
        <source src={`/tarih/video/canli-${id}-${boy}.webm`} type='video/webm; codecs="av01.0.12M.08"' />
        <source src={`/tarih/video/canli-${id}-${boy}.mp4`} type="video/mp4" />
      </video>
      <p className="canli-not" style={tam ? undefined : { top: k.y + k.h + 14 }}>
        <b>{CANLI[id].ad}</b>
        {CANLI_ETIKET}
      </p>
    </div>
  );
});
