// “Bu sahneler nasıl yapıldı” (K-83): canlı sahnelerin yöntemi, düzeyi, kaynakları ve model atıfları.
// Sunucuda çizilir; içerik sahne-dizini.json'dan (scripts/sahneler/dizin.mjs) gelir.
import type { ReactNode } from 'react';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import { SAHNELER, SAHNE_ATIF, type SahneDuzey } from '@/lib/tarih/sahneler';
import { CHAPTERS } from '@/lib/tarih/film';

const INNER = 'max-w-[1100px] px-4 md:px-6 xl:px-10';
const LINK = 'underline decoration-line-strong underline-offset-4 transition-colors hover:text-gold hover:decoration-gold';
const DUZEY: Record<SahneDuzey, { ad: string; ne: string; isaret: string }> = {
  belgeli: { ad: 'Belgeli', ne: 'Yapı ya da olay kazıyla, ölçüyle veya çağdaş bir kaynakla bilinir. Ana biçimler buna göre kuruldu.', isaret: 'bg-gold' },
  tahmin: { ad: 'Tahmin', ne: 'Ana çizgi bilinir, boşluklar dönemin benzer örnekleriyle dolduruldu.', isaret: 'bg-[linear-gradient(90deg,var(--color-gold)_50%,transparent_50%)]' },
  temsili: { ad: 'Temsilî', ne: 'Olay anlatılır, görünümü bilinmez. Sahne yalnız bir öneridir.', isaret: '' },
};

