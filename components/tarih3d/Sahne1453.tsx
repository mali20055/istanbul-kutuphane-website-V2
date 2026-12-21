'use client';
// /panel/tarih-3b: 1453 pilot sahnesi (Faz 1, K-61; Faz 2'de ortak motora bağlandı, K-62). Maket görünümü, beş
// sabit kamera, dokununca kaynak kartı, kalite seviyeleri, ölçüm ve bellek denemesi. 3B açılmazsa (ya da GPU
// bağlamı kaybolursa) düz harita ve yapı listesi.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Gauge } from 'lucide-react';
import { lookOf } from '@/lib/tarih3d/kanit';
import { sahneAl } from '@/lib/tarih3d/sahneler';
import { varlikUrl } from '@/lib/tarih3d/varlik';
import { SEVIYELER, SEVIYE_ADI, SEVIYE_IPUCU, SEVIYE_SIRASI, isSeviye, okuSeviye, tahminEt, yazSeviye, type Seviye } from './kalite';
import type { BellekSonucu, Motor, MotorBilgi, OlcumSonucu } from './motor';
import type { Yuklenen } from './yukle';
import { KaynakKarti, LOOK_ADI, Lejant } from './parcalar';
import { KanitDugmesi, KanitLejanti, useKanit } from './KanitKatmani';
import { kanitListesi } from '@/lib/tarih3d/kanitKatmani';
import './tarih3d.css';

const S = sahneAl('1453');
const { cameras: CAMERAS, cards: CARDS, kunye: KUNYE, labels: LABELS, sources: SOURCES } = S;

type Durum = { phase: 'yukleniyor'; step: string } | { phase: 'hazir' } | { phase: 'hata'; why: string };

/** Ekran okuyucu ve klavye için yapı listesi: sahnede görünen kartlar, sırayla. */
const LISTE = [...new Set([...LABELS.map((l) => l.card), 'denizsurlari', 'galatasurlari', 'blakherna', 'ordugah', 'ev', 'agac', 'karadangemiler', 'hristiyangemileri', 'arazi'])];

