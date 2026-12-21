'use client';
// /panel/tarih-3b/zaman: şehrin zamanı (Faz 7, K-68). Yıl kaydırıcısı MÖ 700'den bugüne: evler dönemin stiliyle
// yükselir, sıradaki dönemde çöküp yerini yenisine bırakır; yangın bantları yanar ve yeniden kurulur; dolgular
// karaya döner; simge yapılar hâlden hâle geçer. Duraklar arasında “İzle”. Her şeyin kaynak kartı var; olay listesi
// 3B'nin metin ikizi (3B açılmazsa da okunur).
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { bugunAtifi } from '@/lib/tarih3d/bugun';
import type { GokKip } from '@/lib/tarih3d/gokIsik';
import { GokSecimi, useGok } from './GokSecimi';
import { Bird, ChevronLeft, ChevronRight, Gauge, Pause, Play } from 'lucide-react';
import { HAL_KAYNAKLARI } from '@/lib/tarih3d/haller';
import { kiyiDurumu, sonrakiDurak, tarihYaz, type Kiyilar } from '@/lib/tarih3d/katmanlar';
import { SAHNE_1453 } from '@/lib/tarih3d/sahne1453';
import { varlikUrl } from '@/lib/tarih3d/varlik';
import { ZAMAN_ILK, ZAMAN_KAMERALARI, ZAMAN_KAYNAKLARI, ZAMAN_SON, donemAt, gecisSuresi, oynatAdimi, yanginGucu, zamanDuraklari } from '@/lib/tarih3d/zaman';
import { OLAY_TURU_ADI, sonOlay, yildakiNesneler, zamanKarti, zamanOlaylari, type Olay } from '@/lib/tarih3d/zamanOlay';
import { SEVIYELER, SEVIYE_ADI, SEVIYE_IPUCU, SEVIYE_SIRASI, isSeviye, okuSeviye, tahminEt, yazSeviye, type Seviye } from './kalite';
import type { Motor, MotorBilgi, OlcumSonucu } from './motor';
import type { CanlilikBilgi } from './canlilik';
import type { BugunBilgi, ZamanOlcum, ZamanSahne } from './zamanSahne';
import { KaynakKarti, Lejant } from './parcalar';
import { KanitDugmesi, KanitLejanti, useKanit } from './KanitKatmani';
import { kanitListesi } from '@/lib/tarih3d/kanitKatmani';
import './tarih3d.css';

type Durum = { phase: 'yukleniyor'; step: string } | { phase: 'hazir' } | { phase: 'hata'; why: string };

const KAYNAKLAR = { ...HAL_KAYNAKLARI, ...ZAMAN_KAYNAKLARI };
/** Kaydırıcının durakları: dönem başları, yangınlar ve aralarda birkaç yıl. */
const DURAKLAR = zamanDuraklari([1100, 1550, 1750, 1900, 1960]);
const SAYI = new Intl.NumberFormat('tr-TR');
const ms = (v: number) => v.toLocaleString('tr-TR', { maximumFractionDigits: 2 });
/** Sayım değişmediyse önceki nesne (sürüklerken her karede yeniden çizim olmasın). */
const ayni = (n: { ev: number; bina: number }) => (p: { ev: number; bina: number }) => (p.ev === n.ev && p.bina === n.bina ? p : n);

function params() {
  const p = new URLSearchParams(window.location.search);
  const k = p.get('kalite');
  const y = Number(p.get('yil'));
  return {
    gl: p.get('gl') === '1',
    kalite: isSeviye(k) ? k : null,
    olc: p.get('olc') === '1',
    yil: p.get('yil') && Number.isFinite(y) ? Math.min(ZAMAN_SON, Math.max(ZAMAN_ILK, Math.round(y))) : 1453,
  };
}

const bekle = (t: number, iptal: { iptal?: () => void }) =>
  new Promise<void>((resolve) => {
    const id = setTimeout(resolve, t);
    iptal.iptal = () => {
      clearTimeout(id);
      resolve();
    };
  });

