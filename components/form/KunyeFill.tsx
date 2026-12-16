'use client';
// "Künyeden doldur" (Ö4): künye sayfasının fotoğrafından ad, yazar, yayınevi, yıl, sayfa ve ISBN okunur.
// Yalnız BOŞ alanlar doldurulur (yazdığın hiçbir şey ezilmez); okunamayan alan boş kalır, tahmin yok.
// Sayfa sayısı ancak künyede yazıyorsa ("320 s.") gelir.
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { FileText, X } from 'lucide-react';
import { formatIsbn } from '@/lib/isbn';
import { fullTitle, hasUsefulRead, type KunyeRead } from '@/lib/kunye/read';
import { preparePhoto, readPhotos, ReadError } from '@/lib/kunye/client';
import { Button, IconButton } from '@/components/ui/Button';

export function KunyeFill({ onRead, read, onIsbn, mode }: {
  /** Okunanı forma yazar; doldurulan alanların adlarını döner. */
  onRead: (r: KunyeRead) => string[];
  /** Gösterilecek son okuma (fotoğrafla sayımdan gelinmişse oradaki okuma). */
  read: KunyeRead | null;
  onIsbn: (isbn: string) => void;
  mode: 'new' | 'edit';
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState<KunyeRead | null>(null);
  const [hidden, setHidden] = useState(false);
  const ac = useRef<AbortController | null>(null);
  const shown = hidden ? null : (last ?? read);

  const run = async (files: FileList | null) => {
    const list = [...(files ?? [])].slice(0, 3);
    if (!list.length) return;
    setBusy(true);
    setHidden(false);
    ac.current = new AbortController();
    try {
      const prepared = await Promise.all(list.map((f) => preparePhoto(f)));
      const r = await readPhotos(prepared.map((p) => p.send), { amac: 'form', signal: ac.current.signal });
      setLast(r);
      if (!hasUsefulRead(r)) {
        toast.error(r.isKunye ? 'Künye okunamadı. Sayfayı daha yakından, gölgesiz ve net çek.' : 'Bu fotoğrafta künye sayfası görünmüyor. Kitabı iç kapağın arkasından aç.');
        return;
      }
      const filled = onRead(r);
      if (filled.length) toast.success(`${filled.length} alan künyeden dolduruldu. Kaydetmeden önce göz at.`);
      else toast('Künye okundu ama doldurulacak boş alan kalmadı; okunanlar aşağıda.');
    } catch (e) {
      if (ac.current?.signal.aborted) return;
      toast.error(e instanceof ReadError ? e.message : 'Fotoğraf hazırlanamadı. Başka bir fotoğraf dene.');
    } finally {
      setBusy(false);
      ac.current = null;
    }
  };

  const extra = shown
    ? [
        shown.translators.length ? `Çeviren: ${shown.translators.join(', ')}` : null,
        shown.edition,
        shown.place,
        shown.firstYear ? `İlk basım ${shown.firstYear}` : null,
        shown.series,
        shown.volume ? `${shown.volume}. cilt` : null,
      ].filter(Boolean)
    : [];

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={fileRef}
        type="file"
        accept="image/*,.heic,.heif"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          void run(e.target.files);
          e.target.value = '';
        }}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="secondary" loading={busy} onClick={() => fileRef.current?.click()} icon={<FileText className="h-4 w-4" aria-hidden />}>
          {busy ? 'Künye okunuyor…' : 'Künyeden doldur'}
        </Button>
        {busy && (
          <Button type="button" variant="ghost" onClick={() => ac.current?.abort()}>
            Vazgeç
          </Button>
        )}
      </div>
      <p className="t-ui-s text-muted">
        Künye sayfasının (iç kapağın arkası) fotoğrafını çek ya da seç; en çok 3 kare. {mode === 'edit' ? 'Yalnız boş alanlar doldurulur.' : 'Yazdığın alanlara dokunulmaz.'} Okunamayan alan boş kalır.
      </p>
      {shown && hasUsefulRead(shown) && (
        <div className="relative rounded-m border border-line bg-raised px-3 py-2.5 pr-12" role="status">
          <p className="t-ui-s tracking-[.12em] text-gold uppercase">Künyede okunan</p>
          <p className="mt-1 font-serif text-[15px] text-ink">{fullTitle(shown) || 'Ad okunamadı'}</p>
          <p className="t-ui-s text-ink-2">{[shown.authors.join(', '), shown.publisher, shown.year, shown.pages ? `${shown.pages} sayfa` : null].filter(Boolean).join(' · ')}</p>
          {extra.length > 0 && <p className="t-ui-s text-muted">{extra.join(' · ')}</p>}
          {shown.isbns.length > 1 && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 t-ui-s text-ink-2">
              <span>Künyede {shown.isbns.length} ISBN var (takım ve cilt olabilir):</span>
              {shown.isbns.map((i) => (
                <Button key={i} type="button" size="s" variant="ghost" className="h-9 tabular-nums" onClick={() => onIsbn(i)}>
                  {formatIsbn(i)} yaz
                </Button>
              ))}
            </div>
          )}
          {shown.badIsbns.length > 0 && <p className="t-ui-s text-coral tabular-nums">Son hanesi tutmayan ISBN okundu, yazılmadı: {shown.badIsbns.join(', ')}</p>}
          <IconButton type="button" label="Gizle" size="s" className="absolute top-1.5 right-1.5" onClick={() => setHidden(true)}>
            <X className="h-4 w-4" aria-hidden />
          </IconButton>
        </div>
      )}
    </div>
  );
}