function Bolum({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-b`} className="scroll-mt-24 pt-14 first:pt-8 md:pt-20">
      <p className="t-eyebrow text-gold">{eyebrow}</p>
      <h2 id={`${id}-b`} className="mt-1.5 font-display text-[28px] font-semibold leading-tight text-ink md:text-[36px]">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Listede cümle içinde geçer: yalnız ilk harf küçülür (özel adlar yazarın elinde kalır) */
const kucuk = (t: string) => (/^[A-ZÇĞİÖŞÜ][a-zçğıöşü]+(’|\s[A-ZÇĞİÖŞÜ])/.test(t) ? t : t.charAt(0).toLocaleLowerCase('tr-TR') + t.slice(1));

/** Sahneler belgeseldeki sırasıyla: her sahne ilk geçtiği bölüme yazılır */
function bolumler() {
  const gorulen = new Set<string>();
  return CHAPTERS.map((c) => ({
    num: c.num,
    title: c.title,
    sahneler: c.beats.flatMap((b) => {
      if (b.stage.k !== 'sahne' || gorulen.has(b.stage.id) || !SAHNELER[b.stage.id]) return [];
      gorulen.add(b.stage.id);
      return [{ id: b.stage.id, an: b.id, s: SAHNELER[b.stage.id]! }];
    }),
  })).filter((c) => c.sahneler.length);
}

export function SahneKaynaklari() {
  const liste = bolumler();
  const toplam = liste.reduce((n, c) => n + c.sahneler.length, 0);
  return (
    <>
      <PageHead
        id="nasil-yapildi"
        title="Bu sahneler nasıl yapıldı"
        word={WORDS.yontem}
        plate="vavassore"
        inner={INNER}
        back={{ href: '/tarih', label: 'Şehrin Hikâyesi' }}
        lede="Belgeseldeki canlı sahnelerde neyin bilindiği, neyin tahmin edildiği ve hangi kaynağa dayanıldığı sahne sahne yazılı."
      />
      <div className={`mx-auto pb-24 ${INNER}`}>
        <Bolum id="yontem" eyebrow="Kısaca" title="Canlandırma, fotoğraf değil">
          <div className="max-w-[68ch] space-y-3 font-serif text-[17px] leading-relaxed text-ink-2">
            <p>
              Bütün şehri kurmak yerine her olayın geçtiği yer ayrı ayrı kuruldu: köprünün başı, sarnıcın içi, surun önü. Yapılar kazı planlarından, ölçülü
              çizimlerden ve çağdaş anlatımlardan modellendi. Işık her sahne için ayrıca hesaplandı; güneş, su, duman ve insanlar siz bakarken hareket eder.
            </p>
            <p>
              Yüzler, giysilerin renkleri ve kalabalığın dizilişi her sahnede temsilîdir. Gerçek kişiler tanınabilir yüzlerle gösterilmedi. Bir sahnede başka neyin
              temsilî olduğu kendi başlığının altında yazar.
            </p>
          </div>
          <dl className="mt-6 grid gap-px overflow-hidden rounded-l border border-line bg-line md:grid-cols-3">
            {(Object.keys(DUZEY) as SahneDuzey[]).map((d) => (
              <div key={d} className="bg-raised p-5">
                <dt className="flex items-center gap-2.5 font-display text-[20px] font-semibold text-ink">
                  <span className={`h-3 w-3 rounded-full border-[1.5px] border-gold ${DUZEY[d].isaret}`} aria-hidden />
                  {DUZEY[d].ad}
                </dt>
                <dd className="mt-1.5 font-serif text-[16px] leading-relaxed text-ink-2">{DUZEY[d].ne}</dd>
              </div>
            ))}
          </dl>
        </Bolum>

        <Bolum id="sahneler" eyebrow={`${toplam} sahne`} title="Sahne sahne kaynaklar">
          {liste.map((c) => (
            <div key={c.num} className="border-t border-line py-6 md:grid md:grid-cols-[180px_1fr] md:gap-8">
              <h3 className="t-ui-s text-muted">
                {c.num}. {c.title}
              </h3>
              <ul className="mt-3 space-y-8 md:mt-0">
                {c.sahneler.map(({ id, an, s }) => (
                  <li key={id}>
                    <h4 className="font-display text-[22px] font-semibold leading-tight text-ink">
                      <a href={`/tarih#${an}`} className={LINK}>
                        {s.ad}
                      </a>
                    </h4>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 t-ui-s text-muted">
                      {s.tarih}
                      <span aria-hidden>·</span>
                      <span className={`h-2.5 w-2.5 rounded-full border-[1.5px] border-gold ${DUZEY[s.duzey].isaret}`} aria-hidden />
                      {DUZEY[s.duzey].ad}
                    </p>
                    <p className="mt-2 max-w-[68ch] font-serif text-[17px] leading-relaxed text-ink-2">{s.ozet}</p>
                    {s.temsili.length ? <p className="mt-2 max-w-[68ch] font-serif text-[16px] leading-relaxed text-muted">Temsilî olanlar: {s.temsili.map(kucuk).join('; ')}.</p> : null}
                    <p className="mt-2 max-w-[68ch] t-ui-s leading-relaxed text-muted">
                      Kaynak:{' '}
                      {s.kaynaklar.map((k, i) => (
                        <span key={k.ad}>
                          {i ? '; ' : ''}
                          {k.url ? (
                            <a href={k.url} target="_blank" rel="noreferrer" className={LINK}>
                              {k.ad}
                            </a>
                          ) : (
                            k.ad
                          )}
                        </span>
                      ))}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Bolum>

        {SAHNE_ATIF.length > 0 && (
          <Bolum id="modeller" eyebrow="Atıflar" title="Başkalarının modelleri ve hareketleri">
            <p className="max-w-[68ch] font-serif text-[17px] leading-relaxed text-ink-2">
              Yapıların çoğu bu belgesel için yapıldı. İnsanların yürüyüşü, duruşu ve iş görüşü gerçek kişilerden kaydedilmiş hareketlerden gelir. Aşağıdaki
              modeller ve hareket kayıtları, sahiplerinin izin verdiği lisanslarla kullanıldı; sahnelere uysun diye uyarlandı ve kısaltıldı.
            </p>
            <ul className="mt-5 grid gap-x-8 gap-y-3 md:grid-cols-2">
              {SAHNE_ATIF.map((a) => (
                <li key={a.kaynak + a.eser} className="t-ui-s leading-relaxed text-ink-2">
                  <a href={a.kaynak} target="_blank" rel="noreferrer" className={LINK}>
                    {a.eser}
                  </a>
                  , {a.kisi} <span className="text-muted">({a.lisans})</span>
                </li>
              ))}
            </ul>
          </Bolum>
        )}
      </div>
    </>
  );
}