export function Zaman() {
  const ilk = useMemo(() => params(), []);
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const motor = useRef<Motor | null>(null);
  const sahne = useRef<ZamanSahne | null>(null);
  const yilRef = useRef(ilk.yil);
  const oynuyorRef = useRef(false);
  const beklemeRef = useRef<{ iptal?: () => void }>({});
  const azalt = useRef(false);
  const [seviye, setSeviye] = useState<Seviye>(() => ilk.kalite ?? okuSeviye() ?? tahminEt());
  const [durum, setDurum] = useState<Durum>({ phase: 'yukleniyor', step: 'Bütün dönemlerin evleri diziliyor' });
  const [yil, setYilGoster] = useState(ilk.yil);
  const [ev, setEv] = useState({ ev: 0, bina: 0 });
  const [oynuyor, setOynuyor] = useState(false);
  const [secim, setSecim] = useState<string | null>(null);
  const [view, setView] = useState<string | null>(ZAMAN_KAMERALARI[0].id);
  const [kiyilar, setKiyilar] = useState<Kiyilar | null>(null);
  const [panel, setPanel] = useState(ilk.olc);
  const [bilgi, setBilgi] = useState<MotorBilgi | null>(null);
  const [yuk, setYuk] = useState<{ ms: number; worker: boolean; build: number; evler: number } | null>(null);
  const [olcum, setOlcum] = useState<{ kare: OlcumSonucu; yil: ZamanOlcum } | null>(null);
  const [olcuyor, setOlcuyor] = useState(false);
  const [canli, setCanli] = useState(true);
  const [canliB, setCanliB] = useState<CanlilikBilgi | null>(null);
  const [bugun, setBugun] = useState<BugunBilgi | null>(null);
  const [gokKip, setGokKip] = useState<GokKip>('maket');
  const [not, setNot] = useState('');

  // kıyı parçaları: olay listesi ve kıyı durumu için (3B açılmasa da)
  useEffect(() => {
    let alive = true;
    fetch(varlikUrl('katman', 'kiyilar.json'))
      .then((r) => (r.ok ? (r.json() as Promise<Kiyilar>) : null))
      .then((k) => alive && k && setKiyilar(k))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // yıl her değiştiğinde (sürüklerken her karede) gösterge
  const goster = useCallback((y: number) => {
    yilRef.current = y;
    setYilGoster(Math.round(y));
    if (sahne.current) setEv(ayni(sahne.current.canliEv()));
  }, []);

  // motor ve sahne: kalite değişince baştan
  useEffect(() => {
    if (!host.current) return;
    let alive = true;
    let m: Motor | null = null;
    let z: ZamanSahne | null = null;
    const el = host.current;
    const bekleme = beklemeRef.current;
    (async () => {
      try {
        azalt.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const [{ zamanYukle }, { Motor }, { ZamanSahne }] = await Promise.all([import('./yukle'), import('./motor'), import('./zamanSahne')]);
        const data = await zamanYukle(SAHNE_1453, SEVIYELER[seviye].density);
        if (!alive) return;
        setDurum({ phase: 'yukleniyor', step: 'Maket kuruluyor' });
        const t0 = performance.now();
        m = await Motor.create({
          host: el,
          seviye,
          forceWebGL: params().gl,
          reducedMotion: azalt.current,
          interactive: true,
          onPick: (c) => setSecim(c),
          onView: (v) => setView(v),
          onLost: () => alive && setDurum({ phase: 'hata', why: 'GPU bağlamı kayboldu' }),
        });
        if (!alive) {
          m.dispose();
          return;
        }
        z = await ZamanSahne.kur(m, data, yilRef.current, azalt.current);
        if (!alive) {
          z.birak();
          m.dispose();
          return;
        }
        m.jump(ZAMAN_KAMERALARI[0]);
        motor.current = m;
        if (process.env.NODE_ENV === 'development') Object.assign(window, { __zamanMotor: m, __zamanSahne: z });
        sahne.current = z;
        z.onBugun = (b) => {
          if (!alive || !m) return;
          setBugun(b);
          if (z) setEv(ayni(z.canliEv()));
          requestAnimationFrame(() => requestAnimationFrame(() => alive && m && setBilgi(m.info())));
        };
        m.onDprDrop = (d) => setNot(`Kareler yavaşladı; çözünürlük ${d.toFixed(2)}× yapıldı.`);
        setEv(ayni(z.canliEv()));
        setYuk({ ms: data.ms, worker: data.worker, build: Math.round(performance.now() - t0), evler: z.toplamEv });
        setDurum({ phase: 'hazir' });
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (!alive || !m || !z) return;
            setBilgi(m.info());
            setCanliB(z.canliBilgi());
          }),
        );
      } catch (e) {
        console.warn('Zaman maketi açılamadı:', e);
        if (alive) setDurum({ phase: 'hata', why: e instanceof Error ? e.message : String(e) });
      }
    })();
    return () => {
      alive = false;
      oynuyorRef.current = false;
      bekleme.iptal?.();
      sahne.current = null;
      motor.current = null;
      z?.birak();
      m?.dispose();
    };
  }, [seviye]);

  // Kart açıkken Escape kapatır
  useEffect(() => {
    if (!secim) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSecim(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [secim]);

  /** Yıla geç: akarak; hareket azaltmada solarak ve anında. */
  /** Çapraz solmayla atla: hareket azaltıldığında ve İzle başa sararken (2700 yılı geri sarmak yerine). */
  const sic = useCallback(
    async (hedef: number) => {
      const z = sahne.current;
      z?.dur();
      host.current?.animate([{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], { duration: 420, easing: 'ease-in-out' });
      await bekle(200, beklemeRef.current);
      z?.setYil(hedef);
      goster(hedef);
    },
    [goster],
  );

  const gec = useCallback(
    async (hedef: number) => {
      const z = sahne.current;
      if (!z) {
        goster(hedef);
        return;
      }
      if (azalt.current) return sic(hedef);
      await z.git(hedef, gecisSuresi(yilRef.current, hedef, false), goster);
    },
    [goster, sic],
  );

  const durdur = useCallback(() => {
    oynuyorRef.current = false;
    beklemeRef.current.iptal?.();
    sahne.current?.dur();
    setOynuyor(false);
  }, []);

  /** Elle yıl: oynatma durur, sahne hemen o yılda. */
  const elle = useCallback(
    (y: number) => {
      durdur();
      sahne.current?.setYil(y);
      goster(y);
    },
    [durdur, goster],
  );

  const adim = useCallback(
    (yon: 1 | -1) => {
      durdur();
      void gec(sonrakiDurak(DURAKLAR, Math.round(yilRef.current), yon));
    },
    [durdur, gec],
  );

  const oynat = useCallback(async () => {
    if (oynuyorRef.current) {
      durdur();
      return;
    }
    oynuyorRef.current = true;
    setOynuyor(true);
    if (yilRef.current >= ZAMAN_SON) {
      await sic(ZAMAN_ILK);
      await bekle(azalt.current ? 1400 : 900, beklemeRef.current);
    }
    while (oynuyorRef.current) {
      const bas = Math.round(yilRef.current);
      const hedef = sonrakiDurak(DURAKLAR, bas, 1);
      if (hedef <= bas) break;
      const t0 = performance.now();
      await gec(hedef);
      if (!oynuyorRef.current) break;
      await bekle(Math.max(0, oynatAdimi(bas, hedef, azalt.current) - (performance.now() - t0)), beklemeRef.current);
    }
    oynuyorRef.current = false;
    setOynuyor(false);
  }, [durdur, gec, sic]);

  const olc = useCallback(() => {
    const m = motor.current;
    const z = sahne.current;
    if (!m || !z || m.isMeasuring) return;
    durdur();
    setOlcuyor(true);
    setOlcum(null);
    z.setYil(ZAMAN_ILK);
    goster(ZAMAN_ILK);
    z.olcumSifirla();
    z.canliOlcumSifirla();
    void z.git(ZAMAN_SON, 10000, goster);
    m.measure(10, (r) => {
      setOlcum({ kare: r, yil: z.olcum() });
      setOlcuyor(false);
      setBilgi(m.info());
      setCanliB(z.canliBilgi());
    });
  }, [durdur, goster]);

  const changeSeviye = (s: Seviye) => {
    durdur();
    yazSeviye(s);
    setDurum({ phase: 'yukleniyor', step: 'Bütün dönemlerin evleri diziliyor' });
    setSecim(null);
    setBilgi(null);
    setNot('');
    setOlcum(null);
    setCanliB(null);
    setCanli(true);
    setSeviye(s);
  };

  const canliDegistir = () => {
    const on = !canli;
    setCanli(on);
    sahne.current?.setCanli(on);
    setCanliB(sahne.current?.canliBilgi() ?? null);
  };

  const olaylar = useMemo(() => zamanOlaylari(kiyilar?.parcalar ?? []), [kiyilar]);
  const kart = useMemo(() => (secim ? zamanKarti(secim, yil) : null), [secim, yil]);
  const kd = kiyilar ? kiyiDurumu(kiyilar.durumlar, yil) : null;
  const donem = donemAt(yil);
  const { yangin, guc } = yanginGucu(yil);
  const olay = sonOlay(olaylar, yil);
  const yilMetni = tarihYaz(yil);
  const hazir = durum.phase === 'hazir';
  const gok = useGok(motor, hazir, yil, gokKip);
  const kanit = useKanit(motor, hazir, azalt);
  const yilYuvarlak = Math.round(yil);
  const kanitL = useMemo(() => (kanit.acik ? kanitListesi(yildakiNesneler(yilYuvarlak), (id) => zamanKarti(id, yilYuvarlak)) : null), [kanit.acik, yilYuvarlak]);

  const olaySec = useCallback(
    (o: Olay) => {
      durdur();
      if (o.kart) setSecim(o.kart);
      stage.current?.scrollIntoView({ block: 'start', behavior: azalt.current ? 'auto' : 'smooth' });
      if (o.yer) motor.current?.odakla(o.yer.x, o.yer.z, o.yer.r);
      void gec(o.yil);
    },
    [durdur, gec],
  );

  return (
    <div className="t3">
      <div ref={stage} className="t3-stage t3z" data-ready={hazir || undefined}>
        <div ref={host} className="t3-canvas" />
        {durum.phase === 'hata' ? <Yedek why={durum.why} /> : null}
        {durum.phase === 'yukleniyor' ? (
          <div className="t3-loading" role="status">
            <span className="t3-spinner" aria-hidden />
            {durum.step}…
          </div>
        ) : null}

        <header className="t3-kunye">
          <p className="t3-eyebrow">Deneme · Şehrin zamanı</p>
          <h1>{donem.ad}</h1>
          <p className="t3-line">
            Canlandırma · kaynaklara dayalı maket{kanit.acik ? ' · kanıt katmanı açık' : ''}{bugunAtifi(yil) ? ` · ${bugunAtifi(yil)}` : ''}
          </p>
        </header>

        <div className="t3-tools t3-tools-simge">
          <button type="button" className="t3-btn" aria-pressed={canli} disabled={!hazir} onClick={canliDegistir} title="Gemiler, martılar, insanlar ve duman (temsilî)">
            <Bird aria-hidden className="h-4 w-4" />
            <span>Canlılık</span>
          </button>
          <KanitDugmesi acik={kanit.acik} onDegis={kanit.degis} disabled={!hazir} />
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
                  {bilgi.px[0]}×{bilgi.px[1]} ({ms(bilgi.dpr)}×)
                </dd>
                <dt>Üçgen</dt>
                <dd>
                  {SAYI.format(bilgi.sceneTriangles)} <small>(çizilen {SAYI.format(bilgi.triangles)})</small>
                </dd>
                <dt>Çizim çağrısı</dt>
                <dd>{SAYI.format(bilgi.drawCalls)}</dd>
                <dt>GPU belleği</dt>
                <dd>{bilgi.memMB === null ? '—' : `${SAYI.format(Math.round(bilgi.memMB))} MB`}</dd>
                {yuk ? (
                  <>
                    <dt>Hazırlık</dt>
                    <dd>
                      {ms(yuk.ms / 1000)} sn + {ms(yuk.build / 1000)} sn{yuk.worker ? '' : ' (işçisiz)'}
                    </dd>
                    <dt>Ev</dt>
                    <dd>
                      {SAYI.format(ev.ev)} <small>(bütün dönemler {SAYI.format(yuk.evler)})</small>
                    </dd>
                  </>
                ) : null}
                {bugun ? (
                  <>
                    <dt>Bugünkü şehir</dt>
                    <dd>
                      {bugun.durum === 'hazir' ? (
                        <>
                          {SAYI.format(bugun.bina)} kütle · {SAYI.format(bugun.ucgen)} üçgen
                          <br />
                          <small>
                            {ms(bugun.bayt / 1048576)} MB · {ms(bugun.ms / 1000)} sn{bugun.worker ? '' : ' (işçisiz)'}
                          </small>
                        </>
                      ) : (
                        'yok (Hafif, veri tasarrufu ya da yüklenemedi)'
                      )}
                    </dd>
                  </>
                ) : null}
                {canliB && canli ? (
                  <>
                    <dt>Canlılık</dt>
                    <dd>
                      {SAYI.format(canliB.gemi)} gemi · {SAYI.format(canliB.kus)} martı · {SAYI.format(canliB.insan)} kişi · {SAYI.format(canliB.duman)} duman
                      <br />
                      <small>
                        {SAYI.format(canliB.cagri)} çağrı · {SAYI.format(canliB.ucgen)} üçgen · CPU p95 {ms(canliB.cpuP95)} ms
                      </small>
                    </dd>
                  </>
                ) : null}
              </dl>
            ) : null}
            <button type="button" className="t3-btn t3-btn-gold" disabled={!hazir || olcuyor} onClick={olc}>
              {olcuyor ? 'Ölçülüyor (10 sn)…' : 'Ölç: MÖ 700 → bugün, 10 sn'}
            </button>
            <p className="t3-result" aria-live="polite">
              {olcum ? (
                <>
                  <b>p95 {ms(olcum.kare.p95)} ms</b> · ortanca {ms(olcum.kare.p50)} ms · {SAYI.format(Math.round(olcum.kare.fps))} kare/sn
                  <br />
                  Yıl değişimi (CPU): p95 {ms(olcum.yil.p95)} ms · en kötü {ms(olcum.yil.max)} ms · {SAYI.format(olcum.yil.n)} kare
                  <br />
                  <small>Hedef: telefonda kare p95 ≤ 40 ms, yıl değişimi ≤ 2 ms. Bu sayıları bize iletin.</small>
                </>
              ) : null}
            </p>
            {not ? <p className="t3-note">{not}</p> : null}
          </section>
        ) : null}

        <nav className="t3-cams t3z-cams" aria-label="Kameralar" hidden={durum.phase === 'hata'}>
          {ZAMAN_KAMERALARI.map((c) => (
            <button key={c.id} type="button" className="t3-cam" aria-pressed={view === c.id} disabled={!hazir} onClick={() => motor.current?.goTo(c.id)}>
              {c.label}
            </button>
          ))}
        </nav>

        <section className="t3v-zaman t3z-zaman" aria-label="Yıl">
          <div className="t3v-sira">
            <button type="button" className="t3v-ok" aria-label="Önceki durak" disabled={yil <= ZAMAN_ILK} onClick={() => adim(-1)}>
              <ChevronLeft aria-hidden className="h-5 w-5" />
            </button>
            <p className="t3v-oku">
              <span>
                <b>{yilMetni}</b> {donem.ad}
              </span>
              <small>
                {hazir ? (ev.bina ? `${SAYI.format(ev.bina)} kütle (OSM)${ev.ev ? ` · ${SAYI.format(ev.ev)} temsilî ev` : ''}` : `${SAYI.format(ev.ev)} ev`) : 'Maket hazırlanıyor'}
                {kd ? ` · kıyı ${kd.id}` : ''}
              </small>
            </p>
            <button type="button" className="t3v-ok" aria-label="Sonraki durak" disabled={yil >= ZAMAN_SON} onClick={() => adim(1)}>
              <ChevronRight aria-hidden className="h-5 w-5" />
            </button>
          </div>
          <div className="t3v-cetvel">
            <label className="sr-only" htmlFor="t3z-yil">
              Yıl
            </label>
            <input
              id="t3z-yil"
              type="range"
              min={ZAMAN_ILK}
              max={ZAMAN_SON}
              step={1}
              value={yil}
              aria-valuetext={`${yilMetni}, ${donem.ad}`}
              onChange={(e) => elle(Number(e.target.value))}
            />
            <div className="t3v-isaret" aria-hidden>
              {DURAKLAR.map((d) => (
                <span key={d} style={{ left: `${((d - ZAMAN_ILK) / (ZAMAN_SON - ZAMAN_ILK)) * 100}%` }} data-on={d === yil || undefined} />
              ))}
            </div>
            <div className="t3v-uc" aria-hidden>
              <span>{tarihYaz(ZAMAN_ILK)}</span>
              <span>{ZAMAN_SON}</span>
            </div>
          </div>
          <GokSecimi kip={gokKip} onKip={setGokKip} an={gok} disabled={!hazir} />
          <div className="t3z-alt">
            <button type="button" className="t3-btn t3z-oynat" aria-pressed={oynuyor} onClick={() => void oynat()} disabled={durum.phase === 'yukleniyor'}>
              {oynuyor ? <Pause aria-hidden className="h-4 w-4" /> : <Play aria-hidden className="h-4 w-4" />}
              <span>{oynuyor ? 'Durdur' : 'İzle'}</span>
            </button>
            <p className="t3h-not" data-yangin={guc > 0 || undefined}>
              {yangin && guc > 0 ? (
                <>
                  <b>{yangin.ad}.</b> {yangin.ozet}
                </>
              ) : olay ? (
                <>
                  <b>{tarihYaz(olay.yil)}</b> · {olay.ad}
                </>
              ) : (
                'Kaydırıcıyı sürükleyin ya da İzle’ye basın.'
              )}
            </p>
          </div>
        </section>

        {durum.phase === 'hata' ? null : kanit.acik ? <KanitLejanti liste={kanitL} onSec={setSecim} sinif="t3-kanit-zaman" /> : <Lejant ref={null} />}

        {kart ? <KaynakKarti card={kart} sources={KAYNAKLAR} onClose={() => setSecim(null)} odakla={false} /> : null}
      </div>

      <p className="sr-only" aria-live="polite">
        {oynuyor ? '' : `${yilMetni}, ${donem.ad}`}
      </p>

      <details className="t3-list">
        <summary>Olaylar ve kaynakları ({SAYI.format(olaylar.length)})</summary>
        <p>Maketteki her değişim bir olaydan: yerleşimin yeni dönemi, yangın, yapının yeni hâli, kıyı dolgusu, sur. Bir olaya basınca maket o yıla gider ve kartı açılır.</p>
        <p>
          Simge yapıların hâlleri tek tek:{' '}
          <Link href="/panel/tarih-3b/vitrin" className="underline underline-offset-4">
            Yapı vitrini
          </Link>
          {' · '}
          <Link href="/panel/tarih-3b/harita" className="underline underline-offset-4">
            Katmanlı harita
          </Link>
        </p>
        <OlayListesi olaylar={olaylar} onSec={olaySec} />
        <p className="t3-small">
          Evler temsilî: her dönemin stil karışımıyla kuralla dizildi; sayıları nüfusla orantılı değil, sıklığı gösterir. Yangın bantları kaynaklardaki tariften kaba elipsler.
        </p>
        <p className="t3-small">
          Yükselti: Copernicus DEM GLO-30 © DLR e.V. 2010–2014 ve © Airbus Defence and Space GmbH 2014–2018, Avrupa Birliği Copernicus Programı kapsamında sağlanmıştır.
          1453 kıyısı ve sur çizgileri: Sémhur, Wikimedia Commons, CC BY-SA 4.0.
        </p>
        {kiyilar ? <p className="t3-small">Kıyı parçaları: {kiyilar.meta.kaynak}</p> : null}
      </details>
    </div>
  );
}

const OlayListesi = memo(function OlayListesi({ olaylar, onSec }: { olaylar: Olay[]; onSec: (o: Olay) => void }) {
  return (
    <ol className="t3z-olaylar">
      {olaylar.map((o, i) => (
        <li key={`${o.yil}-${i}`}>
          <button type="button" onClick={() => onSec(o)}>
            <span className="t3z-yil">{tarihYaz(o.yil)}</span>
            <span className="t3z-tur" data-tur={o.tur}>
              {OLAY_TURU_ADI[o.tur]}
            </span>
            <span>{o.ad}</span>
          </button>
        </li>
      ))}
    </ol>
  );
});

function Yedek({ why }: { why: string }) {
  return (
    <div className="t3-fallback">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={varlikUrl(SAHNE_1453.veri.dir, SAHNE_1453.veri.renk)} alt="İstanbul'un kuşbakışı arazi haritası: tarihî yarımada, Haliç, Galata ve Boğaz'ın girişi" />
      <div className="t3-fallback-msg" role="alert">
        <b>Bu cihaz 3B maketi açamadı.</b> Şehrin dönem dönem değişimi aşağıdaki olay listesinde; her olayın kaynak kartı orada da açılır.
        <small>{why}</small>
      </div>
    </div>
  );
}
