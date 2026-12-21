'use client';
// “Şehirde gez” (Faz 8, K-69): belgeselin kapanışındaki atlasın 3B kipi. Tam ekran bir katman; altında Faz 7'nin
// zaman şehri. Dönem seçilince maket o yıla geçer ve kamera dönemin şehrine uçar; yerin iğnesine ya da listedeki
// adına dokununca kamera oraya iner, yerin kısa tarihi açılır. Sürükleme harita gibidir (tek parmak kaydırır, iki
// parmak döndürür); aynısı klavyeyle (oklar, + −, Q E, Page Up/Down) ve ekran düğmeleriyle yapılır (WCAG 2.5.7).
// Yer listesi sahnenin HTML ikizidir: ekran okuyucu ve 3B açılmayan cihaz aynı yerleri okur. Dönem ve yer seçimi
// kapanış haritasıyla ortak durumdadır (atlas-store): katman kapanınca 2B harita aynı yerde kalır.
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Minus, Move, Play, Plus, RotateCcw, RotateCw, Search, X } from 'lucide-react';
import { ERAS, eraOf, type EraId } from '@/lib/tarih/atlas';
import { pickPlace, setEra, useAtlas } from '@/components/tarih/atlas-store';
import { bugunAtifi } from '@/lib/tarih3d/bugun';
import { GEZ_DONEMLERI, YER_YARICAP, donemYerleri, gezAra, gezYeri, haritaKonum, haritadanXZ, tusEylemi, type GezEylem } from '@/lib/tarih3d/gez';
import { gecisSuresi, ZAMAN_KAYNAKLARI } from '@/lib/tarih3d/zaman';
import { yildakiNesneler, zamanKarti } from '@/lib/tarih3d/zamanOlay';
import { kanitListesi } from '@/lib/tarih3d/kanitKatmani';
import { HAL_KAYNAKLARI } from '@/lib/tarih3d/haller';
import { SAHNE_1453 } from '@/lib/tarih3d/sahne1453';
import { varlikUrl } from '@/lib/tarih3d/varlik';
import { SEVIYELER, okuSeviye, tahminEt } from './kalite';
import { KaynakKarti } from './parcalar';
import { KanitDugmesi, KanitLejanti, useKanit } from './KanitKatmani';
import { GokSecimi, useGok } from './GokSecimi';
import type { GokKip } from '@/lib/tarih3d/gokIsik';
import { filmRead } from '@/components/tarih/fonts';
import type { Motor } from './motor';
import type { ZamanSahne } from './zamanSahne';
import './tarih3d.css';
import './gez.css';

type Props = {
  onClose: () => void;
  /** Yerin belgeseldeki anına git (katman kapanır). */
  onJump: (beat: string) => void;
};

type Durum = { phase: 'yukleniyor'; step: string } | { phase: 'hazir' } | { phase: 'hata'; why: string };
const KOPTU = 'GPU bağlamı kayboldu';

const KAYNAKLAR = { ...HAL_KAYNAKLARI, ...ZAMAN_KAYNAKLARI };
const YIL = new Intl.NumberFormat('tr-TR', { useGrouping: false });
const yilYaz = (y: number) => (y < 0 ? `MÖ ${YIL.format(-y)}` : YIL.format(y));

const ADIMLAR: { e: GezEylem; label: string; Icon: typeof ChevronUp; area: string }[] = [
  { e: 'ileri', label: 'İleri kaydır', Icon: ChevronUp, area: 'u' },
  { e: 'sol', label: 'Sola kaydır', Icon: ChevronLeft, area: 'l' },
  { e: 'sag', label: 'Sağa kaydır', Icon: ChevronRight, area: 'r' },
  { e: 'geri', label: 'Geri kaydır', Icon: ChevronDown, area: 'd' },
  { e: 'yaklas', label: 'Yaklaş', Icon: Plus, area: 'zi' },
  { e: 'uzaklas', label: 'Uzaklaş', Icon: Minus, area: 'zo' },
  { e: 'solaDon', label: 'Sola dön', Icon: RotateCcw, area: 'rl' },
  { e: 'sagaDon', label: 'Sağa dön', Icon: RotateCw, area: 'rr' },
];

