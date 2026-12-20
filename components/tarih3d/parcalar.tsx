'use client';
// Sahne parçaları (deneme sayfası ve belgesel ortak): renk lejantı ve kaynak kartı.
import { useEffect, useMemo, useRef } from 'react';
import { Info, X } from 'lucide-react';
import { ASPECT_LABEL, EVIDENCE_HINT, lookOf, overall, type Card, type Look, type SourceRef } from '@/lib/tarih3d/kanit';

export const LOOK_ADI: Record<Look, string> = { boyali: 'Boyalı', alci: 'Alçı', hayalet: 'Hayalet' };
export const LOOK_IPUCU: Record<Look, string> = {
  boyali: 'Belgeli: gerçek malzemesinin rengiyle.',
  alci: 'Temsilî: böyle yapılar vardı, tek tek bunlar değil.',
  hayalet: 'Biçimi bilinmiyor: yalnız yeri ve tarifi var.',
};

export function Lejant({ ref }: { ref: React.Ref<HTMLUListElement> }) {
  return (
    <ul ref={ref} className="t3-legend" aria-label="Renklerin anlamı">
      {(['boyali', 'alci', 'hayalet'] as Look[]).map((l) => (
        <li key={l} title={LOOK_IPUCU[l]}>
          <span className="t3-swatch" data-look={l} aria-hidden />
          {LOOK_ADI[l]}
          <span className="sr-only">: {LOOK_IPUCU[l]}</span>
        </li>
      ))}
    </ul>
  );
}

export function KaynakKarti({ card, sources, onClose }: { card: Card; sources: Record<string, SourceRef>; onClose: () => void }) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus(), [card.id]);
  const look = lookOf(card);
  const ov = overall(card);
  const years = card.period.from === card.period.to ? String(card.period.from) : `${card.period.from < 0 ? `MÖ ${-card.period.from}` : card.period.from}–${card.period.to}`;
  const used = useMemo(() => [...new Set(card.claims.flatMap((c) => c.sources))].map((id) => sources[id]).filter(Boolean), [card, sources]);
  return (
    <aside className="t3-card" aria-labelledby="t3-card-h" data-look={look}>
      <button type="button" className="t3-close" onClick={onClose} aria-label="Kartı kapat">
        <X aria-hidden className="h-5 w-5" />
      </button>
      <p className="t3-eyebrow">
        {card.isClass ? 'Sınıf kartı' : 'Kaynak kartı'} · {years}
      </p>
      <h2 id="t3-card-h" ref={head} tabIndex={-1}>
        {card.name}
      </h2>
      <p className="t3-look">
        <span className="t3-swatch" data-look={look} aria-hidden /> {LOOK_ADI[look]} · genel kanıt: <b>{ov}</b>
      </p>
      <p className="t3-summary">{card.summary}</p>
      <ul className="t3-claims">
        {card.claims.map((c) => (
          <li key={c.aspect}>
            <span className="t3-aspect">{ASPECT_LABEL[c.aspect]}</span>
            <span className="t3-level" title={EVIDENCE_HINT[c.level]}>
              {c.level}
            </span>
            <span className="t3-why">{c.why}</span>
          </li>
        ))}
      </ul>
      {used.length ? (
        <>
          <h3>Kaynaklar</h3>
          <ol className="t3-sources">
            {used.map((s) => (
              <li key={s.id}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer">
                    {s.title}
                  </a>
                ) : (
                  s.title
                )}
                {s.date ? <span> ({s.date})</span> : null} <small>· {s.kind}</small>
              </li>
            ))}
          </ol>
        </>
      ) : null}
      <p className="t3-small">
        <Info aria-hidden className="inline h-3.5 w-3.5" /> {card.origin.method === 'elle' ? 'Elle kuruldu' : 'Kuralla yerleştirildi'}: <code>{card.origin.tool}</code>
      </p>
    </aside>
  );
}
