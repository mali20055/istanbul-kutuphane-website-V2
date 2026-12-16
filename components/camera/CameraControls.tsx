'use client';
// Kamera denetimleri (K-54): lens değiştirme, 2× yakınlaştırma, dokunarak netleme ve "Netlemiyor mu?" yardımı.
// Barkod kamerası (CameraView) ve künye kamerası (fotoğrafla sayım) ortak kullanır. Telefon hangisini
// destekliyorsa o düğme görünür; hiçbiri yoksa yalnız yardım ve telefonun kendi kamerasıyla çekme yolu kalır.
import { useRef, useState } from 'react';
import { Camera, SwitchCamera } from 'lucide-react';
import { coverPoint } from '@/lib/camera/lens';
import type { CameraApi } from '@/lib/camera/open';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const pill = 'inline-flex h-11 items-center gap-1.5 rounded-full bg-black/60 px-3.5 t-ui-s font-bold text-[#f3e9d6] transition-colors hover:bg-black/75';

/** Görüntü kutusunun içine konur (kutu `relative`). Kamera açıkken gösterilmeli. */
export function CameraControls({ camera, videoRef }: { camera: CameraApi; videoRef: React.RefObject<HTMLVideoElement | null> }) {
  const [ring, setRing] = useState<{ x: number; y: number; n: number } | null>(null);
  const idx = camera.lenses.findIndex((l) => l.deviceId === camera.lensId);
  const current = idx >= 0 ? camera.lenses[idx] : null;
  const zoomed = !!camera.zoom && camera.zoom.level >= 1.9;

  const onTap = (e: React.PointerEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    const p = coverPoint(px, py, { w: r.width, h: r.height }, { w: v.videoWidth, h: v.videoHeight });
    setRing((o) => ({ x: px, y: py, n: (o?.n ?? 0) + 1 }));
    void camera.focus(p.x, p.y);
  };

  return (
    <>
      {/* Dokunarak netleme: yalnız fareyle/parmakla anlamlı (klavyede karşılığı sürekli odak) */}
      {camera.tapFocus && <div className="absolute inset-0 cursor-crosshair" onPointerUp={onTap} aria-hidden data-testid="focus-layer" />}
      {ring && (
        <span
          key={ring.n}
          className="focus-ring pointer-events-none absolute h-16 w-16 rounded-full border-2 border-gold-bright shadow-[0_0_0_1px_rgb(0_0_0/.45)]"
          style={{ left: ring.x, top: ring.y }}
          aria-hidden
        />
      )}
      {(camera.lenses.length > 1 || camera.zoom) && (
        <div className="absolute top-2 left-2 flex gap-2">
          {camera.lenses.length > 1 && (
            <button
              type="button"
              onClick={camera.switchLens}
              className={pill}
              aria-label={`Lensi değiştir: şu an ${current?.name ?? 'bilinmiyor'} (${camera.lenses.length} lensten ${idx + 1}.)`}
            >
              <SwitchCamera className="h-4 w-4" aria-hidden />
              {current?.name ?? 'Lens'}
            </button>
          )}
          {camera.zoom && (
            <button type="button" onClick={camera.zoom.toggle} aria-pressed={zoomed} aria-label="2× yakınlaştır" className={cn(pill, 'min-w-11 justify-center', zoomed && 'text-gold-bright ring-2 ring-gold-bright/80 ring-inset')}>
              2×
            </button>
          )}
        </div>
      )}
    </>
  );
}

/**
 * "Netlemiyor mu?": kısa öğütler ve telefonun kendi kamerasıyla çekme yolu (web kamerası netlemese de telefonun
 * kamera uygulaması netler). Barkodda çekilen fotoğraftaki barkod okunur; künyede fotoğraf sıraya eklenir.
 */
export function FocusHelp({
  purpose,
  camera,
  onFiles,
  className,
}: {
  purpose: 'barcode' | 'photo';
  camera: CameraApi | null;
  onFiles: (files: File[]) => void | Promise<void>;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const barcode = purpose === 'barcode';
  const tips: React.ReactNode[] = [
    barcode ? (
      <>
        Telefonu biraz uzaklaştır, <strong className="text-ink">20–25 cm</strong>. Kamera çok yakını netleyemez; barkod küçük görünse de okunur.
        {camera?.zoom && <> Çok küçük kalırsa <strong className="text-ink">2×</strong> düğmesine bas.</>}
      </>
    ) : (
      <>
        Sayfayı çerçeveye sığacak kadar uzak tut, <strong className="text-ink">25–30 cm</strong>. Kamera çok yakını netleyemez.
        {camera?.zoom && <> Yazı küçük kalırsa <strong className="text-ink">2×</strong> düğmesine bas.</>}
      </>
    ),
  ];
  if (camera && camera.lenses.length > 1) tips.push(<>Sol üstteki lens düğmesiyle öbür lense geç. Netleyen lensi bu telefon hatırlar.</>);
  if (camera?.tapFocus) tips.push(<>{barcode ? 'Barkoda' : 'Yazıya'} dokun: kamera oraya netler.</>);
  tips.push(
    barcode ? (
      <>Olmuyorsa barkodun fotoğrafını telefonun kendi kamerasıyla çek (ya da galeriden seç); barkod fotoğraftan okunur.</>
    ) : (
      <>
        Olmuyorsa telefonun kendi kamerasıyla çek. Çok kitap varsa hepsinin künyesini önce telefonun kamerasıyla sırayla çek, sonra
        “Galeriden” ile hepsini birden seç; sıra yanlış olursa oklarla düzeltirsin.
      </>
    ),
  );

  return (
    <details className={cn('group rounded-m border border-line bg-card/60 px-3', className)}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 t-ui-s text-ink-2 [&::-webkit-details-marker]:hidden">
        <span>Netlemiyor mu?</span>
        <span className="text-gold group-open:hidden">Göster</span>
        <span className="hidden text-gold group-open:inline">Gizle</span>
      </summary>
      <div className="grid gap-3 pb-3">
        <ul className="grid list-disc gap-1.5 pl-5 t-ui-s text-ink-2 marker:text-gold">
          {tips.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          // Künyede doğrudan kamera; barkodda seçim (kamera ya da galeri: kamera uygulamasıyla önceden çekilmiş olabilir)
          {...(barcode ? {} : { capture: 'environment' as const })}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={async (e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = '';
            if (!files.length) return;
            setBusy(true);
            try {
              await onFiles(files);
            } finally {
              setBusy(false);
            }
          }}
        />
        <Button variant="secondary" className="justify-self-start" loading={busy} onClick={() => inputRef.current?.click()} icon={<Camera className="h-4 w-4" aria-hidden />}>
          {barcode ? 'Barkodun fotoğrafından oku' : 'Telefonun kamerasıyla çek'}
        </Button>
      </div>
    </details>
  );
}
