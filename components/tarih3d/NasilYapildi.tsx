// “Bu sahne nasıl yapıldı” (Faz 14, K-75): 3B maketin yöntemi ve dürüstlük kaydı (paradata). Sunucuda çizilir,
// JavaScript gerekmez (başlık dışında). Kartlar, tartışmalar ve kaynaklar koddaki kartlardan üretilir.
import type { ReactNode } from 'react';
import Link from 'next/link';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import { ASPECT_LABEL, EVIDENCE_HINT, EVIDENCE_ORDER, overall, type Card, type Evidence, type GorselEtiket } from '@/lib/tarih3d/kanit';
import { DESEN_ADI, GORSEL_ETIKET_IPUCU, KANIT_ADI, KANIT_DESEN, KANIT_RENK, KURULUS, gorselEtiketler, renkHex, type KurulusTuru } from '@/lib/tarih3d/kanitKatmani';
import { donemYaz, duzeySayilari, icNotsuz, kartGruplari, tartismalar, tumKaynaklar } from '@/lib/tarih3d/nasilYapildi';
import './kanit.css';
import './nasil.css';

const INNER = 'max-w-[1100px] px-4 md:px-6 xl:px-10';
const NF = new Intl.NumberFormat('tr-TR');

const LINK = 'underline decoration-line-strong underline-offset-4 transition-colors hover:text-gold hover:decoration-gold';

function Ornek({ d }: { d: Evidence }) {
  return <span className="t3-kanit-ornek" data-desen={KANIT_DESEN[d]} style={{ ['--c' as string]: renkHex(KANIT_RENK[d]) }} aria-hidden />;
}

