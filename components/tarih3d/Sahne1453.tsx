'use client';
// /panel/tarih-3b: 1453 pilot sahnesi (Faz 1, K-61). Maket görünümü, beş sabit kamera, dokununca kaynak kartı,
// kalite seviyeleri ve ölçüm paneli. 3B açılmazsa düz harita ve yapı listesi.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Gauge, Info, X } from 'lucide-react';
import { ASPECT_LABEL, EVIDENCE_HINT, lookOf, overall, type Card, type Look } from '@/lib/tarih3d/kanit';
import { CAMERAS, CARDS, KUNYE, LABELS, SOURCES } from '@/lib/tarih3d/sahne1453';
import { SEVIYELER, SEVIYE_ADI, SEVIYE_IPUCU, SEVIYE_SIRASI, isSeviye, okuSeviye, tahminEt, yazSeviye, type Seviye } from './kalite';
import type { Motor, MotorBilgi, OlcumSonucu } from './motor';
import './tarih3d.css';

type Durum = { phase: 'yukleniyor'; step: string } | { phase: 'hazir' } | { phase: 'hata'; why: string };

const LOOK_ADI: Record<Look, string> = { boyali: 'Boyalı', alci: 'Alçı', hayalet: 'Hayalet' };
const LOOK_IPUCU: Record<Look, string> = {
  boyali: 'Belgeli: gerçek malzemesinin rengiyle.',
  alci: 'Temsilî: böyle yapılar vardı, tek tek bunlar değil.',
  hayalet: 'Biçimi bilinmiyor: yalnız yeri ve tarifi var.',
};

/** Ekran okuyucu ve klavye için yapı listesi: sahnede görünen kartlar, sırayla. */
const LISTE = [...new Set([...LABELS.map((l) => l.card), 'denizsurlari', 'galatasurlari', 'blakherna', 'ordugah', 'ev', 'agac', 'karadangemiler', 'hristiyangemileri', 'arazi'])];

function params() {
  if (typeof window === 'undefined') return { gl: false, kalite: null as Seviye | null, olc: false };
  const p = new URLSearchParams(window.location.search);
  const k = p.get('kalite');
  return { gl: p.get('gl') === '1', kalite: isSeviye(k) ? k : null, olc: p.get('olc') === '1' };
}

