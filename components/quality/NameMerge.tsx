'use client';
// Ö6: aynı yazarın ya da yayınevinin farklı yazımlarını tek yazıma çevirme. Öneri → seçim → önizleme →
// etkilenen kayıtların yedeği iner → merge ile yazılır → "Geri al".
import Link from 'next/link';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import { EyeOff, GitMerge } from 'lucide-react';
import { useBooks } from '@/lib/books/store';
import { findNameGroups, planNameMerge, type MergeChange, type NameField, type NameGroup, type NameReason } from '@/lib/quality/names';
import { applyNameMerge, backupBooks } from '@/lib/quality/mutations';
import { catalogHref } from '@/lib/catalog/url-state';
import { syncNote, writeErrorMessage } from '@/lib/books/write-feedback';
import { formatNumber } from '@/lib/format/number';
import { Button } from '@/components/ui/Button';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { inputClass } from '@/components/ui/Field';
import { cn } from '@/lib/utils';

const REASON: Record<NameReason, string> = { yazim: 'yazım farkı', kisaltma: 'kısaltma', benzer: 'tek harf farkı' };
const FIELD_LABEL: Record<NameField, { one: string; many: string }> = {
  author: { one: 'yazar', many: 'Yazarlar' },
  publisher: { one: 'yayınevi', many: 'Yayınevleri' },
};

// "Bunlar farklı" denen gruplar bu cihazda gizlenir.
const HIDE_KEY = 'veri:ayri-adlar';
let hiddenRaw: string | null | undefined;
let hiddenSet = new Set<string>();
function hiddenSnapshot() {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(HIDE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== hiddenRaw) {
    hiddenRaw = raw;
    try {
      const v = JSON.parse(raw ?? '[]') as unknown;
      hiddenSet = new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
    } catch {
      hiddenSet = new Set();
    }
  }
  return hiddenSet;
}
const EMPTY_SET = new Set<string>();
function subscribeHidden(cb: () => void) {
  window.addEventListener('veri:ayri-adlar', cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener('veri:ayri-adlar', cb);
    window.removeEventListener('storage', cb);
  };
}
function setHidden(id: string, on: boolean) {
  const next = new Set(hiddenSnapshot());
  if (on) next.add(id);
  else next.delete(id);
  try {
    localStorage.setItem(HIDE_KEY, JSON.stringify([...next]));
  } catch {
    // depolama kapalı: gizleme bu oturumda bile tutulmaz; sorun değil
  }
  window.dispatchEvent(new Event('veri:ayri-adlar'));
}

