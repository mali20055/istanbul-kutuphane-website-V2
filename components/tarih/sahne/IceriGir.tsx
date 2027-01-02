'use client';
// Sahnenin içi: tam ekran gezinti. Bakış sürükleyerek, yürüyüş ve uçuş tuşlarla, yön alanıyla ya da dokunarak.
// Bilgi noktaları gerçek düğmedir; klavye ve ekran okuyucu için aynı noktalar listede de durur.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Footprints, ListTree, Send, Volume2, VolumeX, X } from 'lucide-react';
import { sahneDurum, useSahneDurum } from './durum';
import { DUZEY_ADI, type BilgiNoktasi, type SahneVeri } from './tipler';
import type { SahneMotoru } from './motor';

export function IceriGir() {
  const { gez, motor, hata } = useSahneDurum();
  if (!gez) return null;
  return <Gezinti key={gez.id} motor={motor} hata={hata} />;
}

function Gezinti({ motor, hata }: { motor: SahneMotoru | null; hata: boolean }) {
  const kutu = useRef<HTMLDivElement>(null);
  const cik = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const once = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    html.classList.add('film-gezi');
    cik.current?.focus({ preventScroll: true });
    const kay = scrollY;
    return () => {
      html.classList.remove('film-gezi');
      window.scrollTo({ top: kay, behavior: 'instant' as ScrollBehavior });
      once?.focus?.({ preventScroll: true });
    };
  }, []);
  // Esc çıkar; Tab pencerenin içinde döner
  const tus = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      sahneDurum.cik();
    } else if (e.key === 'Tab') {
      const L = [...(kutu.current?.querySelectorAll<HTMLElement>('button:not([disabled]):not([tabindex="-1"]), a[href]') ?? [])].filter((x) => x.offsetParent);
      const i = L.indexOf(document.activeElement as HTMLElement);
      if (!L.length) return;
      if (e.shiftKey ? i <= 0 : i === L.length - 1) {
        e.preventDefault();
        L[e.shiftKey ? L.length - 1 : 0]!.focus();
      }
    }
  };
  const v = motor?.sahne?.v ?? null;
  return (
    <div ref={kutu} className="gezi-kutu" role="dialog" aria-modal="true" aria-label={v ? `${v.ad}: sahnenin içi` : 'Sahnenin içi'} onKeyDown={tus}>
      {motor && v ? <Alan motor={motor} v={v} /> : <div className="gezi-bekle">{hata ? <p>Ekran kartı sahneyi açamadı. Belgesele dönüp yeniden deneyebilirsiniz; açık öbür sekmeleri kapatmak işe yarayabilir.</p> : <p aria-live="polite">Sahne açılıyor…</p>}</div>}
      <button ref={cik} type="button" className="gezi-dugme gezi-cik" onClick={() => sahneDurum.cik()}>
        <X size={20} aria-hidden /> <span>Belgesele dön</span>
      </button>
    </div>
  );
}

