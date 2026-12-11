'use client';
/* eslint-disable @next/next/no-img-element -- görsel optimizasyonu bilinçli olarak yok (K-12) */
// Tam ekran kapak: dokununca açılır, iki parmakla / çift tıkla yakınlaştırılır.
import * as RD from '@radix-ui/react-dialog';
import { useState } from 'react';
import { X } from 'lucide-react';

export function CoverViewer({ src, alt, open, onOpenChange }: { src: string; alt: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [zoom, setZoom] = useState(false);
  return (
    <RD.Root open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setZoom(false); }}>
      <RD.Portal>
        <RD.Overlay className="anim-fade fixed inset-0 z-50 bg-black/92" />
        <RD.Content className="anim-fade fixed inset-0 z-50 overflow-auto outline-none [touch-action:pinch-zoom_pan-x_pan-y]" onClick={() => onOpenChange(false)}>
          <RD.Title className="sr-only">{alt}</RD.Title>
          <RD.Description className="sr-only">Kapağın büyük hali. Kapatmak için dokun ya da Esc.</RD.Description>
          <div className={zoom ? 'min-h-full min-w-full p-4' : 'grid h-full place-items-center p-4'}>
            <img
              src={src}
              alt={alt}
              onClick={(e) => {
                e.stopPropagation();
                setZoom((z) => !z);
              }}
              className={zoom ? 'max-w-none cursor-zoom-out' : 'max-h-full max-w-full cursor-zoom-in object-contain shadow-lift'}
              style={zoom ? { width: 'min(1600px, 220vw)' } : undefined}
            />
          </div>
          <RD.Close aria-label="Kapat" className="fixed right-3 top-[calc(12px+env(safe-area-inset-top))] grid h-11 w-11 place-items-center rounded-full bg-black/60 text-white">
            <X className="h-6 w-6" aria-hidden />
          </RD.Close>
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}
