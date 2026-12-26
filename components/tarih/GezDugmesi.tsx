'use client';
// Kapanış haritasının altında “Şehirde gez” düğmesi (Faz 8, K-69). 3B katman yalnız düğmeye basılınca indirilir;
// kapanınca odak düğmeye döner. Dönem ve yer seçimi 2B haritayla ortak (atlas-store): katmanda seçilen yer
// kapanınca haritada da seçili kalır.
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useCallback, useRef, useState } from 'react';
import { Box } from 'lucide-react';

const Gez = dynamic(() => import('@/components/tarih3d/Gez').then((m) => m.Gez), { ssr: false });

export function GezDugmesi({ onJump }: { onJump: (id: string) => void }) {
  const [acik, setAcik] = useState(false);
  const dugme = useRef<HTMLButtonElement>(null);

  const kapat = useCallback(() => {
    setAcik(false);
    requestAnimationFrame(() => dugme.current?.focus({ preventScroll: true }));
  }, []);

  // Belgeseldeki ana gitmek için önce katman kapanır (sayfa yeniden kayabilsin), sonra atlanır
  const atla = useCallback(
    (beat: string) => {
      setAcik(false);
      requestAnimationFrame(() => onJump(beat));
    },
    [onJump],
  );

  return (
    <>
      <div className="atlas-gez mt-5">
        <button ref={dugme} type="button" className="atlas-btn atlas-btn-gold" aria-haspopup="dialog" onClick={() => setAcik(true)}>
          <Box size={16} aria-hidden />
          Şehirde gez
        </button>
        <Link href="/gez" prefetch={false} className="atlas-btn">Serbest gezinme</Link>
        <p className="film-note">Dönemin şehrini 3B maket üzerinde dolaşın.</p>
      </div>
      {acik ? <Gez onClose={kapat} onJump={atla} /> : null}
    </>
  );
}
