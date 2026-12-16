'use client';
// Barkod kamerası görünümü: nişangâh, tarama çizgisi, okuma ışığı. Raf sayımı ve kitap ekleme ortak kullanır.
// `camera` verilirse lens/2×/dokunarak netleme düğmeleri ve altında "Netlemiyor mu?" yardımı da gelir (K-54).
import { toast } from 'sonner';
import { CameraControls, FocusHelp } from '@/components/camera/CameraControls';
import type { CameraApi } from '@/lib/camera/open';
import { cn } from '@/lib/utils';

export function CameraView({
  videoRef,
  phase,
  errorText,
  flash,
  camera,
  onPhoto,
}: {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  phase: string;
  errorText: string | null;
  flash: { kind: 'ok' | 'attention' | 'same'; n: number } | null;
  camera?: CameraApi;
  /** Telefonun kamerasıyla çekilmiş fotoğraftaki barkodu okur; bulunamazsa `false`. */
  onPhoto?: (file: File) => Promise<boolean>;
}) {
  const box = (
    <div className="relative aspect-[4/3] max-h-[42dvh] w-full overflow-hidden rounded-l border border-line bg-[#0b0805] shadow-book">
      <video ref={videoRef} muted playsInline autoPlay className="absolute inset-0 h-full w-full object-cover" aria-label="Kamera görüntüsü" />
      {/* Nişangâh: kitap arkasındaki barkod yatay durur */}
      <div className="pointer-events-none absolute inset-x-[10%] top-1/2 h-[34%] -translate-y-1/2" aria-hidden>
        {['left-0 top-0 border-l-2 border-t-2 rounded-tl-m', 'right-0 top-0 border-r-2 border-t-2 rounded-tr-m', 'left-0 bottom-0 border-l-2 border-b-2 rounded-bl-m', 'right-0 bottom-0 border-r-2 border-b-2 rounded-br-m'].map((c) => (
          <span key={c} className={cn('absolute h-6 w-6 border-gold-bright/90', c)} />
        ))}
        {phase === 'on' && <span className="scan-line absolute inset-x-3 top-1/2 h-px bg-coral/80" />}
      </div>
      {flash && <div key={flash.n} className={cn('scan-flash pointer-events-none absolute inset-0', `scan-flash-${flash.kind}`)} aria-hidden />}
      {camera && phase === 'on' && <CameraControls camera={camera} videoRef={videoRef} />}
      {phase !== 'on' && (
        <div className="absolute inset-0 grid place-items-center bg-black/55 p-6 text-center">
          <p className="max-w-[28ch] t-ui text-[#f3e9d6]">{errorText ?? 'Kamera açılıyor…'}</p>
        </div>
      )}
    </div>
  );
  if (!camera && !onPhoto) return box;
  return (
    <div className="flex flex-col gap-2">
      {box}
      <FocusHelp
        purpose="barcode"
        camera={phase === 'on' ? (camera ?? null) : null}
        onFiles={async (files) => {
          if (!onPhoto) return;
          let ok = false;
          try {
            ok = await onPhoto(files[0]);
          } catch {
            ok = false;
          }
          if (!ok) toast.error('Fotoğrafta barkod bulunamadı. Barkod net olsun ve fotoğrafın ortasında dursun; bir daha dene.');
        }}
      />
    </div>
  );
}
