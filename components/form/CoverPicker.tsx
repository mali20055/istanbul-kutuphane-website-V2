'use client';
/* eslint-disable @next/next/no-img-element -- yerel önizleme (object URL) */
// Kapak alanı (ADD_BOOK.md §2): PC'de sürükle-bırak (tüm sayfa) + dosya seç + Ctrl+V; telefonda kamera + galeri.
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Camera, ImageIcon, RefreshCw, Trash2, Upload } from 'lucide-react';
import { decode, encode, ImageError, normalize, renderCrop } from '@/lib/images/pipeline';
import type { CoverState } from '@/lib/images/useCover';
import type { Encoded } from '@/lib/images/pipeline';
import type { Book } from '@/lib/books/schema';
import { Cover } from '@/components/book/Cover';
import { Kosebent } from '@/components/ornament/Kosebent';
import { CropDialog } from './CropDialog';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { Semse } from '@/components/ornament/Semse';
import { cn } from '@/lib/utils';

function imageFrom(dt: DataTransfer | null): File | null {
  if (!dt) return null;
  for (const f of Array.from(dt.files)) if (f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name)) return f;
  for (const it of Array.from(dt.items ?? [])) if (it.kind === 'file' && it.type.startsWith('image/')) return it.getAsFile();
  return null;
}

