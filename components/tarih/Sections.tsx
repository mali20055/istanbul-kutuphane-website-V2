'use client';
// Akıştaki bölümler: her an bir "perde" (en az bir ekran boyu). Metin burada, gerçek belge akışında durur
// (ekran okuyucu ve arama için); sahne arkada, aria-hidden. Etkin olan perde aydınlanır.
import Link from 'next/link';
import { Fragment, memo, type CSSProperties } from 'react';
import { DoorOpen, Play } from 'lucide-react';
import { TAG_TEXT, type Beat, type Tag } from '@/lib/tarih/film';
import { IMAGES } from '@/lib/tarih/images';
import { parseRuns, type Item } from '@/lib/tarih/timeline';
import { VIDEO_CREDIT } from './FilmMedia';
import { ERAS, eraOf, placeOf, placesOf } from '@/lib/tarih/atlas';
import { pickPlace, setEra, useAtlas } from './atlas-store';
import { CANLI } from '@/lib/tarih/canlandirma';
import { GIRIS_ADI, SAHNELER } from '@/lib/tarih/sahneler';
import { SahneListesi } from './SahneListesi';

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
 * Harf harf beliren başlık. Harfler sunucuda bölünür, CSS ile canlanır (yalnız opacity ve transform; film.css
 * `.split`). Eskiden SplitText + bulanıklık her açılışta DOM'u yeniden kuruyor, harf başına filtre boyatıyordu.
 * Ekran okuyucu düz metni okur.
 */
