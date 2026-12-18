'use client';
// Veri bakımı (Ö5, Ö6): eksik ve şüpheli alanlar, aynı adın farklı yazımları, olası çift kayıtlar.
// Yalnız sahip (/panel altında). Düzeltmeler katalog süzgeçlerinden ya da buradaki önizlemeli araçlardan yapılır.
import Link from 'next/link';
import { useMemo } from 'react';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { ArrowRight, Check } from 'lucide-react';
import { useBooks, useSyncStatus } from '@/lib/books/store';
import { useFilterContext } from '@/lib/catalog/useCatalog';
import { QUALITY_CHECKS, qualityCounts, type QualityKey } from '@/lib/quality/checks';
import { catalogHref } from '@/lib/catalog/url-state';
import { smartMatch, type SmartKey } from '@/lib/search/facets';
import { formatNumber } from '@/lib/format/number';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/utils';
import { NameMerge } from './NameMerge';
import { Duplicates } from './Duplicates';

const pct = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 0 });
const pctFine = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 });
const share = (n: number, total: number) => {
  const r = n / Math.max(1, total);
  return r < 0.01 ? pctFine.format(r) : pct.format(r);
};

const TABS = ['eksikler', 'yazimlar', 'ciftler'] as const;
type Tab = (typeof TABS)[number];
const TAB_LABEL: Record<Tab, string> = { eksikler: 'Eksikler', yazimlar: 'Yazımlar', ciftler: 'Çiftler' };

type Row = { key: SmartKey; label: string; why: string; count: number };

const EXTRA: { key: SmartKey; label: string; why: string }[] = [
  { key: 'kapak-eksik', label: 'Kapağı yok', why: 'Kapak fotoğrafı yüklenmemiş ya da eşitlenememiş. Kitap sayfasından çekilip eklenir.' },
  { key: 'raf-yok', label: 'Rafa atanmamış', why: 'Kitaplar ISBN ve raf girişinde rafına okutuldukça azalır. Sahaf modu ve Kâtip bu kitapların yerini söyleyemez.' },
];

function useRows(): { supheli: Row[]; eksik: Row[]; total: number } {
  const books = useBooks();
  // Katalogla aynı bağlam: buradaki sayı ile katalogdaki sonuç sayısı tutar.
  const ctx = useFilterContext();
  return useMemo(() => {
    const counts = qualityCounts(books, ctx);
    const extra = EXTRA.map((e) => ({ ...e, count: books.filter((b) => smartMatch(b, e.key, ctx)).length }));
    const rows = QUALITY_CHECKS.map((c) => ({ key: c.key as SmartKey, label: c.label, why: c.why, count: counts[c.key as QualityKey], kind: c.kind }));
    return {
      supheli: rows.filter((r) => r.kind === 'supheli'),
      eksik: [...extra.slice(0, 1), ...rows.filter((r) => r.kind === 'eksik'), ...extra.slice(1)],
      total: books.length,
    };
  }, [books, ctx]);
}

function CheckList({ title, rows, total, tone }: { title: string; rows: Row[]; total: number; tone: 'amber' | 'ink' }) {
  return (
    <section className="mt-8 first:mt-6">
      <h2 className="t-eyebrow text-ink-2">{title}</h2>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {rows.map((r) => {
          const body = (
            <>
              <span className="min-w-0 flex-1">
                <span className={cn('block font-serif text-[17px] font-medium', r.count ? 'text-ink group-hover:text-gold-bright' : 'text-ink-2')}>{r.label}</span>
                <span className="block t-ui-s text-muted">{r.why}</span>
              </span>
              {r.count ? (
                <span className="shrink-0 text-right">
                  <span className={cn('block font-serif text-[22px] tabular leading-none', tone === 'amber' ? 'text-amber' : 'text-ink')}>{formatNumber(r.count)}</span>
                  <span className="mt-1 block t-ui-s tabular text-muted">{share(r.count, total)}</span>
                </span>
              ) : (
                <span className="flex shrink-0 items-center gap-1.5 t-ui-s font-medium text-turquoise">
                  <Check className="h-4 w-4" aria-hidden /> Sorun yok
                </span>
              )}
              {r.count ? <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden /> : <span className="w-4 shrink-0" aria-hidden />}
            </>
          );
          return (
            <li key={r.key}>
              {r.count ? (
                <Link
                  href={catalogHref({ koleksiyon: 'tumu', akilli: r.key })}
                  className="group flex min-h-16 items-center gap-4 px-1 py-3 transition-colors hover:bg-card/60 active:bg-card"
                  aria-label={`${r.label}: ${formatNumber(r.count)} kitap. Katalogda göster`}
                >
                  {body}
                </Link>
              ) : (
                <div className="flex min-h-16 items-center gap-4 px-1 py-3">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Checks() {
  const { supheli, eksik, total } = useRows();
  return (
    <>
      <p className="mt-6 text-[15px] text-ink-2">
        Satıra dokununca katalog o kitaplarla açılır; oradan kitap sayfasına gidip düzeltebilir ya da işaretleyip toplu işlem yapabilirsin. Süzgeçler katalogda da durur: Süzgeçler → Bakım.
      </p>
      <CheckList title="Şüpheli kayıtlar" rows={supheli} total={total} tone="amber" />
      <CheckList title="Eksik bilgiler" rows={eksik} total={total} tone="ink" />
    </>
  );
}

export function DataQuality() {
  const [tab, setTab] = useQueryState('bolum', parseAsStringLiteral(TABS).withDefault('eksikler'));
  const status = useSyncStatus();
  const books = useBooks();
  const loading = status.phase !== 'ready' && !books.length;

  return (
    <>
      <PageHead
        id="veri"
        title="Veri bakımı"
        word={WORDS.veri}
        plate="kasimpasa"
        inner="max-w-3xl px-4 md:px-6"
        lede="Kayıtlardaki eksikler, şüpheli değerler, aynı adın farklı yazımları ve iki kez girilmiş kitaplar. Hiçbir şey kendiliğinden değişmez: her düzeltmeyi sen onaylarsın, önce yedeği iner, geri alınabilir."
      />
      <div className="mx-auto max-w-3xl px-4 pb-16 md:px-6">
        <div role="tablist" aria-label="Bölüm" className="mt-6 grid grid-cols-3 rounded-m border border-line p-1">
          {TABS.map((t) => (
            <button
              key={t}
              id={`veri-${t}`}
              role="tab"
              type="button"
              aria-selected={tab === t}
              aria-controls="veri-panel"
              onClick={() => void setTab(t === 'eksikler' ? null : t)}
              className={cn('min-h-11 rounded-s t-ui font-bold transition-colors', tab === t ? 'bg-gold text-on-gold' : 'text-ink-2 hover:text-ink')}
            >
              {TAB_LABEL[t]}
            </button>
          ))}
        </div>
        <div id="veri-panel" role="tabpanel" aria-labelledby={`veri-${tab}`}>
          {loading ? (
            <p className="mt-10 text-center t-ui text-muted" role="status">
              Katalog yükleniyor…
            </p>
          ) : !books.length ? (
            <div className="mt-8">
              <EmptyState title="Kitaplıkta kayıt yok">Kitap eklendikçe burada eksikleri ve çiftleri görürsün.</EmptyState>
            </div>
          ) : tab === 'eksikler' ? (
            <Checks />
          ) : tab === 'yazimlar' ? (
            <NameMerge />
          ) : (
            <Duplicates />
          )}
        </div>
      </div>
    </>
  );
}
