'use client';
// Akıştaki bölümler: her an bir "perde" (en az bir ekran boyu). Metin burada, gerçek belge akışında durur
// (ekran okuyucu ve arama için); sahne arkada, aria-hidden. Etkin olan perde aydınlanır.
import { memo, useEffect, useRef } from 'react';
import { Play } from 'lucide-react';
import { TAG_TEXT, type Beat, type Tag } from '@/lib/tarih/film';
import { IMAGES } from '@/lib/tarih/images';
import { parseRuns, type Item } from '@/lib/tarih/timeline';
import { VIDEO_CREDIT } from './FilmMedia';
import { SplitText, gsap, setupGsap } from './gsap';

const TAG_HINT: Record<Tag, string> = {
  rivayet: 'Anlatılagelen ama belgeyle doğrulanmayan bilgi',
  tartışmalı: 'Uzmanların üzerinde anlaşmadığı bilgi',
  'geç kaynak': 'Olaydan çok sonra yazılmış bir kaynağa dayanır',
  hesap: 'Bizim ölçüp hesapladığımız bir değer',
  şematik: 'Çizim yaklaşıktır, ölçekli değil',
  'tek kaynak': 'Yalnız bir kaynakta geçer',
};

export function Rich({ s }: { s: string }) {
  return (
    <>
      {s.split('\n\n').map((para, i) => (
        <p key={i}>
          {parseRuns(para).map((r, j) => (r.b ? <b key={j}>{r.t}</b> : r.i ? <i key={j}>{r.t}</i> : <span key={j}>{r.t}</span>))}
        </p>
      ))}
    </>
  );
}

/**
 * Harf harf beliren başlık (SplitText). Hareket azaltılmışsa doğrudan görünür.
 * `afterAt`: alt satırların gelişi (sn). Açılışta erken: sayfanın ilk büyük metni (LCP) beklemesin.
 */
function useSplitReveal(on: boolean, reduced: boolean, afterAt = 0.6) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || !on || reduced) return;
    setupGsap();
    const el = root.querySelector<HTMLElement>('.split');
    if (!el) return;
    const split = SplitText.create(el, { type: 'chars,words', charsClass: 'ch' });
    const tl = gsap.timeline();
    tl.fromTo(
      split.chars,
      { opacity: 0, yPercent: 38, filter: 'blur(10px)' },
      { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 1.1, stagger: 0.045, ease: 'power3.out' },
    );
    const orn = root.querySelectorAll<SVGPathElement>('.film-orn path');
    if (orn.length) tl.fromTo(orn, { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 1.4, ease: 'perde' }, 0.3);
    tl.fromTo(root.querySelectorAll('.after'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.18, ease: 'power2.out' }, afterAt);
    return () => {
      tl.kill();
      split.revert();
    };
  }, [on, reduced, afterAt]);
  return ref;
}

/** Tezhip benzeri ince süs: ortadan iki yana çizilerek açılır. */
function Ornament() {
  return (
    <svg className="film-orn mx-auto my-5 h-6 w-[260px]" viewBox="0 0 260 24" aria-hidden>
      <path d="M8,12 H104 C112,12 116,4 122,4 C126,4 128,8 130,12 C132,8 134,4 138,4 C144,4 148,12 156,12 H252" />
      <path d="M118,16 C122,20 126,21 130,21 C134,21 138,20 142,16" />
    </svg>
  );
}

interface SecProps {
  item: Item;
  on: boolean;
  reduced: boolean;
  setRef: (el: HTMLElement | null) => void;
}

