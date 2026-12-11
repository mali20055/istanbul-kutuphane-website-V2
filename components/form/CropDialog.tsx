'use client';
// Kırpma ekranı (ADD_BOOK.md §3): oran seçenekleri, 90° döndürme, ±15° ince ayar, yakınlaştırma.
// Her yeni görselde `key` ile sıfırlanır.
import * as RD from '@radix-ui/react-dialog';
import { useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const ASPECTS = [
  { key: 'kitap', label: 'Kitap (2:3)', value: 2 / 3 },
  { key: 'kare', label: 'Kare', value: 1 },
  { key: 'serbest', label: 'Serbest', value: null },
] as const;

export function CropDialog({
  src,
  open,
  onCancel,
  onDone,
  busy,
}: {
  src: string | null;
  open: boolean;
  onCancel: () => void;
  onDone: (area: Area | null, rotation: number) => void;
  busy?: boolean;
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rot90, setRot90] = useState(0);
  const [fine, setFine] = useState(0);
  const [aspect, setAspect] = useState<(typeof ASPECTS)[number]['key']>('kitap');
  const [area, setArea] = useState<Area | null>(null);
  const [natural, setNatural] = useState<number | null>(null);

  const rotation = rot90 + fine;
  const a = ASPECTS.find((x) => x.key === aspect)!;
  // "Serbest": görselin kendi oranı (react-easy-crop serbest çerçeve desteklemez; yakınlaştırma ile alan seçilir)
  const ratio = a.value ?? (natural ? (rot90 % 180 === 0 ? natural : 1 / natural) : 2 / 3);

  return (
    <RD.Root open={open} onOpenChange={(o) => !o && onCancel()}>
      <RD.Portal>
        <RD.Overlay className="fixed inset-0 z-[60] bg-black/90" />
        <RD.Content className="fixed inset-0 z-[60] flex flex-col bg-sunken outline-none md:inset-6 md:rounded-l md:border md:border-line-strong">
          <div className="safe-top flex items-center gap-3 px-4 py-3">
            <RD.Title className="t-title flex-1 text-ink">Kapağı kırp</RD.Title>
            <RD.Description className="sr-only">Kapağı çerçevele, döndür, sonra Kırp ve kullan.</RD.Description>
            <button type="button" onClick={() => onDone(null, 0)} disabled={busy} className="min-h-11 rounded-m px-3 font-sans text-[15px] text-ink-2 hover:bg-card">
              Atla
            </button>
          </div>
          <div className="relative min-h-0 flex-1">
            {src ? (
              <Cropper
                image={src}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={ratio}
                minZoom={0.6}
                maxZoom={5}
                restrictPosition={false}
                zoomSpeed={0.15}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, px) => setArea(px)}
                onMediaLoaded={(m) => setNatural(m.naturalWidth / m.naturalHeight)}
                style={{ cropAreaStyle: { border: '2px solid var(--gold)', color: 'rgb(8 5 2 / .72)' } }}
              />
            ) : null}
          </div>
          <div className="safe-bottom space-y-3 border-t border-line bg-raised px-4 pb-4 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              {ASPECTS.map((x) => (
                <button
                  key={x.key}
                  type="button"
                  aria-pressed={aspect === x.key}
                  onClick={() => setAspect(x.key)}
                  className={cn('min-h-10 rounded-s border px-3 text-sm', aspect === x.key ? 'border-gold bg-gold/15 text-ink' : 'border-line-strong text-ink-2')}
                >
                  {x.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setRot90((r) => (r + 90) % 360)}
                className="ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-s border border-line-strong px-3 text-sm text-ink-2"
              >
                <RotateCw className="h-4 w-4" aria-hidden /> 90°
              </button>
            </div>
            <label className="flex items-center gap-3 t-ui-s text-ink-2">
              <span className="w-16 shrink-0">Eğim</span>
              <input type="range" min={-15} max={15} step={0.5} value={fine} onChange={(e) => setFine(Number(e.target.value))} className="h-11 flex-1 accent-[var(--gold)]" />
              <span className="w-10 text-right tabular">{fine > 0 ? '+' : ''}{fine}°</span>
            </label>
            <label className="flex items-center gap-3 t-ui-s text-ink-2">
              <span className="w-16 shrink-0">Yakınlık</span>
              <input type="range" min={0.6} max={5} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="h-11 flex-1 accent-[var(--gold)]" />
              <span className="w-10" />
            </label>
            <div className="flex gap-3">
              <Button variant="ghost" onClick={onCancel} className="flex-1 md:flex-none">
                Vazgeç
              </Button>
              <Button size="l" loading={busy} onClick={() => onDone(area, rotation)} className="flex-[2] md:ml-auto md:flex-none">
                Kırp ve kullan
              </Button>
            </div>
          </div>
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}