function Alan({ motor, v }: { motor: SahneMotoru; v: SahneVeri }) {
  const [secili, setSecili] = useState<number | null>(null);
  const [liste, setListe] = useState(false);
  const [ses, setSes] = useState(true);
  const [ipucu, setIpucu] = useState(true);
  const [kip, setKip] = useState<'yuru' | 'uc' | 'in'>('yuru');
  const [ucusHazir, setUcusHazir] = useState(false);
  const [dokun] = useState(() => window.matchMedia('(pointer: coarse)').matches);
  const nok = useRef<(HTMLButtonElement | null)[]>([]);
  const cubuk = useRef<HTMLSpanElement>(null);
  const bilgi = v.bilgi;

  useEffect(() => {
    motor.ses.ac(ses);
  }, [motor, ses]);
  useEffect(() => {
    const t = setTimeout(() => setIpucu(false), 9000);
    return () => clearTimeout(t);
  }, [ipucu]);
  const kipRef = useRef(kip);
  const gec = useCallback(() => {
    const g = motor.gezen;
    if (!g) return;
    if (g.ucus()) {
      setKip(g.kip);
      setIpucu(true);
    }
  }, [motor]);
  // Bilgi noktaları kameranın her karesinde yerine oturur (yalnız transform)
  useEffect(() => {
    motor.kareDinle((m) => {
      const g = m.gezen;
      if (g) {
        if (g.ucabilir) setUcusHazir(true);
        if (g.kip !== kipRef.current) setKip((kipRef.current = g.kip));
      }
      const w = innerWidth;
      const h = innerHeight;
      bilgi.forEach((b, i) => {
        const el = nok.current[i];
        if (!el) return;
        const e = m.ekranda(b.yer);
        // Alttaki düğme sırasının altına giren nokta gizlenir
        const gor = !!e && e.y * h < h - 96 && e.d < (b.menzil ?? 14) * (g?.kip === 'uc' ? 2 : 1);
        el.toggleAttribute('data-gor', gor);
        if (e && gor) el.style.transform = `translate(${(e.x * w).toFixed(1)}px,${(e.y * h).toFixed(1)}px) translate(-50%,-50%)`;
      });
    });
    return () => motor.kareDinle(null);
  }, [motor, bilgi]);
  // Tuşlar basılı kaldıkça yürür
  const sekme = useRef(false);
  useEffect(() => {
    // Düğmeye Tab ile gelindiyse boşluk düğmeye basar; fareyle basıldıktan sonra odak orada kalsa da boşluk yükseltir
    const fare = () => void (sekme.current = false);
    const T = /^(Key[WASDQE]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/;
    const bas = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Tab') sekme.current = true;
      if (e.code === 'KeyF') {
        if (!e.repeat) gec();
        return;
      }
      // Boşluk ve C yalnız uçarken tuşumuzdur
      const dikey = motor.gezen?.kip === 'uc' && (e.code === 'KeyC' || (e.code === 'Space' && !(sekme.current && (e.target as HTMLElement).closest('button, a'))));
      // Havalanma düğmesine klavyeyle basılınca da sıradaki boşluk yükseltir
      if (!dikey && (e.code === 'Space' || e.code === 'Enter') && (e.target as HTMLElement).closest('.gezi-kip')) sekme.current = false;
      if (!T.test(e.code) && !dikey) return;
      motor.gezen?.tus.add(e.code);
      e.preventDefault();
      setIpucu(false);
    };
    const kalk = (e: KeyboardEvent) => {
      // Düğmenin tıklaması tuş kalkınca doğar: bizim tuşumuzsa doğmasın
      if (motor.gezen?.tus.delete(e.code)) e.preventDefault();
    };
    const sil = () => motor.gezen?.tus.clear();
    window.addEventListener('keydown', bas);
    window.addEventListener('keyup', kalk);
    window.addEventListener('blur', sil);
    window.addEventListener('pointerdown', fare);
    return () => {
      window.removeEventListener('keydown', bas);
      window.removeEventListener('keyup', kalk);
      window.removeEventListener('blur', sil);
      window.removeEventListener('pointerdown', fare);
    };
  }, [motor, gec]);

  const surukle = useRef({ id: -1, x: 0, y: 0, yol: 0, t: 0 });
  const git = useCallback(
    (i: number) => {
      const b = bilgi[i];
      if (!b) return;
      setSecili(i);
      setListe(false);
      const V = motor.yonetmen.kam.position.clone().set(...b.yer);
      motor.gezen?.don(V);
    },
    [bilgi, motor],
  );
  const cubukYaz = (e: React.PointerEvent<HTMLDivElement>, bitti = false) => {
    const g = motor.gezen;
    if (!g) return;
    const r = e.currentTarget.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / (r.width * 0.36);
    let y = (e.clientY - r.top - r.height / 2) / (r.height * 0.36);
    const L = Math.hypot(x, y);
    if (L > 1) {
      x /= L;
      y /= L;
    }
    if (bitti) x = y = 0;
    g.cubuk.set(x, -y);
    if (cubuk.current) cubuk.current.style.transform = `translate(${x * 34}px,${y * 34}px)`;
  };
  const yuksel = (v: number) => () => {
    if (motor.gezen) motor.gezen.dikey = v;
    setIpucu(false);
  };
  const ucuyor = kip === 'uc';
  const sec: BilgiNoktasi | null = secili === null ? null : (bilgi[secili] ?? null);

  return (
    <>
      <div
        className="gezi-alan"
        onPointerDown={(e) => {
          if (surukle.current.id !== -1) return;
          surukle.current = { id: e.pointerId, x: e.clientX, y: e.clientY, yol: 0, t: performance.now() };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const s = surukle.current;
          if (e.pointerId !== s.id) return;
          const dx = e.clientX - s.x;
          const dy = e.clientY - s.y;
          s.x = e.clientX;
          s.y = e.clientY;
          s.yol += Math.abs(dx) + Math.abs(dy);
          motor.gezen?.bak(dx, dy, e.pointerType === 'mouse' ? 0.0032 : 0.0052);
        }}
        onPointerUp={(e) => {
          const s = surukle.current;
          if (e.pointerId !== s.id) return;
          s.id = -1;
          // Kısa dokunuş: o yere yürü
          if (s.yol < 10 && performance.now() - s.t < 400) {
            const p = motor.yerBul(e.clientX / innerWidth, e.clientY / innerHeight);
            if (p) motor.gezen?.git(p);
            setIpucu(false);
          }
        }}
        onPointerCancel={() => (surukle.current.id = -1)}
      />
      {bilgi.map((b, i) => (
        <button key={b.baslik} ref={(el) => void (nok.current[i] = el)} type="button" tabIndex={-1} className="gezi-nokta" data-sec={secili === i ? '' : undefined} onClick={() => setSecili(secili === i ? null : i)} aria-label={b.baslik}>
          <i aria-hidden />
          <span aria-hidden>{b.baslik}</span>
        </button>
      ))}
      <header className="gezi-ust">
        <p className="film-eyebrow">{v.tarih}</p>
        <h2>{v.ad}</h2>
        <p className="gezi-duzey" data-d={v.belge.duzey} title={v.belge.ozet}>
          {DUZEY_ADI[v.belge.duzey]}
        </p>
      </header>
      <div className="gezi-arac">
        {ucuyor
          ? ([
              ['Yüksel', 1, ArrowUp],
              ['Alçal', -1, ArrowDown],
            ] as const).map(([ad, v, Simge]) => (
              <button
                key={ad}
                type="button"
                className="gezi-dugme gezi-tek"
                aria-label={ad}
                onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), yuksel(v)())}
                onPointerUp={yuksel(0)}
                onPointerCancel={yuksel(0)}
                onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && (e.preventDefault(), yuksel(v)())}
                onKeyUp={yuksel(0)}
                onBlur={yuksel(0)}
              >
                <Simge size={20} aria-hidden />
              </button>
            ))
          : null}
        <button type="button" className="gezi-dugme gezi-kip" aria-pressed={ucuyor} disabled={!ucusHazir} aria-disabled={kip === 'in' || undefined} onClick={() => kip !== 'in' && gec()} title={ucusHazir ? 'F tuşu' : 'Uçuş hazırlanıyor'}>
          {ucuyor ? <Footprints size={20} aria-hidden /> : <Send size={20} aria-hidden />}
          <span>{ucuyor ? 'Yere in' : 'Havalan'}</span>
        </button>
        <button type="button" className="gezi-dugme" aria-pressed={ses} onClick={() => setSes(!ses)} aria-label={ses ? 'Sesi kapat' : 'Sesi aç'}>
          {ses ? <Volume2 size={20} aria-hidden /> : <VolumeX size={20} aria-hidden />}
        </button>
        <button type="button" className="gezi-dugme" aria-expanded={liste} onClick={() => setListe(!liste)}>
          <ListTree size={20} aria-hidden /> <span>Burada neler var?</span>
        </button>
      </div>
      {liste ? (
        <div className="gezi-panel">
          <p className="gezi-ozet">{v.belge.ozet}</p>
          <ul>
            {bilgi.map((b, i) => (
              <li key={b.baslik}>
                <button type="button" onClick={() => git(i)}>
                  {b.baslik}
                  <small>{DUZEY_ADI[b.duzey]}</small>
                </button>
              </li>
            ))}
          </ul>
          {v.belge.temsili.length ? <p className="gezi-temsili">Temsilî olanlar: {v.belge.temsili.join('; ')}.</p> : null}
        </div>
      ) : sec ? (
        <div className="gezi-panel" aria-live="polite">
          <button type="button" className="gezi-kapa" onClick={() => setSecili(null)} aria-label="Bilgiyi kapat">
            <X size={18} aria-hidden />
          </button>
          <p className="gezi-duzey" data-d={sec.duzey}>
            {DUZEY_ADI[sec.duzey]}
          </p>
          <h3>{sec.baslik}</h3>
          <p>{sec.metin}</p>
          <p className="gezi-kaynak">
            Kaynak:{' '}
            {sec.kaynak.map((k, i) => (
              <span key={k.ad}>
                {i ? '; ' : ''}
                {k.url ? (
                  <a href={k.url} target="_blank" rel="noreferrer">
                    {k.ad}
                  </a>
                ) : (
                  k.ad
                )}
              </span>
            ))}
          </p>
        </div>
      ) : null}
      {dokun ? (
        <div className="gezi-cubuk" aria-hidden onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), cubukYaz(e), setIpucu(false))} onPointerMove={(e) => e.buttons && cubukYaz(e)} onPointerUp={(e) => cubukYaz(e, true)} onPointerCancel={(e) => cubukYaz(e, true)}>
          <span ref={cubuk} />
        </div>
      ) : null}
      <p className="gezi-ipucu" data-gor={ipucu ? '' : undefined}>
        {ucuyor
          ? dokun
            ? 'Soldaki halka baktığınız yöne uçurur; oklarla yükselip alçalırsınız.'
            : 'W A S D baktığınız yöne uçurur. Boşluk yükseltir, C alçaltır, Shift hızlandırır. Yere inmek için F.'
          : dokun
            ? 'Bakmak için ekranı sürükleyin, yürümek için soldaki halkayı itin ya da yere dokunun.'
            : 'Bakmak için sürükleyin. Yürümek için W A S D ya da ok tuşları, hızlanmak için Shift. Havalanmak için F.'}
      </p>
    </>
  );
}
