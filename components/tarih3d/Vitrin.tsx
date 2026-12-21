'use client';
// /panel/tarih-3b/vitrin: yapı vitrini (Faz 4, K-64). Simge yapılar tek tek, kaide üstünde; yıl kaydırıcısı yapının o
// yıldaki hâlini gösterir, her hâlin kaynak kartı var. Uzak ayrıntı ve Yakın plan (Faz 18) düğmeleri kiti öbür ayrıntılarda gösterir.
// 3B açılmazsa hâller ve kartları yine okunur.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Image as ImageIcon, Info, X } from 'lucide-react';
import { lookOf, overall } from '@/lib/tarih3d/kanit';
import { HAL_KAYNAKLARI, SINIFLAR, YAPILAR, halAt, halKarti, vitrinKutusu, vitrinParcalari, vitrinYaricapi, yakinPlanUygun, yapiAl, yilYaz, type YapiTanim } from '@/lib/tarih3d/haller';
import { commonsSayfasi, levhalar, type Levha } from '@/lib/tarih3d/levhalar';
import type { VitrinBilgi, VitrinMotor } from './vitrinMotor';
import { KaynakKarti, LOOK_ADI } from './parcalar';
import './tarih3d.css';

type Durum = { phase: 'yukleniyor' } | { phase: 'hazir' } | { phase: 'hata'; why: string };

const BUGUN = 2026;
const sonYil = (y: YapiTanim) => y.son ?? BUGUN;

type Ayrinti = 'yakin' | 'uzak' | 'ozel';
const AYRINTI_ADI: Record<Ayrinti, string> = { yakin: 'yakın ayrıntı', uzak: 'uzak ayrıntı', ozel: 'yakın plan' };

function ilkDurum(): { yapi: YapiTanim; yil: number; ayrinti: Ayrinti; gl: boolean } {
  const p = new URLSearchParams(window.location.search);
  const yapi = yapiAl(p.get('yapi') ?? '') ?? YAPILAR[0];
  const y = Number(p.get('yil'));
  const yil = Number.isFinite(y) && p.get('yil') && halAt(yapi, y) >= 0 ? y : yapi.haller[yapi.haller.length - 1].yil;
  const a = p.get('ayrinti');
  const ayrinti: Ayrinti = a === 'uzak' || a === 'ozel' ? a : p.get('uzak') === '1' ? 'uzak' : 'yakin';
  return { yapi, yil, ayrinti, gl: p.get('gl') === '1' };
}

