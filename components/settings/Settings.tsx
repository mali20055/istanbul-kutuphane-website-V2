'use client';
// Ayarlar (PRODUCT.md §5.8). Herkese açık kısım burada; çöp kutusu, dışa aktarma, parola ve çıkış
// yönetim panelinde (components/panel/Panel.tsx, K-26). Ortak parçalar buradan dışa açılır.
import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { KeyRound, LayoutDashboard, Moon, RefreshCw, RotateCcw, Sun, SunMoon, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useIsOwner } from '@/lib/auth/AuthProvider';
import { updateSettings, useSettings, type Settings as S } from '@/lib/settings';
import { booksStore, trashStore, useSyncStatus } from '@/lib/books/store';
import { purgeBooks, restoreBooks } from '@/lib/books/mutations';
import { formatDate, formatDateTime, formatNumber } from '@/lib/format/number';
import { getBackend } from '@/lib/backend';
import { authErrorMessage } from '@/lib/auth/messages';
import { DATA_SOURCE } from '@/lib/firebase/config';
import { usePendingCount, processQueue } from '@/lib/images/pending';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Field, Input } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/EmptyState';
import { Cover } from '@/components/book/Cover';
import { useDisplay } from '@/components/book/Text';
import { InstallCard } from '@/components/pwa/InstallCard';
import { cn } from '@/lib/utils';
import { PageHead, WORDS } from '@/components/shell/PageHead';

export function Section({ id, title, children, desc }: { id?: string; title: string; desc?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-b border-line py-7 last:border-0">
      <h2 className="t-title text-ink">{title}</h2>
      {desc ? <p className="mt-1 text-[15px] text-ink-2">{desc}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Toggle({ label, desc, checked, onChange }: { label: string; desc?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center gap-4 py-2">
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] text-ink">{label}</span>
        {desc ? <span className="mt-0.5 block t-ui-s text-muted">{desc}</span> : null}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)]',
          checked ? 'border-gold bg-gold' : 'border-input bg-card',
        )}
      >
        <span className={cn('absolute top-0.5 h-5.5 w-5.5 rounded-full transition-transform', checked ? 'translate-x-[22px] bg-on-gold' : 'translate-x-0.5 bg-ink-2')} />
      </span>
    </label>
  );
}

export function PasswordForm() {
  const [oldP, setOld] = useState('');
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <form
      className="max-w-sm space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setErr(null);
        if (p1.length < 8) return setErr('Yeni parola en az 8 karakter olmalı.');
        if (p1 !== p2) return setErr('Yeni parolalar birbirini tutmuyor.');
        setBusy(true);
        try {
          await (await getBackend()).changePassword(oldP, p1);
          toast.success('Parola değişti. Diğer cihazlar en geç 1 saat içinde çıkış yapar.');
          setOld('');
          setP1('');
          setP2('');
        } catch (e) {
          const code = (e as { code?: string }).code;
          setErr(code === 'auth/weak-password' ? 'Bu parola çok zayıf. Daha uzun bir parola seç.' : authErrorMessage(code));
        } finally {
          setBusy(false);
        }
      }}
    >
      <Field label="Şu anki parola" htmlFor="p-old">
        <Input id="p-old" type="password" autoComplete="current-password" value={oldP} onChange={(e) => setOld(e.target.value)} required />
      </Field>
      <Field label="Yeni parola" htmlFor="p-new" hint="En az 8 karakter.">
        <Input id="p-new" type="password" autoComplete="new-password" value={p1} onChange={(e) => setP1(e.target.value)} required />
      </Field>
      <Field label="Yeni parola (tekrar)" htmlFor="p-new2" error={err ?? undefined}>
        <Input id="p-new2" type="password" autoComplete="new-password" value={p2} onChange={(e) => setP2(e.target.value)} required aria-invalid={!!err} />
      </Field>
      <Button type="submit" variant="secondary" loading={busy} disabled={!oldP || !p1 || !p2}>
        Parolayı değiştir
      </Button>
    </form>
  );
}

