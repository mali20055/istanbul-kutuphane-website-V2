'use client';
// Kitabın arkasındaki ISBN barkodunu okutma penceresi. Kitap formundaki "ISBN ile doldur" (K-29) ve fotoğrafla
// sayımdaki "Barkodla doğrula" (K-55) ortak kullanır. Kamera denetimleri ve "Netlemiyor mu?" yolu CameraView'da.
import { useState, type ReactNode } from 'react';
import { checkIsbn } from '@/lib/isbn';
import { feedback } from '@/lib/sayim/scanner';
import { useScanner } from './useScanner';
import { CameraView } from './CameraView';
import { ResponsiveDialog } from '@/components/ui/Dialog';

export function IsbnScanDialog({
  open,
  onClose,
  onIsbn,
  title = 'Barkodu okut',
  description = 'Kitabın arka kapağındaki barkodu çerçeveye yatay tut.',
}: {
  open: boolean;
  onClose: () => void;
  /** Geçerli ISBN-13 (rakamlar). */
  onIsbn: (isbn: string) => void;
  title?: string;
  description?: ReactNode;
}) {
  const [note, setNote] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ kind: 'ok' | 'attention' | 'same'; n: number } | null>(null);
  const scanner = useScanner({
    active: open,
    paused: false,
    onCode: (code) => {
      const c = checkIsbn(code.value);
      if (c.ok) {
        feedback('ok', true);
        setFlash({ kind: 'ok', n: Date.now() });
        setNote(null);
        onIsbn(c.isbn);
      } else {
        feedback('attention', true);
        setFlash({ kind: 'attention', n: Date.now() });
        setNote(c.reason === 'isbn-degil' ? 'Bu barkod ISBN değil (fiyat ya da dergi barkodu olabilir). Kitabın arkasındaki 978 ile başlayan barkodu göster.' : 'Barkod okunamadı, biraz yaklaştır.');
      }
    },
  });
  const errorText =
    scanner.state.phase === 'error'
      ? {
          denied: 'Kamera izni verilmedi. Tarayıcı ayarlarından izin ver ya da ISBN’i elle yaz.',
          missing: 'Bu cihazda kamera bulunamadı. ISBN’i elle yazabilirsin.',
          insecure: 'Kamera yalnız güvenli bağlantıda (https) açılır.',
          other: 'Kamera açılamadı. ISBN’i elle yazabilirsin.',
          detector: 'Barkod okuyucu yüklenemedi. Bağlantını kontrol et ya da ISBN’i elle yaz.',
        }[scanner.state.kind]
      : null;
  return (
    <ResponsiveDialog open={open} onOpenChange={(o) => !o && onClose()} title={title} description={description} width="max-w-lg">
      <CameraView videoRef={scanner.videoRef} phase={scanner.state.phase} errorText={errorText} flash={flash} camera={scanner.camera} onPhoto={scanner.scanFile} />
      <p className="mt-3 min-h-6 t-ui-s text-ink-2" aria-live="polite">
        {note}
      </p>
    </ResponsiveDialog>
  );
}
