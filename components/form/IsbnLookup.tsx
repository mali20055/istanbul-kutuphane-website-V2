'use client';
/* eslint-disable @next/next/no-img-element -- dış kaynak kapak küçük görselleri */
// ISBN ile doldurma (K-29): ISBN'i yaz ya da barkodu okut → dört kaynakta aranır → bulunan baskılar listelenir →
// kullanıcı "bu kitap" dediği baskıyı forma yazdırır. Hiçbir şey kendiliğinden kaydedilmez.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, CircleAlert, Loader2, ScanBarcode, Search, X } from 'lucide-react';
import { checkIsbn, formatIsbn, ISBN_REASON } from '@/lib/isbn';
import { findByIsbn } from '@/lib/sayim/mutations';
import { lookupIsbnAll, type LookupState } from '@/lib/isbn-lookup/client';
import { SOURCE_LABEL, SOURCE_ORDER, type IsbnCandidate } from '@/lib/isbn-lookup/sources';
import { feedback } from '@/lib/sayim/scanner';
import { useScanner } from '@/components/sayim/useScanner';
import { CameraView } from '@/components/sayim/CameraView';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { inputClass } from '@/components/ui/Field';
import { useDisplay } from '@/components/book/Text';
import { formatNumber } from '@/lib/format/number';
import { cn } from '@/lib/utils';

export type ApplyOptions = { withCover: boolean };

export function IsbnLookup({
  value,
  onChange,
  onApply,
  selfId,
  autoStart,
  hasCover,
}: {
  value: string;
  onChange: (v: string) => void;
  onApply: (c: IsbnCandidate, isbn: string, o: ApplyOptions) => void;
  selfId: string | null;
  /** Sayfa açılırken ISBN hazırsa (raf sayımından gelindi) sorguyu hemen başlat. */
  autoStart?: boolean;
  /** Formda zaten kapak var: "kapağı da al" varsayılan kapalı. */
  hasCover: boolean;
}) {
  const d = useDisplay();
  const [scanOpen, setScanOpen] = useState(false);
  const [lookup, setLookup] = useState<LookupState | null>(null);
  const [open, setOpen] = useState(false);
  // Düzenlemede kayıtlı ISBN açılışta kendiliğinden aranmaz; yalnız değiştirilirse ya da istenirse.
  const lastAuto = useRef(autoStart ? '' : ((c) => (c.ok ? c.isbn : ''))(checkIsbn(value)));
  const check = checkIsbn(value);
  const typedDigits = value.replace(/[^0-9Xx]/g, '').length;
  const owned = check.ok ? findByIsbn(check.isbn).filter((b) => b.id !== selfId) : [];

  const run = useCallback((raw: string) => {
    const c = checkIsbn(raw);
    if (!c.ok) return;
    lastAuto.current = c.isbn;
    setOpen(true);
    setLookup(null);
    void lookupIsbnAll(c.isbn, (s) => setLookup((cur) => (cur && cur.isbn !== s.isbn ? cur : s)));
  }, []);

  // Barkod okuyucu tabancalar rakamları yazıp Enter'a basar; elle yazımda 13. hane girilince aranır.
  useEffect(() => {
    if (!check.ok || lastAuto.current === check.isbn) return;
    if (autoStart || cleanLen(value) === 13) {
      const t = setTimeout(() => run(value), autoStart ? 0 : 350);
      return () => clearTimeout(t);
    }
  }, [check.ok, check.ok && check.isbn, value, autoStart, run]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div className="flex gap-2">
        <input
          id="f-isbn"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (check.ok) run(value);
            }
          }}
          inputMode="numeric"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="978…"
          aria-invalid={!check.ok && typedDigits >= 10 ? true : undefined}
          aria-describedby="f-isbn-durum"
          className={cn(inputClass, 'min-w-0 flex-1 tabular-nums tracking-wide')}
        />
        <Button type="button" variant="secondary" onClick={() => setScanOpen(true)} icon={<ScanBarcode className="h-5 w-5" aria-hidden />} className="shrink-0" aria-label="Barkodu kamerayla okut">
          <span className="max-sm:sr-only">Okut</span>
        </Button>
        <Button type="button" onClick={() => run(value)} disabled={!check.ok} icon={<Search className="h-5 w-5" aria-hidden />} className="shrink-0" aria-label="Bilgileri internetten getir">
          <span className="max-sm:sr-only">Bilgileri getir</span>
        </Button>
      </div>
      <div id="f-isbn-durum" className="mt-1.5 space-y-1" aria-live="polite">
        {!check.ok && typedDigits >= 10 && check.reason !== 'bos' ? <p className="t-ui-s text-coral">{ISBN_REASON[check.reason]}</p> : null}
        {owned.length ? (
          <p className="flex items-start gap-1.5 t-ui-s text-ink">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber" aria-hidden />
            <span>
              Bu ISBN kitaplığında kayıtlı:{' '}
              {owned.slice(0, 2).map((b, i) => (
                <span key={b.id}>
                  {i ? ', ' : ''}
                  <a href={`/kitap/${b.id}`} target="_blank" rel="noopener" className="font-bold text-gold underline-offset-2 hover:underline">
                    {d.title(b.title)}
                  </a>
                </span>
              ))}
              . Başka nüsha ya da baskıysa yine de ekleyebilirsin.
            </span>
          </p>
        ) : null}
        {lookup && !open && check.ok && lookup.isbn === check.isbn && lookup.candidates.length ? (
          <button type="button" onClick={() => setOpen(true)} className="min-h-9 t-ui-s font-bold text-gold">
            Bulunan {lookup.candidates.length} baskıyı yeniden göster
          </button>
        ) : null}
      </div>

      <ScanDialog
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onIsbn={(isbn) => {
          setScanOpen(false);
          onChange(isbn);
          run(isbn);
        }}
      />
      <CandidatesDialog
        open={open}
        state={lookup}
        hasCover={hasCover}
        onClose={() => setOpen(false)}
        onPick={(c, o) => {
          setOpen(false);
          if (lookup) onApply(c, lookup.isbn, o);
        }}
      />
    </div>
  );
}