function Chars({ text }: { text: string }) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(' ').map((w, wi) => (
          <Fragment key={wi}>
            {wi ? ' ' : null}
            <span className="w">
              {[...w].map((c) => {
                const i = n++;
                return (
                  <span key={i} className="ch" style={{ '--i': i } as CSSProperties}>
                    {c}
                  </span>
                );
              })}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}
/** Alt satırların sırası (CSS gecikmesi). */
const after = (j: number) => ({ '--j': j }) as CSSProperties;

/** Tezhip benzeri ince süs: ortadan iki yana çizilerek açılır. */
function Ornament() {
  return (
    <svg className="film-orn mx-auto my-5 h-6 w-[260px]" viewBox="0 0 260 24" aria-hidden>
      <path pathLength={1} d="M8,12 H104 C112,12 116,4 122,4 C126,4 128,8 130,12 C132,8 134,4 138,4 C144,4 148,12 156,12 H252" />
      <path pathLength={1} d="M118,16 C122,20 126,21 130,21 C134,21 138,20 142,16" />
    </svg>
  );
}

interface SecProps {
  item: Item;
  setRef: (el: HTMLElement | null) => void;
}

/**
 * Etkin perdenin işareti (`data-on`) React'ın değil, Film'in işi: perde değişince yalnız iki öğenin niteliği
 * değişir, 125 perdenin hiçbiri yeniden çizilmez (K-39). Sunucu çıktısında yalnız açılış etkindir.
 */
const firstOn = (item: Item) => (item.id === 'acilis' ? '' : undefined);

const TitleSection = memo(function TitleSection({ item, setRef }: SecProps) {
  if (item.kind !== 'title') return null;
  const ch = item.chapter;
  return (
    <section ref={setRef} id={item.id} className="film-title-sec" data-on={firstOn(item)} aria-labelledby={`${item.id}-h`}>
      <div className="t-inner max-w-4xl">
        <p className="film-numeral">BÖLÜM {ch.num}</p>
        <h2 id={`${item.id}-h`} className="film-chtitle split mt-4">
          <Chars text={ch.title} />
        </h2>
        <Ornament />
        <p className="film-dates after tabular" style={after(0)}>
          {ch.dates}
        </p>
        <p className="after mt-6" style={after(1)}>
          <span className="film-eyebrow" style={{ color: 'var(--f-muted)' }}>
            Şehrin adı
          </span>
          <span className="film-cityname mt-1 block" lang={/[α-ω]/i.test(ch.name) ? 'grc' : undefined}>
            {ch.name}
          </span>
          {ch.nameNote ? <span className="film-namenote mt-1 block">{ch.nameNote}</span> : null}
        </p>
        {ch.rulers ? <p style={after(2)} className="after mx-auto mt-6 max-w-2xl font-sans text-[14px] leading-relaxed text-[var(--f-muted)]">{ch.rulers}</p> : null}
      </div>
    </section>
  );
});

type Iceri = (id: string, an: string) => void;
const DUZEY: Record<string, string> = { belgeli: 'Belgeli', tahmin: 'Kaynağa dayalı tahmin', temsili: 'Temsilî' };

/** Canlı sahnenin künyesi. Giriş bölümün sonunda, sahnelerin listesindedir (SahneSonu). */
function SahneNotu({ id }: { id: string }) {
  const s = SAHNELER[id];
  if (!s) return null;
  return (
    <p className="sahne-not">
      <span className="gezi-duzey" data-d={s.duzey}>
        {DUZEY[s.duzey]}
      </span>
      Canlandırma: {s.ad}, {s.tarih}. {s.ozet}
    </p>
  );
}

/** Bölümün sonu: anlatılan yerlerin içine buradan girilir. Aynı yerin başka açıları o yerin altında başlangıç noktasıdır. */
const SahneSonu = memo(function SahneSonu({ item, setRef, onIceri }: SecProps & { onIceri: Iceri }) {
  if (item.kind !== 'ic') return null;
  return (
    <section ref={setRef} id={item.id} className="film-sec" aria-labelledby={`${item.id}-h`}>
      <div className="film-card film-sahneler">
        <p className="film-eyebrow">
          {item.chapter.num} · {item.chapter.short}
        </p>
        <h3 id={`${item.id}-h`}>{item.sahneler.length > 1 ? 'Bu bölümün yerleri' : 'Bu bölümün yeri'}</h3>
        <p className="film-note">İçeri girin; yürüyerek ya da havadan dolaşın.</p>
        <ul>
          {item.sahneler.map(({ id, anlar }) => {
            const s = SAHNELER[id]!;
            return (
              <li key={id}>
                <button type="button" className="sahne-yer" onClick={() => onIceri(id, anlar[0]!)}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- hazır kare */}
                  <img src={`/tarih/sahne/${id}/kare-${anlar[0]}-dar.webp`} alt="" loading="lazy" decoding="async" width={144} height={108} />
                  <span>
                    <b>{s.ad}</b>
                    <small>{s.tarih}</small>
                    <em>
                      <DoorOpen size={16} aria-hidden /> İçeri gir
                    </em>
                  </span>
                </button>
                {anlar.length > 1 ? (
                  <p className="sahne-bas">
                    {anlar.map((a) => (
                      <button key={a} type="button" onClick={() => onIceri(id, a)}>
                        {GIRIS_ADI[a] ?? a}
                      </button>
                    ))}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
});

/** Sahnenin yanında olayın eski bir resmi, fotoğrafı ya da buluntusu: canlandırma ile kanıt yan yana. */
function Eser({ img, note }: { img: string; note: string }) {
  const m = IMAGES[img];
  if (!m) return null;
  return (
    <figure className="film-eser">
      {/* eslint-disable-next-line @next/next/no-img-element -- hazır AVIF; next/image kapalı */}
      <img src={`/tarih/img/${m.id}-${m.sizes[0]}.avif`} width={96} height={72} loading="lazy" decoding="async" alt={m.alt} />
      <figcaption>
        <Rich s={note} />
        <span>
          {m.by}, {m.year} · {m.lic}
        </span>
      </figcaption>
    </figure>
  );
}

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
      {b.note && !img ? <p className="film-note mt-3">{b.note}</p> : null}
      {b.note && img ? <p className="film-note mt-3 lg:hidden">{b.note}</p> : null}
      {/* Telefonda künye: görselin üstünde değil, burada (masaüstünde sahnede, görselin yanında) */}
      {img ? (
        <p className="film-credit-flow lg:hidden" aria-hidden="true">
          <b>{img.by}</b>, {img.year} · {img.lic} · Wikimedia Commons
        </p>
      ) : b.stage.k === 'video' ? (
        <p className="film-credit-flow lg:hidden">{VIDEO_CREDIT[b.stage.v]}</p>
      ) : null}
      {b.eser && b.stage.k === 'sahne' ? <Eser img={b.eser.img} note={b.eser.note} /> : null}
      {b.stage.k === 'sahne' ? <SahneNotu id={b.stage.id} /> : null}
      {b.card ? (
        <aside className="film-fact" role="note" aria-label="Biliyor muydunuz?">
          <span className="film-eyebrow mb-1.5 block">Biliyor muydunuz?</span>
          <div>
            <Rich s={b.card.t} />
          </div>
        </aside>
      ) : null}
    </div>
  );
}

const OpeningSection = memo(function OpeningSection({ item, setRef, onPlay, minutes }: SecProps & { onPlay: () => void; minutes: number }) {
  return (
    <section ref={setRef} id={item.id} className="film-title-sec" data-on={firstOn(item)} aria-labelledby="film-baslik">
      {/* Açılışta alt satırlar erken gelir: sayfanın ilk büyük metni (LCP) beklemesin */}
      <div className="t-inner" style={{ '--after': '0.12s' } as CSSProperties}>
        <p className="film-eyebrow after" style={after(0)}>
          İstanbul’un tarihi · on yedi bölüm
        </p>
        <h1 id="film-baslik" className="film-open-title split mt-5">
          <Chars text="Şehrin Hikâyesi" />
        </h1>
        <Ornament />
        <p style={after(1)} className="film-lede after mx-auto max-w-xl">
          Byzantion’un kuruluşundan bugüne yirmi yedi yüzyıl: aynı burunda kurulan, yıkılan, yeniden kurulan ve her çağda başka bir adla anılan bir şehir.
        </p>
        <div className="after mt-9 flex flex-col items-center gap-4" style={after(2)}>
          <button type="button" className="film-bigplay" onClick={onPlay}>
            <Play className="h-5 w-5" fill="currentColor" aria-hidden />
            İzle
            <span className="font-medium opacity-70">· {minutes} dk</span>
          </button>
          <p className="film-hint">
            ya da kendiniz kaydırın
            <span className="hidden lg:inline">
              {' '}
              · <kbd>Boşluk</kbd> oynat · <kbd>←</kbd> <kbd>→</kbd> sahne · <kbd>F</kbd> tam ekran · <kbd>S</kbd> anlatım · <kbd>M</kbd> müzik
            </span>
          </p>
        </div>
      </div>
    </section>
  );
});

const EpigraphSection = memo(function EpigraphSection({ item, setRef }: SecProps) {
  if (item.kind !== 'beat') return null;
  const b = item.beat;
  return (
    <section ref={setRef} id={item.id} className="film-title-sec" data-on={firstOn(item)}>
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
          <div className="film-text film-text-epi mx-auto mt-10 max-w-xl">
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

/** Künye: kaynaklar, harita verisi, müzik ve görsel lisansları. Kapanış haritasının altında katlanır. */
function Credits() {
  const imgs = Object.values(IMAGES);
  return (
    <>
      <div className="grid gap-y-7 font-sans text-[14.5px] leading-relaxed text-[var(--f-ink-2)]">
        <div>
          <h3 className="film-eyebrow mb-2">Araştırma ve senaryo</h3>
          <p>
            Anlatım, 134 kaynaklı bir araştırma dosyasına dayanır; tarihler ve yer bilgileri ayrıca Vikipedi’nin ilgili İngilizce ve Türkçe maddeleriyle karşılaştırıldı. Rivayet, tartışmalı ya da geç kaynaklı bilgiler sahnede öyle işaretlidir.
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
          <h3 className="film-eyebrow mb-2">Harita</h3>
          <p>
            Harita gerçek yükselti verisinden, tarayıcıda canlı çizilir; yükseklikler bir miktar abartılıdır, evler temsilîdir, yapılar görünsün diye
            büyütülmüştür. Şehrin yükseltisi GEM-15 (CC BY 4.0): <i lang="en">This dataset is produced by Google</i>. Çevrenin yükseltisi Copernicus DEM
            GLO-30:{' '}
            <i lang="en">
              produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the
              European Union and ESA; all rights reserved
            </i>
            . Çevrenin kıyısı ESA WorldCover (CC BY 4.0):{' '}
            <i lang="en">
              © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium
            </i>
            . Salacak’tan yarımada silueti Mapzen Terrarium karolarından (AWS Açık Veri); bu karoların kaynak notu:{' '}
            <i lang="en">
              Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers; SRTM terrain data courtesy
              of the U.S. Geological Survey
            </i>
            .
          </p>
          <p className="mt-3">
            Şehrin dönem kıyıları, kara ve deniz surları, Haliç zinciri: Sémhur (Ivan d’Hostingue), <i>Siege of Constantinople 1453</i>, Wikimedia Commons,
            CC BY-SA 4.0; bu çizgiler ondan uyarlandı ve aynı lisansla paylaşılır. Byzas, Severus ve Konstantin surları şematiktir.
          </p>
          <p className="mt-3">
            Lorichs panoraması (1559): Leiden Üniversitesi Kütüphanesi, kamu malı. Görsellerin bir kısmı sahneye sığsın diye kırpıldı (Dareios gravürü,
            Yılanlı Sütun çizimi, Sinan minyatürü); özgünleri künyedeki Commons sayfalarında.
          </p>
          <p className="mt-3">
            Canlı sahneler birer canlandırmadır. Mekânlar ve olaylar kaynaklardan kuruldu; bilinmeyen yerler tahminle ya da temsilî olarak tamamlandı.
            Her sahnenin künyesinde neyin belgeli, neyin temsilî olduğu yazar. Kaynaklar ve bütün modellerin künyesi:{' '}
            <Link
              href="/tarih/nasil-yapildi"
              className="underline decoration-[var(--f-line)] underline-offset-4 transition-colors hover:text-[var(--f-ink)] hover:decoration-[var(--f-gold)]"
            >
              Bu sahneler nasıl yapıldı
            </Link>
            .
          </p>
          <h3 className="film-eyebrow mb-2 mt-6">Canlandırma videoları</h3>
          <p>
            {Object.values(CANLI).map((c) => c.ad).join('; ')}. Bu videolar belge değildir: sayfanın 3B sahnelerinden ve haritasından yola çıkılarak
            yapay zekâyla (Muse Video 2, fal üzerinden) üretildi. Yüzler, kıyafetlerin ayrıntısı, evler ve saray temsilîdir.
          </p>
          <h3 className="film-eyebrow mb-2 mt-6">Anlatım</h3>
          <p>Metinleri yapay zekâ seslendirir: ElevenLabs, seslendirme sanatçısı Mustafa Silici’nin ses modeli.</p>
          <h3 className="film-eyebrow mb-2 mt-6">Fon müziği</h3>
          <p>
            <i>Anadolu Kavağı</i>: Turku (Nomads of the Silk Road),{' '}
            <a
              href="https://freemusicarchive.org/music/Turku_Nomads_of_the_Silk_Road/Alleys_of_Istanbul/04_-Anadolu_Kavagi"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[var(--f-line)] underline-offset-4 transition-colors hover:text-[var(--f-ink)] hover:decoration-[var(--f-gold)]"
            >
              <i lang="en">Alleys of Istanbul</i>
            </a>{' '}
            (2016),{' '}
            <a
              href="https://creativecommons.org/licenses/by/4.0/deed.tr"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[var(--f-line)] underline-offset-4 transition-colors hover:text-[var(--f-ink)] hover:decoration-[var(--f-gold)]"
            >
              CC BY 4.0
            </a>
            . Ses düzeyi diğer parçalarla eşitlendi.
          </p>
        </div>
      </div>
      <h3 className="film-eyebrow mb-3 mt-10">Görseller (Wikimedia Commons)</h3>
      <ol className="grid gap-y-2 font-sans text-[14px] leading-snug text-[var(--f-ink-2)]">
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
    </>
  );
}

/**
 * Kapanış: şehrin haritası. Dönem seçilir, haritadaki (ya da listedeki) bir yere dokunulunca kamera oraya iner
 * ve yerin kısa tarihi açılır. Harita sahnede (aria-hidden); aynı seçim burada düğme listesi olarak klavyeyle ve
 * ekran okuyucuyla yapılabilir.
 */
const AtlasSection = memo(function AtlasSection({ item, setRef, onJump }: SecProps & { onJump: (id: string) => void }) {
  const { era: eraId, place: placeId } = useAtlas();
  const era = eraOf(eraId);
  const place = placeOf(placeId);
  const list = placesOf(eraId);
  return (
    <section ref={setRef} id={item.id} className="film-sec film-atlas" data-on={firstOn(item)} aria-labelledby="atlas-h">
      <div className="film-card">
        {/* Bir yer seçiliyken başlık yalnız ekran okuyucuya kalır: telefonda kartın görünen üst kısmında yerin kendisi dursun */}
        <div className={place ? 'sr-only' : undefined}>
          <p className="film-eyebrow">Kapanış</p>
          <h2 id="atlas-h" className="atlas-title mt-2">
            Şehrin haritası
          </h2>
          <p className="film-note mt-2">Bir dönem seçin, sonra haritada bir yere dokunun.</p>
        </div>
        <div className="atlas-panel" aria-live="polite">
          {place ? (
            <article key={place.id}>
              <p className="film-eyebrow">
                {era.name} · {place.sub}
              </p>
              <h3 className="atlas-place mt-1">{place.name}</h3>
              <div className="film-text mt-3">
                <p>{place.text}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {place.beat ? (
                  <button type="button" className="atlas-btn atlas-btn-gold" onClick={() => onJump(place.beat!)}>
                    <Play size={15} aria-hidden fill="currentColor" />
                    Belgeselde izle
                  </button>
                ) : null}
                <button type="button" className="atlas-btn" onClick={() => pickPlace(null)}>
                  Dönemin haritasına dön
                </button>
              </div>
            </article>
          ) : (
            <div key={era.id} className="film-text mt-4">
              <p>{era.text}</p>
            </div>
          )}
        </div>
        <div className="atlas-eras mt-6" role="group" aria-label="Dönem">
          {ERAS.map((e) => (
            <button key={e.id} type="button" aria-pressed={e.id === eraId} onClick={() => setEra(e.id)}>
              <span>{e.name}</span>
              <small>{e.span}</small>
            </button>
          ))}
        </div>
        <h3 className="film-eyebrow mt-6">{list.length} yer</h3>
        <ul className="atlas-list mt-2">
          {list.map((p) => (
            <li key={p.id}>
              <button type="button" aria-pressed={p.id === placeId} onClick={() => pickPlace(p.id)}>
                {p.name}
              </button>
            </li>
          ))}
        </ul>
        <SahneListesi onJump={onJump} />
        <details className="atlas-credits mt-8">
          <summary>Künye: kaynaklar, harita verisi, müzik ve görseller</summary>
          <div className="mt-5">
            <Credits />
          </div>
        </details>
        <p className="mt-10 text-center font-display text-[22px] italic text-[var(--f-gold)]" aria-hidden>
          تمّت
        </p>
      </div>
    </section>
  );
});

const BeatSection = memo(function BeatSection({ item, setRef }: SecProps) {
  if (item.kind !== 'beat') return null;
  const ch = item.chapter;
  const label = ch ? `${ch.num} · ${ch.short}` : null;
  return (
    <section ref={setRef} id={item.id} className="film-sec" data-on={firstOn(item)} data-sahne={item.beat.stage.k === 'sahne' ? '' : undefined}>
      <Card b={item.beat} label={label} />
    </section>
  );
});

export const FilmSection = memo(function FilmSection(props: SecProps & { onPlay: () => void; onJump: (id: string) => void; onIceri: Iceri; minutes: number }) {
  const { item } = props;
  if (item.kind === 'title') return <TitleSection {...props} />;
  if (item.kind === 'ic') return <SahneSonu item={item} setRef={props.setRef} onIceri={props.onIceri} />;
  if (item.id === 'acilis') return <OpeningSection {...props} />;
  if (item.id === 'epigraf') return <EpigraphSection {...props} />;
  if (item.kind === 'beat' && item.beat.stage.k === 'atlas') return <AtlasSection item={item} setRef={props.setRef} onJump={props.onJump} />;
  return <BeatSection item={item} setRef={props.setRef} />;
});