export function Sahne1453() {
  const host = useRef<HTMLDivElement>(null);
  const motor = useRef<Motor | null>(null);
  // seviye: adres (?kalite=) > kayıtlı tercih > cihaz tahmini. Bileşen yalnız istemcide çizilir (Sahne1453Yukle).
  const [seviye, setSeviye] = useState<Seviye>(() => params().kalite ?? okuSeviye() ?? tahminEt());
  const [durum, setDurum] = useState<Durum>({ phase: 'yukleniyor', step: 'Arazi ve şehir hazırlanıyor' });
  const [card, setCard] = useState<string | null>(null);
  const [view, setView] = useState<string | null>('genel');
  const [panel, setPanel] = useState(() => params().olc);
  const [bilgi, setBilgi] = useState<MotorBilgi | null>(null);
  const [yuk, setYuk] = useState<{ ms: number; worker: boolean; build: number } | null>(null);
  const [olcum, setOlcum] = useState<OlcumSonucu | null>(null);
  const [olcuyor, setOlcuyor] = useState(false);
  const [not, setNot] = useState('');
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const kunye = useRef<HTMLElement>(null);
  const tools = useRef<HTMLDivElement>(null);
  const cams = useRef<HTMLElement>(null);
  const legend = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!host.current) return;
    let alive = true;
    let m: Motor | null = null;
    const el = host.current;
    (async () => {
      try {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const [{ yukle }, { Motor }] = await Promise.all([import('./yukle'), import('./motor')]);
        const data = await yukle(SEVIYELER[seviye].density);
        if (!alive) return;
        setDurum({ phase: 'yukleniyor', step: 'Maket kuruluyor' });
        const t0 = performance.now();
        m = await Motor.create({
          host: el,
          seviye,
          forceWebGL: params().gl,
          reducedMotion: reduced,
          hf: data.hf,
          city: data.city,
          renk: data.renk,
          onPick: (c) => setCard(c),
          onView: (v) => setView(v),
        });
        if (!alive) {
          m.dispose();
          return;
        }
        motor.current = m;
        m.onDprDrop = (d) => setNot(`Kareler yavaşladı; çözünürlük ${d.toFixed(2)}× yapıldı.`);
        labelRefs.current.forEach((b, i) => m!.setLabelEl(i, b));
        m.setBlockers([kunye.current, tools.current, cams.current, legend.current]);
        setYuk({ ms: data.ms, worker: data.worker, build: Math.round(performance.now() - t0) });
        setDurum({ phase: 'hazir' });
        requestAnimationFrame(() => requestAnimationFrame(() => alive && m && setBilgi(m.info())));
      } catch (e) {
        console.warn('3B maket açılamadı:', e);
        if (alive) setDurum({ phase: 'hata', why: e instanceof Error ? e.message : String(e) });
      }
    })();
    return () => {
      alive = false;
      motor.current = null;
      m?.dispose();
    };
  }, [seviye]);

  // Kart açıkken Escape kapatır
  useEffect(() => {
    if (!card) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setCard(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [card]);

  const go = useCallback((id: string) => {
    motor.current?.goTo(id);
  }, []);

  const olc = useCallback(() => {
    const m = motor.current;
    if (!m || m.isMeasuring) return;
    setOlcuyor(true);
    setOlcum(null);
    m.measure(10, (r) => {
      setOlcum(r);
      setOlcuyor(false);
      setBilgi(m.info());
    });
  }, []);

  const changeSeviye = (s: Seviye) => {
    yazSeviye(s);
    setDurum({ phase: 'yukleniyor', step: 'Arazi ve şehir hazırlanıyor' });
    setCard(null);
    setBilgi(null);
    setNot('');
    setOlcum(null);
    setSeviye(s);
  };

  const hazir = durum.phase === 'hazir';

  return (
    <div className="t3">
      <div ref={stage} className="t3-stage" data-ready={hazir || undefined}>
        <div ref={host} className="t3-canvas" />
        {durum.phase === 'hata' ? <Yedek why={durum.why} /> : null}
        {durum.phase === 'yukleniyor' ? (
          <div className="t3-loading" role="status">
            <span className="t3-spinner" aria-hidden />
            {durum.step}…
          </div>
        ) : null}

        {/* ad etiketleri: konumlarını motor her karede yazar */}
        <div className="t3-labels" hidden={!hazir}>
          {LABELS.map((l, i) => (
            <button
              key={l.card + i}
              type="button"
              tabIndex={-1}
              ref={(b) => {
                labelRefs.current[i] = b;
                motor.current?.setLabelEl(i, b);
              }}
              className="t3-label"
              data-look={lookOf(CARDS[l.card])}
              onClick={() => setCard(l.card)}
            >
              {l.name}
            </button>
          ))}
        </div>

        <header ref={kunye} className="t3-kunye">
          <p className="t3-eyebrow">Deneme · Şehrin maketi</p>
          <h1>{KUNYE.title}</h1>
          <p className="t3-line">{KUNYE.line}</p>
        </header>

        <div ref={tools} className="t3-tools">
          <button type="button" className="t3-btn" aria-pressed={panel} aria-controls="t3-olcum" onClick={() => setPanel((v) => !v)}>
            <Gauge aria-hidden className="h-4 w-4" />
            <span>Ölçüm</span>
          </button>
        </div>

        {panel ? (
          <section id="t3-olcum" className="t3-olcum" aria-label="Ölçüm">
            <fieldset>
              <legend>Kalite</legend>
              {SEVIYE_SIRASI.map((s) => (
                <label key={s} className="t3-radio">
                  <input type="radio" name="t3-seviye" checked={seviye === s} onChange={() => changeSeviye(s)} />
                  <span>
                    <b>{SEVIYE_ADI[s]}</b>
                    <small>{SEVIYE_IPUCU[s]}</small>
                  </span>
                </label>
              ))}
            </fieldset>
            {bilgi ? (
              <dl className="t3-dl">
                <dt>Çizici</dt>
                <dd>{bilgi.backend}</dd>
                <dt>Çözünürlük</dt>
                <dd>
                  {bilgi.px[0]}×{bilgi.px[1]} ({bilgi.dpr.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}×)
                </dd>
                <dt>Üçgen</dt>
                <dd>
                  {bilgi.sceneTriangles.toLocaleString('tr-TR')} <small>(çizilen {bilgi.triangles.toLocaleString('tr-TR')})</small>
                </dd>
                <dt>Çizim çağrısı</dt>
                <dd>{bilgi.drawCalls.toLocaleString('tr-TR')}</dd>
                <dt>GPU belleği</dt>
                <dd>{bilgi.memMB === null ? '—' : `${bilgi.memMB.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} MB`}</dd>
                {yuk ? (
                  <>
                    <dt>Hazırlık</dt>
                    <dd>
                      {(yuk.ms / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} sn + {(yuk.build / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} sn
                      {yuk.worker ? '' : ' (işçisiz)'}
                    </dd>
                  </>
                ) : null}
              </dl>
            ) : null}
            <button type="button" className="t3-btn t3-btn-gold" disabled={!hazir || olcuyor} onClick={olc}>
              {olcuyor ? 'Ölçülüyor (10 sn)…' : 'Ölç: 10 sn tur'}
            </button>
            <p className="t3-result" aria-live="polite">
              {olcum ? (
                <>
                  <b>
                    p95 {olcum.p95.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} ms
                  </b>{' '}
                  · ortanca {olcum.p50.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} ms · {olcum.fps.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} kare/sn · en kötü{' '}
                  {olcum.max.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} ms
                  <br />
                  <small>Hedef: telefonda p95 ≤ 40 ms. Bu sayıyı bize iletin.</small>
                </>
              ) : null}
            </p>
            {not ? <p className="t3-note">{not}</p> : null}
          </section>
        ) : null}

        <nav ref={cams} className="t3-cams" aria-label="Kameralar" hidden={durum.phase === 'hata'}>
          {CAMERAS.map((c) => (
            <button key={c.id} type="button" className="t3-cam" aria-pressed={view === c.id} disabled={!hazir} onClick={() => go(c.id)}>
              {c.label}
            </button>
          ))}
        </nav>

        {durum.phase === 'hata' ? null : <Lejant ref={legend} />}

        {card && CARDS[card] ? <KaynakKarti card={CARDS[card]} onClose={() => setCard(null)} /> : null}
      </div>

      <details className="t3-list">
        <summary>Sahnedeki yapılar ve kaynakları</summary>
        <p>Maketteki her şeyin bir kaynak kartı var. Maketin üstünde bir yapıya dokunmak da kartını açar.</p>
        <ul>
          {LISTE.map((id) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => {
                  setCard(id);
                  stage.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
                }}
              >
                {CARDS[id].name}
              </button>{' '}
              <span>· {LOOK_ADI[lookOf(CARDS[id])]}</span>
            </li>
          ))}
        </ul>
        <p className="t3-small">
          Yükselti: Copernicus DEM GLO-30 © DLR e.V. 2010–2014 ve © Airbus Defence and Space GmbH 2014–2018, Avrupa Birliği Copernicus Programı kapsamında sağlanmıştır.
          1453 kıyısı ve sur çizgileri: Sémhur, Wikimedia Commons, CC BY-SA 4.0.
        </p>
      </details>
    </div>
  );
}

function Lejant({ ref }: { ref: React.Ref<HTMLUListElement> }) {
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

function KaynakKarti({ card, onClose }: { card: Card; onClose: () => void }) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus(), [card.id]);
  const look = lookOf(card);
  const ov = overall(card);
  const years = card.period.from === card.period.to ? String(card.period.from) : `${card.period.from < 0 ? `MÖ ${-card.period.from}` : card.period.from}–${card.period.to}`;
  const used = useMemo(() => [...new Set(card.claims.flatMap((c) => c.sources))].map((id) => SOURCES[id]).filter(Boolean), [card]);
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

function Yedek({ why }: { why: string }) {
  return (
    <div className="t3-fallback">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/tarih3d/1453/renk.webp" alt="1453 kıyısıyla İstanbul'un kuşbakışı arazi haritası: tarihî yarımada, Haliç, Galata ve Boğaz'ın girişi" />
      <div className="t3-fallback-msg" role="alert">
        <b>Bu cihaz 3B maketi açamadı.</b> Yerine 1453 kıyısıyla şehrin düz haritası gösteriliyor; yapıların kaynak kartları aşağıdaki listede.
        <small>{why}</small>
      </div>
    </div>
  );
}