const cleanLen = (v: string) => v.replace(/[^0-9]/g, '').length;

function ScanDialog({ open, onClose, onIsbn }: { open: boolean; onClose: () => void; onIsbn: (isbn: string) => void }) {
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
    <ResponsiveDialog open={open} onOpenChange={(o) => !o && onClose()} title="Barkodu okut" description="Kitabın arka kapağındaki barkodu çerçeveye yatay tut." width="max-w-lg">
      <CameraView videoRef={scanner.videoRef} phase={scanner.state.phase} errorText={errorText} flash={flash} camera={scanner.camera} onPhoto={scanner.scanFile} />
      <p className="mt-3 min-h-6 t-ui-s text-ink-2" aria-live="polite">
        {note}
      </p>
    </ResponsiveDialog>
  );
}

function CandidatesDialog({
  open,
  state,
  hasCover,
  onClose,
  onPick,
}: {
  open: boolean;
  state: LookupState | null;
  hasCover: boolean;
  onClose: () => void;
  onPick: (c: IsbnCandidate, o: ApplyOptions) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [withCover, setWithCover] = useState(!hasCover);
  const list = state?.candidates ?? [];
  const done = !!state?.done;
  const allFailed = done && SOURCE_ORDER.every((s) => state!.status[s] === 'failed');
  // Tek baskı bulunduysa seçili gelir; birden çoksa kullanıcı seçer.
  const current = list.find((c) => c.ref === picked) ?? (done && list.length === 1 ? list[0] : null);
  const [seen, setSeen] = useState<string | null>(null);
  const key = `${open}:${state?.isbn ?? ''}`;
  if (key !== seen) {
    setSeen(key);
    setPicked(null);
    setWithCover(!hasCover);
  }

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title={list.length > 1 ? 'Hangi baskı?' : 'Bu kitap mı?'}
      description={
        state ? (
          <>
            ISBN <span className="tabular-nums text-ink">{formatIsbn(state.isbn)}</span>
            {list.length > 1 ? ` için ${formatNumber(list.length)} kayıt bulundu. Aynı ISBN farklı baskılarda kullanılmış olabilir; elindekine uyanı seç.` : '. Bilgiler forma yazılır, kaydetmeden önce düzeltebilirsin.'}
          </>
        ) : (
          'Aranıyor…'
        )
      }
      width="max-w-2xl"
      tall
      footer={
        <>
          {current?.coverUrl ? (
            <label className="mr-auto flex min-h-11 cursor-pointer items-center gap-2 t-ui text-ink-2">
              <input type="checkbox" checked={withCover} onChange={(e) => setWithCover(e.target.checked)} className="h-5 w-5 accent-[var(--gold)]" />
              Kapağı da al
            </label>
          ) : null}
          <Button type="button" variant="ghost" onClick={onClose}>
            {list.length ? 'Hiçbiri değil' : 'Kapat'}
          </Button>
{list.length || !done ? (
          <Button type="button" disabled={!current} onClick={() => current && onPick(current, { withCover: withCover && !!current.coverUrl })} icon={<Check className="h-5 w-5" aria-hidden />}>
            Bu kitap, forma yaz
          </Button>
          ) : null}
        </>
      }
    >
      <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 t-ui-s text-muted" aria-label="Kaynaklar">
        {SOURCE_ORDER.map((s) => {
          const st = state?.status[s] ?? 'loading';
          return (
            <li key={s} className="inline-flex items-center gap-1.5">
              {st === 'loading' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              ) : st === 'found' ? (
                <Check className="h-3.5 w-3.5 text-turquoise" aria-hidden />
              ) : st === 'failed' ? (
                <CircleAlert className="h-3.5 w-3.5 text-coral" aria-hidden />
              ) : (
                <X className="h-3.5 w-3.5" aria-hidden />
              )}
              <span className={cn(st === 'found' && 'text-ink-2')}>
                {SOURCE_LABEL[s]}
                <span className="sr-only">: {{ loading: 'aranıyor', found: 'buldu', empty: 'bulamadı', failed: 'ulaşılamadı' }[st]}</span>
              </span>
            </li>
          );
        })}
      </ul>

      {list.length ? (
        <div role="radiogroup" aria-label="Bulunan baskılar" className="space-y-2.5">
          {list.map((c) => (
            <CandidateCard key={c.ref} c={c} selected={current?.ref === c.ref} onSelect={() => setPicked(c.ref)} />
          ))}
        </div>
      ) : done ? (
        <div className="rounded-m border border-dashed border-line px-4 py-8 text-center">
          <p className="t-ui text-ink">{allFailed ? 'Kaynaklara ulaşılamadı.' : 'Bu ISBN hiçbir kaynakta bulunamadı.'}</p>
          <p className="mt-1 t-ui-s text-muted">{allFailed ? 'Bağlantını kontrol edip yeniden dene; bilgileri elle de girebilirsin.' : 'Türkçe ve eski kitaplarda bu sık olur. Bilgileri elle girebilirsin; ISBN kayda yine eklenir.'}</p>
        </div>
      ) : (
        <div className="space-y-2.5" aria-hidden>
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-3 rounded-m border border-line p-3">
              <div className="aspect-[2/3] w-16 shrink-0 animate-pulse rounded-xs bg-card" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-4 w-3/4 animate-pulse rounded-xs bg-card" />
                <div className="h-3 w-1/2 animate-pulse rounded-xs bg-card" />
              </div>
            </div>
          ))}
        </div>
      )}
    </ResponsiveDialog>
  );
}