function Bolum({ id, eyebrow, title, intro, children }: { id: string; eyebrow: string; title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-b`} className="scroll-mt-24 pt-14 first:pt-8 md:pt-20">
      <p className="t-eyebrow text-gold">{eyebrow}</p>
      <h2 id={`${id}-b`} className="mt-1.5 font-display text-[28px] font-semibold leading-tight text-ink md:text-[36px]">
        {title}
      </h2>
      {intro ? <div className="mt-3 max-w-[68ch] space-y-3 font-serif text-[17px] leading-relaxed text-ink-2">{intro}</div> : null}
      {children ? <div className="mt-6">{children}</div> : null}
    </section>
  );
}

const ETIKETLER: GorselEtiket[] = ['canlandırma', 'temsilî', 'varsayım', 'bugünden'];
const KURULUS_SIRASI: KurulusTuru[] = ['US', 'USVs', 'USVn', 'yok'];

export function NasilYapildi() {
  const gruplar = kartGruplari();
  const sayilar = duzeySayilari(gruplar);
  const toplam = Object.values(sayilar).reduce((a, b) => a + b, 0);
  const tartisma = tartismalar(gruplar);
  const kaynaklar = tumKaynaklar();
  const no = new Map(kaynaklar.map((s, i) => [s.id, i + 1]));

  // Kart listesi 166 kart, ~600 iddia: tekrar eden öğeler kısa sınıflarla (nasil.css), sayfa hafif kalsın
  const atif = (ids: readonly string[]) => {
    const n = [...new Set(ids)].map((id) => no.get(id)).filter((x): x is number => !!x).sort((a, b) => a - b);
    if (!n.length) return null;
    return (
      <span className="ny-atif">
        {' ['}
        {n.map((x, i) => (
          <span key={x}>
            {i ? ', ' : ''}
            <a href={`#kaynak-${x}`}>{x}</a>
          </span>
        ))}
        ]
      </span>
    );
  };

  const kart = (c: Card) => {
    const d = overall(c);
    const et = gorselEtiketler(c);
    return (
      <li key={c.id} className="ny-kart">
        <h4>
          {c.name} <small>{donemYaz(c)}</small>{' '}
          <span className="ny-duzey">
            <Ornek d={d} />
            {KANIT_ADI[d]}
          </span>
          {et.length ? <small> {et.join(' · ')}</small> : null}
        </h4>
        <p>{icNotsuz(c.summary)}</p>
        <ul>
          {c.claims.map((cl, i) => (
            <li key={i}>
              <b>{ASPECT_LABEL[cl.aspect]}</b> · {KANIT_ADI[cl.level].toLocaleLowerCase('tr-TR')}: {icNotsuz(cl.why)}
              {atif(cl.sources)}
            </li>
          ))}
        </ul>
      </li>
    );
  };

  return (
    <>
      <PageHead
        id="nasil-yapildi"
        title="Bu sahne nasıl yapıldı"
        word={WORDS.yontem}
        plate="vavassore"
        inner={INNER}
        back={{ href: '/tarih', label: 'Şehrin Hikâyesi' }}
        lede="Belgeseldeki üç boyutlu şehir bir maket. Burada neyin ölçüldüğü, neyin kaynaktan okunduğu, neyin tahmin edildiği tek tek yazılı."
      />
      <div className={`mx-auto pb-24 ${INNER}`}>
        <nav aria-label="Sayfada" className="mt-6 flex flex-wrap gap-2">
          {[
            ['kisaca', 'Kısaca'],
            ['duzeyler', 'Beş düzey'],
            ['yontem', 'Veriler ve yöntem'],
            ['tartismalar', 'Tartışmalı yerler'],
            ['kartlar', 'Bütün kartlar'],
            ['yapmadik', 'Yapmadıklarımız'],
            ['kaynaklar', 'Kaynaklar'],
          ].map(([id, ad]) => (
            <a key={id} href={`#${id}`} className="inline-flex h-11 items-center whitespace-nowrap rounded-full border border-line px-4 t-ui-s text-ink-2 hover:border-gold hover:text-gold">
              {ad}
            </a>
          ))}
        </nav>

        <Bolum
          id="kisaca"
          eyebrow="Kısaca"
          title="Bir maket, bir fotoğraf değil"
          intro={
            <>
              <p>
                Arazi uydu ölçümünden, kıyılar ve surlar eski haritalardan, simge yapılar kaynaklardaki ölçü ve tariflerden elle kuruldu. Evler, gemiler ve
                insanlar dönemin bilgisine göre kuralla dizildi: böyle evler ve gemiler vardı, ama tek tek bunlar değil. Hiçbir görüntü yapay zekâyla
                üretilmedi.
              </p>
              <p>
                Her yapının bir kartı var: neyin bilindiğini, neyin tahmin edildiğini ve hangi kaynağa dayandığını söyler. Maketteki bir yapıya dokununca kartı
                açılır. <b className="font-semibold text-ink">Kanıt</b> düğmesine (klavyede K) basınca şehir bu kartlara göre boyanır.
              </p>
            </>
          }
        >
          <dl className="grid max-w-[760px] grid-cols-2 gap-px overflow-hidden rounded-l border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
            <div className="bg-raised p-4">
              <dt className="t-ui-s text-muted">Kart</dt>
              <dd className="mt-1 font-display text-[28px] font-semibold tabular-nums text-ink">{NF.format(toplam)}</dd>
            </div>
            {EVIDENCE_ORDER.map((e) => (
              <div key={e} className="bg-raised p-4">
                <dt className="flex items-center gap-2 t-ui-s text-muted">
                  <Ornek d={e} />
                  {KANIT_ADI[e]}
                </dt>
                <dd className="mt-1 font-display text-[28px] font-semibold tabular-nums text-ink">{NF.format(sayilar[e])}</dd>
              </div>
            ))}
          </dl>
        </Bolum>

        <Bolum
          id="duzeyler"
          eyebrow="Beş düzey"
          title="Ne biliniyor, ne tahmin"
          intro={
            <p>
              Bir kartta birkaç iddia olur: yapının yeri, planı, yüksekliği, biçimi. Kartın düzeyi en zayıf iddiasıdır. Yeri belgeli, biçimi tahmin olan bir kilise
              “güçlü tahmin” görünür; bugün ayakta duran yapılar bile maketteki kütleleri sadeleştirildiği için çoğu zaman öyledir. Renk tek başına bir şey
              söylemez: her düzeyin bir deseni de var, renk körlüğünde ve siyah beyaz çıktıda da ayrışsın diye.
            </p>
          }
        >
          <ul className="grid max-w-[760px] gap-3">
            {EVIDENCE_ORDER.map((e) => (
              <li key={e} className="grid grid-cols-[30px_1fr] items-start gap-3 rounded-l border border-line bg-raised/70 p-4">
                <span className="pt-1">
                  <Ornek d={e} />
                </span>
                <span>
                  <span className="block font-serif text-[18px] font-semibold text-ink">{KANIT_ADI[e]}</span>
                  <span className="block font-serif text-[16px] leading-relaxed text-ink-2">{EVIDENCE_HINT[e]}</span>
                  <span className="mt-1 block font-sans text-[13px] text-muted">Desen: {DESEN_ADI[KANIT_DESEN[e]]}</span>
                </span>
              </li>
            ))}
          </ul>
          <h3 className="mt-10 font-serif text-[20px] font-semibold text-ink">Nasıl kuruldu</h3>
          <p className="mt-2 max-w-[68ch] font-serif text-[16px] leading-relaxed text-ink-2">
            Her kart, yapının biçiminin nereden geldiğini de söyler. Ayrım arkeolojik canlandırmada kullanılan Extended Matrix’ten (CNR-ISPC) alındı: bulunan
            (US), yapının kendi kanıtıyla kurulan (USVs) ve benzerlerine bakarak kurulan (USVn).
          </p>
          <dl className="mt-3 grid max-w-[760px] gap-2 font-serif text-[16px] leading-relaxed text-ink-2">
            {KURULUS_SIRASI.map((t) => (
              <div key={t} className="flex flex-wrap gap-x-2">
                <dt className="font-semibold text-ink">
                  {KURULUS[t].ad}
                  {t === 'yok' ? '' : ` (${t})`}:
                </dt>
                <dd>{KURULUS[t].aciklama}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-10 font-serif text-[20px] font-semibold text-ink">Görsel etiketler</h3>
          <p className="mt-2 max-w-[68ch] font-serif text-[16px] leading-relaxed text-ink-2">Kartlarda ve künyelerde görüntünün ne olduğunu söyleyen kısa etiketler:</p>
          <dl className="mt-3 grid max-w-[760px] gap-2 font-serif text-[16px] leading-relaxed text-ink-2">
            {ETIKETLER.map((t) => (
              <div key={t} className="flex flex-wrap gap-x-2">
                <dt className="font-semibold text-ink">{t}:</dt>
                <dd>{GORSEL_ETIKET_IPUCU[t]}</dd>
              </div>
            ))}
          </dl>
        </Bolum>

        <Bolum id="yontem" eyebrow="Veriler ve yöntem" title="Şehir neyle kuruldu">
          <ul className="grid max-w-[72ch] gap-4 font-serif text-[16.5px] leading-relaxed text-ink-2">
            <li>
              <b className="font-semibold text-ink">Arazi.</b> Copernicus DEM GLO-30 (30 m) yükseltisi; bugünkü binaların uydudaki pürüzü yumuşatıldı. Bu
              yükselti bugünün arazisidir: tarih boyunca dolan vadiler ve düzlenen tepeler gösterilmez.
            </li>
            <li>
              <b className="font-semibold text-ink">Kıyılar ve surlar.</b> 1453 kıyısı ve surları Sémhur’un kuşatma haritasından (CC BY-SA 4.0). Kıyı tarih
              boyunca altı durumdan geçer: doldurulan limanlar (Theodosius limanının Langa bostanına dönüşmesi gibi), rıhtımlar ve dolgular. Bugün izi olmayan
              surlar (akropol, Severus, Konstantin) şematiktir.
            </li>
            <li>
              <b className="font-semibold text-ink">Eski haritalar.</b> Allmaps’te başkalarının bugünkü haritaya oturttuğu eski haritaların kontrol
              noktaları (CC0) indirildi ve her haritanın oturtma hatası metreyle ölçüldü; karşılaştırmaya yalnız hatası küçük olanlar alındı. Yerlerin
              listesi ve yılları Wikidata’dan.
            </li>
            <li>
              <b className="font-semibold text-ink">Simge yapılar.</b> Her biri ölçülü çizimlerden, kazı raporlarından ve tariflerden elle kuruldu; yılı gelince
              hâli değişir (yapım, onarım, yıkım, ekler). Biçimi bilinmeyen yapılar saydam bir hayalet olarak, yalnız yeri ve kabaca kütlesiyle çizildi.
              Yok olan dört yapının yeri altın bir konturla kalır: Havariyun Kilisesi Fatih Camii’nin, Büyük Saray Sultanahmet’in altında.
            </li>
            <li>
              <b className="font-semibold text-ink">Evler.</b> On ev stili ve her dönemin stil karışımı, sokak dizisi kuralıyla yerleştirildi. Sayıları nüfusla
              orantılı değil, sıklığı gösterir; yangınlardan sonra yanan yerler yıl yıl yeniden dolar.
            </li>
            <li>
              <b className="font-semibold text-ink">Bugünkü şehir.</b> OpenStreetMap katkıcılarının bina izleri (ODbL) ve GEM-15 uydu yüksekliği (CC BY 4.0). Binaların
              yapım yılı çoğunda bilinmediği için 1995’ten sonra temsilî evlerin yerini bugünkü izler alır; o yıl olmayan binalar da görünür.
            </li>
            <li>
              <b className="font-semibold text-ink">Gök.</b> Güneş ve Ay’ın yeri, evresi ve tutulmalar Jean Meeus’un formülleriyle hesaplandı (22 Mayıs 1453’te
              tutulmuş doğan Ay gibi). Gökyüzünün renkleri ve yıldızlar temsilîdir.
            </li>
            <li>
              <b className="font-semibold text-ink">Canlılık.</b> Gemi türleri yıllarına göre (kayıktan vapura), insanların kıyafetleri dönemine göre; ama hepsi
              temsilî. Sayıları ve yolları gerçeği değil, şehrin hareketini anlatır.
            </li>
          </ul>
        </Bolum>

        <Bolum
          id="tartismalar"
          eyebrow="Tartışmalı yerler"
          title="Kaynakların anlaşmadığı yerler"
          intro={<p>Bir soruya kaynaklar farklı cevap veriyorsa görüşleri yan yana yazıp hangisini neden seçtiğimizi söylüyoruz. Bu yapıların kartlarında da aynı not var.</p>}
        >
          <div className="grid max-w-[80ch] gap-5">
            {tartisma.map(({ ad, tartisma: t }) => (
              <article key={ad + t.soru} className="rounded-l border border-line bg-raised/70 p-5">
                <p className="t-eyebrow text-gold">{ad}</p>
                <h3 className="mt-1 font-serif text-[19px] font-semibold text-ink">{t.soru}</h3>
                <ul className="mt-3 grid gap-2 font-serif text-[16px] leading-relaxed text-ink-2">
                  {t.gorusler.map((g) => (
                    <li key={g.ad}>
                      <b className="font-semibold text-ink">{g.ad}:</b> {icNotsuz(g.ozet)}
                      {atif(g.sources)}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 border-l-2 border-gold pl-3 font-serif text-[16px] leading-relaxed text-ink">
                  <b className="font-semibold">Bizim seçimimiz:</b> {icNotsuz(t.secim)}
                </p>
              </article>
            ))}
          </div>
        </Bolum>

        <Bolum
          id="kartlar"
          eyebrow="Bütün kartlar"
          title="Maketteki her yapı"
          intro={<p>Kartlar koddaki kayıtlardan bu sayfaya doğrudan yazılır; maket değişince bu liste de değişir. Köşeli parantezdeki sayılar aşağıdaki kaynaklardır.</p>}
        >
          <div className="grid gap-3">
            {gruplar.map((g) => (
              <details key={g.id} className="group rounded-l border border-line bg-raised/70">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block font-serif text-[18px] font-semibold text-ink">{g.baslik}</span>
                    <span className="block font-sans text-[13px] text-muted">{g.aciklama}</span>
                  </span>
                  <span className="shrink-0 font-sans text-[13px] tabular-nums text-ink-2">{NF.format(g.kartlar.length)} kart</span>
                </summary>
                <ul className="px-5 pb-3">{g.kartlar.map(kart)}</ul>
              </details>
            ))}
          </div>
        </Bolum>

        <Bolum id="yapmadik" eyebrow="Bilerek yapmadıklarımız" title="Çizmediklerimiz">
          <ul className="grid max-w-[72ch] list-disc gap-3 pl-5 font-serif text-[16.5px] leading-relaxed text-ink-2 marker:text-gold">
            <li>Yapay zekâyla tarihî görsel üretmedik: belgeseldeki resimler müzelerin ve arşivlerin, maket kaynaklara dayalı bir çizim.</li>
            <li>Bilmediğimiz cepheleri uydurmadık: Büyük Saray’ın köşkleri ve Havariyun Kilisesi yalnız yeri ve kütlesiyle, saydam çizildi.</li>
            <li>Evlerin renkleri, pencereleri ve sokakların tek tek yolları temsilîdir; mahallelerin yeri ve dönemi kaynaktandır.</li>
            <li>1900 civarının ev dokusu ayrıca kurulmadı: o yıllarda evler dönemin stil karışımıyla, temsilî.</li>
            <li>Yükseklikler yalnız Salacak’tan bakış ve minyatür anlarında abartılı; künye bunu her seferinde söyler.</li>
          </ul>
        </Bolum>

        <Bolum id="kaynaklar" eyebrow="Kaynaklar" title="Dayandığımız kaynaklar" intro={<p>Kartlardaki köşeli parantez numaraları bu listeye bağlanır.</p>}>
          <ol className="grid max-w-[90ch] gap-2 font-sans text-[14px] leading-snug text-ink-2">
            {kaynaklar.map((s, i) => (
              <li key={s.id} id={`kaynak-${i + 1}`} className="grid scroll-mt-24 grid-cols-[3ch_1fr] gap-2">
                <span className="text-right tabular-nums text-muted">{i + 1}</span>
                <span>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className={LINK}>
                      {s.title}
                    </a>
                  ) : (
                    s.title
                  )}
                  {s.date ? <span className="text-muted"> · {s.date}</span> : null}
                  <span className="text-muted"> · {s.kind}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-[68ch] font-serif text-[16px] leading-relaxed text-ink-2">
            Belgeselin anlatımı, görselleri ve müziği için künye{' '}
            <Link href="/tarih" className={LINK}>
              Şehrin Hikâyesi
            </Link>
            ’nin kapanışında.
          </p>
        </Bolum>
      </div>
    </>
  );
}