/** Sahnedeki yer iğnesi; fareyle ya da dokunarak seçilir (klavye ve ekran okuyucu paneldeki listeyi kullanır). */
const Igne = memo(function Igne({ id, ad, secili, kayit }: { id: string; ad: string; secili: boolean; kayit: (id: string, el: HTMLElement | null) => void }) {
  const ref = useCallback((b: HTMLButtonElement | null) => kayit(id, b), [id, kayit]);
  return (
    <button ref={ref} type="button" tabIndex={-1} className="t3-label gz-pin" data-sec={secili || undefined} onClick={() => pickPlace(id)}>
      {ad}
    </button>
  );
});

export function Gez({ onClose, onJump }: Props) {
  const { era, place } = useAtlas();
  const kok = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const baslik = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLElement>(null);
  const alt = useRef<HTMLDivElement>(null);
  const kanitPanel = useRef<HTMLElement>(null);
  const kanitDugme = useRef<HTMLDivElement>(null);
  const isaret = useRef<SVGGElement>(null);
  const motor = useRef<Motor | null>(null);
  const sahne = useRef<ZamanSahne | null>(null);
  const pinEls = useRef(new Map<string, HTMLElement | null>());
  const azalt = useRef(false);
  const [ilkYil] = useState(() => gezYeri(place)?.yil ?? GEZ_DONEMLERI[era].yil);
  const yilRef = useRef(ilkYil);
  const onceki = useRef<{ era: EraId; place: string | null } | null>(null);
  const [durum, setDurum] = useState<Durum>({ phase: 'yukleniyor', step: 'Şehrin evleri diziliyor' });
  // GPU bağlamı yolda koparsa (telefonda uzun arka plan, sürücü sıfırlanması) maket “Yeniden dene” ile baştan kurulur
  const [deneme, setDeneme] = useState(0);
  const [yil, setYilGoster] = useState(ilkYil);
  const [kart, setKart] = useState<string | null>(null);
  // Dönem değişince açık kaynak kartı kapanır (çizim sırasında; efektle değil)
  const [kartDonemi, setKartDonemi] = useState(era);
  if (kartDonemi !== era) {
    setKartDonemi(era);
    setKart(null);
  }
  const [sorgu, setSorgu] = useState('');
  const [kumanda, setKumanda] = useState(false);
  const [ipucuBitti, setIpucuBitti] = useState(false);
  const [dokunmatik] = useState(() => window.matchMedia('(pointer: coarse)').matches);
  const hazir = durum.phase === 'hazir';
  const [gokKip, setGokKip] = useState<GokKip>('maket');
  const gok = useGok(motor, hazir, yil, gokKip);
  const kanit = useKanit(motor, hazir, azalt, false);
  const kanitYili = Math.round(yil);
  const kanitL = useMemo(() => (kanit.acik ? kanitListesi(yildakiNesneler(kanitYili), (id) => zamanKarti(id, kanitYili)) : null), [kanit.acik, kanitYili]);

  const donem = eraOf(era);
  const gd = GEZ_DONEMLERI[era];
  const yer = gezYeri(place);
  const yerler = useMemo(() => donemYerleri(era), [era]);
  const sonuc = useMemo(() => gezAra(sorgu), [sorgu]);
  const kaynakKarti = useMemo(() => (kart ? zamanKarti(kart, yil) : null), [kart, yil]);
  // Ekran okuyucuya: seçilen yer ya da dönem (yükleme bitince)
  const duyuru = !hazir ? '' : yer ? `${yer.name} seçildi.` : `${donem.name}, ${yilYaz(gd.yil)}.`;

  // Sayfanın geri kalanı katman açıkken erişilmez ve kaymaz; kapanınca eski hâline döner
  useEffect(() => {
    const root = kok.current;
    if (!root) return;
    const kapatilan: HTMLElement[] = [];
    for (const el of Array.from(document.body.children)) {
      if (el === root || !(el instanceof HTMLElement) || el.inert) continue;
      el.inert = true;
      kapatilan.push(el);
    }
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = 'hidden';
    baslik.current?.focus();
    return () => {
      for (const el of kapatilan) el.inert = false;
      html.style.overflow = overflow;
    };
  }, []);

  // Motor ve zaman şehri: bir kez kurulur
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let m: Motor | null = null;
    let z: ZamanSahne | null = null;
    (async () => {
      try {
        azalt.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const seviye = okuSeviye() ?? tahminEt();
        const [{ zamanYukle }, { Motor }, { ZamanSahne }] = await Promise.all([import('./yukle'), import('./motor'), import('./zamanSahne')]);
        const data = await zamanYukle(SAHNE_1453, SEVIYELER[seviye].density);
        if (!alive) return;
        setDurum({ phase: 'yukleniyor', step: 'Maket kuruluyor' });
        m = await Motor.create({
          host: el,
          seviye,
          forceWebGL: new URLSearchParams(location.search).get('gl') === '1',
          reducedMotion: azalt.current,
          interactive: true,
          gez: true,
          onPick: (c) => setKart(c),
          onKamera: (k) => {
            const g = isaret.current;
            if (!g) return;
            const [u, v] = haritaKonum(k.x, k.z);
            g.setAttribute('transform', `translate(${(u * 1166).toFixed(1)} ${(v * 1000).toFixed(1)}) rotate(${((k.bearing + 180) % 360).toFixed(1)})`);
          },
          onLost: () => alive && setDurum({ phase: 'hata', why: KOPTU }),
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
        motor.current = m;
        sahne.current = z;
        // yalnız geliştirmede: tarayıcı denemeleri çizim sayılarını okusun
        if (process.env.NODE_ENV === 'development') Object.assign(window, { __gezMotor: m, __gezSahne: z });
        pinEls.current.forEach((b, k) => m!.setLabelEl(k, b));
        setDurum({ phase: 'hazir' });
      } catch (e) {
        console.warn('Şehirde gez açılamadı:', e);
        if (alive) setDurum({ phase: 'hata', why: e instanceof Error ? e.message : String(e) });
      }
    })();
    return () => {
      alive = false;
      sahne.current = null;
      motor.current = null;
      z?.birak();
      m?.dispose();
    };
  }, [deneme]);

  const yenidenDene = () => {
    onceki.current = null; // kamera dönemin görünümüne yeniden otursun
    setDurum({ phase: 'yukleniyor', step: 'Maket yeniden kuruluyor' });
    setDeneme((d) => d + 1);
  };

  /** Yıla geç: akarak (hareket azaltmada solarak ve anında). */
  const yilaGec = useCallback((hedef: number) => {
    const z = sahne.current;
    if (!z || Math.round(yilRef.current) === hedef) return;
    const goster = (y: number) => {
      yilRef.current = y;
      setYilGoster(Math.round(y));
    };
    if (azalt.current) {
      host.current?.animate([{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 420, easing: 'ease-in-out' });
      z.dur();
      z.setYil(hedef);
      goster(hedef);
      return;
    }
    void z.git(hedef, gecisSuresi(yilRef.current, hedef, false), goster);
  }, []);

  // Dönem ya da yer değişince: yıl, kamera, iğneler
  useEffect(() => {
    const m = motor.current;
    if (!hazir || !m) return;
    const o = onceki.current;
    onceki.current = { era, place };
    const d = GEZ_DONEMLERI[era];
    const p = gezYeri(place);
    const donemDegisti = !o || o.era !== era;
    if (!o) m.jump(d.kamera);
    if (donemDegisti) {
      m.setLabels(donemYerleri(era).map((y) => ({ key: y.id, lat: y.ll[0], lon: y.ll[1], h: 36, level: 1, oncelik: 1 })));
    }
    if (p) {
      yilaGec(p.yil);
      m.odakla(p.x, p.z, YER_YARICAP);
    } else if (donemDegisti) {
      yilaGec(d.yil);
      if (o) m.flyTo(m.presetPoz(d.kamera), 1800);
    }
  }, [era, place, hazir, yilaGec]);

  // Etiketler panelin, haritanın ve düğmelerin altına girmesin; görünüm panelin dışında ortalansın
  useEffect(() => {
    const m = motor.current;
    if (!hazir || !m) return;
    const hesap = () => {
      const r = kok.current?.getBoundingClientRect();
      const pr = panel.current?.getBoundingClientRect();
      if (!r || !pr) return;
      const yan = pr.height > r.height * 0.6; // masaüstü: panel solda
      m.setSafe(yan ? { x: pr.right - r.left, y: 0, w: r.right - pr.right, h: r.height } : { x: 0, y: 0, w: r.width, h: pr.top - r.top });
      m.setBlockers([panel.current, alt.current, kanitDugme.current, kanitPanel.current]);
    };
    hesap();
    const ro = new ResizeObserver(hesap);
    if (panel.current) ro.observe(panel.current);
    if (kok.current) ro.observe(kok.current);
    return () => ro.disconnect();
  }, [hazir, kumanda, kanit.acik]);

  // Dokunmatik ekranda bir kez ipucu
  const ipucu = hazir && dokunmatik && !ipucuBitti;
  useEffect(() => {
    if (!hazir || !dokunmatik) return;
    const t = setTimeout(() => setIpucuBitti(true), 6000);
    return () => clearTimeout(t);
  }, [hazir, dokunmatik]);

  const adim = useCallback((e: GezEylem) => motor.current?.adim(e), []);
  const kanitDegis = kanit.degis;
  // İğnenin öğesi motora bir kez bildirilir (her çizimde yeniden bağlanırsa motor ölçüsünü her karede yeniden alır)
  const igneKaydet = useCallback((id: string, el: HTMLElement | null) => {
    pinEls.current.set(id, el);
    motor.current?.setLabelEl(id, el);
  }, []);

  // Klavye pencere düzeyinde, yakalama evresinde: odak katmandan düşse de (ör. basılan düğme kaybolunca) tuşlar
  // katmana gelir ve belgeselin kısayolları (boşluk, oklar, F, M; pencerede dinlenir) hiç çalışmaz.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation();
      const t = e.target as HTMLElement | null;
      const icinde = !!t && !!kok.current?.contains(t);
      if (!icinde) baslik.current?.focus({ preventScroll: true });
      if (e.key === 'Escape') {
        e.preventDefault();
        if (t instanceof HTMLInputElement && t.type === 'search' && t.value) setSorgu('');
        else if (kart) setKart(null);
        else onClose();
        return;
      }
      if ((icinde && t!.closest('input, textarea, select')) || e.altKey || e.ctrlKey || e.metaKey) return;
      if ((e.key === 'k' || e.key === 'K') && hazir) {
        e.preventDefault();
        kanitDegis();
        return;
      }
      const a = tusEylemi(e.key);
      if (!a || !hazir) return;
      e.preventDefault();
      adim(a);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [hazir, kart, onClose, adim, kanitDegis]);

  // Yer seçilince odak yerin başlığına; listeye dönünce dönemin başlığına (basılan düğme kaybolur, odak düşmesin)
  const yerBaslik = useRef<HTMLHeadingElement>(null);
  const oncekiYer = useRef(place);
  useEffect(() => {
    if (oncekiYer.current === place) return;
    const odakIcerde = kok.current?.contains(document.activeElement) && document.activeElement !== document.body;
    const kayip = !document.activeElement || document.activeElement === document.body;
    oncekiYer.current = place;
    if (!odakIcerde && !kayip) return;
    (place ? yerBaslik.current : baslik.current)?.focus({ preventScroll: true });
  }, [place]);

  const haritayaDokun = (e: React.PointerEvent<HTMLDivElement>) => {
    const m = motor.current;
    if (!m) return;
    const r = e.currentTarget.getBoundingClientRect();
    const [x, z] = haritadanXZ((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    const p = m.poz();
    m.flyTo({ ...p, x, z }, 900);
  };

  const elleYil = (v: number) => {
    const z = sahne.current;
    if (!z) return;
    z.dur();
    z.setYil(v);
    yilRef.current = v;
    setYilGoster(v);
  };

  const liste = sorgu.trim() ? sonuc : yerler;

  const icerik = (
    <div ref={kok} className={`t3 gz ${filmRead.variable}`} role="dialog" aria-modal="true" aria-labelledby="gz-h" data-ready={hazir || undefined}>
      <div className="gz-sahne">
        <div ref={host} className="t3-canvas" onPointerDown={() => setIpucuBitti(true)} />
        <div className="t3-labels" hidden={!hazir} aria-hidden>
          {yerler.map((p) => (
            <Igne key={p.id} id={p.id} ad={p.name} secili={p.id === place} kayit={igneKaydet} />
          ))}
        </div>
        {durum.phase === 'yukleniyor' ? (
          <div className="t3-loading" role="status">
            <span className="t3-spinner" aria-hidden />
            {durum.step}…
          </div>
        ) : null}
        {durum.phase === 'hata' ? (
          <div className="gz-hata" role="alert">
            {durum.why === KOPTU ? (
              <>
                <p>3B maket durdu: ekran kartıyla bağlantı koptu.</p>
                <p className="gz-kucuk">Bu, uzun süre arka planda kalan sekmelerde olabilir. Yerlerin listesi panelde duruyor.</p>
                <button type="button" className="t3-btn t3-btn-gold" onClick={yenidenDene}>
                  Yeniden dene
                </button>
              </>
            ) : (
              <>
                <p>Bu cihazda 3B maket açılamadı.</p>
                <p className="gz-kucuk">Yerlerin listesi ve kısa tarihleri panelde; kapatınca 2B haritayla devam edebilirsiniz.</p>
              </>
            )}
          </div>
        ) : null}
      </div>

      <aside ref={panel} className="gz-panel" aria-label="Dönem ve yerler">
        <header className="gz-bas">
          <p className="t3-eyebrow">Şehirde gez</p>
          <h2 id="gz-h" ref={baslik} tabIndex={-1}>
            {donem.name}
          </h2>
          <p className="gz-yil">
            <b>{yilYaz(yil)}</b> · {donem.span}
          </p>
        </header>

        <div className="gz-donemler" role="group" aria-label="Dönem">
          {ERAS.map((e) => (
            <button key={e.id} type="button" aria-pressed={e.id === era} onClick={() => setEra(e.id)}>
              {e.name}
            </button>
          ))}
        </div>

        <GokSecimi kip={gokKip} onKip={setGokKip} an={gok} disabled={!hazir} />

        <div className="gz-govde">
          {yer ? (
            <article className="gz-yer">
              <p className="t3-eyebrow">
                {eraOf(yer.era).name} · {yer.sub}
              </p>
              <h3 ref={yerBaslik} tabIndex={-1}>
                {yer.name}
              </h3>
              <p>{yer.text}</p>
              <div className="gz-yer-dugmeler">
                {yer.beat ? (
                  <button type="button" className="t3-btn t3-btn-gold" onClick={() => onJump(yer.beat!)}>
                    <Play aria-hidden className="h-4 w-4" fill="currentColor" />
                    Belgeselde izle
                  </button>
                ) : null}
                <button type="button" className="t3-btn" onClick={() => pickPlace(null)}>
                  Listeye dön
                </button>
              </div>
            </article>
          ) : (
            <>
              <label className="gz-ara">
                <Search aria-hidden className="h-4 w-4" />
                <span className="sr-only">Yer ara</span>
                <input type="search" value={sorgu} onChange={(e) => setSorgu(e.target.value)} placeholder="Yer ara: Ayasofya, köprü…" autoComplete="off" enterKeyHint="search" />
              </label>
              <label className="gz-kaydir">
                <span>Yıl</span>
                <input
                  type="range"
                  min={gd.aralik[0]}
                  max={gd.aralik[1]}
                  step={1}
                  value={Math.min(Math.max(yil, gd.aralik[0]), gd.aralik[1])}
                  aria-valuetext={yilYaz(yil)}
                  disabled={!hazir}
                  onChange={(e) => elleYil(Number(e.target.value))}
                />
              </label>
              <h3 className="gz-say">{sorgu.trim() ? (liste.length ? `${liste.length} sonuç` : 'Sonuç yok') : `${liste.length} yer`}</h3>
              <ul className="gz-liste">
                {liste.map((p) => (
                  <li key={p.id}>
                    <button type="button" aria-pressed={p.id === place} onClick={() => pickPlace(p.id)}>
                      <span>{p.name}</span>
                      <small>{sorgu.trim() && p.era !== era ? `${eraOf(p.era).name} · ${p.sub}` : p.sub}</small>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="gz-kucuk gz-yardim">
                Sürükleyerek kaydırın; sağ tuşla ya da iki parmakla döndürün. Klavye: oklar kaydırır, + − yaklaştırır, Q E döndürür.
              </p>
            </>
          )}
        </div>
        <p className="gz-kucuk gz-kunye">Maket kaynaklara dayalı bir canlandırma; evler, gemiler, insanlar ve martılar temsilî. Yapıya dokununca kaynak kartı açılır.{kanit.acik ? ' Kanıt katmanı açık: renk ve desen neyin bilindiğini gösterir.' : ''}{bugunAtifi(yil) ? ' Bugünkü binaların izleri © OpenStreetMap katkıcıları (ODbL).' : ''}</p>
      </aside>

      <div ref={alt} className="gz-alt" data-kumanda={kumanda || undefined} hidden={durum.phase === 'hata'}>
        <div className="gz-harita" onPointerDown={haritayaDokun} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- maketin kendi dokusu, zaten önbellekte */}
          <img src={varlikUrl('1453', 'renk.webp')} alt="" draggable={false} />
          <svg viewBox="0 0 1166 1000" preserveAspectRatio="none">
            {yerler.map((p) => {
              const [u, v] = haritaKonum(p.x, p.z);
              return <circle key={p.id} cx={u * 1166} cy={v * 1000} r={p.id === place ? 26 : 16} data-sec={p.id === place || undefined} />;
            })}
            <g ref={isaret} className="gz-isaret">
              <path d="M0 -70 L34 10 L-34 10 Z" />
              <circle r={18} />
            </g>
          </svg>
        </div>
        <div id="gz-kumanda" className="gz-kumanda" role="group" aria-label="Haritayı düğmelerle gez">
          {ADIMLAR.map(({ e, label, Icon, area }) => (
            <button key={e} type="button" aria-label={label} title={label} style={{ gridArea: area }} disabled={!hazir} onClick={() => adim(e)}>
              <Icon aria-hidden className="h-5 w-5" />
            </button>
          ))}
        </div>
        <button type="button" className="gz-kumanda-ac t3-btn" aria-expanded={kumanda} aria-controls="gz-kumanda" onClick={() => setKumanda((v) => !v)}>
          <Move aria-hidden className="h-4 w-4" />
          <span>Düğmeler</span>
        </button>
      </div>

      <div ref={kanitDugme} className="gz-kanit-ac" hidden={durum.phase === 'hata'}>
        <KanitDugmesi acik={kanit.acik} onDegis={kanit.degis} disabled={!hazir} />
      </div>
      {kanit.acik && durum.phase !== 'hata' ? <KanitLejanti ref={kanitPanel} liste={kanitL} onSec={setKart} sinif="gz-kanit" /> : null}

      <button type="button" className="gz-kapat" onClick={onClose} aria-label="Şehirde gezi kapat">
        <X aria-hidden className="h-5 w-5" />
      </button>

      {ipucu ? (
        <p className="gz-ipucu" aria-hidden>
          Bir parmakla kaydırın · iki parmakla döndürüp yaklaşın
        </p>
      ) : null}

      {kaynakKarti ? <KaynakKarti card={kaynakKarti} sources={KAYNAKLAR} onClose={() => setKart(null)} odakla={false} /> : null}

      <p className="sr-only" aria-live="polite">
        {duyuru}
      </p>
    </div>
  );

  return createPortal(icerik, document.body);
}