export function Vitrin() {
  const ilk = useMemo(() => ilkDurum(), []);
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const kunye = useRef<HTMLElement>(null);
  const panel = useRef<HTMLElement>(null);
  const motor = useRef<VitrinMotor | null>(null);
  const [durum, setDurum] = useState<Durum>({ phase: 'yukleniyor' });
  const [yapi, setYapi] = useState<YapiTanim>(ilk.yapi);
  const [yil, setYil] = useState(ilk.yil);
  const [ayrinti, setAyrinti] = useState<Ayrinti>(ilk.ayrinti);
  const [kart, setKart] = useState(false);
  const [bilgi, setBilgi] = useState<VitrinBilgi | null>(null);
  const [levha, setLevha] = useState<Levha | null>(null);
  const levhaRef = useRef<HTMLElement>(null);
  // dokunulan kütle: yapının kendisiyse kartı aç; eşlik eden yapıysa (forumdaki sütun) o yapıya geç, aynı yılda kalarak
  const secRef = useRef<(id: string) => void>(() => {});

  const i = halAt(yapi, yil);
  const hal = i >= 0 ? yapi.haller[i] : null;
  const card = useMemo(() => (i >= 0 ? halKarti(yapi, i) : null), [yapi, i]);
  const look = card ? lookOf(card) : null;
  const ilkYil = yapi.haller[0].yil;
  const son = sonYil(yapi);

  // motor bir kez kurulur
  useEffect(() => {
    if (!host.current) return;
    let alive = true;
    let m: VitrinMotor | null = null;
    const el = host.current;
    (async () => {
      try {
        const { VitrinMotor } = await import('./vitrinMotor');
        m = await VitrinMotor.create({
          host: el,
          forceWebGL: ilk.gl,
          reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onPick: (id) => secRef.current(id),
          onLost: () => alive && setDurum({ phase: 'hata', why: 'GPU bağlamı kayboldu' }),
        });
        if (!alive) {
          m.dispose();
          return;
        }
        motor.current = m;
        setDurum({ phase: 'hazir' });
      } catch (e) {
        console.warn('Yapı vitrini açılamadı:', e);
        if (alive) setDurum({ phase: 'hata', why: e instanceof Error ? e.message : String(e) });
      }
    })();
    return () => {
      alive = false;
      motor.current = null;
      m?.dispose();
    };
  }, [ilk.gl]);

  // hâl, yapı ya da ayrıntı değişince kütleyi yeniden kur
  useEffect(() => {
    const m = motor.current;
    if (durum.phase !== 'hazir' || !m || !card || !look) return;
    m.goster({ yapiId: yapi.id, parcalar: vitrinParcalari(yapi, yil, ayrinti), kutu: vitrinKutusu(yapi), kamera: yapi.kamera, yaricap: vitrinYaricapi(yapi) });
    setBilgi(m.bilgi());
  }, [durum.phase, yapi, yil, ayrinti, card, look]);

  // Telefonda başlık üstte, panel altta sahnenin bir kısmını kaplar: kamera aradaki boşluğa kurulur. Geniş ekranda
  // panel sol altta durur, yapı ortada kalır.
  useEffect(() => {
    const m = motor.current;
    const st = stage.current;
    if (durum.phase !== 'hazir' || !m || !st || !panel.current || !kunye.current) return;
    const olc = () => {
      const s = st.getBoundingClientRect();
      const p = panel.current!.getBoundingClientRect();
      const k = kunye.current!.getBoundingClientRect();
      const l = levhaRef.current?.getBoundingClientRect();
      const genis = p.width > s.width * 0.6;
      // Telefonda levha üstte (künyenin yerinde). Geniş ekranda levha sağda: yapı levhanın solunda ve sol alttaki
      // panelin üstünde kalan alana kurulur (yoksa panelin arkasına düşer).
      const ust = genis ? Math.max(k.bottom, l?.bottom ?? 0) - s.top + 8 : 0;
      m.bosluk(ust, genis || l ? s.bottom - p.top + 8 : 0, l && !genis ? s.right - l.left + 8 : 0);
    };
    olc();
    const ro = new ResizeObserver(olc);
    ro.observe(st);
    ro.observe(panel.current);
    if (levhaRef.current) ro.observe(levhaRef.current);
    return () => ro.disconnect();
  }, [durum.phase, levha]);

  // adres: paylaşılabilir görünüm (Safari replaceState sınırı için gecikmeli)
  useEffect(() => {
    const t = window.setTimeout(() => {
      const p = new URLSearchParams(window.location.search);
      p.set('yapi', yapi.id);
      p.set('yil', String(yil));
      p.delete('uzak');
      if (ayrinti !== 'yakin') p.set('ayrinti', ayrinti);
      else p.delete('ayrinti');
      window.history.replaceState(window.history.state, '', `${window.location.pathname}?${p}`);
    }, 400);
    return () => window.clearTimeout(t);
  }, [yapi, yil, ayrinti]);

  const adim = useCallback(
    (d: -1 | 1) => {
      const j = Math.min(yapi.haller.length - 1, Math.max(0, i + d));
      setYil(yapi.haller[j].yil);
    },
    [yapi, i],
  );

  // ← → hâlden hâle (kaydırıcı ya da seçim kutusu odaktayken onların kendi davranışı geçerli); Escape kartı kapatır
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return setKart(false);
      const t = e.target as HTMLElement;
      if (t.closest('input, select, textarea') || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft') adim(-1);
      else if (e.key === 'ArrowRight') adim(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [adim]);

  const yapiSec = (id: string) => {
    const y = yapiAl(id);
    if (!y) return;
    setYapi(y);
    setLevha(null);
    // aynı yılda ayaktaysa yıl kalsın: yapılar aynı yılda karşılaştırılabilsin
    if (halAt(y, yil) < 0) setYil(y.haller[y.haller.length - 1].yil);
  };

  // Kaynak kartı ile levha aynı yeri kullanır: biri açılınca öteki kapanır
  const kartAc = () => {
    setLevha(null);
    setKart(true);
  };
  const levhaAc = (l: Levha) => {
    setKart(false);
    setLevha(l);
    if (halAt(yapi, l.yil) >= 0) setYil(l.yil);
    motor.current?.bak(l.bakis, l.egim);
  };
  const yapiLevhalari = levhalar(yapi.id);
  const acikLevha = levha && levha.yapi === yapi.id ? yapiLevhalari.find((l) => l.img === levha.img) ?? null : null;

  useEffect(() => {
    secRef.current = (id: string) => {
      if (id !== yapi.id) yapiSec(id);
      kartAc();
    };
  });

  const hazir = durum.phase === 'hazir';
  const pct = (v: number) => ((v - ilkYil) / Math.max(1, son - ilkYil)) * 100;

  return (
    <div className="t3">
      <div ref={stage} className="t3-stage" data-ready={hazir || undefined}>
        <div ref={host} className="t3-canvas" />
        {durum.phase === 'yukleniyor' ? (
          <div className="t3-loading" role="status">
            <span className="t3-spinner" aria-hidden />
            Vitrin hazırlanıyor…
          </div>
        ) : null}
        {durum.phase === 'hata' ? (
          <div className="t3v-hata" role="alert">
            <b>Bu cihaz 3B vitrini açamadı.</b> Hâllerin yılları ve kaynak kartları yine okunabilir.
            <small>{durum.why}</small>
          </div>
        ) : null}

        <header ref={kunye} className="t3-kunye">
          <p className="t3-eyebrow">Deneme · {yapi.sinif ? 'Sıradan yapılar' : 'Yapı vitrini'}</p>
          <h1>{yapi.ad}</h1>
          <p className="t3-line">{hal ? `${yilYaz(hal.yil, hal.yaklasik)} · ${hal.ad}` : yapi.sinif ? 'Bu yıl için örnek yok' : 'Bu yılda ayakta değil'}</p>
        </header>

        <div className="t3-tools">
          <button type="button" className="t3-btn" aria-pressed={ayrinti === 'uzak'} onClick={() => setAyrinti((v) => (v === 'uzak' ? 'yakin' : 'uzak'))} title="Şehir görünümünde uzaktaki yapılar bu ayrıntıyla çizilir">
            Uzak ayrıntı
          </button>
          {yapi.yakinPlan ? (
            <button type="button" className="t3-btn" aria-pressed={ayrinti === 'ozel'} onClick={() => setAyrinti((v) => (v === 'ozel' ? 'yakin' : 'ozel'))} title="Yüksek seviyede şehirde yaklaşınca bu ayrıntı çizilir: pencereler, alemler, revak sütunları">
              Yakın plan
            </button>
          ) : null}
        </div>

        <section ref={panel} className="t3v-zaman" aria-label="Yapı ve yıl">
          <div className="t3v-sira">
            <label className="sr-only" htmlFor="t3v-yapi">
              Yapı
            </label>
            <select id="t3v-yapi" className="t3v-select" value={yapi.id} onChange={(e) => yapiSec(e.target.value)}>
              <optgroup label="Simge yapılar">
                {YAPILAR.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.ad} ({y.haller.length} hâl)
                  </option>
                ))}
              </optgroup>
              <optgroup label="Sıradan yapılar">
                {SINIFLAR.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.ad} ({y.haller.length} dönem)
                  </option>
                ))}
              </optgroup>
            </select>
            <button type="button" className="t3-btn" disabled={!card} aria-expanded={kart} onClick={() => (kart ? setKart(false) : kartAc())}>
              <Info aria-hidden className="h-4 w-4" />
              <span>Kaynak kartı</span>
            </button>
          </div>

          <div className="t3v-sira">
            <button type="button" className="t3v-ok" aria-label="Önceki hâl" disabled={i <= 0} onClick={() => adim(-1)}>
              <ChevronLeft aria-hidden className="h-5 w-5" />
            </button>
            <p className="t3v-oku" aria-live="polite">
              <b>{hal ? yilYaz(hal.yil, hal.yaklasik) : yilYaz(yil)}</b> {hal?.ad ?? 'Yapı yok'}
              {card && look ? (
                <small>
                  <span className="t3-swatch" data-look={look} aria-hidden /> {LOOK_ADI[look]} · genel kanıt: {overall(card)} · {yapi.sinif ? 'dönem' : 'hâl'} {i + 1}/{yapi.haller.length}
                </small>
              ) : null}
            </p>
            <button type="button" className="t3v-ok" aria-label="Sonraki hâl" disabled={i >= yapi.haller.length - 1} onClick={() => adim(1)}>
              <ChevronRight aria-hidden className="h-5 w-5" />
            </button>
          </div>

          <div className="t3v-cetvel">
            <label className="sr-only" htmlFor="t3v-yil">
              Yıl
            </label>
            <input
              id="t3v-yil"
              type="range"
              min={ilkYil}
              max={son}
              step={1}
              value={Math.min(son, Math.max(ilkYil, yil))}
              aria-valuetext={hal ? `${yil}: ${hal.ad}` : String(yil)}
              onChange={(e) => setYil(Number(e.target.value))}
            />
            <div className="t3v-isaret" aria-hidden>
              {yapi.haller.map((h, k) => (
                <span key={h.yil} style={{ left: `${pct(h.yil)}%` }} data-on={k === i || undefined} />
              ))}
            </div>
            <div className="t3v-uc" aria-hidden>
              <span>{yilYaz(ilkYil)}</span>
              <span>{son === BUGUN ? 'günümüz' : son}</span>
            </div>
          </div>
          {(yapi.eslik ?? []).map((id) => {
            const e = yapiAl(id);
            return e && halAt(e, yil) >= 0 ? (
              <button key={id} type="button" className="t3v-eslik" onClick={() => yapiSec(id)}>
                Ortadaki {e.ad} ayrı bir yapı: hâllerine geç
              </button>
            ) : null;
          })}
          {yapiLevhalari.map((l) => {
            const acik = acikLevha?.img === l.img;
            return (
              <button key={l.img} type="button" className="t3v-eslik" aria-pressed={acik} onClick={() => (acik ? setLevha(null) : levhaAc(l))}>
                <ImageIcon aria-hidden className="h-4 w-4" />
                {acik ? 'Fotoğrafı kapat' : `Fotoğrafla karşılaştır (${l.gorsel.year})`}
              </button>
            );
          })}
          {bilgi ? (
            <p className="t3v-not">
              {bilgi.triangles.toLocaleString('tr-TR')} üçgen · {ayrinti === 'ozel' && i >= 0 && !yakinPlanUygun(yapi, i) ? 'yakın ayrıntı (bu hâlin biçimi tahmin: yakın plan yok)' : AYRINTI_ADI[ayrinti]} · {bilgi.backend}
            </p>
          ) : null}
        </section>

        {acikLevha ? (
          <figure ref={levhaRef} className="t3v-levha" aria-label="Karşılaştırma fotoğrafı">
            <button type="button" className="t3-close" aria-label="Fotoğrafı kapat" onClick={() => setLevha(null)}>
              <X aria-hidden className="h-5 w-5" />
            </button>
            <picture>
              <source type="image/avif" srcSet={acikLevha.gorsel.sizes.map((x) => `/tarih/img/${acikLevha.img}-${x}.avif ${x}w`).join(', ')} sizes="(min-width: 768px) 460px, 100vw" />
              <img src={`/tarih/img/${acikLevha.img}-960.webp`} alt={acikLevha.gorsel.alt} width={acikLevha.gorsel.w} height={acikLevha.gorsel.h} decoding="async" />
            </picture>
            <figcaption>
              <span>{acikLevha.not}</span>
              <small>
                {acikLevha.gorsel.by}, {acikLevha.gorsel.year} · {acikLevha.gorsel.lic} ·{' '}
                <a href={commonsSayfasi(acikLevha.gorsel.file)} target="_blank" rel="noreferrer">
                  Commons
                  <ExternalLink aria-hidden className="ml-0.5 inline h-3 w-3" />
                </a>
              </small>
              <small>Model aynı yıla ve fotoğrafçının baktığı yöne çevrildi; çevirip yakından bakabilirsiniz.</small>
            </figcaption>
          </figure>
        ) : null}
        {kart && card ? <KaynakKarti card={card} sources={HAL_KAYNAKLARI} onClose={() => setKart(false)} odakla={false} /> : null}
      </div>

      <details className="t3-list">
        <summary>Bütün yapılar ve hâlleri</summary>
        <p>Her hâlin bir kaynak kartı var. Ölçüsü bilinmeyen ayrıntılar kartta “güçlü tahmin”, “temsilî” ya da “bilinmiyor” diye yazılı.</p>
        {[...YAPILAR, ...SINIFLAR].map((y) => (
          <section key={y.id} className="t3v-liste">
            <h2>{y.ad}</h2>
            <ul>
              {y.haller.map((h, k) => (
                <li key={h.yil}>
                  <button
                    type="button"
                    onClick={() => {
                      setYapi(y);
                      setYil(h.yil);
                      kartAc();
                      stage.current?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
                    }}
                  >
                    {yilYaz(h.yil, h.yaklasik)} · {h.ad}
                  </button>{' '}
                  <span>· {LOOK_ADI[lookOf(halKarti(y, k))]}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </details>
    </div>
  );
}