function CandidateCard({ c, selected, onSelect }: { c: IsbnCandidate; selected: boolean; onSelect: () => void }) {
  const [imgOk, setImgOk] = useState(true);
  const facts = [c.publisher, c.year, c.pages ? `${formatNumber(c.pages)} sayfa` : '', c.size].filter(Boolean);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        'flex w-full gap-3 rounded-m border p-3 text-left transition-colors',
        selected ? 'border-gold bg-gold/10 shadow-[inset_0_0_0_1px_var(--gold)]' : 'border-line hover:border-line-strong hover:bg-card/60',
      )}
    >
      <div className="relative aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-xs border border-line bg-card">
        {c.thumbUrl && imgOk ? <img src={c.thumbUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImgOk(false)} className="h-full w-full object-cover" /> : null}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-serif text-[17px] leading-snug text-ink">
          {c.title}
          {c.subtitle ? <span className="text-ink-2">: {c.subtitle}</span> : null}
        </p>
        {c.authors.length ? <p className="mt-0.5 truncate t-ui-s text-ink-2">{c.authors.join(', ')}</p> : null}
        {facts.length ? <p className="mt-1 t-ui-s tabular-nums text-ink-2">{facts.join(' · ')}</p> : null}
        {c.description ? <p className="mt-1 line-clamp-2 t-ui-s text-muted">{c.description}</p> : null}
        <p className="mt-1.5 t-ui-s text-muted">Kaynak: {c.sources.map((s) => SOURCE_LABEL[s]).join(', ')}</p>
      </div>
      <span className={cn('mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border', selected ? 'border-gold bg-gold text-on-gold' : 'border-line-strong')} aria-hidden>
        {selected ? <Check className="h-4 w-4" /> : null}
      </span>
    </button>
  );
}