const TitleSection = memo(function TitleSection({ item, on, reduced, setRef }: SecProps) {
  const ref = useSplitReveal(on, reduced);
  if (item.kind !== 'title') return null;
  const ch = item.chapter;
  return (
    <section ref={setRef} id={item.id} className="film-title-sec" data-on={on ? '' : undefined} aria-labelledby={`${item.id}-h`}>
      <div ref={ref} className="t-inner max-w-4xl">
        <p className="film-numeral">BÖLÜM {ch.num}</p>
        <h2 id={`${item.id}-h`} className="film-chtitle split mt-4">
          {ch.title}
        </h2>
        <Ornament />
        <p className="film-dates after tabular">{ch.dates}</p>
        <p className="after mt-6">
          <span className="film-eyebrow" style={{ color: 'var(--f-muted)' }}>
            Şehrin adı
          </span>
          <span className="film-cityname mt-1 block" lang={/[α-ω]/i.test(ch.name) ? 'grc' : undefined}>
            {ch.name}
          </span>
          {ch.nameNote ? <span className="mt-1 block font-serif text-[16px] italic text-[var(--f-ink-2)]">{ch.nameNote}</span> : null}
        </p>
        {ch.rulers ? <p className="after mx-auto mt-6 max-w-2xl font-sans text-[14px] leading-relaxed text-[var(--f-muted)]">{ch.rulers}</p> : null}
      </div>
    </section>
  );
});

function Card({ b, label }: { b: Beat; label: string | null }) {
  const img = b.stage.k === 'gorsel' ? IMAGES[b.stage.img] : null;
  return (
    <div className="film-card">
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        {label ? <span className="film-eyebrow">{label}</span> : null}
        {b.tag ? (
          <span className="film-tag" title={TAG_HINT[b.tag]}>
            {TAG_TEXT[b.tag]}
            <span className="sr-only">: {TAG_HINT[b.tag]}</span>
          </span>
        ) : null}
      </div>
      {b.quote ? (
        <figure className="mb-4">
          {b.quote.orig ? (
            <p className="film-quote-orig mb-2" lang={b.quote.lang}>
              {b.quote.orig}
            </p>
          ) : null}
          <blockquote className="film-quote">{b.quote.t}</blockquote>
          <figcaption className="film-quote-by mt-2">
            <Rich s={b.quote.by} />
          </figcaption>
        </figure>
      ) : null}
      {b.text ? (
        <div className="film-text">
          <Rich s={b.text} />
        </div>
      ) : null}
      {img ? (
        <p className="sr-only">
          Görsel: {img.alt}. {img.by}, {img.year}.
        </p>
      ) : null}
      {b.note && !img ? <p className="mt-3 font-serif text-[15px] italic text-[var(--f-ink-2)]">{b.note}</p> : null}
      {b.note && img ? <p className="mt-3 font-serif text-[15px] italic text-[var(--f-ink-2)] lg:hidden">{b.note}</p> : null}
      {/* Telefonda künye: görselin üstünde değil, burada (masaüstünde sahnede, görselin yanında) */}
      {img ? (
        <p className="film-credit-flow lg:hidden" aria-hidden="true">
          <b>{img.by}</b>, {img.year} · {img.lic} · Wikimedia Commons
        </p>
      ) : b.stage.k === 'video' ? (
        <p className="film-credit-flow lg:hidden">{VIDEO_CREDIT[b.stage.v]}</p>
      ) : null}
      {b.card ? (
        <aside className="film-fact" role="note" aria-label="Biliyor muydunuz?">
          <span className="film-eyebrow mb-1.5 block">Biliyor muydunuz?</span>
          <div>
            <Rich s={b.card.t} />
          </div>
          <small>
            <Rich s={b.card.src} />
          </small>
        </aside>
      ) : null}
    </div>
  );
}