async function fetchDropped(dt: DataTransfer): Promise<Blob | null> {
  const url = dt.getData('text/uri-list') || dt.getData('text/plain');
  if (!/^https?:\/\//.test(url)) return null;
  try {
    const r = await fetch(url, { mode: 'cors' });
    const b = await r.blob();
    return b.type.startsWith('image/') ? b : null;
  } catch {
    throw new ImageError('Bu görseli doğrudan alamadım. Bilgisayarına kaydedip sürükle.');
  }
}

export function CoverPicker({
  cover,
  existing,
  onPicked,
  onClear,
  onRetry,
  incoming,
}: {
  /** ISBN sorgusundan gelen kapak: kırpma penceresinde açılır (K-29). */
  incoming?: { blob: Blob; n: number } | null;
  cover: CoverState;
  existing?: Book | null;
  onPicked: (enc: Encoded) => void;
  onClear: () => void;
  onRetry: () => void;
}) {
  const touch = useMediaQuery('(pointer: coarse)', false);
  const camRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [src, setSrc] = useState<{ url: string; bmp: ImageBitmap } | null>(null);
  // Form kırpma penceresi açıkken kapanırsa (geri tuşu) açılan görüntü bırakılır
  const srcRef = useRef(src);
  useEffect(() => {
    srcRef.current = src;
  }, [src]);
  useEffect(
    () => () => {
      const s = srcRef.current;
      if (s) {
        URL.revokeObjectURL(s.url);
        s.bmp.close();
      }
    },
    [],
  );
  const [busy, setBusy] = useState(false);
  const depth = useRef(0);

  const accept = useCallback(async (blob: Blob | null) => {
    if (!blob) return;
    setBusy(true);
    try {
      const norm = await normalize(blob as File);
      const bmp = await decode(norm);
      // Önceki (kırpılmamış) görüntü varsa bırakılır
      setSrc((old) => {
        if (old) {
          URL.revokeObjectURL(old.url);
          old.bmp.close();
        }
        return { url: URL.createObjectURL(norm), bmp };
      });
    } catch (e) {
      toast.error(e instanceof ImageError ? e.message : 'Görsel açılamadı. Başka bir dosya dene.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (!incoming) return;
    const t = setTimeout(() => void accept(incoming.blob), 0);
    return () => clearTimeout(t);
  }, [incoming, accept]);

  // Tüm sayfa bırakma hedefi + yapıştırma
  useEffect(() => {
    const hasFile = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).some((t) => t === 'Files' || t === 'text/uri-list');
    const enter = (e: DragEvent) => {
      if (!hasFile(e)) return;
      e.preventDefault();
      depth.current++;
      setDragging(true);
    };
    const over = (e: DragEvent) => {
      if (hasFile(e)) e.preventDefault();
    };
    const leave = () => {
      depth.current = Math.max(0, depth.current - 1);
      if (!depth.current) setDragging(false);
    };
    const drop = async (e: DragEvent) => {
      if (!hasFile(e)) return;
      e.preventDefault();
      depth.current = 0;
      setDragging(false);
      const dt = e.dataTransfer!;
      if (dt.files.length > 1) toast.info('Birden fazla dosya bıraktın; ilki kapak olarak kullanılıyor.');
      try {
        await accept(imageFrom(dt) ?? (await fetchDropped(dt)));
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Görsel alınamadı.');
      }
    };
    const paste = (e: ClipboardEvent) => {
      const f = imageFrom(e.clipboardData);
      if (f) {
        e.preventDefault();
        void accept(f);
      }
    };
    window.addEventListener('dragenter', enter);
    window.addEventListener('dragover', over);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', drop);
    window.addEventListener('paste', paste);
    return () => {
      window.removeEventListener('dragenter', enter);
      window.removeEventListener('dragover', over);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('drop', drop);
      window.removeEventListener('paste', paste);
    };
  }, [accept]);

  async function cropDone(area: Parameters<typeof renderCrop>[1], rotation: number) {
    if (!src) return;
    setBusy(true);
    try {
      const enc = await encode(renderCrop(src.bmp, area, rotation));
      onPicked(enc);
      URL.revokeObjectURL(src.url);
      src.bmp.close();
      setSrc(null);
    } catch (e) {
      toast.error(e instanceof ImageError ? e.message : 'Görsel işlenemedi.');
    } finally {
      setBusy(false);
    }
  }

  const fileInputs = (
    <>
      <input ref={camRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} onChange={(e) => (void accept(e.target.files?.[0] ?? null), (e.target.value = ''))} />
      <input ref={fileRef} type="file" accept="image/*,.heic,.heif" className="sr-only" tabIndex={-1} onChange={(e) => (void accept(e.target.files?.[0] ?? null), (e.target.value = ''))} />
    </>
  );

  const showExisting = cover.kind === 'none' && existing && existing.coverStatus !== 'missing' && existing.imageUrl;

  return (
    <div id="kapak">
      {fileInputs}
      <div className="relative mx-auto w-[62%] max-w-[300px] md:w-full md:max-w-none">
        {cover.kind === 'ready' ? (
          <div className="relative aspect-[2/3] overflow-hidden rounded-s shadow-lift">
            <img src={cover.preview} alt="Kapak önizlemesi" className="h-full w-full object-cover" />
            {cover.status === 'uploading' ? (
              <div className="absolute inset-x-0 bottom-0 bg-black/60 px-3 py-2" role="status" aria-live="polite">
                <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full bg-gold transition-[width]" style={{ width: `${Math.round(cover.progress * 100)}%` }} />
                </div>
                <p className="mt-1 t-ui-s text-white">Kapak yükleniyor… %{Math.round(cover.progress * 100)}</p>
              </div>
            ) : cover.status === 'failed' ? (
              <div className="absolute inset-x-0 bottom-0 bg-black/75 px-3 py-2 text-white" role="alert">
                <p className="t-ui-s">Kapak yüklenemedi.</p>
                <button type="button" onClick={onRetry} className="mt-1 inline-flex min-h-9 items-center gap-1.5 font-sans text-sm font-bold text-gold-bright">
                  <RefreshCw className="h-4 w-4" aria-hidden /> Tekrar dene
                </button>
              </div>
            ) : null}
          </div>
        ) : showExisting ? (
          <Cover book={{ ...existing!, thumbUrl: existing!.imageUrl }} priority className="shadow-lift" />
        ) : (
          <button
            type="button"
            onClick={() => (touch ? camRef : fileRef).current?.click()}
            data-over={dragging || undefined}
            className="cover-slot group grid aspect-[2/3] w-full place-items-center p-6 text-center"
          >
            {/* Boş cilt: deri zemin, varak çift çerçeve, köşebentler; sürüklerken kandil yanar */}
            <span aria-hidden className="cover-slot-frame" />
            <Kosebent position="tl" className="absolute left-2.5 top-2.5" />
            <Kosebent position="tr" className="absolute right-2.5 top-2.5" />
            <Kosebent position="bl" className="absolute bottom-2.5 left-2.5" />
            <Kosebent position="br" className="absolute bottom-2.5 right-2.5" />
            <span className="relative">
              {busy ? (
                <Semse className="mx-auto h-10 w-10 animate-spin text-gold" />
              ) : (
                <span className="cover-slot-seal mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold/45">
                  {touch ? <Camera className="h-7 w-7 text-gold" aria-hidden /> : <Upload className="h-7 w-7 text-gold" aria-hidden />}
                </span>
              )}
              <span className="mt-4 block font-display text-[22px] font-semibold leading-tight text-ink">{touch ? 'Kapağı fotoğrafla' : 'Kapağı buraya bırak'}</span>
              <span className="mx-auto mt-2 block max-w-[22ch] t-ui-s text-muted">{touch ? 'Kamera doğrudan açılır; sonra kırpıp düzeltirsin.' : 'Sürükle, dosya seç ya da Ctrl+V ile yapıştır.'}</span>
            </span>
          </button>
        )}
      </div>

      <div className={cn('mx-auto mt-3 flex max-w-[300px] flex-wrap justify-center gap-2 md:max-w-none', touch && 'grid grid-cols-2')}>
        <button type="button" onClick={() => camRef.current?.click()} className={cn('inline-flex min-h-11 items-center justify-center gap-2 rounded-m px-3 font-sans text-[15px] font-bold', touch ? 'bg-gold text-on-gold' : 'border border-line-strong text-ink-2 hover:text-ink')}>
          <Camera className="h-5 w-5" aria-hidden /> Kamerayla çek
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-m border border-line-strong px-3 font-sans text-[15px] font-medium text-ink-2 hover:text-ink">
          <ImageIcon className="h-5 w-5" aria-hidden /> {touch ? 'Galeriden seç' : 'Dosya seç'}
        </button>
        {cover.kind === 'ready' ? (
          <button type="button" onClick={onClear} className="inline-flex min-h-11 items-center gap-2 rounded-m px-3 font-sans text-[15px] text-ink-2 hover:text-coral">
            <Trash2 className="h-5 w-5" aria-hidden /> Kaldır
          </button>
        ) : null}
      </div>

      {dragging ? (
        <div className="anim-fade pointer-events-none fixed inset-0 z-[55] grid place-items-center bg-[var(--scrim)] backdrop-blur-[2px]" aria-hidden>
          <div className="relative rounded-l border border-gold/70 bg-raised/95 px-12 py-9 text-center shadow-lift">
            <Kosebent position="tl" className="absolute left-1.5 top-1.5" />
            <Kosebent position="tr" className="absolute right-1.5 top-1.5" />
            <Kosebent position="bl" className="absolute bottom-1.5 left-1.5" />
            <Kosebent position="br" className="absolute bottom-1.5 right-1.5" />
            <Semse className="mx-auto h-11 w-11 text-gold" />
            <p className="mt-3 t-display-m text-ink">Bırak, kapak olsun</p>
          </div>
        </div>
      ) : null}

      <CropDialog key={src?.url ?? 'yok'} src={src?.url ?? null} open={!!src} busy={busy} onCancel={() => (src && (URL.revokeObjectURL(src.url), src.bmp.close()), setSrc(null))} onDone={cropDone} />
    </div>
  );
}