function params() {
  if (typeof window === 'undefined') return { gl: false, kalite: null as Seviye | null, olc: false, evler: undefined as number | undefined };
  const p = new URLSearchParams(window.location.search);
  const k = p.get('kalite');
  // ?evler=50000: yük denemesi (sur içi baştan başa ev); 1000–80.000 arası
  const e = Number(p.get('evler'));
  const evler = Number.isFinite(e) && e >= 1000 ? Math.min(80000, Math.round(e)) : undefined;
  return { gl: p.get('gl') === '1', kalite: isSeviye(k) ? k : null, olc: p.get('olc') === '1' || evler !== undefined, evler };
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
  const [yuk, setYuk] = useState<{ ms: number; worker: boolean; build: number; evler: number; dokuMs: number; deneme: boolean } | null>(null);
  const [olcum, setOlcum] = useState<OlcumSonucu | null>(null);
  const [olcuyor, setOlcuyor] = useState(false);
  const [not, setNot] = useState('');
  const [bellek, setBellek] = useState<BellekSonucu | 'suruyor' | null>(null);
  const labelRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const dataRef = useRef<Yuklenen | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const kunye = useRef<HTMLElement>(null);
  const tools = useRef<HTMLDivElement>(null);
  const cams = useRef<HTMLElement>(null);
  const legend = useRef<HTMLUListElement>(null);
  const olcumPanel = useRef<HTMLElement>(null);
  const kanitPanel = useRef<HTMLElement>(null);
  const azalt = useRef(false);
  const kanit = useKanit(motor, durum.phase === 'hazir', azalt);
  const kanitAcik = kanit.acik;

  useEffect(() => {
    if (!host.current) return;
    let alive = true;
    let m: Motor | null = null;
    const el = host.current;
    (async () => {
      try {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        azalt.current = reduced;
        const [{ yukle }, { Motor }] = await Promise.all([import('./yukle'), import('./motor')]);
        const evDenemesi = params().evler;
        const data = await yukle(S, SEVIYELER[seviye].density, evDenemesi);
        if (!alive) return;
        dataRef.current = data;
        setDurum({ phase: 'yukleniyor', step: 'Maket kuruluyor' });
        const t0 = performance.now();
        m = await Motor.create({
          host: el,
          seviye,
          forceWebGL: params().gl,
          reducedMotion: reduced,
          interactive: true,
          onPick: (c) => setCard(c),
          onView: (v) => setView(v),
          onLost: () => alive && setDurum({ phase: 'hata', why: 'GPU bağlamı kayboldu' }),
        });
        if (!alive) {
          m.dispose();
          return;
        }
        await m.kur(S, data);
        if (!alive) {
          m.dispose();
          return;
        }
        m.jump(CAMERAS[0]);
        motor.current = m;
        m.onDprDrop = (d) => setNot(`Kareler yavaşladı; çözünürlük ${d.toFixed(2)}× yapıldı.`);
        labelRefs.current.forEach((b, k) => m!.setLabelEl(k, b));
        m.setBlockers([kunye.current, tools.current, cams.current, legend.current, olcumPanel.current, kanitPanel.current]);
        setYuk({
          ms: data.ms,
          worker: data.worker,
          build: Math.round(performance.now() - t0),
          evler: data.city.stats.evler ?? 0,
          dokuMs: data.city.stats.doku_ms ?? 0,
          deneme: evDenemesi !== undefined,
        });
        if (evDenemesi !== undefined) setNot(`Yük denemesi: sur içi ${evDenemesi.toLocaleString('tr-TR')} evle dolduruldu. Tarihî değil; yalnız ölçüm için.`);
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

  // Ölçüm paneli açılıp kapanınca etiketler onun altına girmesin
  useEffect(() => {
    motor.current?.setBlockers([kunye.current, tools.current, cams.current, legend.current, olcumPanel.current, kanitPanel.current]);
  }, [panel, durum.phase, kanitAcik]);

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

  const bellekDene = useCallback(async () => {
    const m = motor.current;
    const d = dataRef.current;
    if (!m || !d || m.isMeasuring) return;
    setBellek('suruyor');
    const r = await m.bellekDenemesi(d, 4);
    setBellek(r);
    setBilgi(m.info());
  }, []);

  const changeSeviye = (s: Seviye) => {
    yazSeviye(s);
    setDurum({ phase: 'yukleniyor', step: 'Arazi ve şehir hazırlanıyor' });
    setCard(null);
    setBilgi(null);
    setNot('');
    setOlcum(null);
    setBellek(null);
    setSeviye(s);
  };

  const hazir = durum.phase === 'hazir';
  const kanitL = useMemo(() => (kanit.acik ? kanitListesi(LISTE, (id) => CARDS[id]) : null), [kanit.acik]);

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
          {LABELS.map((l) => (
            <button
              key={l.card}
              type="button"
              tabIndex={-1}
              ref={(b) => {
                labelRefs.current.set(l.card, b);
                motor.current?.setLabelEl(l.card, b);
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
          <p className="t3-line">
            {KUNYE.line}
            {kanit.acik ? ' · kanıt katmanı açık' : ''}
          </p>
        </header>

        <div ref={tools} className="t3-tools t3-tools-simge">
          <KanitDugmesi acik={kanit.acik} onDegis={kanit.degis} disabled={!hazir} />
          <button type="button" className="t3-btn" aria-pressed={panel} aria-controls="t3-olcum" onClick={() => setPanel((v) => !v)}>
            <Gauge aria-hidden className="h-4 w-4" />
            <span>Ölçüm</span>
          </button>
        </div>

        {panel ? (
          <section ref={olcumPanel} id="t3-olcum" className="t3-olcum" aria-label="Ölçüm">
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
                    <dt>Ev</dt>
                    <dd>
                      {yuk.evler.toLocaleString('tr-TR')} <small>(dizme {yuk.dokuMs.toLocaleString('tr-TR')} ms{yuk.deneme ? ', yük denemesi' : ''})</small>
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
            <button type="button" className="t3-btn" disabled={!hazir || olcuyor || bellek === 'suruyor'} onClick={bellekDene}>
              {bellek === 'suruyor' ? 'Deneniyor…' : 'Bellek: 4 kez kur ve kaldır'}
            </button>
            {bellek && bellek !== 'suruyor' ? (
              <p className="t3-result" aria-live="polite">
                Geometri {bellek.once.geometries} → {bellek.sonra.geometries} · doku {bellek.once.textures} → {bellek.sonra.textures}
                {bellek.once.memMB !== null && bellek.sonra.memMB !== null
                  ? ` · ${bellek.once.memMB.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} → ${bellek.sonra.memMB.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} MB`
                  : ''}
                <br />
                <small>{bellek.once.geometries === bellek.sonra.geometries && bellek.once.textures === bellek.sonra.textures ? 'Bellek başa döndü.' : 'Bellek başa dönmedi: bize iletin.'}</small>
              </p>
            ) : null}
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

        {durum.phase === 'hata' ? null : kanit.acik ? <KanitLejanti ref={kanitPanel} liste={kanitL} onSec={setCard} sinif="t3-kanit-1453" /> : <Lejant ref={legend} />}

        {card && CARDS[card] ? <KaynakKarti card={CARDS[card]} sources={SOURCES} onClose={() => setCard(null)} /> : null}
      </div>

      <details className="t3-list">
        <summary>Sahnedeki yapılar ve kaynakları</summary>
        <p>Maketteki her şeyin bir kaynak kartı var. Maketin üstünde bir yapıya dokunmak da kartını açar.</p>
        <p>
          Simge yapıların dönem dönem hâlleri:{' '}
          <Link href="/panel/tarih-3b/vitrin" className="underline underline-offset-4">
            Yapı vitrini
          </Link>
          {' · '}Şehrin bütün dönemleri:{' '}
          <Link href="/panel/tarih-3b/zaman" className="underline underline-offset-4">
            Şehrin zamanı
          </Link>
        </p>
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

function Yedek({ why }: { why: string }) {
  return (
    <div className="t3-fallback">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={varlikUrl(S.veri.dir, S.veri.renk)} alt="1453 kıyısıyla İstanbul'un kuşbakışı arazi haritası: tarihî yarımada, Haliç, Galata ve Boğaz'ın girişi" />
      <div className="t3-fallback-msg" role="alert">
        <b>Bu cihaz 3B maketi açamadı.</b> Yerine 1453 kıyısıyla şehrin düz haritası gösteriliyor; yapıların kaynak kartları aşağıdaki listede.
        <small>{why}</small>
      </div>
    </div>
  );
}