const OpeningSection = memo(function OpeningSection({ item, on, reduced, setRef, onPlay, minutes }: SecProps & { onPlay: () => void; minutes: number }) {
  const ref = useSplitReveal(on, reduced, 0.12);
  return (
    <section ref={setRef} id={item.id} className="film-title-sec" data-on={on ? '' : undefined} aria-labelledby="film-baslik">
      <div ref={ref} className="t-inner">
        <p className="film-eyebrow after">İstanbul’un tarihi · on yedi bölüm</p>
        <h1 id="film-baslik" className="film-open-title split mt-5">
          Şehrin Hikâyesi
        </h1>
        <Ornament />
        <p className="after mx-auto max-w-xl font-serif text-[18px] italic leading-snug text-[var(--f-ink-2)] lg:text-[21px]">
          Bir mağaradaki çakmaktaşından on beş milyonluk metropole: aynı burun, yirmi yedi yüzyıl, onlarca ad.
        </p>
        <div className="after mt-9 flex flex-col items-center gap-4">
          <button type="button" className="film-bigplay" onClick={onPlay}>
            <Play className="h-5 w-5" fill="currentColor" aria-hidden />
            İzle
            <span className="font-medium opacity-70">· {minutes} dk</span>
          </button>
          <p className="film-hint">
            ya da kendiniz kaydırın
            <span className="hidden lg:inline">
              {' '}
              · <kbd>Boşluk</kbd> oynat · <kbd>←</kbd> <kbd>→</kbd> sahne · <kbd>F</kbd> tam ekran · <kbd>M</kbd> müzik
            </span>
          </p>
        </div>
      </div>
    </section>
  );
});

const EpigraphSection = memo(function EpigraphSection({ item, on, setRef }: SecProps) {
  if (item.kind !== 'beat') return null;
  const b = item.beat;
  return (
    <section ref={setRef} id={item.id} className="film-title-sec" data-on={on ? '' : undefined}>
      <div className="t-inner max-w-3xl">
        {b.quote ? (
          <figure>
            <p className="film-quote-orig" lang={b.quote.lang} style={{ fontSize: 'clamp(19px, 2vw, 26px)' }}>
              {b.quote.orig}
            </p>
            <blockquote className="film-quote mt-5" style={{ fontSize: 'clamp(26px, 3.4vw, 44px)' }}>
              {b.quote.t}
            </blockquote>
            <figcaption className="film-quote-by mt-4">
              <Rich s={b.quote.by} />
            </figcaption>
          </figure>
        ) : null}
        {b.text ? (
          <div className="film-text mx-auto mt-10 max-w-xl text-[var(--f-ink-2)]" style={{ fontSize: 17 }}>
            <Rich s={b.text} />
          </div>
        ) : null}
      </div>
    </section>
  );
});

const SOURCES = [
  'Herodotos, *Tarih* (1.0; 4.83–4.144; 9.81)',
  'Thukydides, *Peloponnesos Savaşı* 1.132',
  'Polybios, *Historiai* 4.38–4.44',
  'Strabon, *Geographika* 7.6.2',
  'Yaşlı Plinius, *Naturalis Historia* 4.46',
  'Prokopios, *Savaşlar* ve *Yapılar*',
  'Clavijo, 1403 elçilik anlatısı',
  'Sphrantzes, Dukas, Kritovulos, Barbaro, Tursun Bey, Aşıkpaşazade: 1453 tanıklıkları',
  'Evliya Çelebi, *Seyahatnâme* ve Osmanlı tahrir defterleri (1477)',
];