function GroupCard({ group, onMerge }: { group: NameGroup; onMerge: (g: NameGroup, keys: Set<string>, target: string) => void }) {
  const [pick, setPick] = useState(group.variants[0].key);
  const [text, setText] = useState(group.variants[0].label);
  const [off, setOff] = useState<Set<string>>(() => new Set());
  const total = group.variants.reduce((s, v) => s + v.count, 0);
  const keys = new Set(group.variants.filter((v) => v.key === pick || !off.has(v.key)).map((v) => v.key));
  const canMerge = keys.size >= 2 && text.trim().length > 0;
  const kind = FIELD_LABEL[group.field];

  return (
    <li className="rounded-l border border-line bg-raised/60 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="t-ui-s text-muted">
          {formatNumber(group.variants.length)} yazım · {formatNumber(total)} kitap · {group.reasons.map((r) => REASON[r]).join(', ')}
        </p>
      </div>
      <fieldset className="mt-2">
        <legend className="sr-only">Doğru yazımı seç</legend>
        <ul className="divide-y divide-line">
          {group.variants.map((v) => {
            const chosen = v.key === pick;
            const included = chosen || !off.has(v.key);
            return (
              <li key={v.key} className="flex flex-wrap items-center gap-x-3 py-1">
                <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3">
                  <input
                    type="radio"
                    name={`hedef-${group.id}`}
                    checked={chosen}
                    onChange={() => {
                      setPick(v.key);
                      setText(v.label);
                    }}
                    className="h-5 w-5 shrink-0 accent-[var(--gold)]"
                  />
                  <span className={cn('min-w-0 break-words font-serif text-[17px]', chosen ? 'text-gold-bright' : included ? 'text-ink' : 'text-muted line-through')}>{v.label}</span>
                </label>
                <Link href={catalogHref({ koleksiyon: 'tumu', ...(group.field === 'author' ? { yazar: v.key } : { yayinevi: v.key }) })} className="t-ui-s tabular text-ink-2 underline-offset-4 hover:text-gold hover:underline">
                  {formatNumber(v.count)} kitap
                </Link>
                <label className={cn('min-h-11 basis-full items-center gap-2 pl-8 t-ui-s sm:basis-auto sm:pl-0', chosen ? 'hidden sm:invisible sm:flex' : 'flex cursor-pointer text-ink-2')}>
                  <input
                    type="checkbox"
                    checked={included}
                    disabled={chosen}
                    onChange={(e) =>
                      setOff((s) => {
                        const n = new Set(s);
                        if (e.target.checked) n.delete(v.key);
                        else n.add(v.key);
                        return n;
                      })
                    }
                    className="h-4.5 w-4.5 accent-[var(--gold)]"
                  />
                  Birleştir
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
      <label className="mt-3 block">
        <span className="t-ui-s text-ink-2">Kitaplara yazılacak biçim</span>
        <input value={text} onChange={(e) => setText(e.target.value)} className={cn(inputClass, 'mt-1')} aria-describedby={`not-${group.id}`} />
      </label>
      <p id={`not-${group.id}`} className="mt-1 t-ui-s text-muted">
        Seçtiğin yazım olduğu gibi yazılır; istersen düzelt (ör. “REŞAD EKREM KOÇU”). Görünüşte büyük/küçük harf ayarı ayrıca yapılır.
      </p>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <Button variant="ghost" size="s" className="h-11" icon={<EyeOff className="h-4 w-4" aria-hidden />} onClick={() => {
          setHidden(group.id, true);
          toast('Gizlendi: bu yazımlar ayrı sayılacak.', { action: { label: 'Geri al', onClick: () => setHidden(group.id, false) } });
        }}>
          Bunlar farklı
        </Button>
        <Button size="s" className="h-11" disabled={!canMerge} icon={<GitMerge className="h-4 w-4" aria-hidden />} onClick={() => onMerge(group, keys, text.trim())}>
          Tek {kind.one} yap
        </Button>
      </div>
    </li>
  );
}

type Pending = { group: NameGroup; plan: MergeChange[]; target: string };

export function NameMerge() {
  const books = useBooks();
  const [field, setField] = useState<NameField>('author');
  const [limit, setLimit] = useState(15);
  const [showHidden, setShowHidden] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const hidden = useSyncExternalStore(subscribeHidden, hiddenSnapshot, () => EMPTY_SET);
  const all = useMemo(() => findNameGroups(books, field), [books, field]);
  const groups = all.filter((g) => showHidden || !hidden.has(g.id));
  const hiddenCount = all.length - all.filter((g) => !hidden.has(g.id)).length;
  const kind = FIELD_LABEL[field];

  const ask = (group: NameGroup, keys: Set<string>, target: string) => {
    const plan = planNameMerge(books, group.field, keys, target);
    if (!plan.length) {
      toast.message('Değişecek kayıt yok: kitapların hepsi zaten bu yazımda.');
      return;
    }
    setPending({ group, plan, target });
  };

  const run = async () => {
    if (!pending) return;
    setBusy(true);
    const { plan, target, group } = pending;
    try {
      backupBooks('ad-birlestirme', plan.map((c) => c.id));
      const res = await applyNameMerge(group.field, plan);
      setPending(null);
      toast.success(`${formatNumber(plan.length)} kitapta ${FIELD_LABEL[group.field].one} “${target}” oldu.${syncNote(res)}`, {
        duration: 12_000,
        action: {
          label: 'Geri al',
          onClick: () => {
            res.undo().then(
              (u) => toast.success(u.count ? `${formatNumber(u.count)} kitap eski yazımına döndü.` : 'Geri alınacak bir şey kalmadı (kayıtlar o arada değişmiş).'),
              (e) => toast.error(writeErrorMessage(e)),
            );
          },
        },
      });
    } catch (e) {
      toast.error(writeErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6">
      <p className="text-[15px] text-ink-2">
        Büyük/küçük harf ve boşluk farkı zaten tek sayılıyor (KOLLEKTİF = Kollektif). Burada gerçek yazım farkları var: çift harf, Reşad/Reşat, kısaltmalar (R. E. Koçu, YKY), tek harflik yazım hataları. Birleştirince süzgeçte ve istatistikte tek ad olarak görünürler.
      </p>
      <div role="radiogroup" aria-label="Alan" className="mt-4 inline-flex rounded-m border border-line p-0.5">
        {(['author', 'publisher'] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={field === f}
            onClick={() => {
              setField(f);
              setLimit(15);
            }}
            className={cn('min-h-11 rounded-s px-4 t-ui-s font-bold', field === f ? 'bg-gold text-on-gold' : 'text-ink-2 hover:text-ink')}
          >
            {FIELD_LABEL[f].many}
          </button>
        ))}
      </div>

      {groups.length ? (
        <>
          <p className="mt-4 t-ui-s text-muted" role="status">
            {formatNumber(groups.length)} öneri{hiddenCount && !showHidden ? ` · ${formatNumber(hiddenCount)} gizli` : ''}
          </p>
          <ul className="mt-2 flex flex-col gap-3">
            {groups.slice(0, limit).map((g) => (
              <GroupCard key={g.id} group={g} onMerge={ask} />
            ))}
          </ul>
          {groups.length > limit ? (
            <div className="mt-4 flex justify-center">
              <Button variant="secondary" onClick={() => setLimit((l) => l + 15)}>
                {formatNumber(Math.min(15, groups.length - limit))} öneri daha
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="mt-6">
          <EmptyState title={hiddenCount ? 'Görünür öneri kalmadı' : `Farklı yazılmış ${kind.one} yok`}>
            {hiddenCount ? `${formatNumber(hiddenCount)} öneriyi “Bunlar farklı” diye gizledin.` : 'Aynı adın farklı yazımlarına rastlanmadı.'}
          </EmptyState>
        </div>
      )}
      {hiddenCount ? (
        <div className="mt-4 flex justify-center">
          <Button variant="ghost" size="s" className="h-11" onClick={() => setShowHidden((s) => !s)}>
            {showHidden ? 'Gizlenenleri sakla' : `Gizlenenleri göster (${formatNumber(hiddenCount)})`}
          </Button>
        </div>
      ) : null}

      <ResponsiveDialog
        alert
        open={!!pending}
        onOpenChange={(o) => !o && !busy && setPending(null)}
        title={pending ? `${formatNumber(pending.plan.length)} kitapta ${FIELD_LABEL[pending.group.field].one} değişecek` : ''}
        description={pending ? <>Yeni yazım: <span className="text-ink">{pending.target}</span></> : null}
        width="max-w-lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPending(null)} disabled={busy}>
              Vazgeç
            </Button>
            <Button loading={busy} onClick={() => void run()}>
              Yedeği indir ve değiştir
            </Button>
          </>
        }
      >
        {pending ? (
          <>
            <ul className="divide-y divide-line border-y border-line">
              {pending.plan.slice(0, 12).map((c) => (
                <li key={c.id} className="py-2">
                  <span className="block t-ui-s text-muted line-through decoration-coral/70">{c.before}</span>
                  <span className="block text-[15px] text-ink">{c.after}</span>
                </li>
              ))}
            </ul>
            {pending.plan.length > 12 ? <p className="mt-2 t-ui-s text-muted">ve {formatNumber(pending.plan.length - 12)} kitap daha.</p> : null}
            <p className="mt-3 t-ui-s text-ink-2">
              Önce bu kitapların şimdiki hali JSON dosyası olarak bu cihaza iner. Yalnız {FIELD_LABEL[pending.group.field].one} alanı yazılır; başka hiçbir alan değişmez. Bildirimdeki “Geri al” ile hepsi eski haline döner.
            </p>
          </>
        ) : null}
      </ResponsiveDialog>
    </div>
  );
}