export function Trash() {
  trashStore.useLive();
  const items = trashStore.useList();
  const status = trashStore.useStatus();
  const d = useDisplay();
  const [purge, setPurge] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  if (status.phase !== 'ready')
    return (
      <div className="space-y-2" aria-hidden>
        <div className="skeleton h-16 rounded-m" />
        <div className="skeleton h-16 rounded-m" />
      </div>
    );
  if (!items.length) return <EmptyState title="Çöp kutusu boş." glyph={<Trash2 className="h-10 w-10" strokeWidth={1} aria-hidden />} />;
  return (
    <>
      <ul className="divide-y divide-line rounded-m border border-line">
        {items.map((b) => (
          <li key={b.id} className="flex items-center gap-3 p-2.5">
            <div className="w-10 shrink-0">
              <Cover book={b} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-serif text-[16px] text-ink">{d.title(b.title)}</p>
              <p className="truncate t-ui-s text-muted">
                {d.name(b.author)}
                {b.deletedAt ? ` · ${formatDate(b.deletedAt)}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                restoreBooks([b.id]).then(
                  () => toast.success('Geri yüklendi.'),
                  () => toast.error('Geri yüklenemedi.'),
                )
              }
              className="inline-flex min-h-11 items-center gap-1.5 rounded-m px-2.5 t-ui-s font-bold text-gold hover:bg-gold/10"
            >
              <RotateCcw className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Geri yükle</span>
              <span className="sr-only sm:hidden">Geri yükle</span>
            </button>
            <button type="button" onClick={() => setPurge([b.id])} aria-label="Kalıcı olarak sil" title="Kalıcı olarak sil" className="grid h-11 w-11 place-items-center rounded-m text-ink-2 hover:bg-coral/10 hover:text-coral">
              <Trash2 className="h-4.5 w-4.5" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {items.length > 1 ? (
        <Button variant="danger" size="s" className="mt-3 h-11" onClick={() => setPurge(items.map((b) => b.id))}>
          Çöp kutusunu boşalt ({formatNumber(items.length)})
        </Button>
      ) : null}
      <ConfirmDialog
        open={!!purge}
        onOpenChange={(o) => !o && setPurge(null)}
        title={purge && purge.length > 1 ? `${formatNumber(purge.length)} kitap kalıcı olarak silinsin mi?` : 'Kalıcı olarak silinsin mi?'}
        description="Bu işlem geri alınamaz. Kapak görselleri de silinir."
        confirmLabel="Kalıcı olarak sil"
        danger
        busy={busy}
        onConfirm={async () => {
          setBusy(true);
          try {
            await purgeBooks(purge!);
            toast.success('Kalıcı olarak silindi.');
          } catch {
            toast.error('Silinemedi. Bağlantını kontrol edip tekrar dene.');
          } finally {
            setBusy(false);
            setPurge(null);
          }
        }}
      />
    </>
  );
}

export function Settings() {
  const s = useSettings();
  const owner = useIsOwner();
  const status = useSyncStatus();
  const pending = usePendingCount();
  const themes: { key: S['theme']; label: string; icon: typeof Sun }[] = [
    { key: 'dark', label: 'Koyu', icon: Moon },
    { key: 'light', label: 'Açık', icon: Sun },
    { key: 'system', label: 'Sistem', icon: SunMoon },
  ];

  return (
    <>
    <PageHead id="ayarlar" title="Ayarlar" word={WORDS.ayarlar} plate="kasimpasa" inner="max-w-2xl px-4 md:px-6" lede="Görünüm ve hareket tercihlerin yalnız bu cihazda saklanır." />
    <div className="mx-auto max-w-2xl px-4 md:px-6">

      <Section title="Görünüm">
        <div role="radiogroup" aria-label="Tema" className="grid grid-cols-3 gap-2">
          {themes.map((t) => (
            <button
              key={t.key}
              type="button"
              role="radio"
              aria-checked={s.theme === t.key}
              onClick={() => updateSettings({ theme: t.key })}
              className={cn('flex min-h-14 flex-col items-center justify-center gap-1 rounded-m border text-sm', s.theme === t.key ? 'border-gold bg-gold/10 text-ink' : 'border-line-strong text-ink-2 hover:text-ink')}
            >
              <t.icon className="h-5 w-5" aria-hidden /> {t.label}
            </button>
          ))}
        </div>
        <div className="mt-3 divide-y divide-line">
          <Toggle label="Hareketi azalt" desc="Animasyonlar sadeleşir. Sistem ayarın da dikkate alınır." checked={s.reduceMotion} onChange={(v) => updateSettings({ reduceMotion: v })} />
          <Toggle label="Özgün yazımı göster" desc="Adlar veride girildiği gibi (çoğu BÜYÜK HARF) görünür." checked={s.originalSpelling} onChange={(v) => updateSettings({ originalSpelling: v })} />
          <Toggle label="Sıkı kapak ızgarası" desc="Telefonda 3 sütun, daha az yazı." checked={s.compactGrid} onChange={(v) => updateSettings({ compactGrid: v })} />
          {owner ? (
            <Toggle label="Yeni kitapları büyük harfle kaydet" desc="Koleksiyonun geri kalanıyla tutarlılık için." checked={s.uppercaseNew} onChange={(v) => updateSettings({ uppercaseNew: v })} />
          ) : null}
        </div>
      </Section>

      <Section title="Uygulama" desc="Telefona kurulduğunda katalog çevrimdışı da açılır.">
        <InstallCard always />
      </Section>

      <Section title="Hakkında">
        <dl className="space-y-2 text-[15px]">
          <div className="flex justify-between gap-4">
            <dt className="text-ink-2">Sürüm</dt>
            <dd className="tabular text-ink">{process.env.NEXT_PUBLIC_APP_VERSION ?? '0.1.0'}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-2">Kitap sayısı</dt>
            <dd className="tabular text-ink">{formatNumber(booksStore.all().length)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-2">Son senkronizasyon</dt>
            <dd className="tabular text-ink">{status.fromCache && !status.lastSyncedAt ? 'Önbellekten' : formatDateTime(status.lastSyncedAt)}</dd>
          </div>
          {owner && pending ? (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-ink-2">Yüklenmeyi bekleyen kapak</dt>
              <dd className="flex items-center gap-2 tabular text-amber">
                {formatNumber(pending)}
                <button type="button" onClick={() => void processQueue()} className="min-h-9 rounded-s px-2 t-ui-s font-bold text-gold">
                  Şimdi dene
                </button>
              </dd>
            </div>
          ) : null}
        </dl>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="ghost"
            icon={<RefreshCw className="h-4.5 w-4.5" aria-hidden />}
            onClick={async () => {
              // Çevrimdışıyken sayfa önbelleği silinirse uygulama açılmaz: yalnız bağlantı varken.
              if (!navigator.onLine) {
                toast.error('Çevrimdışıyken önbellek yenilenmez; bağlantı gelince tekrar dene.');
                return;
              }
              try {
                const regs = (await navigator.serviceWorker?.getRegistrations?.()) ?? [];
                await Promise.allSettled(regs.map((r) => r.update()));
                if ('caches' in window) for (const k of await caches.keys()) if (k.startsWith('kitaplik-sayfa')) await caches.delete(k);
              } finally {
                location.reload();
              }
            }}
          >
            Önbelleği yenile
          </Button>
          {process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'fixture' ? (
            <Button variant="ghost" onClick={() => void import('@/lib/backend/fixture-backend').then((m) => m.resetFixture())}>
              Örnek veriyi sıfırla (geliştirme)
            </Button>
          ) : null}
        </div>
      </Section>

      <p className="pb-8 pt-2 t-ui-s text-muted">
        {owner ? (
          <Link href="/panel" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-gold underline-offset-4 hover:underline">
            <LayoutDashboard className="h-4 w-4" aria-hidden /> Yönetim paneline git
          </Link>
        ) : (
          <Link href="/giris" className="inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:text-ink-2 hover:underline">
            <KeyRound className="h-4 w-4" aria-hidden /> Yönetim girişi
          </Link>
        )}
      </p>
    </div>
    </>
  );
}