const CreditsSection = memo(function CreditsSection({ item, on, setRef }: SecProps) {
  const imgs = Object.values(IMAGES);
  return (
    <section ref={setRef} id={item.id} className="film-sec !justify-center" data-on={on ? '' : undefined} aria-labelledby="kunye-h">
      <div className="film-card mx-auto w-full max-w-3xl !opacity-100 lg:!w-[min(56rem,62vw)]" style={{ transform: 'none', filter: 'none' }}>
        <h2 id="kunye-h" className="film-chtitle text-center" style={{ fontSize: 'clamp(40px, 6vw, 72px)' }}>
          Künye
        </h2>
        <Ornament />
        <div className="grid gap-x-12 gap-y-8 font-sans text-[14px] leading-relaxed text-[var(--f-ink-2)] md:grid-cols-2">
          <div>
            <h3 className="film-eyebrow mb-2">Araştırma ve senaryo</h3>
            <p>
              Bu sayfanın her cümlesi, 134 kaynaklı bir araştırma dosyasına dayanır. Rivayet, tartışmalı ya da geç kaynaklı bilgiler sahnede öyle işaretlidir.
            </p>
            <ul className="mt-3 space-y-1">
              {SOURCES.map((s) => (
                <li key={s}>
                  <Rich s={s} />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="film-eyebrow mb-2">Harita ve videolar</h3>
            <p>
              Kabartma ve uçuşlar gerçek yükselti verisinden: Mapzen Terrarium karoları (AWS Açık Veri; SRTM, GMTED2010, ETOPO1). Videolar three.js ile bu
              veriden çizildi; yükseklikler abartılıdır.
            </p>
            <p className="mt-3">
              Kıyı çizgisi, kara ve deniz surları, Haliç zinciri: Sémhur (Ivan d’Hostingue), <i>Siege of Constantinople 1453</i>, Wikimedia Commons, CC BY-SA 4.0;
              bu çizgiler ondan uyarlandı ve aynı lisansla paylaşılır. Byzas, Severus ve Konstantin surları şematiktir.
            </p>
            <p className="mt-3">Lorichs panoraması (1559): Leiden Üniversitesi Kütüphanesi, kamu malı.</p>
            <h3 className="film-eyebrow mb-2 mt-6">Fon müziği</h3>
            <p>
              <a
                href="https://commons.wikimedia.org/wiki/File:Husseyni_Saz_Semayissi_.ogg"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[var(--f-line)] underline-offset-4 transition-colors hover:text-[var(--f-ink)] hover:decoration-[var(--f-gold)]"
              >
                Hüseynî Saz Semâîsi
              </a>
              : Hafız Kemal Bey (kemençe) ve Hayriye Hanım (ud), 20. yüzyıl başı taş plak kaydı. Gallica (Fransa Millî Kütüphanesi) aracılığıyla Wikimedia
              Commons, kamu malı. Uğultu ve cızırtı hafifçe azaltıldı.
            </p>
          </div>
        </div>
        <h3 className="film-eyebrow mb-3 mt-10">Görseller (Wikimedia Commons)</h3>
        <ol className="grid gap-x-10 gap-y-2 font-sans text-[13.5px] leading-snug text-[var(--f-ink-2)] md:grid-cols-2">
          {imgs.map((m) => (
            <li key={m.id}>
              <a
                href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(m.file.replace(/ /g, '_'))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[var(--f-line)] underline-offset-4 transition-colors hover:text-[var(--f-ink)] hover:decoration-[var(--f-gold)]"
              >
                {m.by}
              </a>
              , {m.year} · <span className="text-[var(--f-muted)]">{m.lic}</span>
            </li>
          ))}
        </ol>
        <p className="mt-12 text-center font-display text-[22px] italic text-[var(--f-gold)]">تمّت</p>
      </div>
    </section>
  );
});

const BeatSection = memo(function BeatSection({ item, on, setRef }: SecProps) {
  if (item.kind !== 'beat') return null;
  const ch = item.chapter;
  const label = ch ? `${ch.num} · ${ch.short}` : null;
  return (
    <section ref={setRef} id={item.id} className="film-sec" data-on={on ? '' : undefined}>
      <Card b={item.beat} label={label} />
    </section>
  );
});

export const FilmSection = memo(function FilmSection(props: SecProps & { onPlay: () => void; minutes: number }) {
  const { item } = props;
  if (item.kind === 'title') return <TitleSection {...props} />;
  if (item.id === 'acilis') return <OpeningSection {...props} />;
  if (item.id === 'epigraf') return <EpigraphSection {...props} />;
  if (item.id === 'kunye') return <CreditsSection {...props} />;
  return <BeatSection {...props} />;
});

